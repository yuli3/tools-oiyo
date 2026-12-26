// "무엇을 하고 싶으세요?" 길잡이 (2026-12-16). 실무 오피스 입구이자 업무 범위 지도의 첫 화면이에요.
// 하고 싶은 것(맡기기·돈 벌기·직접 하기) × 일 × 나라를 고르면 지도 한 칸에서 답을 만들어요. 답 문장은 src/lib/scope-guide.ts.
import { useEffect, useState, type CSSProperties } from "react";
import { AFTER_HIRE_WHY, CHANNEL_KIND, COUNTRIES, COUNTRY_LINKS, SCOPE_AS_OF, STATUS_LABEL, TASKS, filledCount, statusOf, totalCells, type CountryId, type Status, type TaskId } from "../../../data/world-pro-scope";
import { INTENTS, allCells, guideAnswer, josa, statusCounts, type Intent } from "../../../lib/scope-guide";
import { track } from "../viz/track";

const ORDER: (Status | "none")[] = ["licensed", "partial", "open", "half", "none"];
export const SWATCH: Record<Status | "none", string> = {
  licensed: "bg-primary",
  partial: "bg-primary/55",
  open: "bg-primary/25",
  half: "bg-muted-foreground/35",
  none: "bg-muted",
};
const KEY = "oiyo-scope-guide";
const pick = (on: boolean) =>
  "min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-colors " +
  (on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted");
const sw = (s: Status | "none") => <span aria-hidden="true" className={"inline-block size-4 shrink-0 rounded border border-border " + SWATCH[s]} />;

function Bar({ label, cells, n }: { label: string; cells: (Status | "none")[]; n: number }) {
  const filled = cells.filter((s) => s !== "none").length;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-28 shrink-0 truncate">{label}</span>
      <div className="flex h-4 min-w-0 flex-1 overflow-hidden rounded bg-muted" role="img" aria-label={`${label} ${filled}/${n}`}>
        {ORDER.slice(0, 4).map((s) => {
          const k = cells.filter((x) => x === s).length;
          return k ? <i key={s} className={"block h-full w-(--w) " + SWATCH[s]} style={{ "--w": `${(k / n) * 100}%` } as CSSProperties} /> : null;
        })}
      </div>
      <b className="w-12 shrink-0 text-right font-semibold tabular-nums">{filled}/{n}</b>
    </div>
  );
}

export default function ScopeGuide({ initialCountry = "kr", selfHref }: { initialCountry?: CountryId; selfHref?: string }) {
  const [intent, setIntent] = useState<Intent>("hire");
  const [task, setTask] = useState<TaskId>("taxFiling");
  const [country, setCountry] = useState<CountryId>(initialCountry);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (v && INTENTS.some((x) => x.id === v.i) && TASKS.some((x) => x.id === v.t) && COUNTRIES.some((x) => x.id === v.c)) { setIntent(v.i); setTask(v.t); setCountry(v.c); }
    } catch { /* 저장 못 해도 기본값으로 */ }
  }, []);
  const choose = (i: Intent, t: TaskId, c: CountryId) => {
    setIntent(i); setTask(t); setCountry(c);
    try { localStorage.setItem(KEY, JSON.stringify({ i, t, c })); } catch { /* ignore */ }
    track("scope_guide_pick", { intent: i, task: t, country: c }, true);
  };
  const a = guideAnswer(intent, country, task);
  const cName = COUNTRIES.find((x) => x.id === country)!.name;
  const tName = TASKS.find((x) => x.id === task)!.name;
  const links = COUNTRY_LINKS[country];
  const n = statusCounts(allCells());
  const filled = filledCount();

  return (
    <div className="space-y-8">
      <section aria-labelledby="sg-title" className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <h2 id="sg-title" className="text-2xl font-bold">무엇을 하고 싶으세요?</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">하고 싶은 것, 일, 나라를 고르면 주요 {COUNTRIES.length}개 나라의 법령 원문에서 읽은 내용으로 답해요.</p>
        {[
          { id: "sg-i", label: "하고 싶은 것", items: INTENTS.map((x) => [x.id, x.label] as const), cur: intent, on: (v: string) => choose(v as Intent, task, country) },
          { id: "sg-t", label: "일", items: TASKS.map((x) => [x.id, x.name] as const), cur: task, on: (v: string) => choose(intent, v as TaskId, country) },
          { id: "sg-c", label: "나라", items: COUNTRIES.map((x) => [x.id, x.name] as const), cur: country, on: (v: string) => choose(intent, task, v as CountryId) },
        ].map((g) => (
          <div key={g.id} role="group" aria-labelledby={g.id} className="mt-4">
            <p id={g.id} className="text-sm font-semibold text-muted-foreground">{g.label}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {g.items.map(([id, label]) => (
                <button key={id} type="button" aria-pressed={g.cur === id} className={pick(g.cur === id)} onClick={() => g.on(id)}>{label}</button>
              ))}
            </div>
          </div>
        ))}

        <div aria-live="polite" className="mt-6 border-t-2 border-primary bg-muted/40 px-4 py-5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">{sw(a.status)}{a.statusLabel}</p>
          <h3 className="mt-1 text-xl font-bold leading-snug">{a.title}</h3>
          {a.whoLabel && a.who.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-muted-foreground">{a.whoLabel}</p>
              <ul className="mt-1 flex flex-wrap gap-2">{a.who.map((w) => <li key={w} className="break-words rounded-md border border-border px-2 py-1 text-sm">{w}</li>)}</ul>
            </div>
          )}
          <p className="mt-3 leading-7">{a.body}</p>
          {a.caution && <p className="mt-2 text-sm leading-6">{a.caution}</p>}
          {a.selfHelp.length > 0 && (
            <ul className="mt-3 divide-y divide-border border-t border-border">
              {a.selfHelp.map((r) => (
                <li key={r.url} className="py-3">
                  <a className="font-semibold text-primary underline underline-offset-4 break-words" href={r.url} target="_blank" rel="noopener noreferrer"
                    onClick={() => track("scope_self_open", { country, task, by: r.by })}>{r.name}</a>
                  <span className="text-sm text-muted-foreground"> · {r.by}{r.free ? " · 무료" : ""}</span>
                  {r.fee && <p className="mt-1 text-sm font-semibold">공식 수수료: {r.fee} <span className="font-normal text-muted-foreground">({r.checked} 공식 누리집에서 읽음)</span></p>}
                  <p className="mt-1 text-sm leading-6">{r.what}</p>
                  {r.lookalike && <p className="mt-1 break-words text-xs leading-5 text-muted-foreground">주소가 공식 누리집과 같은지 꼭 확인하세요. <a className="underline underline-offset-4" href={r.lookalike.url} target="_blank" rel="noopener noreferrer">{r.lookalike.label}</a></p>}
                  {r.channels && r.channels.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm">
                      {r.channels.map((ch) => (
                        <li key={ch.label} className="break-words">
                          <span className="text-muted-foreground">{CHANNEL_KIND[ch.kind]} · </span>
                          {ch.url ? <a className="text-primary underline underline-offset-4" href={ch.url} target="_blank" rel="noopener noreferrer">{ch.label}</a> : <span>{ch.label}</span>}
                          {ch.note && <span className="text-muted-foreground"> ({ch.note})</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
          {a.registers.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-muted-foreground">진짜 등록자인지 확인하는 공식 명부</p>
              <ul className="mt-1 space-y-1">
                {a.registers.map((r) => (
                  <li key={r.url} className="break-words text-sm">
                    <a className="font-semibold text-primary underline underline-offset-4" href={r.url} target="_blank" rel="noopener noreferrer"
                      onClick={() => track("scope_register_open", { country, task, by: r.by })}>{r.name}</a>
                    <span className="text-muted-foreground"> · {r.by}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {a.boundary.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-muted-foreground">법원이 그은 선</p>
              <ul className="mt-1 divide-y divide-border border-t border-border">
                {a.boundary.map((b) => (
                  <li key={b.caseNo} className="py-3 text-sm">
                    <a className="font-semibold text-primary underline underline-offset-4" href={b.url} target="_blank" rel="noopener noreferrer"
                      onClick={() => track("scope_boundary_open", { country, task, case: b.caseNo })}>{b.court} {b.date} {b.caseNo}</a>
                    <p className="mt-1 leading-6">{b.ko}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {a.afterHire.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-muted-foreground">맡긴 뒤 문제가 생기면</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">한국소비자원에 들어온 법률서비스 피해 구제 신청은 사건 방치, 상담과 다른 계약, 보수 다툼이 많았어요 (<a className="underline underline-offset-4" href={AFTER_HIRE_WHY.url} target="_blank" rel="noopener noreferrer">법률신문 보도</a>). 계약 전에 착수금·성공보수·환불 조건을 글로 받아 두세요.</p>
              <ul className="mt-2 divide-y divide-border border-t border-border">
                {a.afterHire.map((r) => (
                  <li key={r.url + r.name} className="py-3">
                    <a className="font-semibold text-primary underline underline-offset-4 break-words" href={r.url} target="_blank" rel="noopener noreferrer"
                      onClick={() => track("scope_after_open", { country, task, by: r.by })}>{r.name}</a>
                    <span className="text-sm text-muted-foreground"> · {r.by}</span>
                    <p className="mt-1 text-sm leading-6">{r.what}</p>
                    {r.channels && r.channels.length > 0 && (
                      <ul className="mt-2 space-y-1 text-sm">
                        {r.channels.map((ch) => (
                          <li key={ch.label} className="break-words">
                            <span className="text-muted-foreground">{CHANNEL_KIND[ch.kind]} · </span>
                            {ch.url ? <a className="text-primary underline underline-offset-4" href={ch.url} target="_blank" rel="noopener noreferrer">{ch.label}</a> : <span>{ch.label}</span>}
                            {ch.note && <span className="text-muted-foreground"> ({ch.note})</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {intent === "self" && country === "kr" && selfHref && (
            <p className="mt-2 text-sm"><a className="font-semibold text-primary underline underline-offset-4" href={selfHref}>한국은 할 일 순서와 무료 상담처 길잡이에서 이어서 볼 수 있어요</a></p>
          )}
          {a.cite && <p className="mt-3 break-words text-xs text-muted-foreground">근거: {a.cite}</p>}
          {a.sources.length > 0 && (
            <p className="mt-1 break-words text-xs text-muted-foreground">원문:{" "}
              {a.sources.map((src, i) => (
                <span key={src.url + i}>{i > 0 && " · "}<a className="text-primary underline underline-offset-4" href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a></span>
              ))}
            </p>
          )}
          {a.gap && <p className="mt-1 text-xs text-muted-foreground">못 읽은 부분: {a.gap}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-semibold hover:bg-muted" href={`/ko/pro-scope-${country}/`}>{cName}의 일 {TASKS.length}가지 보기</a>
            {links.map((l) => <a key={l.href} className="flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-semibold hover:bg-muted" href={l.href}>{l.label}</a>)}
          </div>
          <p className="mt-5 text-sm font-semibold text-muted-foreground">다른 나라에서 {josa(tName, "은", "는")}</p>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {COUNTRIES.map((c) => {
              const s = statusOf(c.id, task);
              return (
                <li key={c.id}>
                  <button type="button" aria-current={c.id === country} onClick={() => choose(intent, task, c.id)}
                    className={"flex min-h-11 w-full items-center gap-2 rounded-md border px-2 text-left text-sm hover:bg-muted " + (c.id === country ? "border-primary ring-2 ring-primary" : "border-border")}>
                    {sw(s)}<span className="font-semibold">{c.name}</span><span className="text-xs text-muted-foreground">{STATUS_LABEL[s]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="sg-fill">
        <h2 id="sg-fill" className="text-lg font-bold">{totalCells}칸 중 {filled}칸을 원문으로 확인했어요</h2>
        <p className="mt-1 text-sm text-muted-foreground">기준일 {SCOPE_AS_OF}. 읽지 못한 칸은 지어내지 않고 미확인으로 둬요.</p>
        <div className="mt-3 flex h-4 overflow-hidden rounded bg-muted" aria-hidden="true">
          {ORDER.slice(0, 4).map((s) => <i key={s} className={"block h-full w-(--w) " + SWATCH[s]} style={{ "--w": `${(n[s] / totalCells) * 100}%` } as CSSProperties} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {ORDER.map((s) => <li key={s} className="flex items-center gap-1.5">{sw(s)}{STATUS_LABEL[s]} <b className="tabular-nums">{n[s]}</b></li>)}
        </ul>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">나라별</h3>
            {COUNTRIES.map((c) => ({ c, cells: TASKS.map((t) => statusOf(c.id, t.id)) }))
              .sort((x, y) => filledCount(y.c.id) - filledCount(x.c.id))
              .map(({ c, cells }) => <Bar key={c.id} label={c.name} cells={cells} n={TASKS.length} />)}
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">일별</h3>
            {TASKS.map((t) => ({ t, cells: COUNTRIES.map((c) => statusOf(c.id, t.id)) }))
              .sort((x, y) => y.cells.filter((s) => s !== "none").length - x.cells.filter((s) => s !== "none").length)
              .map(({ t, cells }) => <Bar key={t.id} label={t.name} cells={cells} n={COUNTRIES.length} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
