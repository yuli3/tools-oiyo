// 대전 공공일자리 한눈에 (2026-12-09). 세운: "공공일자리 트래커. 일단 대전 특화." + "하고싶은 / 할수있는 / 관심없는 필터링 쉽게"
// 같은 날 세운: "이제 사용자가 선택한 주소로 확대." → 시도를 고르면 그 시도 공고를, 시군구는 거르기·"나도 되나?"에 쓴다.
// 공고 목록은 GitHub Actions가 하루 4번 모아 /data/public-jobs/<시도>.json에 둔다(scripts/daejeon-jobs/collect.ts).
// 하고 싶은·할 수 있는·관심 없는 기록과 나이·시도·시군구 입력은 이 기기(localStorage)에만 둔다. 서버로 보내지 않는다.
import { useEffect, useMemo, useState } from "react";
import {
  EMPTY_PICKS,
  daysLeft,
  decodePicks,
  encodePicks,
  isOpen,
  jobIcs,
  mightFit,
  type Bucket,
  type Feed,
  type Job,
  type Picks,
  type Profile,
  type Target,
} from "../../../lib/daejeon-jobs";
import {
  FIELD_BY_ID,
  FIELD_GROUPS,
  JOB_FIELDS,
  cycleField,
  fieldsOf,
  matchesFields,
  parseFieldFilter,
  type FieldFilter,
} from "../../../lib/job-fields";
import { SIDO, SIDO_BY_CODE, type SidoCode } from "../../../lib/kr-regions";
import { track } from "../viz/track";

const BUCKETS: { id: Bucket | "all"; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "A", label: "공무원·공공기관" },
  { id: "B", label: "기간제·공무직" },
  { id: "C", label: "공공근로·노인일자리" },
  { id: "D", label: "교육" },
];
const TARGETS: (Target | "all")[] = [
  "all",
  "청년",
  "어르신",
  "저소득",
  "장애인",
];
type Tab = "all" | "want" | "can";
const KEY = "oiyo.daejeonJobs.v1";

const kst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const btn = "min-h-11 rounded-md border px-2 text-sm font-semibold";
const pickBtn =
  "min-h-11 rounded-md border px-1 text-xs font-semibold whitespace-nowrap sm:text-sm";

/** "all" = 전국 전체(세운: "공공일자리 전부 모으고 지역별로 선택 가능하게") */
type View = SidoCode | "all";
const isSido = (v: unknown): v is SidoCode =>
  typeof v === "string" && v in SIDO_BY_CODE;
const isView = (v: unknown): v is View => v === "all" || isSido(v);

function load(): {
  picks: Picks;
  profile: Profile;
  big: boolean;
  sido?: View;
  fields?: FieldFilter;
} {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    // 대전 전용이던 때 저장한 기록은 대전으로 본다.
    const sido = isView(v.sido)
      ? v.sido
      : v.picks || v.profile
        ? "daejeon"
        : undefined;
    return {
      picks: { ...EMPTY_PICKS, ...(v.picks ?? {}) },
      profile: v.profile ?? {},
      big: !!v.big,
      sido,
      fields: parseFieldFilter(v.fields),
    };
  } catch {
    return { picks: EMPTY_PICKS, profile: {}, big: false };
  }
}

function ddayLabel(d: number | undefined): string {
  if (d === undefined) return "마감일은 공고 확인";
  if (d < 0) return "마감";
  if (d === 0) return "오늘 마감";
  return `D-${d}`;
}

interface Props {
  /** 이 쪽에서 처음 보여 줄 시도(대전 페이지는 "daejeon"). 사용자가 고른 시도가 있으면 그쪽이 먼저. */
  defaultSido?: SidoCode;
  /** 공유 문구에 넣을 페이지 주소 */
  pagePath: string;
}

export default function PublicJobs({ defaultSido, pagePath }: Props) {
  const [sido, setSido] = useState<View>(defaultSido ?? "all");
  const [counts0, setCounts0] = useState<Record<string, number>>({});
  // 세운: "대전 일자리와 전국 일자리 구분하지 않고" → 근무지 모르는 전국 공고를 기본으로 같이 보여 준다.
  const [national, setNational] = useState(true);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [bucket, setBucket] = useState<Bucket | "all">("all");
  const [district, setDistrict] = useState<string>("all");
  const [target, setTarget] = useState<Target | "all">("all");
  const [visitOnly, setVisitOnly] = useState(false);
  const [q, setQ] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [picks, setPicks] = useState<Picks>(EMPTY_PICKS);
  const [profile, setProfile] = useState<Profile>({});
  const [big, setBig] = useState(false);
  // 세운 12-14: "사무(행정, 회계, ...), 의사, 간호사 등 세부 영역을 포함하거나 제외하거나 하는 필터링"
  const [fields, setFields] = useState<FieldFilter>({});
  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState("");
  const today = kst();

  useEffect(() => {
    const s = load();
    // "내 목록 옮기기" 링크(#p=...)로 들어오면 그 기록을 쓴다.
    const m = location.hash.match(/#p=([\w-]+)/);
    const fromLink = m ? decodePicks(m[1]) : undefined;
    setPicks(fromLink ?? s.picks);
    setProfile(s.profile);
    setBig(s.big);
    // 고르는 순서: 주소의 ?sido= → 이 기기에 저장한 시도 → 이 쪽의 기본 시도
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get("sido");
    // 주소의 ?inc=nurse,doctor&exc=clean 이 있으면 저장한 것보다 먼저 쓴다.
    const linked: Record<string, string> = {};
    for (const id of (params.get("inc") ?? "").split(",")) linked[id] = "in";
    for (const id of (params.get("exc") ?? "").split(",")) linked[id] = "out";
    const fromParams = parseFieldFilter(linked);
    const startFields = Object.keys(fromParams).length
      ? fromParams
      : (s.fields ?? {});
    setFields(startFields);
    setFieldsOpen(Object.keys(startFields).length > 0);
    setSido(isView(fromUrl) ? fromUrl : (s.sido ?? defaultSido ?? "all"));
    setReady(true);
    if (fromLink)
      history.replaceState(null, "", location.pathname + location.search);
    fetch("/data/public-jobs/index.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((v: { counts?: Record<string, number> }) =>
        setCounts0(v.counts ?? {}),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    setFeed(null);
    setErr("");
    const one = (name: string) =>
      fetch(`/data/public-jobs/${name}.json`, { cache: "no-cache" }).then(
        (r) =>
          r.ok
            ? (r.json() as Promise<Feed>)
            : Promise.reject(new Error(String(r.status))),
      );
    Promise.all([
      one(sido),
      national && sido !== "all"
        ? one("etc").catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([f, etc]) =>
        setFeed(
          etc
            ? {
                ...f,
                sources: f.sources,
                jobs: [
                  ...f.jobs,
                  ...etc.jobs.filter((j) => !f.jobs.some((k) => k.id === j.id)),
                ],
              }
            : f,
        ),
      )
      .catch(() =>
        setErr("공고 목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요."),
      );
  }, [sido, national, ready]);

  const sidoInfo = sido !== "all" ? SIDO_BY_CODE[sido] : undefined;
  /** 전국 전체일 때 지역 거르기는 시도(코드), 시도를 골랐을 때는 시군구 이름 */
  const districts = useMemo(() => {
    if (!sidoInfo) return [...SIDO.map((x) => x.code as string), "none"];
    const extra = [...new Set((feed?.jobs ?? []).map((j) => j.district))]
      .filter((d) => !sidoInfo.sigungu.includes(d))
      .sort();
    return [...sidoInfo.sigungu, ...extra];
  }, [sidoInfo, feed]);

  const chooseSido = (code: View) => {
    const next = code === "all" ? undefined : code;
    setSido(code);
    setDistrict("all");
    setProfile((p) => ({
      ...p,
      gu:
        next && p.gu && SIDO_BY_CODE[next].sigungu.includes(p.gu)
          ? p.gu
          : undefined,
    }));
    track("daejeon_jobs_action", { action: "sido", sido: code });
  };

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ picks, profile, big, sido, fields }),
      );
    } catch {
      /* 저장 못 해도 화면은 그대로 */
    }
  }, [picks, profile, big, sido, fields, ready]);

  const toggle = (k: keyof Picks, v: string) =>
    setPicks((p) => ({
      ...p,
      [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v],
    }));

  const canOf = (j: Job): boolean => {
    if (picks.can.includes(j.id)) return true;
    if (picks.cannot.includes(j.id)) return false;
    return (
      mightFit(j, profile) === true &&
      (profile.age !== undefined || !!profile.gu)
    );
  };
  const hidden = (j: Job) =>
    picks.hideIds.includes(j.id) || picks.hideKinds.includes(j.kind);

  const open = useMemo(
    () =>
      (feed?.jobs ?? []).filter((j) =>
        showClosed
          ? j.stage === "모집" && (daysLeft(j, today) ?? 0) >= -7
          : isOpen(j, today),
      ),
    [feed, today, showClosed],
  );

  const tagsOf = (j: Job) => j.fields ?? fieldsOf(j.title);
  /** 직무 꼬리표별 건수(직무 필터를 걸기 전, 지금 모집 중인 공고 기준) */
  const fieldCounts = useMemo(() => {
    const c: Record<string, number> = { none: 0 };
    for (const j of open) {
      const t = tagsOf(j);
      if (t.length === 0) c.none += 1;
      const groups = new Set<string>();
      for (const id of t) {
        c[id] = (c[id] ?? 0) + 1;
        if (FIELD_BY_ID[id]) groups.add(FIELD_BY_ID[id].group);
      }
      for (const g of groups) c[g] = (c[g] ?? 0) + 1;
    }
    return c;
  }, [open]);
  const fieldKeys = Object.keys(fields);
  const fieldSummary = (mode: "in" | "out") =>
    fieldKeys
      .filter((k) => fields[k] === mode)
      .map(
        (k) =>
          FIELD_BY_ID[k]?.label ??
          FIELD_GROUPS.find((g) => g.id === k)?.label ??
          "미분류",
      )
      .join(", ");
  const fieldChip = (key: string, label: string, strong = false) => {
    const mode = fields[key];
    return (
      <button
        key={key}
        type="button"
        aria-label={`${label} ${mode === "in" ? "보는 중" : mode === "out" ? "빼는 중" : "고르지 않음"}`}
        onClick={() => {
          setFields((f) => cycleField(f, key));
          track("daejeon_jobs_action", { action: "field", field: key });
        }}
        className={`${btn} shrink-0 ${strong ? "" : "font-normal"} ${
          mode === "in"
            ? "border-primary bg-primary text-primary-foreground"
            : mode === "out"
              ? "border-destructive bg-background text-muted-foreground line-through"
              : "border-border bg-background text-foreground hover:bg-muted"
        }`}
      >
        {mode === "in" ? "✓ " : mode === "out" ? "✕ " : ""}
        {label}
        <span className="ml-1 text-xs font-normal no-underline opacity-80">
          {fieldCounts[key] ?? 0}
        </span>
      </button>
    );
  };

  const list = useMemo(() => {
    const words = q.trim().split(/\s+/).filter(Boolean);
    return open
      .filter((j) =>
        tab === "want"
          ? picks.want.includes(j.id)
          : tab === "can"
            ? canOf(j)
            : true,
      )
      .filter((j) => showHidden || tab === "want" || !hidden(j))
      .filter((j) => bucket === "all" || j.bucket === bucket)
      .filter((j) => matchesFields(tagsOf(j), fields))
      .filter((j) =>
        district === "all"
          ? true
          : sido === "all"
            ? district === "none"
              ? j.sidos.length === 0
              : j.sidos.includes(district as SidoCode)
            : j.district === district,
      )
      .filter((j) => target === "all" || j.targets.includes(target))
      .filter(
        (j) =>
          !visitOnly ||
          /방문|공공근로|지역공동체|노인/.test(j.title) ||
          j.bucket === "C",
      )
      .filter((j) => words.every((w) => `${j.title} ${j.org}`.includes(w)))
      .sort((a, b) => {
        const da = daysLeft(a, today) ?? 99;
        const db = daysLeft(b, today) ?? 99;
        return da - db || (a.postedAt < b.postedAt ? 1 : -1);
      });
  }, [
    open,
    tab,
    bucket,
    district,
    target,
    visitOnly,
    fields,
    q,
    picks,
    profile,
    showHidden,
    today,
  ]);

  const counts = useMemo(() => {
    const vis = open.filter((j) => !hidden(j));
    return {
      all: vis.length,
      want: open.filter((j) => picks.want.includes(j.id)).length,
      can: vis.filter(canOf).length,
      week: vis.filter((j) => {
        const d = daysLeft(j, today);
        return d !== undefined && d >= 0 && d <= 7;
      }).length,
    };
  }, [open, picks, profile, today]);

  const ics = (j: Job) => {
    const blob = new Blob([jobIcs(j, new Date().toISOString())], {
      type: "text/calendar",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `public-job-${j.id.replace(/[^\w-]/g, "-")}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("daejeon_jobs_action", { action: "ics" });
  };

  const share = async (j: Job) => {
    const d = daysLeft(j, today);
    const body = `[${sidoInfo?.short ?? "전국"} 공공일자리] ${j.org}\n${j.title}\n${d === undefined ? "마감일은 공고에서 확인" : `마감 ${j.applyEnd} (${ddayLabel(d)})`}\n원문: ${j.url}\n\n모아 보기: https://tools.oiyo.net${pagePath}${sido ? `?sido=${sido}` : ""}`;
    track("daejeon_jobs_action", { action: "share" });
    try {
      if (navigator.share) {
        await navigator.share({ title: j.title, text: body });
        return;
      }
      await navigator.clipboard.writeText(body);
      setCopied(j.id);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      /* 사용자가 취소 */
    }
  };

  const moveLink = () => {
    const url = `${location.origin}${location.pathname}${sido ? `?sido=${sido}` : ""}#p=${encodePicks(picks)}`;
    void navigator.clipboard?.writeText(url).then(() => {
      setCopied("move");
      setTimeout(() => setCopied(""), 2000);
    });
  };

  const updated = feed
    ? new Date(feed.updatedAt).toLocaleString("ko-KR", {
        timeZone: "Asia/Seoul",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div
      className={`space-y-5 ${big ? "text-lg [&_button]:text-base [&_select]:text-lg" : ""}`}
    >
      <div className="rounded-md border border-border bg-muted p-3">
        <label className="block text-sm font-semibold text-foreground">
          어느 지역 공고를 볼까요?
          <select
            value={sido}
            onChange={(e) => chooseSido(e.target.value as View)}
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground"
          >
            <option value="all">
              전국 전체
              {counts0.all ? ` (${counts0.all}건)` : ""}
            </option>
            {SIDO.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
                {counts0[s.code] ? ` (${counts0[s.code]}건)` : ""}
              </option>
            ))}
          </select>
        </label>
        {sido !== "all" && (
          <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={national}
              onChange={(e) => setNational(e.target.checked)}
              className="size-5"
            />
            근무지가 안 적힌 전국 공고도 보기
            {counts0.etc ? ` (${counts0.etc}건)` : ""}
          </label>
        )}
        {sido === "daejeon" ? (
          <p className="mt-1 text-xs text-muted-foreground">
            대전은 시청·구청 게시판까지 따로 읽어 더 촘촘해요.
          </p>
        ) : sido !== "all" ? (
          <p className="mt-1 text-xs text-muted-foreground">
            지금은 공공기관(잡알리오)·나라일터·정책브리핑·선거관리위원회 공고를
            근무지로 나눠 보여 줘요. 시·군·구청 게시판은 차례로 늘려요.
          </p>
        ) : null}
      </div>

      {sido && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {feed ? (
                <>
                  지금 접수 중{" "}
                  <strong className="text-foreground">{counts.all}건</strong> ·
                  일주일 안 마감{" "}
                  <strong className="text-foreground">{counts.week}건</strong> ·
                  마지막 확인 {updated}
                </>
              ) : err ? (
                err
              ) : (
                "공고를 불러오고 있어요."
              )}
            </p>
            <button
              type="button"
              onClick={() => setBig((b) => !b)}
              aria-pressed={big}
              className={`${btn} border-border text-foreground hover:bg-muted`}
            >
              {big ? "보통 글씨" : "큰 글씨"}
            </button>
          </div>

          <div
            role="tablist"
            aria-label="내 고르기"
            className="grid grid-cols-3 gap-2"
          >
            {(
              [
                ["want", `하고 싶은 ${counts.want}`],
                ["can", `할 수 있는 ${counts.can}`],
                ["all", `전부 ${counts.all}`],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`${btn} ${tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <details
            className="rounded-md border border-border bg-background p-3"
            open={tab === "can" && profile.age === undefined && !profile.gu}
          >
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">
              나도 되나? 나이·사는 시군구 넣기 (할 수 있는 공고 고르기)
            </summary>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              <label className="block text-sm text-foreground">
                만 나이
                <input
                  type="number"
                  inputMode="numeric"
                  min={14}
                  max={100}
                  value={profile.age ?? ""}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      age: e.target.value ? Number(e.target.value) : undefined,
                    }))
                  }
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground"
                />
              </label>
              <label className="block text-sm text-foreground">
                사는 시군구
                <select
                  value={profile.gu ?? ""}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      gu: e.target.value || undefined,
                    }))
                  }
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground"
                >
                  <option value="">고르기</option>
                  {(sidoInfo?.sigungu ?? []).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-h-11 items-center gap-2 self-end text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={profile.basicPension === true}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      basicPension: e.target.checked,
                    }))
                  }
                  className="size-5"
                />
                기초연금을 받아요
              </label>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              공고 제목과 대상으로만 넉넉하게 골라요. 소득·재산·거주 기간 같은
              자격은 공고문에서 꼭 확인하세요. 입력한 값은 이 기기에만 저장돼요.
            </p>
          </details>

          <div className="space-y-2">
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="group"
              aria-label="일자리 묶음"
            >
              {BUCKETS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={bucket === b.id}
                  onClick={() => setBucket(b.id)}
                  className={`${btn} shrink-0 ${bucket === b.id ? "border-primary bg-muted text-foreground" : "border-border bg-background text-muted-foreground hover:bg-muted"}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <details
              className="rounded-md border border-border bg-background p-3"
              open={fieldsOpen}
              onToggle={(e) => setFieldsOpen(e.currentTarget.open)}
            >
              <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-foreground">
                하는 일로 고르기
                {fieldKeys.length > 0 && (
                  <span className="ml-2 font-normal text-muted-foreground">
                    {[
                      fieldSummary("in") && `보기: ${fieldSummary("in")}`,
                      fieldSummary("out") && `빼기: ${fieldSummary("out")}`,
                    ]
                      .filter(Boolean)
                      .join(" / ")}
                  </span>
                )}
              </summary>
              <p className="mt-1 text-xs text-muted-foreground">
                한 번 누르면 그것만 보고, 한 번 더 누르면 목록에서 빼요. 세
                번째에 풀려요. 굵은 이름은 묶음 전체예요.
              </p>
              <div className="mt-2 space-y-2">
                {FIELD_GROUPS.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label={g.label}
                  >
                    {fieldChip(g.id, `${g.label} 전체`, true)}
                    {JOB_FIELDS.filter((f) => f.group === g.id).map((f) =>
                      fieldChip(f.id, f.label),
                    )}
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-2">
                  {fieldChip("none", "일이 안 적힌 공고", true)}
                  {fieldKeys.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFields({})}
                      className={`${btn} border-border bg-background text-foreground hover:bg-muted`}
                    >
                      모두 풀기
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                공고 제목에 적힌 낱말로 나눈 것이라 틀릴 수 있어요. 한 공고에
                여러 일이 같이 있으면, 뺀 일만 있는 공고만 숨겨요. 제목에 일이
                안 적힌 공고(예: 「기간제근로자 채용」)는 따로 모았어요.
              </p>
            </details>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="block text-xs text-muted-foreground">
                {sidoInfo && sidoInfo.sigungu.length ? "시군구" : "지역"}
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground"
                >
                  {["all", ...districts].map((d) => (
                    <option key={d} value={d}>
                      {d === "all"
                        ? "전체"
                        : d === "none"
                          ? "근무지 안 적힘"
                          : isSido(d)
                            ? SIDO_BY_CODE[d].short
                            : d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs text-muted-foreground">
                대상
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value as Target | "all")}
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground"
                >
                  {TARGETS.map((t) => (
                    <option key={t} value={t}>
                      {t === "all" ? "전체" : t}
                    </option>
                  ))}
                </select>
              </label>
              <label className="col-span-2 block text-xs text-muted-foreground">
                찾기
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="예: 도서관, 보건소, 세무서"
                  className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={visitOnly}
                  onChange={(e) => setVisitOnly(e.target.checked)}
                  className="size-5"
                />
                동네 일자리(공공근로·노인일자리)만
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={showClosed}
                  onChange={(e) => setShowClosed(e.target.checked)}
                  className="size-5"
                />
                지난 7일 마감도 보기
              </label>
              {(picks.hideKinds.length > 0 || picks.hideIds.length > 0) && (
                <label className="flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showHidden}
                    onChange={(e) => setShowHidden(e.target.checked)}
                    className="size-5"
                  />
                  관심 없는 것도 보기 ({picks.hideKinds.length}종류)
                </label>
              )}
            </div>
          </div>

          {feed && list.length === 0 && (
            <p className="rounded-md border border-border bg-muted p-4 text-sm text-foreground">
              {tab === "want"
                ? "아직 하고 싶은 공고가 없어요. 공고의 ‘하고 싶은’을 누르면 여기 모여요."
                : tab === "can"
                  ? "나이·사는 시군구를 넣거나 공고의 ‘할 수 있는’을 누르면 여기 모여요."
                  : "조건에 맞는 공고가 없어요. 거르기를 풀어 보세요."}
            </p>
          )}

          <ul className="space-y-3">
            {list.flatMap((j, idx) => {
              const d = daysLeft(j, today);
              const want = picks.want.includes(j.id);
              const can = canOf(j);
              const isHidden = hidden(j);
              const nodes = [
                <li
                  key={j.id}
                  className={`rounded-md border p-3 ${d !== undefined && d <= 2 && d >= 0 ? "border-primary" : "border-border"} ${isHidden ? "opacity-60" : ""} bg-background`}
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-bold ${d !== undefined && d <= 2 && d >= 0 ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}
                    >
                      {ddayLabel(d)}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {j.org}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {j.employment} · {j.district}
                      {j.targets[0] !== "누구나"
                        ? ` · ${j.targets.join("·")}`
                        : ""}
                    </span>
                  </div>
                  <a
                    href={j.url}
                    target="_blank"
                    rel="noopener"
                    onClick={() =>
                      track("daejeon_jobs_action", {
                        action: "open",
                        bucket: j.bucket,
                      })
                    }
                    className="mt-1 block break-keep text-base font-semibold text-foreground underline-offset-2 hover:underline"
                  >
                    {j.title}
                  </a>
                  <p className="mt-1 text-xs text-muted-foreground">
                    올린 날 {j.postedAt}
                    {j.applyEnd ? ` · 마감 ${j.applyEnd}` : ""}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      aria-pressed={want}
                      onClick={() => {
                        toggle("want", j.id);
                        track("daejeon_jobs_pick", { pick: "want" });
                      }}
                      className={`${pickBtn} ${want ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:bg-muted"}`}
                    >
                      ♥ 하고 싶은
                    </button>
                    <button
                      type="button"
                      aria-pressed={can}
                      onClick={() => {
                        track("daejeon_jobs_pick", { pick: "can" });
                        setPicks((p) =>
                          can
                            ? {
                                ...p,
                                can: p.can.filter((x) => x !== j.id),
                                cannot: [
                                  ...p.cannot.filter((x) => x !== j.id),
                                  j.id,
                                ],
                              }
                            : {
                                ...p,
                                cannot: p.cannot.filter((x) => x !== j.id),
                                can: [...p.can.filter((x) => x !== j.id), j.id],
                              },
                        );
                      }}
                      className={`${pickBtn} ${can ? "border-primary bg-muted text-foreground" : "border-border text-foreground hover:bg-muted"}`}
                    >
                      ✓ 할 수 있는
                    </button>
                    <button
                      type="button"
                      aria-pressed={isHidden}
                      onClick={() => {
                        track("daejeon_jobs_pick", { pick: "hide" });
                        setPicks((p) =>
                          isHidden
                            ? {
                                ...p,
                                hideKinds: p.hideKinds.filter(
                                  (k) => k !== j.kind,
                                ),
                                hideIds: p.hideIds.filter((x) => x !== j.id),
                              }
                            : { ...p, hideKinds: [...p.hideKinds, j.kind] },
                        );
                      }}
                      className={`${pickBtn} border-border text-foreground hover:bg-muted`}
                      title={`‘${j.kind}’ 공고를 다음부터 접어 둬요`}
                    >
                      {isHidden ? "다시 보기" : "✕ 관심 없는"}
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <a
                      href={j.url}
                      target="_blank"
                      rel="noopener"
                      className={`${btn} inline-flex items-center border-border text-foreground hover:bg-muted`}
                    >
                      원문 공고
                    </a>
                    <button
                      type="button"
                      onClick={() => ics(j)}
                      disabled={!j.applyEnd}
                      className={`${btn} border-border text-foreground hover:bg-muted disabled:opacity-40`}
                    >
                      달력에 넣기
                    </button>
                    <button
                      type="button"
                      onClick={() => void share(j)}
                      className={`${btn} border-border text-foreground hover:bg-muted`}
                    >
                      {copied === j.id ? "복사했어요" : "가족에게 보내기"}
                    </button>
                  </div>
                  {isHidden && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      ‘{j.kind}’ 종류를 접어 두었어요.
                    </p>
                  )}
                </li>,
              ];
              // 2026-12-19 OIYO 결 A2: 긴 목록은 20줄마다 인피드 광고 자리를 하나씩 둔다.
              if ((idx + 1) % 20 === 0 && idx + 1 < list.length) {
                nodes.push(
                  <li
                    key={`ad-after-${idx + 1}`}
                    data-public-jobs-ad-anchor
                    role="presentation"
                    className="list-none"
                  />,
                );
              }
              return nodes;
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm">
            <button
              type="button"
              onClick={moveLink}
              className={`${btn} border-border text-foreground hover:bg-muted`}
            >
              {copied === "move"
                ? "링크를 복사했어요"
                : "내 목록 다른 기기로 옮기기"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${btn} border-border text-foreground hover:bg-muted`}
            >
              지금 목록 인쇄
            </button>
            {(picks.want.length > 0 ||
              picks.hideKinds.length > 0 ||
              picks.can.length > 0) && (
              <button
                type="button"
                onClick={() => setPicks(EMPTY_PICKS)}
                className={`${btn} border-border text-muted-foreground hover:bg-muted`}
              >
                고른 것 모두 지우기
              </button>
            )}
          </div>

          {feed && (
            <details className="rounded-md border border-border bg-background p-3 text-sm">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-foreground">
                어디서 모았나요? (출처 {feed.sources.length}곳)
              </summary>
              <ul className="mt-2 space-y-1">
                {feed.sources.map((s) => (
                  <li key={s.id} className="text-foreground">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener"
                      className="underline"
                    >
                      {s.name}
                    </a>{" "}
                    <span className="text-muted-foreground">
                      {s.ok
                        ? `${s.count}건`
                        : `이번에 못 읽음 (지난 ${s.count}건 유지)`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                하루 네 번(7·11·15·19시) 각 기관 누리집의 공개 목록을 읽어요.
                제목·기관·날짜만 옮기고 공고문은 원문으로 연결해요.
              </p>
            </details>
          )}
        </>
      )}
    </div>
  );
}
