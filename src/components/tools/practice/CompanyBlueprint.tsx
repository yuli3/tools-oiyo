// AI 회사 설계도 (2026-12-22). 세운: "대시보드, 데이터베이스, AI native 회사 같은 구조도 각자 쓰는 AI에서 생성하기 쉽게."
// 2026-12-22 세운: "사장님 하실 일은 간단히, 나머지는 우리가. 설명은 원할 때 자세히. 도표·흐름도·달력·차트, 경영 기법."
// 고르기 두 줄 → 사장님·AI 비서·데이터베이스 한 그림 → 복사 단추 하나 → 그림 네 장(흐름·달력·숫자·경영) → 나머지는 접기.
// 한 흐름, 카드 한 겹. 내용: lib/company-blueprint.ts (Claude 스킬·MCP와 같은 코드). 고른 것은 서버로 보내지 않아요.
import { useMemo, useState } from "react";
import { BLUEPRINT_AS_OF, BUILDS, GATES, LADDER, TABLES, TARGETS, buildBlueprint, type Build, type Target } from "../../../lib/company-blueprint";
import { INDUSTRIES, PAINS, SIZES, rankUseCases, type Industry, type Pain, type Size } from "../../../lib/shop-ai-helper";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { AccessMatrix, DashboardMock, LadderSteps, OrgChart, TableMap } from "./BlueprintViz";
import { FlowLanes, MethodDesk, WorkCalendar } from "./OwnerDesk";

const options = <T extends string>(o: Record<T, { label: string }>) => (Object.keys(o) as T[]).map((value) => ({ value, label: o[value].label }));
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function MultiChips<T extends string>({ legend, values, opts, onToggle }: { legend: string; values: T[]; opts: { value: T; label: string }[]; onToggle: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-muted-foreground">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opts.map((o) => {
          const on = values.includes(o.value);
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => onToggle(o.value)}
              className={"motion-press min-h-11 rounded-md border px-3 text-sm font-semibold " + (on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted")}>
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type View = "flow" | "calendar" | "numbers" | "method";
const VIEWS: { id: View; label: string }[] = [
  { id: "flow", label: "흐름" },
  { id: "calendar", label: "달력" },
  { id: "numbers", label: "숫자" },
  { id: "method", label: "경영" },
];

function Pick<T extends string>({ label, value, opts, onChange }: { label: string; value: T; opts: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="text-sm font-medium text-muted-foreground">{label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground">
        {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** 눌렀을 때만 펼치는 설명 */
const More = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details>
    <summary className="flex min-h-12 cursor-pointer items-center text-base font-semibold text-foreground">{title}</summary>
    <div className="space-y-4 pb-5">{children}</div>
  </details>
);

export default function CompanyBlueprint() {
  const [industry, setIndustry] = useState<Industry>("food");
  const [size, setSize] = useState<Size>("small");
  const [pains, setPains] = useState<Pain[]>(["money", "stock", "review"]);
  const [builds, setBuilds] = useState<Build[]>(["db", "dashboard", "org"]);
  const [target, setTarget] = useState<Target>("sheets");
  const [shopName, setShopName] = useState("");
  const [view, setView] = useState<View>("flow");
  const [from, setFrom] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const bp = useMemo(
    () => buildBlueprint({ industry, size, pains, channels: ["store"], level: "some", budget: "free", builds, target, shopName, from }),
    [industry, size, pains, builds, target, shopName, from],
  );

  const copy = async (key: string, text: string) => {
    const ok = await copyText(text);
    setCopyFailed(!ok);
    setCopied(ok ? key : null);
    if (!ok) return;
    setTimeout(() => setCopied(null), 1500);
    track("blueprint_copy", { tool_id: "ai-company-blueprint", what: key, target }, true);
  };
  const download = async () => {
    const { strToU8, zipSync } = await import("fflate");
    const entries: Record<string, Uint8Array> = {};
    for (const f of bp.files) entries[`AI-회사-설계도/${f.path}`] = strToU8((f.path.endsWith(".csv") ? "\uFEFF" : "") + f.content);
    const blob = new Blob([zipSync(entries, { level: 6 }) as BlobPart], { type: "application/zip" });
    saveBlob(blob, `ai-company-blueprint-${target}.zip`);
    track("blueprint_download", { tool_id: "ai-company-blueprint", industry, size, target, builds: bp.builds.join(",") }, true);
  };

  const ranked = useMemo(() => rankUseCases({ industry, size, pains, channels: ["store"], level: "some", budget: "free" }), [industry, size, pains]);
  const show = (v: View) => {
    setView(v);
    track("blueprint_view", { tool_id: "ai-company-blueprint", view: v }, true);
  };
  const trio = [
    { who: "사장님", what: "결정만", tone: "bg-primary text-primary-foreground" },
    { who: "AI 비서", what: bp.flows.length ? `업무 ${bp.flows.length}가지` : "정리·요약", tone: "bg-primary/10 text-foreground" },
    { who: "데이터베이스", what: `표 ${bp.tables.length}개`, tone: "bg-muted text-foreground" },
  ];
  const btn = "min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted";

  return (
    <div className="space-y-8">
      <section aria-label="가게 고르기" className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Pick label="하는 일" value={industry} opts={options(INDUSTRIES)} onChange={setIndustry} />
          <Pick label="일하는 사람" value={size} opts={options(SIZES)} onChange={setSize} />
        </div>
        <MultiChips legend="덜고 싶은 일" values={pains} opts={options(PAINS)} onToggle={(p) => setPains(toggle(pains, p))} />
      </section>

      <section aria-label="맡기기" className="space-y-4">
        <ol className="grid grid-cols-3 gap-6 text-center break-keep" aria-live="polite">
          {trio.map((t, i) => (
            <li key={t.who} className={"relative flex h-20 flex-col items-center justify-center rounded-md px-1 " + t.tone}>
              <strong className="text-sm">{t.who}</strong>
              <span className="mt-1 text-sm">{t.what}</span>
              {i < 2 && <svg viewBox="0 0 20 12" aria-hidden="true" className="absolute top-1/2 -right-6 h-3 w-6 -translate-y-1/2 fill-none stroke-muted-foreground" strokeWidth="1.5"><path d="M3 6h14M6 3L3 6l3 3M14 3l3 3-3 3" /></svg>}
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => void copy("prompt", bp.prompt)} className="min-h-14 w-full rounded-md bg-primary px-4 text-base font-semibold text-primary-foreground">{copied === "prompt" ? "복사했어요. 쓰는 AI에 붙여 넣으세요" : "AI 비서에게 맡길 문장 복사"}</button>
            {copyFailed && <p role="alert" className="text-center text-sm font-semibold text-foreground">이 브라우저가 복사를 막았어요. 아래 「맡길 문장 보기」에서 글을 길게 눌러 복사해 주세요.</p>}
        <p className="text-center text-sm text-muted-foreground">ChatGPT·Claude·Gemini에 붙여 넣으면 끝. 만들기는 AI가 해요.</p>
      </section>

      <section aria-label="미리 보기" className="space-y-5">
        <div className="grid grid-cols-4 border-b border-border">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => show(v.id)}
              className={"min-h-12 border-b-2 text-base font-semibold " + (view === v.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{v.label}</button>
          ))}
        </div>
        {view === "flow" && (bp.flows.length ? <FlowLanes flows={bp.flows} /> : <p className="text-sm text-muted-foreground">아래 「더 맞추기」에서 AI 직원 구조를 켜면 보여요.</p>)}
        {view === "calendar" && <WorkCalendar flows={bp.flows} employer={size !== "solo"} />}
        {view === "numbers" && <DashboardMock kpis={bp.dashboard.kpis} hasSales={bp.dashboard.charts.some((c) => c.id === "weekly-sales")} />}
        {view === "method" && <MethodDesk ranked={ranked} copied={copied === "method"} onCopy={(m) => void copy("method", `${m.ask}\n읽을 표: ${m.tables.map((t) => TABLES[t].label).join(", ")}${m.needs ? `\n표에 없는 것(${m.needs})은 먼저 물어봐.` : ""}\n그림으로 먼저 보여 주고, 설명은 내가 물을 때만 해 줘.`)} />}
      </section>

      <section aria-label="자세히" className="divide-y divide-border border-y border-border">
        <More title="더 맞추기">
          <ChoiceChips legend="어디에 만들까요?" value={target} options={options(TARGETS)} onChange={setTarget} />
          <MultiChips legend="무엇을 만들까요?" values={builds} opts={options(BUILDS)} onToggle={(b) => setBuilds(toggle(builds, b))} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-muted-foreground">가게 이름 (선택)
              <input value={shopName} onChange={(e) => setShopName(e.target.value)} maxLength={40} placeholder="예: 골목 국수집" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
            </label>
            {bp.builds.includes("move") && (
              <label className="text-sm font-medium text-muted-foreground">지금 쓰는 것 (선택)
                <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={40} placeholder="예: 엑셀 장부, 예약 앱" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
              </label>
            )}
          </div>
        </More>

        {bp.org.length > 0 && (
          <More title="AI 직원과 승인선">
            <OrgChart org={bp.org} gates={GATES} />
            <AccessMatrix org={bp.org} tables={bp.tables} />
            <LadderSteps steps={LADDER} />
            <p className="text-xs text-muted-foreground">여러 AI를 함께 굴리는 규칙은 공개 스타터 <a className="underline" href="https://github.com/yuli3/ai-native-company-os" target="_blank" rel="noopener noreferrer">AI-Native Company OS</a>에 있어요.</p>
          </More>
        )}

        <More title={`데이터베이스 표 ${bp.tables.length}개`}>
          {bp.tables.flatMap((t) => t.fields.filter((fl) => fl.ref)).length >= 2 && <TableMap tables={bp.tables} />}
          <dl className="space-y-3">
            {bp.tables.map((t) => (
              <div key={t.id} className="sm:grid sm:grid-cols-4 sm:gap-4">
                <dt className="text-sm font-semibold text-foreground">{t.label}</dt>
                <dd className="mt-1 flex flex-wrap gap-1 text-xs sm:col-span-3 sm:mt-0">
                  {t.fields.map((fl) => <span key={fl.key} className={"rounded-full px-2 py-1 " + (fl.ref ? "bg-primary/10 text-foreground" : "bg-muted text-foreground")}>{fl.label}{fl.ref ? ` → ${TABLES[fl.ref].label}` : ""}{fl.personal ? " (개인정보)" : ""}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </More>

        {bp.move && (
          <More title="쓰던 것에서 옮겨 오기">
            <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-foreground">{bp.move.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <button type="button" onClick={() => void copy("move", bp.move!.prompt)} className={btn}>{copied === "move" ? "복사했어요" : "옮기기 문장 복사"}</button>
          </More>
        )}

        <More title="맡길 문장 보기 · 파일로 받기">
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 font-sans text-xs leading-5 text-foreground">{bp.prompt}</pre>
          <button type="button" onClick={() => void download()} className={btn}>설계도 꾸러미(zip)</button>
        </More>

        <More title="스킬·MCP·API로 쓰기">
          <ul className="space-y-2 text-sm leading-6">
            <li><strong className="text-foreground">Claude 스킬</strong> <a className="underline" href="/downloads/oiyo-ai-company-builder-skill.zip" download>내려받기</a></li>
            <li><strong className="text-foreground">MCP</strong> <code className="break-all text-foreground">https://api.oiyo.net/mcp</code> <span className="block text-xs text-muted-foreground">plan_shop_ai_adoption, build_ai_company_blueprint</span></li>
            <li><strong className="text-foreground">API</strong> <a className="underline" href="https://api.oiyo.net/docs">api.oiyo.net/docs</a></li>
          </ul>
        </More>

        <More title="알아 둘 점">
          <p className="text-sm leading-6 text-muted-foreground">
            이 화면은 설계도와 문장을 만들어요. 계정을 연결하거나 돈·메시지를 대신 보내지 않아요. 만드는 일은 사장님이 쓰는 AI가 하고, 연결이 없는 AI는 만드는 순서를 알려 줘요. 수식은 구글 시트, SQL은 SQLite 기준이에요. 주민등록번호·카드번호·비밀번호 칸은 만들지 마세요. 기준일 {BLUEPRINT_AS_OF}.
          </p>
        </More>
      </section>
    </div>
  );
}
