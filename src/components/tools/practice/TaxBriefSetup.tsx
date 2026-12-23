// 세금 알림 브리프 설정 (2026-12-23). 사업 형태 네 가지만 고르면 AI에 붙여 넣을 글이 나와요. 엔진: lib/tax-brief.ts.
import { useEffect, useMemo, useState } from "react";
import { BRIEF_APPS, BRIEF_MCP, briefPrompt, decodeProfile, encodeProfile, scheduleText, taxBrief, type BriefProfile } from "../../../lib/tax-brief";
import { localToday } from "../../../lib/tax-case-store";
import DeadlineChart from "../viz/DeadlineChart";
import { track } from "../viz/track";
import { copyText } from "./copyText";

const TOOL = { tool_id: "ai-tax-brief" };
const SAVE = "oiyo-tax-brief-code";
const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground";
const button = "min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted";
const START: BriefProfile = { entity: "indiv", vat: "general", employer: false };

export default function TaxBriefSetup() {
  const [p, setP] = useState<BriefProfile>(START);
  const [today, setToday] = useState("");
  const [watch, setWatch] = useState("");
  const [appId, setAppId] = useState(BRIEF_APPS[0].id);
  const [note, setNote] = useState("");
  useEffect(() => {
    setToday(localToday());
    try {
      const saved = localStorage.getItem(SAVE);
      if (saved) setP(decodeProfile(saved));
    } catch {
      /* 저장이 막혔거나 옛 코드면 기본값으로 시작해요 */
    }
  }, []);
  const change = (patch: Partial<BriefProfile>) => {
    const next = { ...p, ...patch };
    setP(next);
    setNote("");
    try {
      localStorage.setItem(SAVE, encodeProfile(next));
    } catch {
      /* 저장이 막힌 브라우저에서는 이번 화면에서만 써요 */
    }
  };
  const brief = useMemo(() => (today ? taxBrief(p, today) : null), [p, today]);
  const app = BRIEF_APPS.find((a) => a.id === appId)!;
  const prompt = briefPrompt(p, watch);
  const copy = async (text: string, ok: string, what: string) => {
    setNote((await copyText(text)) ? ok : "이 브라우저가 복사를 막았어요. 글을 길게 눌러 복사해 주세요.");
    track("brief_copy", { ...TOOL, what, app: appId }, true);
  };
  const rows = brief ? [...brief.due, ...brief.upcoming].slice(0, 5).map((t) => ({ id: `${t.due}-${t.title}`, label: t.title, due: t.due, daysLeft: t.daysLeft, cite: t.basis, note: t.note })) : [];

  return (
    <div className="space-y-6">
      <section aria-labelledby="tb-who" className="space-y-3">
        <h3 id="tb-who" className="text-base font-semibold text-foreground">1. 내 사업 고르기</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-foreground">사업 형태
            <select className={field} value={p.entity} onChange={(e) => change({ entity: e.target.value as BriefProfile["entity"] })}><option value="indiv">개인사업자</option><option value="corp">법인(12월 결산)</option></select>
          </label>
          <label className="text-sm font-semibold text-foreground">부가세
            <select className={field} value={p.vat} onChange={(e) => change({ vat: e.target.value as BriefProfile["vat"] })}><option value="general">일반과세</option><option value="simple">간이과세</option><option value="exempt">면세</option></select>
          </label>
          <label className="text-sm font-semibold text-foreground">직원이나 외주에게 돈을 주나요?
            <select className={field} value={p.employer ? "yes" : "no"} onChange={(e) => change(e.target.value === "yes" ? { employer: true } : { employer: false, halfYearWithholding: false, payday: undefined })}><option value="no">아니요</option><option value="yes">예</option></select>
          </label>
          {p.employer && (
            <label className="text-sm font-semibold text-foreground">월급날 (없으면 비워 두기)
              <input className={field} type="number" min={1} max={31} inputMode="numeric" value={p.payday ?? ""} onChange={(e) => { const n = Math.floor(Number(e.target.value)); change({ payday: n >= 1 && n <= 31 ? n : undefined }); }} />
            </label>
          )}
        </div>
        <div className="space-y-1">
          {p.employer && <label className="flex min-h-11 items-center gap-2 text-sm text-foreground"><input type="checkbox" className="h-5 w-5" checked={!!p.halfYearWithholding} onChange={(e) => change({ halfYearWithholding: e.target.checked })} />원천세를 반기마다 내요</label>}
          <label className="flex min-h-11 items-center gap-2 text-sm text-foreground"><input type="checkbox" className="h-5 w-5" checked={!!p.sincere} onChange={(e) => change({ sincere: e.target.checked })} />성실신고확인 대상이에요</label>
        </div>
      </section>

      {brief && (
        <section aria-labelledby="tb-now" className="space-y-3">
          <h3 id="tb-now" className="text-base font-semibold text-foreground">2. AI가 오늘 할 말</h3>
          <p className="text-sm leading-6 text-foreground">{brief.notify ? brief.headline : "오늘은 알릴 것이 없어서 AI가 말을 걸지 않아요."}{brief.nextAlertOn ? ` 다음 알림은 ${brief.nextAlertOn}이에요.` : ""}</p>
          {brief.values.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-foreground">{brief.values.map((v) => <li key={v.label}>{v.from}부터 {v.label} {v.value} <a className="text-xs text-muted-foreground underline" href={v.url} target="_blank" rel="noopener">{v.status}</a></li>)}</ul>}
          <DeadlineChart title="다가오는 마감" rows={rows} cap={60} />
          <p className="text-xs text-muted-foreground">마감 7일·3일·하루 전과 당일, 기준값이 바뀌기 7일 전과 바뀌는 날에만 알려요.</p>
        </section>
      )}

      <section aria-labelledby="tb-ai" className="space-y-3">
        <h3 id="tb-ai" className="text-base font-semibold text-foreground">3. 쓰는 AI에 붙이기</h3>
        <label className="block text-sm font-semibold text-foreground">어떤 AI를 쓰나요?
          <select className={field} value={appId} onChange={(e) => { setAppId(e.target.value); setNote(""); }}>{BRIEF_APPS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        </label>
        <p className="text-sm text-foreground">{app.status} · <a className="underline" href={app.source.url} target="_blank" rel="noopener">{app.source.label}</a></p>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-foreground">{app.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <label className="block text-sm font-semibold text-foreground">새 국세청 해석도 챙길 낱말 (선택)
          <input className={field} value={watch} maxLength={40} placeholder="예: 업무용승용차" onChange={(e) => setWatch(e.target.value)} />
        </label>
        <pre className="whitespace-pre-wrap break-words rounded-md border border-border bg-background p-3 font-sans text-sm leading-6 text-foreground">{prompt}</pre>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground" onClick={() => void copy(prompt, "부탁 글을 복사했어요. AI 대화창에 붙여 넣으세요.", "prompt")}>부탁 글 복사</button>
          <button type="button" className={button} onClick={() => void copy(BRIEF_MCP, "MCP 주소를 복사했어요.", "mcp")}>MCP 주소 복사</button>
          <button type="button" className={button} onClick={() => void copy(scheduleText(p, today || localToday()), "마감 일정표를 복사했어요.", "schedule")}>일정표 복사</button>
        </div>
        <p className="text-sm text-foreground" aria-live="polite">{note}</p>
      </section>
    </div>
  );
}
