// 실무 오피스 새 화면 (2026-12-14). "무슨 일로 오셨어요?" 한 줄에서 시작해 같은 사실을 세 가지 깊이로 보여요.
// 처음 온 사람: 창구(kr-desks) 순서·기한 / 일로 다루는 사람: 마감(biz-checklist)·바뀌는 값(annual-values)·대장 /
// 전문가: 실무 프로그램 구조(왼쪽 업무 메뉴 · 가운데 신고리스트 · 오른쪽 근거 찾기). 새 계산·새 기한 값 없음.
// 수임처 목록·메모는 이 브라우저(localStorage)에만 있어요. 전자신고·홈택스 연결·대리는 하지 않아요.
import { useEffect, useMemo, useState } from "react";
import { KR_DESKS, deskById, findDesks, type Desk } from "../../../lib/kr-desks-2026";
import { taxCalendar, type TaxProfile } from "../../../lib/biz-checklist";
import { DEPTHS, ENTRY_DESK_IDS, MEMO_FOOTER, WORKS, daysLeft, mattersCsv, memoText, sortMatters, stageCounts, workById, type Depth, type Matter, type MemoSource, type SortKey, type WorkId } from "../../../lib/office-desk-2026";
import { track } from "../viz/track";

type Link = { href: string; title: string };
type ValueRow = { label: string; year: number; nextYear: number; status: string; note: string };
type Found = MemoSource & { id: string };
type Props = { proTools: Link[]; values: ValueRow[]; asOf: string };

const DEPTH_KEY = "oiyo-office-depth";
const LIST_KEY = "oiyo-office-matters";
const STATUS: Record<string, { label: string; cls: string }> = {
  enacted: { label: "확정", cls: "bg-primary/10 text-primary" },
  announced: { label: "발표", cls: "bg-primary/10 text-primary" },
  proposal: { label: "정부안", cls: "bg-muted text-foreground" },
  "no-change": { label: "그대로", cls: "bg-muted text-muted-foreground" },
  unknown: { label: "미확인", cls: "border border-border text-muted-foreground" },
};
const read = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const write = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 저장 못 해도 화면은 그대로 */ } };
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const save = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const input = "min-h-11 w-full rounded-md border border-border bg-background px-3 text-base";
const card = "rounded-xl border border-border bg-card p-4";
const chip = "inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm hover:bg-muted";

export default function OfficeDesk({ proTools, values, asOf }: Props) {
  const [depth, setDepth] = useState<Depth>("easy");
  const [q, setQ] = useState("");
  const [deskId, setDeskId] = useState<string | null>(null);
  const [today, setToday] = useState(asOf);

  useEffect(() => {
    setToday(localToday());
    const h = decodeURIComponent(location.hash.slice(1));
    const fromHash = DEPTHS.find((d) => d.id === h)?.id;
    const d = fromHash ?? read<Depth>(DEPTH_KEY, "easy");
    if (DEPTHS.some((x) => x.id === d)) setDepth(d);
  }, []);
  const pickDepth = (d: Depth) => {
    setDepth(d); write(DEPTH_KEY, d);
    try { history.replaceState(null, "", `#${d}`); } catch { /* ignore */ }
    track("office_depth", { depth: d });
  };

  const found = useMemo(() => (q.trim() ? findDesks(q, undefined, 4) : []), [q]);
  const desk = deskId ? deskById(deskId) ?? null : found[0] ?? null;

  return (
    <div id="office-desk" className="scroll-mt-20 space-y-5">
      {/* 입구: 한 줄 입력 + 세 가지 깊이 */}
      <section className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <h2 className="text-2xl font-bold">무슨 일로 오셨어요?</h2>
        <label className="mt-3 block">
          <span className="sr-only">겪고 있는 일을 한 줄로 적어요</span>
          <input value={q} onChange={(e) => { setQ(e.target.value); setDeskId(null); }} placeholder="예: 월급이 밀렸어요" className={`${input} min-h-12`} inputMode="text" enterKeyHint="search" />
        </label>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ENTRY_DESK_IDS.map((id) => deskById(id)).filter(Boolean).map((d) => (
            <li key={d!.id}><button type="button" aria-pressed={desk?.id === d!.id} onClick={() => { setDeskId(d!.id); setQ(""); if (depth !== "easy") pickDepth("easy"); track("office_desk_pick", { desk: d!.id }, true); }} className={`${chip} ${desk?.id === d!.id ? "border-primary bg-primary/10" : ""}`}><span aria-hidden className="mr-1">{d!.icon}</span>{d!.title}</button></li>
          ))}
        </ul>
        <div role="tablist" aria-label="보는 깊이" className="mt-5 grid gap-2 sm:grid-cols-3">
          {DEPTHS.map((d) => (
            <button key={d.id} role="tab" type="button" aria-selected={depth === d.id} onClick={() => pickDepth(d.id)}
              className={`min-h-16 rounded-lg border px-4 py-2 text-left ${depth === d.id ? "border-primary bg-primary/10" : "border-border hover:bg-muted"}`}>
              <span className="block font-semibold">{d.label}</span>
              <span className="block text-xs text-muted-foreground">{d.sub}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">적은 말과 목록은 이 브라우저에만 있어요. 서버로 보내지 않아요.</p>
      </section>

      {depth === "easy" && <Easy q={q} found={found} desk={desk} pick={setDeskId} />}
      {depth === "work" && <Work today={today} proTools={proTools} values={values} />}
      {depth === "pro" && <Pro today={today} />}
    </div>
  );
}

/* ───────── 처음 온 사람 ───────── */
function Easy({ q, found, desk, pick }: { q: string; found: Desk[]; desk: Desk | null; pick: (id: string) => void }) {
  if (!desk) {
    return (
      <section className={card}>
        <h3 className="text-lg font-bold">{q.trim() ? "딱 맞는 창구를 못 찾았어요" : "일을 적거나 위에서 골라 보세요"}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{q.trim() ? "다른 말로 적어 보거나 아래에서 골라요. 찾지 못한 일은 지어내지 않아요." : "할 일의 순서, 기한, 혼자 할 수 있는 일과 맡길 일을 한 화면에 보여 드려요."}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {KR_DESKS.filter((d) => d.kind === "event").map((d) => (
            <li key={d.id}><button type="button" onClick={() => pick(d.id)} className="flex min-h-12 w-full items-center gap-2 rounded-lg border border-border px-3 text-left text-sm hover:bg-muted"><span aria-hidden>{d.icon}</span>{d.title}</button></li>
          ))}
        </ul>
        <p className="mt-3 text-sm">법으로 따져 볼 일이면 <a className="underline underline-offset-4" href="/ko/law-guide/">법령 길잡이</a>에서 질문 몇 개로 가려요.</p>
      </section>
    );
  }
  const dated = desk.steps.filter((s) => s.law);
  return (
    <section className="space-y-4">
      {found.length > 1 && (
        <ul className="flex flex-wrap gap-2" aria-label="비슷한 창구">
          {found.map((d) => <li key={d.id}><button type="button" aria-pressed={d.id === desk.id} onClick={() => pick(d.id)} className={`${chip} ${d.id === desk.id ? "border-primary bg-primary/10" : ""}`}>{d.icon} {d.title}</button></li>)}
        </ul>
      )}
      <div className={card}>
        <p className="text-sm text-muted-foreground">{desk.who}</p>
        <h3 className="mt-1 text-xl font-bold">{desk.icon} {desk.title}</h3>
        <ol className="mt-4 space-y-3">
          {desk.steps.map((s, i) => (
            <li key={i} className="grid gap-1 sm:grid-cols-4 sm:gap-3">
              <span className="text-sm font-semibold text-primary">{s.when}</span>
              <span className="text-sm leading-6 sm:col-span-3">{s.what}{s.law && <span className="ml-1 whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{s.law}</span>}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}>
          <h4 className="font-semibold">혼자 할 수 있는 일</h4>
          <p className="mt-2 text-sm leading-6">내 일을 내가 신고하고 신청하는 데에는 자격이 필요 없어요. 아래 도구로 숫자와 서류를 먼저 정리해요.</p>
          <ul className="mt-2 flex flex-wrap gap-2">{desk.tools.map((t) => <li key={t.href}><a href={t.href} className={chip}>{t.title}</a></li>)}</ul>
        </div>
        <div className={card}>
          <h4 className="font-semibold">물어보거나 맡길 일</h4>
          {desk.help.length > 0 && <p className="mt-2 text-sm leading-6"><b>무료 공식 창구:</b> {desk.help.join(" · ")}</p>}
          <p className="mt-2 text-sm leading-6">남에게 대신 맡길 때(대리)는 일마다 자격이 정해져 있어요. 누가 할 수 있는지는 <a className="underline underline-offset-4" href="/ko/pro-scope-kr/">업무 범위 지도</a>에서 조문과 함께 봐요.</p>
          {dated.length > 0 && <p className="mt-2 text-xs text-muted-foreground">근거로 적은 조문: {dated.map((s) => s.law).join(", ")}</p>}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">더 자세히: <a className="underline underline-offset-4" href={`/ko/life-event-navigator/#${desk.id}`}>이 일의 전체 안내</a> · <a className="underline underline-offset-4" href="/ko/law-guide/">법령 길잡이 18분야</a> · <a className="underline underline-offset-4" href="/ko/before-expert-visit/">전문가 상담 전 준비</a></p>
    </section>
  );
}

/* ───────── 일로 다루는 사람 ───────── */
function Work({ today, proTools, values }: { today: string; proTools: Link[]; values: ValueRow[] }) {
  const [p, setP] = useState<TaxProfile>({ entity: "indiv", vat: "general", employer: true });
  const events = useMemo(() => {
    const y = +today.slice(0, 4);
    return [...taxCalendar(y, p).events, ...taxCalendar(y + 1, p).events].filter((e) => e.due >= today).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 8);
  }, [today, p]);
  const seg = <K extends keyof TaxProfile>(key: K, opts: [TaxProfile[K], string][], label: string) => (
    <div role="group" aria-label={label} className="flex rounded-full border border-border p-0.5 text-sm">
      {opts.map(([v, t]) => <button key={String(v)} type="button" aria-pressed={p[key] === v} onClick={() => setP({ ...p, [key]: v })} className={`min-h-9 rounded-full px-3 ${p[key] === v ? "bg-primary text-primary-foreground" : ""}`}>{t}</button>)}
    </div>
  );
  const known = values.filter((v) => v.status !== "unknown");
  const unknown = values.filter((v) => v.status === "unknown");
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className={`${card} lg:col-span-2`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold">다가오는 마감</h3>
          <div className="flex flex-wrap gap-2">
            {seg("entity", [["indiv", "개인"], ["corp", "법인"]], "사업자 종류")}
            {seg("vat", [["general", "일반"], ["simple", "간이"], ["exempt", "면세"]], "부가세 유형")}
            {seg("employer", [[true, "직원 있음"], [false, "없음"]], "직원")}
          </div>
        </div>
        <div className="relative mt-3 overflow-x-auto">
          <table className="w-full min-w-xl text-sm">
            <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 pr-3 font-medium">기한</th><th className="py-2 pr-3 font-medium">남은 날</th><th className="py-2 pr-3 font-medium">할 일</th><th className="py-2 font-medium">근거</th></tr></thead>
            <tbody>
              {events.map((e) => { const d = daysLeft(today, e.due); return (
                <tr key={`${e.due}${e.title}`} className="border-b border-border/60 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap font-mono tabular-nums">{e.due}</td>
                  <td className={`py-2 pr-3 whitespace-nowrap tabular-nums ${d !== null && d <= 7 ? "font-bold text-destructive" : ""}`}>{d === 0 ? "오늘" : `D-${d}`}</td>
                  <td className="py-2 pr-3">{e.title}{e.due !== e.statutory && <span className="ml-1 text-xs text-muted-foreground">(법정 {e.statutory}, 다음 영업일)</span>}</td>
                  <td className="py-2 text-xs text-muted-foreground">{e.basis}</td>
                </tr>
              ); })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">12월 결산 기준이에요. 고객이 여럿이면 <a className="underline underline-offset-4" href="/ko/client-deadline-board/">고객별 신고 마감 보드</a>, 꼭 해야 하는 일 전체는 <a className="underline underline-offset-4" href="/ko/business-must-do-checklist/">사업자 필수 할 일</a>에서 봐요.</p>
      </div>

      <div className={card}>
        <h3 className="text-lg font-bold">내년에 바뀌는 값</h3>
        <p className="mt-1 text-xs text-muted-foreground">읽고 확인한 값만 상태를 적었어요. 미확인은 계산에 넣지 않았어요.</p>
        <ul className="mt-3 space-y-2">
          {known.map((v) => (
            <li key={v.label} className="text-sm">
              <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs ${STATUS[v.status]?.cls ?? ""}`}>{v.nextYear} {STATUS[v.status]?.label ?? v.status}</span>
              <b>{v.label}</b>
              <span className="block pl-1 text-xs leading-5 text-muted-foreground">{v.note}</span>
            </li>
          ))}
        </ul>
        {unknown.length > 0 && <details className="mt-3 text-sm"><summary className="min-h-11 cursor-pointer py-2">아직 확인하지 못한 값 {unknown.length}개</summary><ul className="list-disc pl-5 text-xs leading-6 text-muted-foreground">{unknown.map((v) => <li key={v.label}>{v.label}</li>)}</ul></details>}
      </div>

      <div className="space-y-4">
        <div className={card}>
          <h3 className="text-lg font-bold">고객·직원에게 받을 것</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            <li><a className={chip} href="/ko/client-document-request/">자료 요청 문자 만들기</a></li>
            <li><a className={chip} href="/ko/year-end-settlement-consult-prep/">연말정산 준비서</a></li>
            <li><a className={chip} href="/ko/consult-memo-builder/">상담 메모 만들기</a></li>
            <li><a className={chip} href="/ko/my-books-desk/">내 사업 자료 작업대</a></li>
          </ul>
        </div>
        <div className={card}>
          <h3 className="text-lg font-bold">대장과 실무 도구</h3>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {proTools.map((t) => <li key={t.href}><a href={t.href} className="flex min-h-11 items-center text-sm underline-offset-4 hover:underline">{t.title}</a></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────── 전문가: 업무 메뉴 · 신고리스트 · 근거 찾기 ───────── */
function Pro({ today }: { today: string }) {
  const [work, setWork] = useState<WorkId>("yearend");
  const [list, setList] = useState<Matter[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [stage, setStage] = useState<number | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "due", desc: false });
  const [draft, setDraft] = useState({ name: "", owner: "", heads: "", due: "" });

  useEffect(() => { setList(read<Matter[]>(LIST_KEY, []).filter((m) => m && typeof m.name === "string")); setLoaded(true); }, []);
  useEffect(() => { if (loaded) write(LIST_KEY, list); }, [list, loaded]);

  const w = workById(work);
  const counts = stageCounts(list, work);
  const rows = sortMatters(list.filter((m) => m.work === work && (stage === null || m.stage === stage)), sort.key, sort.desc);
  const patch = (id: string, v: Partial<Matter>) => setList((l) => l.map((m) => (m.id === id ? { ...m, ...v } : m)));
  const add = () => {
    const name = draft.name.trim();
    if (!name) return;
    setList((l) => [...l, { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, work, name, owner: draft.owner.trim(), heads: Math.max(0, Math.trunc(+draft.heads) || 0), stage: 0, due: draft.due, memo: "" }]);
    setDraft({ name: "", owner: "", heads: "", due: "" });
    track("office_matter_add", { work }, true);
  };
  const th = (key: SortKey, label: string) => (
    <th className="py-2 pr-3 font-medium" aria-sort={sort.key === key ? (sort.desc ? "descending" : "ascending") : "none"}>
      <button type="button" className="min-h-9 underline-offset-4 hover:underline" onClick={() => setSort({ key, desc: sort.key === key ? !sort.desc : false })}>{label}{sort.key === key ? (sort.desc ? " ▼" : " ▲") : ""}</button>
    </th>
  );
  const menu = "flex min-h-11 w-full items-center rounded-md px-3 text-left text-sm hover:bg-muted";

  return (
    <section className="grid gap-4 xl:relative xl:left-1/2 xl:w-screen xl:max-w-6xl xl:-translate-x-1/2 xl:grid-cols-12 2xl:max-w-7xl">
      {/* 왼쪽 업무 메뉴 */}
      <nav aria-label="업무 메뉴" className={`${card} p-2 xl:col-span-2 xl:self-start`}>
        <p className="px-3 pt-2 text-xs font-semibold text-muted-foreground">신고리스트</p>
        <ul className="flex flex-wrap gap-1 xl:block">
          {WORKS.map((x) => <li key={x.id}><button type="button" aria-current={work === x.id ? "page" : undefined} onClick={() => { setWork(x.id); setStage(null); }} className={`${menu} ${work === x.id ? "bg-primary/10 font-semibold text-primary" : ""}`}>{x.label}<span className="ml-auto pl-2 text-xs tabular-nums text-muted-foreground">{list.filter((m) => m.work === x.id).length || ""}</span></button></li>)}
        </ul>
        <p className="px-3 pt-3 text-xs font-semibold text-muted-foreground">근거</p>
        <ul className="flex flex-wrap gap-1 xl:block">
          <li><a className={menu} href="#office-basis">근거 찾기</a></li>
          <li><a className={menu} href="/ko/world-pro-scope-map/">나라별 범위</a></li>
          <li><a className={menu} href="/ko/law-guide/">법령 길잡이</a></li>
          <li><a className={menu} href="/ko/client-deadline-board/">마감 보드</a></li>
          <li><a className={menu} href="/ko/tax-advisor-toolkit/">실무 도구 모음</a></li>
        </ul>
      </nav>

      {/* 가운데 신고리스트 */}
      <div className="min-w-0 space-y-4 xl:col-span-7">
        <div className={card}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-bold">신고리스트 · {w.label}</h3>
            <p className="text-xs text-muted-foreground">오늘 {today} · 수임처 {list.filter((m) => m.work === work).length}곳</p>
          </div>
          <ol className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
            {counts.map((c, i) => (
              <li key={c.stage} className="bg-card">
                <button type="button" aria-pressed={stage === i} onClick={() => setStage(stage === i ? null : i)} className={`flex min-h-16 w-full flex-col justify-center px-3 py-2 text-left ${stage === i ? "bg-primary/10" : "hover:bg-muted"}`}>
                  <span className="text-xs text-muted-foreground">{i + 1}. {c.stage}</span>
                  <span className="text-xl font-bold tabular-nums">{c.clients}<span className="ml-1 text-xs font-normal text-muted-foreground">곳{c.heads ? ` · ${c.heads}건` : ""}</span></span>
                </button>
              </li>
            ))}
          </ol>

          <div className="relative mt-4 overflow-x-auto">
            <table className="w-full min-w-3xl text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">{th("name", "수임처")}{th("owner", "담당")}<th className="py-2 pr-3 font-medium">건수</th>{th("stage", "진행")}{th("due", "다음 기한")}<th className="py-2 pr-3 font-medium">메모</th><th className="py-2 font-medium"><span className="sr-only">지우기</span></th></tr></thead>
              <tbody>
                {rows.map((m) => { const d = daysLeft(today, m.due); return (
                  <tr key={m.id} className="border-b border-border/60">
                    <td className="py-1 pr-3 font-semibold whitespace-nowrap">{m.name}</td>
                    <td className="py-1 pr-3">{m.owner}</td>
                    <td className="py-1 pr-3 tabular-nums">{m.heads || ""}</td>
                    <td className="py-1 pr-3"><select aria-label={`${m.name} 진행 단계`} value={m.stage} onChange={(e) => patch(m.id, { stage: +e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-2 text-base">{w.stages.map((s, i) => <option key={s} value={i}>{i + 1}. {s}</option>)}</select></td>
                    <td className="py-1 pr-3 whitespace-nowrap"><input type="date" aria-label={`${m.name} 다음 기한`} value={m.due} onChange={(e) => patch(m.id, { due: e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-2 text-base" />{d !== null && <span className={`ml-2 text-xs tabular-nums ${d <= 7 ? "font-bold text-destructive" : "text-muted-foreground"}`}>{d < 0 ? `${-d}일 지남` : d === 0 ? "오늘" : `D-${d}`}</span>}</td>
                    <td className="py-1 pr-3"><input aria-label={`${m.name} 메모`} value={m.memo} onChange={(e) => patch(m.id, { memo: e.target.value })} className="min-h-11 w-full min-w-32 rounded-md border border-border bg-background px-2 text-base" /></td>
                    <td className="py-1"><button type="button" aria-label={`${m.name} 지우기`} onClick={() => setList((l) => l.filter((x) => x.id !== m.id))} className="min-h-11 min-w-11 text-muted-foreground hover:text-destructive">✕</button></td>
                  </tr>
                ); })}
                {rows.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-sm text-muted-foreground">{stage === null ? "아직 수임처가 없어요. 아래에서 더해요." : "이 단계에 있는 수임처가 없어요."}</td></tr>}
              </tbody>
            </table>
          </div>

          <form className="mt-3 grid gap-2 sm:grid-cols-6" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <input aria-label="수임처 이름" placeholder="수임처 이름" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={`${input} sm:col-span-2`} />
            <input aria-label="담당" placeholder="담당" value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })} className={input} />
            <input aria-label="건수" placeholder="건수" inputMode="numeric" value={draft.heads} onChange={(e) => setDraft({ ...draft, heads: e.target.value.replace(/\D/g, "") })} className={input} />
            <input aria-label="다음 기한" type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} className={input} />
            <button type="submit" className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">더하기</button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" disabled={!list.length} onClick={() => { save(`신고리스트-${today}.csv`, mattersCsv(list), "text/csv;charset=utf-8"); track("office_list_csv", { work }); }} className={`${chip} disabled:opacity-50`}>CSV로 내려받기</button>
            <span className="text-xs text-muted-foreground">목록은 이 브라우저에만 저장돼요. 주민등록번호 같은 개인정보는 적지 마세요.</span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className={card}><h4 className="font-semibold">묶음 계산</h4><ul className="mt-2 space-y-1 text-sm">{work === "yearend" ? <><li><a className="underline underline-offset-4" href="/ko/year-end-settlement-preview-2026/">연말정산 일정·계산 모음</a></li><li><a className="underline underline-offset-4" href="/ko/midyear-leaver-year-end-settlement/">중도퇴사자 정산</a></li></> : null}<li><a className="underline underline-offset-4" href="/ko/simplified-withholding-tax-calculator/">간이세액표 원천징수</a></li><li><a className="underline underline-offset-4" href="/ko/payroll-ledger-builder/">급여대장 만들기</a></li></ul></div>
          <div className={card}><h4 className="font-semibold">AI에 연결</h4><p className="mt-2 text-sm leading-6">같은 공식을 MCP로 불러요.</p><code className="mt-1 block break-all rounded bg-muted px-2 py-1 text-xs">https://api.oiyo.net/mcp</code><p className="mt-2 text-xs text-muted-foreground"><a className="underline underline-offset-4" href="/ko/tax-advisor-toolkit/">스킬 내려받기</a></p></div>
          <div className={card}><h4 className="font-semibold">여기서 하지 않는 일</h4><p className="mt-2 text-sm leading-6">전자신고, 홈택스 연결, 신고 대리는 하지 않아요. 신고서와 장부는 쓰시는 세무 프로그램에서 하고, 여기는 진행 관리와 근거 확인만 해요.</p></div>
        </div>
      </div>

      <Basis today={today} />
    </section>
  );
}

/* 오른쪽: 근거 찾기. 조문 풀이 사전(kr-expert-guide)에서만 찾아요. 답은 사람이 써요. */
function Basis({ today }: { today: string }) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [hits, setHits] = useState<Found[] | null>(null);
  const [cited, setCited] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const search = async () => {
    if (!q.trim()) return;
    setBusy(true);
    try {
      const lib = await import("../../../lib/kr-expert-guide-2026");
      setHits(lib.findStatutes(q, undefined, 8).map((s) => ({ id: s.id, law: s.law, article: s.article, title: s.title, plain: s.plain, url: lib.statuteUrl(s) })));
      setCited({});
      track("office_basis_search", { hit: "1" }, true);
    } finally { setBusy(false); }
  };
  const used = (hits ?? []).filter((h) => cited[h.id]);
  const rest = (hits ?? []).filter((h) => !cited[h.id]);
  const memo = () => memoText({ question: q, answer, cited: used, seen: rest, today });
  const item = (h: Found) => (
    <li key={h.id} className="rounded-lg border border-border p-3">
      <label className="flex min-h-11 items-start gap-2">
        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={!!cited[h.id]} onChange={(e) => setCited({ ...cited, [h.id]: e.target.checked })} />
        <span className="text-sm"><b>{h.law} {h.article}</b><span className="block text-xs text-muted-foreground">{h.title}</span></span>
      </label>
      <p className="mt-1 text-sm leading-6">{h.plain}</p>
      <a href={h.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-9 items-center text-xs underline underline-offset-4">국가법령정보센터에서 원문·연혁 보기</a>
    </li>
  );

  return (
    <aside id="office-basis" aria-label="근거 찾기" className={`${card} scroll-mt-20 xl:col-span-3 xl:self-start`}>
      <h3 className="text-lg font-bold">근거 찾기</h3>
      <form className="mt-2 space-y-2" onSubmit={(e) => { e.preventDefault(); void search(); }}>
        <textarea aria-label="질문" rows={2} value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 해고 구제신청 기한" className="w-full rounded-md border border-border bg-background px-3 py-2 text-base" />
        <button type="submit" disabled={busy || !q.trim()} className="min-h-11 w-full rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? "찾는 중" : "조문 찾기"}</button>
      </form>
      {hits === null && <p className="mt-3 text-xs leading-5 text-muted-foreground">조문 풀이 사전에서 낱말로 찾아요. AI가 답을 지어내지 않아요. 답에 쓸 조문을 체크하면 쓴 근거와 보기만 한 자료가 나뉘어요.</p>}
      {hits !== null && hits.length === 0 && <p className="mt-3 text-sm">사전에 맞는 조문이 없어요. 낱말을 바꿔 보거나 <a className="underline underline-offset-4" href="https://www.law.go.kr/" target="_blank" rel="noopener noreferrer">국가법령정보센터</a>에서 직접 찾아요.</p>}
      {hits !== null && hits.length > 0 && (<>
        <h4 className="mt-4 text-sm font-semibold">답에 쓴 근거 {used.length}건</h4>
        {used.length ? <ul className="mt-2 space-y-2">{used.map(item)}</ul> : <p className="mt-1 text-xs text-muted-foreground">아래에서 체크해 올려요.</p>}
        <h4 className="mt-4 text-sm font-semibold">답에 쓰지 않았지만 볼 자료 {rest.length}건</h4>
        <ul className="mt-2 space-y-2">{rest.map(item)}</ul>
        <label className="mt-4 block text-sm font-semibold">검토 의견<textarea rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-base font-normal" /></label>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => { save(`자문메모-${today}.txt`, memo(), "text/plain;charset=utf-8"); track("office_memo_save", { cited: String(used.length) }); }} className={chip}>자문 메모로 내보내기</button>
          <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(memo()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* 복사 못 하면 내려받기를 써요 */ } }} className={chip}>{copied ? "복사했어요" : "복사"}</button>
          <a className={chip} href="mailto:support@oiyo.net?subject=%EC%8B%A4%EB%AC%B4%20%EC%98%A4%ED%94%BC%EC%8A%A4%20%ED%8B%80%EB%A6%B0%20%EA%B3%B3">틀린 곳 알리기</a>
        </div>
      </>)}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">{MEMO_FOOTER}</p>
    </aside>
  );
}
