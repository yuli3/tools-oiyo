// 공공일자리 한눈에 (2026-12-09 대전판 → 같은 날 전국). 세운: "하고싶은 / 할수있는 / 관심없는 필터링 쉽게"
// 2026-12-24 화면 새로 짬. 세운: "공공일자리를 정규직과 비정규직, 무기계약직 등 전부 포함. 이렇게 점점 많아지고, 규칙 필터링 등을
// 해야 한다면 UIUX가 정말 중요해짐. 의사 간호사 등 안 보이게 혹은 그것만 보이게. 대전시 기관들 검색 본사나 지사들까지.
// 인원수 직렬 직군. 정규직 or 무기계약직 or 기간제 등"
// - 맨 위: 지역(근무지 + 그 지역에 본사가 있는 기관 + 근무지 안 적힌 전국)과 찾기.
// - 거르기는 한 판에 줄로만 나눈다(카드 안 카드 없음): 고용형태 · 직군→직렬(보기/빼기 한 가지 방식) · 인원.
// - 고른 조건은 목록 바로 위에 한 줄로 모여 하나씩 풀 수 있다.
// 공고 목록은 Mac Hermes가 하루 4번 모아 /data/public-jobs/<시도>.json에 둔다(scripts/daejeon-jobs/collect.ts).
// 고른 기록·나이·시군구는 이 기기(localStorage)에만 둔다. 서버로 보내지 않는다.
import { useEffect, useMemo, useState } from "react";
import {
  EMPTY_PICKS,
  EMP_TYPES,
  daysLeft,
  decodePicks,
  empTypeOf,
  encodePicks,
  isOpen,
  jobIcs,
  mightFit,
  type EmpType,
  type Feed,
  type Job,
  type Picks,
  type Profile,
  type Target,
} from "../../../lib/daejeon-jobs";
import {
  addMonth,
  byDeadline,
  jobsIcs,
  monthGrid,
  monthKey,
  startMonth,
  type Month,
} from "../../../lib/job-calendar";
import {
  FIELD_BY_ID,
  FIELD_GROUPS,
  JOB_FIELDS,
  fieldsOf,
  matchesFields,
  parseFieldFilter,
  type FieldFilter,
  type FieldGroupId,
  type FieldMode,
} from "../../../lib/job-fields";
import { homeOfOrg } from "../../../lib/kr-org-homes";
import { SIDO, SIDO_BY_CODE, type SidoCode } from "../../../lib/kr-regions";
import { track } from "../viz/track";

const TARGETS: (Target | "all")[] = [
  "all",
  "청년",
  "어르신",
  "저소득",
  "장애인",
];
type Tab = "all" | "want" | "can";
type Sort = "deadline" | "new" | "people";
/** 인원 거르기: 전체 · 1명 · 2~4명 · 5명 이상 */
type People = "all" | "1" | "2-4" | "5+";
const PEOPLE: { id: People; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "1", label: "1명" },
  { id: "2-4", label: "2~4명" },
  { id: "5+", label: "5명 이상" },
];
const KEY = "oiyo.daejeonJobs.v1";

const addDays = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000)
    .toISOString()
    .slice(0, 10);
const kst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const btn = "min-h-11 rounded-md border px-3 text-sm font-semibold";
const chipBase =
  "inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-sm";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOut =
  "border-destructive bg-background text-muted-foreground line-through decoration-destructive";
const chipOff = "border-border bg-background text-foreground hover:bg-muted";
const selectCls =
  "mt-1 min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground";

/** "all" = 전국 전체 */
type View = SidoCode | "all";
const isSido = (v: unknown): v is SidoCode =>
  typeof v === "string" && v in SIDO_BY_CODE;
const isView = (v: unknown): v is View => v === "all" || isSido(v);
const isEmp = (v: unknown): v is EmpType => EMP_TYPES.some((e) => e.id === v);

/** 묶음 키("health")를 그 안의 직렬들로 풀고, 보기·빼기를 한 가지로 맞춘다(빼기가 하나라도 있으면 빼기). */
function normalizeFields(f: FieldFilter): {
  mode: FieldMode;
  keys: string[];
} {
  const mode: FieldMode = Object.values(f).includes("out") ? "out" : "in";
  const keys = new Set<string>();
  for (const [k, m] of Object.entries(f)) {
    if (m !== mode) continue;
    if (k === "none" || FIELD_BY_ID[k]) keys.add(k);
    else
      for (const x of JOB_FIELDS.filter((x) => x.group === k)) keys.add(x.id);
  }
  return { mode, keys: [...keys] };
}

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const sido = isView(v.sido)
      ? v.sido
      : v.picks || v.profile
        ? "daejeon"
        : undefined;
    return {
      picks: { ...EMPTY_PICKS, ...(v.picks ?? {}) } as Picks,
      profile: (v.profile ?? {}) as Profile,
      big: !!v.big,
      sido: sido as View | undefined,
      fields: parseFieldFilter(v.fields),
      emp: (Array.isArray(v.emp) ? v.emp.filter(isEmp) : []) as EmpType[],
      home: v.home !== false,
      national: v.national !== false,
    };
  } catch {
    return {
      picks: EMPTY_PICKS,
      profile: {} as Profile,
      big: false,
      sido: undefined,
      fields: {} as FieldFilter,
      emp: [] as EmpType[],
      home: true,
      national: true,
    };
  }
}

function ddayLabel(d: number | undefined): string {
  if (d === undefined) return "기한 확인";
  if (d < 0) return "마감";
  if (d === 0) return "오늘 마감";
  return `D-${d}`;
}

const empOf = (j: Job): EmpType => j.empType ?? empTypeOf(j);
const tagsOf = (j: Job) =>
  j.fields ?? [
    ...new Set([...fieldsOf(j.title), ...(j.series ? fieldsOf(j.series) : [])]),
  ];
const homeOf = (j: Job) => j.home ?? homeOfOrg(j.org);
const peopleOk = (n: number | undefined, p: People) =>
  p === "all" ||
  (n !== undefined &&
    (p === "1" ? n === 1 : p === "2-4" ? n >= 2 && n <= 4 : n >= 5));

interface Props {
  /** 처음 보여 줄 시도. 사용자가 고른 시도가 있으면 그쪽이 먼저. */
  defaultSido?: SidoCode;
  /** 공유 문구에 넣을 페이지 주소 */
  pagePath: string;
}

export default function PublicJobs({ defaultSido, pagePath }: Props) {
  const [sido, setSido] = useState<View>(defaultSido ?? "all");
  const [counts0, setCounts0] = useState<Record<string, number>>({});
  // 지역 범위: 근무지 + (본사가 그 지역인 기관) + (근무지 안 적힌 전국)
  const [withHome, setWithHome] = useState(true);
  const [national, setNational] = useState(true);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [emp, setEmp] = useState<EmpType[]>([]);
  const [fieldMode, setFieldMode] = useState<FieldMode>("in");
  const [fieldKeys, setFieldKeys] = useState<string[]>([]);
  const [openGroup, setOpenGroup] = useState<FieldGroupId | null>(null);
  const [people, setPeople] = useState<People>("all");
  const [district, setDistrict] = useState<string>("all");
  const [target, setTarget] = useState<Target | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("deadline");
  const [showClosed, setShowClosed] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [picks, setPicks] = useState<Picks>(EMPTY_PICKS);
  const [profile, setProfile] = useState<Profile>({});
  const [big, setBig] = useState(false);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState("");
  const [shown, setShown] = useState(60);
  // 달력 보기(12-24): 마감일 기준 월 달력. day = 고른 날, "none" = 마감일 없는 공고.
  const [view, setView] = useState<"list" | "cal">("list");
  const [calMonth, setCalMonth] = useState<Month | null>(null);
  const [calDay, setCalDay] = useState<string | null>(null);
  const today = kst();

  useEffect(() => {
    const s = load();
    const m = location.hash.match(/#p=([\w-]+)/);
    const fromLink = m ? decodePicks(m[1]) : undefined;
    setPicks(fromLink ?? s.picks);
    setProfile(s.profile);
    setBig(s.big);
    setEmp(s.emp);
    setWithHome(s.home);
    setNational(s.national);
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get("sido");
    // 주소의 ?inc=nurse,doctor 또는 ?exc=doctor,nurse 가 있으면 저장한 것보다 먼저.
    const linked: Record<string, string> = {};
    for (const id of (params.get("inc") ?? "").split(",")) linked[id] = "in";
    for (const id of (params.get("exc") ?? "").split(",")) linked[id] = "out";
    const fromParams = parseFieldFilter(linked);
    const start = normalizeFields(
      Object.keys(fromParams).length ? fromParams : s.fields,
    );
    setFieldMode(start.mode);
    setFieldKeys(start.keys);
    const empParam = (params.get("emp") ?? "").split(",").filter(isEmp);
    if (empParam.length) setEmp(empParam);
    if (params.get("view") === "cal") setView("cal");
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
    setShown(60);
    const one = (name: string) =>
      fetch(`/data/public-jobs/${name}.json`, { cache: "no-cache" }).then(
        (r) =>
          r.ok
            ? (r.json() as Promise<Feed>)
            : Promise.reject(new Error(String(r.status))),
      );
    Promise.all([
      one(sido),
      sido !== "all" ? one("etc").catch(() => null) : Promise.resolve(null),
    ])
      .then(([f, etc]) => {
        const ids = new Set(f.jobs.map((j) => j.id));
        setFeed(
          etc
            ? {
                ...f,
                jobs: [...f.jobs, ...etc.jobs.filter((j) => !ids.has(j.id))],
              }
            : f,
        );
      })
      .catch(() =>
        setErr("공고 목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요."),
      );
  }, [sido, ready]);

  useEffect(() => {
    if (!ready) return;
    const fields: FieldFilter = {};
    for (const k of fieldKeys) fields[k] = fieldMode;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          picks,
          profile,
          big,
          sido,
          fields,
          emp,
          home: withHome,
          national,
        }),
      );
    } catch {
      /* 저장 못 해도 화면은 그대로 */
    }
  }, [
    picks,
    profile,
    big,
    sido,
    fieldKeys,
    fieldMode,
    emp,
    withHome,
    national,
    ready,
  ]);

  const sidoInfo = sido !== "all" ? SIDO_BY_CODE[sido] : undefined;

  /** 이 공고가 고른 지역에 들어온 까닭: 근무지 · 본사 · 전국(근무지 모름) */
  const whyHere = (j: Job): "work" | "home" | "national" => {
    if (sido === "all") return "work";
    if (j.sidos.includes(sido)) return "work";
    if (j.sidos.length === 0 && homeOf(j) !== sido) return "national";
    return homeOf(j) === sido ? "home" : "national";
  };

  const fieldFilter = useMemo(() => {
    const f: FieldFilter = {};
    for (const k of fieldKeys) f[k] = fieldMode;
    return f;
  }, [fieldKeys, fieldMode]);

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

  /** 접수 중 + 지역 범위까지 건 목록(다른 거르기 건수의 바탕) */
  const base = useMemo(
    () =>
      (feed?.jobs ?? []).filter((j) => {
        const open = showClosed
          ? j.stage === "모집" && (daysLeft(j, today) ?? 0) >= -7
          : isOpen(j, today);
        if (!open) return false;
        const why = whyHere(j);
        if (why === "home" && !withHome) return false;
        if (why === "national" && !national) return false;
        return showHidden || tab === "want" || !hidden(j);
      }),
    [feed, today, showClosed, withHome, national, showHidden, tab, picks, sido],
  );

  const scopeCounts = useMemo(() => {
    const c = { work: 0, home: 0, national: 0 };
    for (const j of feed?.jobs ?? []) if (isOpen(j, today)) c[whyHere(j)] += 1;
    return c;
  }, [feed, today, sido]);

  const words = q.trim().split(/\s+/).filter(Boolean);
  // 거르기 하나씩: 각 줄의 건수는 "그 줄만 빼고 나머지 조건을 건" 수로 센다.
  const pass = {
    tab: (j: Job) =>
      tab === "want"
        ? picks.want.includes(j.id)
        : tab === "can"
          ? canOf(j)
          : true,
    emp: (j: Job) => emp.length === 0 || emp.includes(empOf(j)),
    field: (j: Job) => matchesFields(tagsOf(j), fieldFilter),
    people: (j: Job) => peopleOk(j.headcount, people),
    rest: (j: Job) =>
      (district === "all"
        ? true
        : sido === "all"
          ? district === "none"
            ? j.sidos.length === 0
            : j.sidos.includes(district as SidoCode)
          : j.district === district) &&
      (target === "all" || j.targets.includes(target)) &&
      words.every((w) => `${j.title} ${j.org} ${j.series ?? ""}`.includes(w)),
  };
  type Pass = keyof typeof pass;
  const except = (skip: Pass) =>
    base.filter((j) =>
      (Object.keys(pass) as Pass[]).every((k) => k === skip || pass[k](j)),
    );

  const list = useMemo(() => {
    const out = except("tab" as Pass).filter(pass.tab);
    return out.sort((a, b) => {
      if (sort === "new") return a.postedAt < b.postedAt ? 1 : -1;
      if (sort === "people")
        return (
          (b.headcount ?? 0) - (a.headcount ?? 0) ||
          (a.postedAt < b.postedAt ? 1 : -1)
        );
      const da = daysLeft(a, today) ?? 99;
      const db = daysLeft(b, today) ?? 99;
      return da - db || (a.postedAt < b.postedAt ? 1 : -1);
    });
  }, [base, tab, emp, fieldFilter, people, district, target, q, sort, profile]);

  const cal = useMemo(() => byDeadline(list), [list]);
  const month = calMonth ?? startMonth(cal.days, today);
  const inMonth = useMemo(
    () =>
      list
        .filter((j) => j.applyEnd?.startsWith(monthKey(month)))
        .sort((a, b) => ((a.applyEnd ?? "") < (b.applyEnd ?? "") ? -1 : 1)),
    [list, month.y, month.m],
  );
  /** 아래 줄 목록에 보일 공고: 목록 보기면 전부, 달력이면 고른 날·마감일 없음·그 달 전체. */
  const rows =
    view === "list"
      ? list
      : calDay === "none"
        ? cal.none
        : calDay
          ? (cal.days.get(calDay) ?? [])
          : inMonth;
  const goMonth = (n: number) => {
    setCalMonth(addMonth(month, n));
    setCalDay(null);
    setShown(60);
  };
  const pickDay = (d: string | null) => {
    setCalDay((c) => (c === d ? null : d));
    setShown(60);
  };
  const icsAll = () => {
    const withDay = list.filter((j) => j.applyEnd);
    const blob = new Blob([jobsIcs(withDay, new Date().toISOString())], {
      type: "text/calendar",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `public-jobs-${sido}-${today}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("daejeon_jobs_action", { action: "ics_all" });
  };

  const empCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const j of except("emp")) c[empOf(j)] = (c[empOf(j)] ?? 0) + 1;
    return c;
  }, [base, tab, fieldFilter, people, district, target, q, profile]);

  const fieldCounts = useMemo(() => {
    const c: Record<string, number> = { none: 0 };
    for (const j of except("field")) {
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
  }, [base, tab, emp, people, district, target, q, profile]);

  const peopleCounts = useMemo(() => {
    const rows = except("people");
    const c: Record<string, number> = {};
    for (const p of PEOPLE)
      c[p.id] = rows.filter((j) => peopleOk(j.headcount, p.id)).length;
    return c;
  }, [base, tab, emp, fieldFilter, district, target, q, profile]);

  const tabCounts = useMemo(() => {
    const rows = except("tab" as Pass);
    return {
      all: rows.length,
      want: base.filter((j) => picks.want.includes(j.id)).length,
      can: rows.filter(canOf).length,
    };
  }, [base, emp, fieldFilter, people, district, target, q, picks, profile]);

  const week = list.filter((j) => {
    const d = daysLeft(j, today);
    return d !== undefined && d >= 0 && d <= 7;
  }).length;

  /** 찾기 칸 제안: 지금 목록의 기관 이름(많은 순) */
  const orgs = useMemo(() => {
    const c = new Map<string, number>();
    for (const j of base) c.set(j.org, (c.get(j.org) ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 200);
  }, [base]);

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

  const toggle = (k: keyof Picks, v: string) =>
    setPicks((p) => ({
      ...p,
      [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v],
    }));
  const toggleEmp = (id: EmpType) => {
    setEmp((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
    track("daejeon_jobs_action", { action: "emp", emp: id });
  };
  const groupIds = (g: FieldGroupId) =>
    JOB_FIELDS.filter((f) => f.group === g).map((f) => f.id);
  const toggleField = (id: string) => {
    setFieldKeys((k) =>
      k.includes(id) ? k.filter((x) => x !== id) : [...k, id],
    );
    track("daejeon_jobs_action", { action: "field", field: id });
  };
  const toggleGroup = (g: FieldGroupId) => {
    const ids = groupIds(g);
    setFieldKeys((k) =>
      ids.every((id) => k.includes(id))
        ? k.filter((x) => !ids.includes(x))
        : [...new Set([...k, ...ids])],
    );
    track("daejeon_jobs_action", { action: "field", field: g });
  };
  const preset = (mode: FieldMode, keys: string[]) => {
    setFieldMode(mode);
    setFieldKeys(keys);
    track("daejeon_jobs_action", { action: "preset", field: keys.join(",") });
  };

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
    const body = `[${sidoInfo?.short ?? "전국"} 공공일자리] ${j.org}\n${j.title}\n${d === undefined ? "마감일은 공고에서 확인" : `마감 ${j.applyEnd} (${ddayLabel(d)})`}\n원문: ${j.url}\n\n모아 보기: https://tools.oiyo.net${pagePath}${sido !== "all" ? `?sido=${sido}` : ""}`;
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

  /** 지금 거르기를 담은 주소(가족·친구에게 그대로 보낼 수 있게) */
  const filterLink = () => {
    const p = new URLSearchParams();
    if (sido !== "all") p.set("sido", sido);
    if (emp.length) p.set("emp", emp.join(","));
    if (fieldKeys.length)
      p.set(fieldMode === "in" ? "inc" : "exc", fieldKeys.join(","));
    if (view === "cal") p.set("view", "cal");
    const qs = p.toString();
    return `${location.origin}${location.pathname}${qs ? `?${qs}` : ""}`;
  };
  const copyFilterLink = () => {
    void navigator.clipboard?.writeText(filterLink()).then(() => {
      setCopied("filter");
      setTimeout(() => setCopied(""), 2000);
    });
  };
  const moveLink = () => {
    const url = `${filterLink()}#p=${encodePicks(picks)}`;
    void navigator.clipboard?.writeText(url).then(() => {
      setCopied("move");
      setTimeout(() => setCopied(""), 2000);
    });
  };

  const fieldLabel = (k: string) =>
    k === "none" ? "일 안 적힘" : (FIELD_BY_ID[k]?.label ?? k);
  /** 고른 조건 한 줄(하나씩 풀기) */
  const active: { key: string; label: string; clear: () => void }[] = [
    ...emp.map((id) => ({
      key: `emp-${id}`,
      label: EMP_TYPES.find((e) => e.id === id)?.label ?? id,
      clear: () => setEmp((e) => e.filter((x) => x !== id)),
    })),
    // 직군을 통째로 고르면 직렬마다가 아니라 직군 하나로 보여 준다.
    ...FIELD_GROUPS.filter((g) =>
      groupIds(g.id).every((id) => fieldKeys.includes(id)),
    ).map((g) => ({
      key: `g-${g.id}`,
      label: `${g.label} ${fieldMode === "in" ? "만" : "빼기"}`,
      clear: () =>
        setFieldKeys((x) => x.filter((y) => !groupIds(g.id).includes(y))),
    })),
    ...fieldKeys
      .filter(
        (k) =>
          !FIELD_GROUPS.some(
            (g) =>
              groupIds(g.id).includes(k) &&
              groupIds(g.id).every((id) => fieldKeys.includes(id)),
          ),
      )
      .map((k) => ({
        key: `f-${k}`,
        label: `${fieldLabel(k)} ${fieldMode === "in" ? "만" : "빼기"}`,
        clear: () => setFieldKeys((x) => x.filter((y) => y !== k)),
      })),
    ...(people !== "all"
      ? [
          {
            key: "people",
            label: `인원 ${PEOPLE.find((p) => p.id === people)?.label}`,
            clear: () => setPeople("all"),
          },
        ]
      : []),
    ...(district !== "all"
      ? [
          {
            key: "district",
            label: isSido(district)
              ? SIDO_BY_CODE[district].short
              : district === "none"
                ? "근무지 안 적힘"
                : district,
            clear: () => setDistrict("all"),
          },
        ]
      : []),
    ...(target !== "all"
      ? [{ key: "target", label: target, clear: () => setTarget("all") }]
      : []),
    ...(q.trim()
      ? [{ key: "q", label: `“${q.trim()}”`, clear: () => setQ("") }]
      : []),
  ];
  const clearAll = () => {
    setEmp([]);
    setFieldKeys([]);
    setPeople("all");
    setDistrict("all");
    setTarget("all");
    setQ("");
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

  const chip = (
    key: string,
    label: string,
    state: "on" | "out" | "off",
    onClick: () => void,
    count?: number,
    extra = "",
  ) => (
    <button
      key={key}
      type="button"
      aria-pressed={state !== "off"}
      onClick={onClick}
      className={`${chipBase} ${state === "on" ? chipOn : state === "out" ? chipOut : chipOff} ${extra}`}
    >
      {state === "on" ? "✓ " : state === "out" ? "✕ " : ""}
      {label}
      {count !== undefined && (
        <span className="text-xs no-underline opacity-80">{count}</span>
      )}
    </button>
  );
  const fieldState = (id: string): "on" | "out" | "off" =>
    fieldKeys.includes(id) ? (fieldMode === "in" ? "on" : "out") : "off";
  const groupState = (g: FieldGroupId): "on" | "out" | "off" => {
    const ids = groupIds(g);
    return ids.every((id) => fieldKeys.includes(id))
      ? fieldMode === "in"
        ? "on"
        : "out"
      : "off";
  };
  const groupPicked = (g: FieldGroupId) =>
    groupIds(g).filter((id) => fieldKeys.includes(id)).length;

  const rowLabel =
    "w-full shrink-0 pt-2 text-sm font-semibold text-foreground sm:w-24";

  return (
    <div
      className={`space-y-4 ${big ? "text-lg [&_button]:text-base [&_select]:text-lg" : ""}`}
    >
      {/* 1. 지역과 찾기 */}
      <div className="grid gap-3 sm:grid-cols-5">
        <label className="block text-sm font-semibold text-foreground sm:col-span-2">
          지역
          <select
            value={sido}
            onChange={(e) => chooseSido(e.target.value as View)}
            className={selectCls}
          >
            <option value="all">
              전국 전체{counts0.all ? ` (${counts0.all}건)` : ""}
            </option>
            {SIDO.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
                {counts0[s.code] ? ` (${counts0[s.code]}건)` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold text-foreground sm:col-span-3">
          기관·공고 찾기
          <input
            type="search"
            list="public-jobs-orgs"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              sidoInfo
                ? `예: ${sido === "daejeon" ? "수자원공사, 유성구청, 보건소" : "보건소, 도서관, 공단"}`
                : "예: 보건소, 도서관, 세무서"
            }
            className={`${selectCls} px-3`}
          />
          <datalist id="public-jobs-orgs">
            {orgs.map(([o, n]) => (
              <option key={o} value={o}>{`${n}건`}</option>
            ))}
          </datalist>
        </label>
      </div>

      {sidoInfo && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="지역 범위"
        >
          <span className="text-sm text-muted-foreground">보는 범위</span>
          {chip(
            "work",
            `근무지 ${sidoInfo.short}`,
            "on",
            () => {},
            scopeCounts.work,
            "pointer-events-none",
          )}
          {chip(
            "home",
            `+ 본사가 ${sidoInfo.short}인 기관`,
            withHome ? "on" : "off",
            () => {
              setWithHome((v) => !v);
              track("daejeon_jobs_action", { action: "scope-home" });
            },
            scopeCounts.home,
          )}
          {chip(
            "national",
            "+ 근무지 안 적힌 전국",
            national ? "on" : "off",
            () => setNational((v) => !v),
            scopeCounts.national,
          )}
        </div>
      )}

      {/* 2. 내 고르기 탭 */}
      <div
        role="tablist"
        aria-label="내 고르기"
        className="grid grid-cols-3 gap-2"
      >
        {(
          [
            ["all", `전부 ${tabCounts.all}`],
            ["want", `♥ 하고 싶은 ${tabCounts.want}`],
            ["can", `✓ 할 수 있는 ${tabCounts.can}`],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`${btn} px-1 ${tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 3. 거르기: 한 판, 줄로만 나눔 */}
      <section
        aria-label="거르기"
        className="divide-y divide-border rounded-md border border-border bg-background px-3"
      >
        <div className="flex flex-wrap gap-x-3 gap-y-2 py-3">
          <span className={rowLabel}>고용형태</span>
          <div
            className="flex flex-1 flex-wrap gap-2"
            role="group"
            aria-label="고용형태"
          >
            {EMP_TYPES.map((e) =>
              chip(
                e.id,
                e.label,
                emp.includes(e.id) ? "on" : "off",
                () => toggleEmp(e.id),
                empCounts[e.id] ?? 0,
              ),
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-2 py-3">
          <span className={rowLabel}>직군·직렬</span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="radiogroup"
                aria-label="고른 직렬을"
                className="inline-flex rounded-md bg-muted p-0.5"
              >
                {(
                  [
                    ["in", "고른 것만 보기"],
                    ["out", "고른 것 빼기"],
                  ] as [FieldMode, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={fieldMode === m}
                    onClick={() => setFieldMode(m)}
                    className={`min-h-10 rounded px-3 text-sm font-semibold ${fieldMode === m ? "bg-foreground text-background" : "text-muted-foreground hover:bg-background"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">빠르게:</span>
              <button
                type="button"
                onClick={() =>
                  preset("out", ["doctor", "nurse", "pharm", "medtech", "aide"])
                }
                className="min-h-11 px-1 text-sm text-primary underline underline-offset-2"
              >
                의사·간호사 등 의료직 빼기
              </button>
              <button
                type="button"
                onClick={() => preset("in", groupIds("office"))}
                className="min-h-11 px-1 text-sm text-primary underline underline-offset-2"
              >
                사무직만
              </button>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="직군"
            >
              {FIELD_GROUPS.map((g) => {
                const n = groupPicked(g.id);
                const state = groupState(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-expanded={openGroup === g.id}
                    onClick={() =>
                      setOpenGroup((o) => (o === g.id ? null : g.id))
                    }
                    className={`${chipBase} ${state === "on" ? chipOn : state === "out" ? chipOut : n ? "border-primary bg-muted text-foreground" : chipOff}`}
                  >
                    {g.label}
                    <span className="text-xs no-underline opacity-80">
                      {n ? `${n}개 고름` : (fieldCounts[g.id] ?? 0)}
                    </span>
                    <span aria-hidden="true" className="text-xs no-underline">
                      {openGroup === g.id ? "▴" : "▾"}
                    </span>
                  </button>
                );
              })}
              {chip(
                "none",
                "일 안 적힌 공고",
                fieldState("none"),
                () => toggleField("none"),
                fieldCounts.none,
              )}
            </div>
            {openGroup && (
              <div
                className="flex flex-wrap gap-2 border-l-2 border-primary pl-3"
                role="group"
                aria-label={`${FIELD_GROUPS.find((g) => g.id === openGroup)?.label} 직렬`}
              >
                {chip(
                  `all-${openGroup}`,
                  `${FIELD_GROUPS.find((g) => g.id === openGroup)?.label} 전체`,
                  groupState(openGroup),
                  () => toggleGroup(openGroup),
                  fieldCounts[openGroup] ?? 0,
                  "font-semibold",
                )}
                {JOB_FIELDS.filter((f) => f.group === openGroup).map((f) =>
                  chip(
                    f.id,
                    f.label,
                    fieldState(f.id),
                    () => toggleField(f.id),
                    fieldCounts[f.id] ?? 0,
                  ),
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-2 py-3">
          <span className={rowLabel}>뽑는 인원</span>
          <div
            className="flex flex-1 flex-wrap items-center gap-2"
            role="group"
            aria-label="뽑는 인원"
          >
            {PEOPLE.map((p) =>
              chip(
                p.id,
                p.label,
                people === p.id ? "on" : "off",
                () => setPeople(p.id),
                peopleCounts[p.id] ?? 0,
              ),
            )}
            <span className="text-xs text-muted-foreground">
              공고에 인원이 적힌 것만 셀 수 있어요.
            </span>
          </div>
        </div>

        <details className="py-1">
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-foreground">
            더 거르기 · 나도 되나?
          </summary>
          <div className="grid gap-3 pb-3 sm:grid-cols-3">
            <label className="block text-sm text-foreground">
              {sidoInfo && sidoInfo.sigungu.length
                ? "근무 시군구"
                : "근무 지역"}
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={selectCls}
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
            <label className="block text-sm text-foreground">
              대상
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value as Target | "all")}
                className={selectCls}
              >
                {TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t === "all" ? "전체" : t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-foreground">
              만 나이 (할 수 있는 공고 고르기)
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
                className={`${selectCls} px-3`}
              />
            </label>
            <label className="block text-sm text-foreground">
              사는 시군구
              <select
                value={profile.gu ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, gu: e.target.value || undefined }))
                }
                className={selectCls}
              >
                <option value="">고르기</option>
                {(sidoInfo?.sigungu ?? []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-col justify-end gap-1 text-sm text-foreground sm:col-span-2">
              <label className="flex min-h-11 items-center gap-2">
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
                  관심 없다고 한 것도 보기 ({picks.hideKinds.length}종류)
                </label>
              )}
            </div>
          </div>
          <p className="pb-3 text-xs text-muted-foreground">
            고용형태·직렬은 공고 상세와 제목으로 고른 것이라 틀릴 수 있어요.
            나이·시군구는 이 기기에만 저장돼요. 자격은 꼭 원문에서 확인하세요.
          </p>
        </details>
      </section>

      {/* 4. 결과 머리: 건수 · 고른 조건 · 정렬 */}
      <div className="space-y-2" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {feed ? (
              <>
                <strong className="text-base text-foreground">
                  {list.length}건
                </strong>
                {week > 0 && <> · 일주일 안 마감 {week}건</>} · {updated} 확인
              </>
            ) : err ? (
              err
            ) : (
              "공고를 불러오고 있어요."
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="radiogroup"
              aria-label="보는 방식"
              className="inline-flex rounded-md bg-muted p-0.5"
            >
              {(
                [
                  ["list", "목록"],
                  ["cal", "달력"],
                ] as ["list" | "cal", string][]
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={view === v}
                  onClick={() => {
                    setView(v);
                    setShown(60);
                    track("daejeon_jobs_action", { action: `view_${v}` });
                  }}
                  className={`min-h-10 rounded px-3 text-sm font-semibold ${view === v ? "bg-foreground text-background" : "text-muted-foreground hover:bg-background"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {view === "list" && (
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                정렬
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="min-h-11 rounded-md border border-border bg-background px-2 text-sm text-foreground"
                >
                  <option value="deadline">마감 가까운 순</option>
                  <option value="new">새로 올라온 순</option>
                  <option value="people">인원 많은 순</option>
                </select>
              </label>
            )}
          </div>
        </div>
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {active.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={a.clear}
                aria-label={`${a.label} 풀기`}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-muted px-3 text-sm text-foreground hover:bg-border"
              >
                {a.label} <span aria-hidden="true">✕</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="min-h-9 px-2 text-sm text-primary underline underline-offset-2"
            >
              모두 풀기
            </button>
            <button
              type="button"
              onClick={copyFilterLink}
              className="min-h-9 px-2 text-sm text-muted-foreground underline underline-offset-2"
            >
              {copied === "filter" ? "링크를 복사했어요" : "이 조건 링크 복사"}
            </button>
          </div>
        )}
      </div>

      {feed && list.length === 0 && (
        <p className="rounded-md bg-muted p-4 text-sm text-foreground">
          {tab === "want"
            ? "아직 하고 싶은 공고가 없어요. 공고의 ‘하고 싶은’을 누르면 여기 모여요."
            : tab === "can"
              ? "‘더 거르기 · 나도 되나?’에 나이·사는 시군구를 넣거나 공고의 ‘할 수 있는’을 누르면 여기 모여요."
              : "조건에 맞는 공고가 없어요. 위에서 고른 조건을 하나씩 풀어 보세요."}
        </p>
      )}

      {/* 4-1. 달력: 마감일 기준 월 달력. 거르기는 목록과 같다. */}
      {feed && view === "cal" && (
        <section aria-label="마감 달력" className="space-y-3">
          {cal.none.length > 0 && (
            <button
              type="button"
              onClick={() => pickDay("none")}
              aria-pressed={calDay === "none"}
              className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-sm ${calDay === "none" ? "bg-foreground text-background" : "bg-muted text-foreground hover:bg-border"}`}
            >
              <span>
                마감일이 목록에 안 적힌 공고{" "}
                <strong>{cal.none.length}건</strong> · 달력에 못 올려서 여기
                모았어요
              </span>
              <span aria-hidden="true" className="shrink-0 whitespace-nowrap">
                {calDay === "none" ? "✕" : "보기"}
              </span>
            </button>
          )}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => goMonth(-1)}
              aria-label="이전 달"
              className={`${btn} min-w-11 border-border text-foreground hover:bg-muted`}
            >
              ‹
            </button>
            <h3 className="text-base font-bold" aria-live="polite">
              {month.y}년 {month.m}월{" "}
              <span className="text-sm font-normal text-muted-foreground">
                마감 {inMonth.length}건
              </span>
            </h3>
            <button
              type="button"
              onClick={() => goMonth(1)}
              aria-label="다음 달"
              className={`${btn} min-w-11 border-border text-foreground hover:bg-muted`}
            >
              ›
            </button>
          </div>
          <table className="w-full table-fixed border-collapse text-center">
            <caption className="sr-only">
              {month.y}년 {month.m}월 날짜별 마감 공고 수. 날짜를 누르면 그날
              마감 공고가 아래에 나와요.
            </caption>
            <thead>
              <tr>
                {["일", "월", "화", "수", "목", "금", "토"].map((w, i) => (
                  <th
                    key={w}
                    scope="col"
                    className={`pb-1 text-xs font-semibold ${i === 0 ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthGrid(month)
                .filter((week) =>
                  week.some((d) => d && (d >= today || cal.days.has(d))),
                )
                .map((week, wi) => (
                  <tr key={wi}>
                    {week.map((d, di) => {
                      if (!d)
                        return (
                          <td
                            key={di}
                            className="border border-border bg-muted/40"
                          />
                        );
                      const n = cal.days.get(d)?.length ?? 0;
                      const past = d < today;
                      const isToday = d === today;
                      const on = calDay === d;
                      const soon = !past && n > 0 && d <= addDays(today, 2);
                      return (
                        <td
                          key={di}
                          className="border border-border p-0 align-top"
                        >
                          <button
                            type="button"
                            disabled={n === 0}
                            onClick={() => pickDay(d)}
                            aria-pressed={on}
                            aria-label={`${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일${isToday ? " 오늘" : ""}, 마감 ${n}건`}
                            className={`flex min-h-14 w-full flex-col items-center justify-start gap-0.5 px-0.5 py-1 sm:min-h-16 ${on ? "bg-foreground text-background" : n > 0 ? "hover:bg-muted" : ""} ${past && !on ? "opacity-50" : ""}`}
                          >
                            <span
                              className={`text-xs ${isToday && !on ? "rounded-full bg-primary px-1.5 font-bold text-primary-foreground" : di === 0 && !on ? "text-destructive" : ""}`}
                            >
                              {Number(d.slice(8))}
                            </span>
                            {n > 0 && (
                              <span
                                className={`rounded-full px-1.5 text-xs font-bold sm:text-sm ${on ? "bg-background text-foreground" : soon ? "bg-destructive text-background" : "bg-primary/15 text-primary"}`}
                              >
                                {n}
                                <span className="hidden sm:inline">건</span>
                              </span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {calDay === "none"
                ? `마감일 안 적힌 공고 ${cal.none.length}건 · 원문에서 기한을 확인하세요`
                : calDay
                  ? `${Number(calDay.slice(5, 7))}월 ${Number(calDay.slice(8))}일 마감 ${rows.length}건`
                  : "날짜를 누르면 그날 마감 공고만 아래에 보여요. 지난 주는 접어 두었어요."}
              {calDay && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => pickDay(null)}
                    className="min-h-9 px-1 text-primary underline underline-offset-2"
                  >
                    {month.m}월 전체 보기
                  </button>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={icsAll}
              disabled={list.length === cal.none.length}
              className={`${btn} border-border text-foreground hover:bg-muted disabled:opacity-50`}
            >
              보이는 공고 {list.length - cal.none.length}건 내 달력에 넣기
            </button>
          </div>
        </section>
      )}

      {/* 5. 목록: 카드 대신 줄 */}
      <ul className="divide-y divide-border border-y border-border">
        {rows.slice(0, shown).flatMap((j, idx) => {
          const d = daysLeft(j, today);
          const urgent = d !== undefined && d <= 2 && d >= 0;
          const want = picks.want.includes(j.id);
          const can = canOf(j);
          const isHidden = hidden(j);
          const why = whyHere(j);
          const empLabel = EMP_TYPES.find((e) => e.id === empOf(j))?.label;
          const meta = [
            empLabel && empLabel !== "모름" ? empLabel : undefined,
            j.series,
            j.headcount ? `${j.headcount}명` : undefined,
            j.district,
            j.targets[0] !== "누구나" ? j.targets.join("·") : undefined,
          ].filter(Boolean);
          const home = homeOf(j);
          const nodes = [
            <li key={j.id} className={`py-3 ${isHidden ? "opacity-60" : ""}`}>
              <div className="flex gap-3">
                <span
                  className={`mt-0.5 h-fit w-16 shrink-0 rounded px-1 py-0.5 text-center text-xs font-bold tabular-nums ${urgent ? "bg-primary text-primary-foreground" : d === undefined ? "text-muted-foreground" : "bg-muted text-foreground"}`}
                >
                  {ddayLabel(d)}
                </span>
                <div className="min-w-0 flex-1">
                  <a
                    href={j.url}
                    target="_blank"
                    rel="noopener"
                    onClick={() =>
                      track("daejeon_jobs_action", {
                        action: "open",
                        emp: empOf(j),
                      })
                    }
                    className="block break-keep wrap-anywhere text-base font-semibold text-foreground underline-offset-2 hover:underline"
                  >
                    {j.title}
                  </a>
                  <p className="mt-0.5 text-sm text-foreground">
                    {j.org}
                    {why === "home" && home && (
                      <span className="ml-2 text-xs text-primary">
                        본사 {SIDO_BY_CODE[home].short} · 근무지{" "}
                        {j.sidos.length
                          ? j.sidos.map((s) => SIDO_BY_CODE[s].short).join("·")
                          : "공고 확인"}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {meta.join(" · ")}
                    {j.applyEnd ? ` · 마감 ${j.applyEnd}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      aria-pressed={want}
                      onClick={() => {
                        toggle("want", j.id);
                        track("daejeon_jobs_pick", { pick: "want" });
                      }}
                      className={`${btn} px-2 text-xs sm:text-sm ${want ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:bg-muted"}`}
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
                      className={`${btn} px-2 text-xs sm:text-sm ${can ? "border-primary bg-muted text-foreground" : "border-border text-foreground hover:bg-muted"}`}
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
                      title={`‘${j.kind}’ 공고를 다음부터 접어 둬요`}
                      className={`${btn} px-2 text-xs sm:text-sm border-border text-foreground hover:bg-muted`}
                    >
                      {isHidden ? "다시 보기" : "✕ 관심 없는"}
                    </button>
                    <button
                      type="button"
                      onClick={() => ics(j)}
                      disabled={!j.applyEnd}
                      className={`${btn} px-2 text-xs sm:text-sm border-transparent text-muted-foreground hover:bg-muted disabled:opacity-40`}
                    >
                      달력에
                    </button>
                    <button
                      type="button"
                      onClick={() => void share(j)}
                      className={`${btn} px-2 text-xs sm:text-sm border-transparent text-muted-foreground hover:bg-muted`}
                    >
                      {copied === j.id ? "복사했어요" : "보내기"}
                    </button>
                  </div>
                  {isHidden && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      ‘{j.kind}’ 종류를 접어 두었어요.
                    </p>
                  )}
                </div>
              </div>
            </li>,
          ];
          // 2026-12-19 OIYO 결 A2: 긴 목록은 20줄마다 인피드 광고 자리를 하나씩 둔다.
          if ((idx + 1) % 20 === 0 && idx + 1 < Math.min(shown, rows.length)) {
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
      {rows.length > shown && (
        <button
          type="button"
          onClick={() => setShown((n) => n + 60)}
          className={`${btn} w-full border-border text-foreground hover:bg-muted`}
        >
          더 보기 ({rows.length - shown}건 남음)
        </button>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm">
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
          onClick={() => setBig((b) => !b)}
          aria-pressed={big}
          className={`${btn} border-border text-foreground hover:bg-muted`}
        >
          {big ? "보통 글씨" : "큰 글씨"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className={`${btn} border-border text-foreground hover:bg-muted`}
        >
          인쇄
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
        <details className="border-t border-border pt-2 text-sm">
          <summary className="min-h-11 cursor-pointer content-center font-semibold text-foreground">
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
            하루 네 번 각 기관 누리집의 공개 목록을 읽어요. 잡알리오·나라일터는
            공고 상세에서 인원·근무분야를 더 읽어요. 기관 본사는 ALIO 기관
            공시의 소재지를 써요. 공고문은 원문으로 연결해요.
          </p>
        </details>
      )}
    </div>
  );
}
