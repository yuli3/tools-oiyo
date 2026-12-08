// 주요 나라 전문가 업무 범위 지도 (2026-12-08). 넓은 화면은 일 × 나라 표, 좁은 화면은 나라 하나를 골라 세로 목록으로 봐요.
// 데이터: src/data/world-pro-scope.ts (읽지 못한 칸은 "미확인")
import { useState } from "react";
import { CELLS, COUNTRIES, COUNTRY_LINKS, FROM_LABEL, STATUS_LABEL, TASKS, filledCount, statusOf, type CountryId, type Status, type TaskId } from "../../../data/world-pro-scope";

const MARK: Record<Status | "none", string> = { licensed: "●", partial: "▲", open: "○", half: "△", none: "?" };
const TONE: Record<Status | "none", string> = {
  licensed: "bg-primary/25 text-foreground",
  partial: "bg-primary/10 text-foreground",
  open: "bg-secondary text-secondary-foreground",
  half: "bg-muted text-foreground",
  none: "bg-background text-muted-foreground",
};
const chip = (on: boolean) =>
  "min-h-11 rounded-md border px-3 py-2 text-sm font-semibold transition-colors " +
  (on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted");
const ORDER: (Status | "none")[] = ["licensed", "partial", "open", "half", "none"];

export default function WorldScopeMap({ initial = "kr" }: { initial?: CountryId }) {
  const [country, setCountry] = useState<CountryId>(initial);
  const [task, setTask] = useState<TaskId | null>(null);
  const c = COUNTRIES.find((x) => x.id === country)!;
  const links = COUNTRY_LINKS[country];
  const pick = (cid: CountryId, tid: TaskId) => {
    setCountry(cid);
    setTask(tid);
  };

  return (
    <div className="space-y-6">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="칸 표시 뜻">
        {ORDER.map((s) => (
          <li key={s} className="flex items-center gap-1">
            <span className={"inline-flex size-6 items-center justify-center rounded border border-border font-semibold " + TONE[s]} aria-hidden="true">{MARK[s]}</span>
            {STATUS_LABEL[s]}
          </li>
        ))}
      </ul>

      <section aria-labelledby="wsm-grid" className="hidden space-y-2 md:block">
        <h3 id="wsm-grid" className="text-sm font-semibold text-foreground">일 × 나라 (칸을 누르면 아래에 근거가 나와요)</h3>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-muted">
                <th scope="col" className="p-2 text-left font-semibold text-foreground">일</th>
                {COUNTRIES.map((x) => (
                  <th key={x.id} scope="col" className="p-1 text-center font-semibold text-foreground">
                    <button type="button" className="min-h-11 min-w-11 underline-offset-4 hover:underline" onClick={() => { setCountry(x.id); setTask(null); }}>{x.name}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TASKS.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <th scope="row" className="p-2 text-left font-semibold text-foreground">{t.name}</th>
                  {COUNTRIES.map((x) => {
                    const s = statusOf(x.id, t.id);
                    const on = country === x.id && task === t.id;
                    return (
                      <td key={x.id} className="p-1 text-center">
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${x.name} ${t.name}: ${STATUS_LABEL[s]}`}
                          onClick={() => pick(x.id, t.id)}
                          className={"min-h-11 w-full min-w-11 rounded font-semibold " + TONE[s] + (on ? " ring-2 ring-primary" : "")}
                        >
                          {MARK[s]}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <fieldset>
        <legend className="text-sm font-medium text-muted-foreground">나라</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {COUNTRIES.map((x) => (
            <button key={x.id} type="button" className={chip(country === x.id)} aria-pressed={country === x.id} onClick={() => { setCountry(x.id); setTask(null); }}>{x.name}</button>
          ))}
        </div>
      </fieldset>

      <section aria-live="polite" className="space-y-3">
        <h3 className="text-base font-bold text-foreground">{c.name}: 확인한 칸 {filledCount(country)}개 / {TASKS.length}개</h3>
        <ul className="space-y-2">
          {TASKS.filter((t) => !task || t.id === task).map((t) => {
            const x = CELLS[country][t.id];
            const s = statusOf(country, t.id);
            return (
              <li key={t.id} className="rounded-md border border-border bg-background p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={"inline-flex size-6 items-center justify-center rounded border border-border text-xs font-semibold " + TONE[s]} aria-hidden="true">{MARK[s]}</span>
                  <span className="text-sm font-semibold text-foreground">{t.name}</span>
                  <span className="text-xs text-muted-foreground">{STATUS_LABEL[s]}</span>
                </div>
                {x ? (
                  <div className="mt-2 space-y-1 text-sm leading-6">
                    {x.who.length > 0 && <p className="break-words font-medium text-foreground">{x.who.join(" · ")}</p>}
                    <p className="text-muted-foreground">{x.ko}</p>
                    <p className="break-words text-xs text-muted-foreground">근거: {x.cite} ({FROM_LABEL[x.from]})</p>
                    {x.gap && <p className="text-xs text-muted-foreground">남은 부분: {x.gap}</p>}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">아직 법령 원문을 읽지 못했어요. 읽기 전에는 적지 않아요.</p>
                )}
              </li>
            );
          })}
        </ul>
        {task && (
          <button type="button" className={chip(false)} onClick={() => setTask(null)}>{c.name}의 일 {TASKS.length}개 모두 보기</button>
        )}
        <div className="flex flex-wrap gap-2">
          <a className="flex min-h-11 items-center rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-muted" href={`/ko/pro-scope-${country}/`}>{c.name} 쪽 따로 보기</a>
          {links.map((l) => (
            <a key={l.href} className="flex min-h-11 items-center rounded-md border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-muted" href={l.href}>{l.label}</a>
          ))}
        </div>
      </section>
    </div>
  );
}
