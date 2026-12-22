// AI 회사 설계도 (2026-12-22). 세운: "대시보드, 데이터베이스, AI native 회사 같은 구조도 각자 쓰는 AI에서 생성하기 쉽게."
// 고르기 → 한 줄 요약 → 만들기 문장(어느 AI에나 붙여 넣기) → 표·대시보드·AI 직원·옮겨 오기 → 꾸러미 → 스킬·MCP·API.
// 한 흐름, 카드 한 겹. 내용: lib/company-blueprint.ts (Claude 스킬·MCP와 같은 코드). 고른 것은 서버로 보내지 않아요.
import { useMemo, useState } from "react";
import { BLUEPRINT_AS_OF, BUILDS, GATES, LADDER, TABLES, TARGETS, buildBlueprint, type Build, type Target } from "../../../lib/company-blueprint";
import { INDUSTRIES, PAINS, SIZES, type Industry, type Pain, type Size } from "../../../lib/shop-ai-helper";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";
import { AccessMatrix, DashboardMock, LadderSteps, OrgChart, TableMap } from "./BlueprintViz";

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

const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h3 id={id} className="text-base font-semibold text-foreground">{children}</h3>;

export default function CompanyBlueprint() {
  const [industry, setIndustry] = useState<Industry>("food");
  const [size, setSize] = useState<Size>("small");
  const [pains, setPains] = useState<Pain[]>(["money", "stock", "review"]);
  const [builds, setBuilds] = useState<Build[]>(["db", "dashboard", "org"]);
  const [target, setTarget] = useState<Target>("sheets");
  const [shopName, setShopName] = useState("");
  const [from, setFrom] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const bp = useMemo(
    () => buildBlueprint({ industry, size, pains, channels: ["store"], level: "some", budget: "free", builds, target, shopName, from }),
    [industry, size, pains, builds, target, shopName, from],
  );

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
      track("blueprint_copy", { tool_id: "ai-company-blueprint", what: key, target }, true);
    } catch {
      setCopied(null);
    }
  };
  const download = async () => {
    const { strToU8, zipSync } = await import("fflate");
    const entries: Record<string, Uint8Array> = {};
    for (const f of bp.files) entries[`AI-회사-설계도/${f.path}`] = strToU8((f.path.endsWith(".csv") ? "\uFEFF" : "") + f.content);
    const blob = new Blob([zipSync(entries, { level: 6 }) as BlobPart], { type: "application/zip" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ai-company-blueprint-${target}.zip`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("blueprint_download", { tool_id: "ai-company-blueprint", industry, size, target, builds: bp.builds.join(",") }, true);
  };

  const summary = [
    `표 ${bp.tables.length}개`,
    bp.builds.includes("dashboard") ? `대시보드 숫자 ${bp.dashboard.kpis.length}개` : "",
    bp.org.length ? `AI 직원 ${bp.org.filter((r) => !r.human).length}명` : "",
  ].filter(Boolean).join(", ");

  return (
    <div className="space-y-8">
      <section aria-labelledby="bp-pick" className="space-y-4">
        <H id="bp-pick">1. 고르기</H>
        <ChoiceChips legend="어떤 일을 하세요?" value={industry} options={options(INDUSTRIES)} onChange={setIndustry} />
        <ChoiceChips legend="몇 명이 일해요?" value={size} options={options(SIZES)} onChange={setSize} />
        <MultiChips legend="정리하고 싶은 일 (여러 개)" values={pains} opts={options(PAINS)} onToggle={(p) => setPains(toggle(pains, p))} />
        <MultiChips legend="무엇을 만들까요? (여러 개)" values={builds} opts={options(BUILDS)} onToggle={(b) => setBuilds(toggle(builds, b))} />
        <div>
          <ChoiceChips legend="어디에 만들까요?" value={target} options={options(TARGETS)} onChange={setTarget} />
          <p className="mt-1 text-xs text-muted-foreground">{TARGETS[target].hint}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium text-muted-foreground">가게·회사 이름 (선택)
            <input value={shopName} onChange={(e) => setShopName(e.target.value)} maxLength={40} placeholder="예: 골목 국수집" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
          </label>
          {bp.builds.includes("move") && (
            <label className="text-sm font-medium text-muted-foreground">지금 쓰는 것 (선택)
              <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={40} placeholder="예: 엑셀 장부, 예약 앱" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
            </label>
          )}
        </div>
      </section>

      <section aria-labelledby="bp-prompt" className="space-y-3">
        <H id="bp-prompt">2. 쓰는 AI에 붙여 넣기</H>
        <p className="text-base text-foreground" aria-live="polite">{summary} 설계도예요. 아래 문장을 ChatGPT·Claude·Gemini 어디에든 붙여 넣으면 {TARGETS[target].label}에 그대로 만들어 줘요.</p>
        <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 font-sans text-xs leading-5 text-foreground">{bp.prompt}</pre>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void copy("prompt", bp.prompt)} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">{copied === "prompt" ? "복사했어요" : "만들기 문장 복사"}</button>
          <button type="button" onClick={() => void download()} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">설계도 꾸러미(zip)</button>
        </div>
        <p className="text-xs text-muted-foreground">꾸러미: 만들기 문장, 설계도.json, schema.sql, 표마다 CSV{bp.org.length ? ", AI 직원 구조" : ""}{bp.move ? ", 옮겨 오기 순서" : ""}.</p>
      </section>

      <section aria-labelledby="bp-tables" className="space-y-3">
        <H id="bp-tables">3. 데이터베이스: 표 {bp.tables.length}개</H>
        {bp.tables.flatMap((t) => t.fields.filter((fl) => fl.ref)).length >= 2 && <TableMap tables={bp.tables} />}
        <dl className="divide-y divide-border border-y border-border">
          {bp.tables.map((t) => (
            <div key={t.id} className="py-3">
              <dt className="text-sm font-semibold text-foreground">{t.label} <span className="font-normal text-muted-foreground">· {t.purpose}</span></dt>
              <dd className="mt-1 text-xs leading-5 text-muted-foreground">
                {t.fields.map((fl) => fl.label + (fl.ref ? `(→${TABLES[fl.ref].label})` : "") + (fl.personal ? "(개인정보)" : "")).join(" · ")}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {bp.builds.includes("dashboard") && (
        <section aria-labelledby="bp-dash" className="space-y-3">
          <H id="bp-dash">4. 대시보드: 오늘 볼 숫자</H>
          <DashboardMock kpis={bp.dashboard.kpis} hasSales={bp.dashboard.charts.some((c) => c.id === "weekly-sales")} />
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {bp.dashboard.kpis.map((k) => (
              <li key={k.id} className="border-l-2 border-primary pl-3">
                <p className="text-sm font-semibold text-foreground">{k.label}</p>
                <p className="text-xs leading-5 text-muted-foreground">{k.plain}</p>
              </li>
            ))}
          </ul>
          {bp.dashboard.charts.length > 0 && <p className="text-sm text-muted-foreground">그래프: {bp.dashboard.charts.map((c) => c.label).join(", ")}</p>}
          <p className="text-xs text-muted-foreground">시트 수식과 SQL은 만들기 문장과 꾸러미에 들어 있어요.</p>
        </section>
      )}

      {bp.org.length > 0 && (
        <section aria-labelledby="bp-org" className="space-y-3">
          <H id="bp-org">5. AI 직원 구조</H>
          <OrgChart org={bp.org} gates={GATES} />
          <AccessMatrix org={bp.org} tables={bp.tables} />
          <details>
            <summary className="cursor-pointer text-sm text-muted-foreground">역할마다 하는 일 자세히</summary>
            <dl className="mt-2 divide-y divide-border border-y border-border">
              {bp.org.map((r) => (
                <div key={r.id} className="py-3 sm:grid sm:grid-cols-4 sm:gap-4">
                  <dt className="text-sm font-semibold text-foreground">{r.label}</dt>
                  <dd className="mt-1 text-sm leading-6 text-foreground sm:col-span-3 sm:mt-0">
                    {r.does.join(" ")}
                    <span className="mt-1 block text-xs text-muted-foreground">언제: {r.routine}{r.asksBefore.length ? ` · 먼저 묻는 일: ${r.asksBefore.join(", ")}` : ""}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </details>
          <p className="text-sm font-semibold text-foreground">AI에게 맡기는 단계</p>
          <LadderSteps steps={LADDER} />
          <p className="text-xs text-muted-foreground">여러 AI를 함께 굴리는 운영 규칙(헌법·자율 등급·보고서 검사)은 공개 스타터 <a className="underline" href="https://github.com/yuli3/ai-native-company-os" target="_blank" rel="noopener noreferrer">AI-Native Company OS</a>에 있어요.</p>
        </section>
      )}

      {bp.move && (
        <section aria-labelledby="bp-move" className="space-y-3">
          <H id="bp-move">6. 쓰던 것에서 옮겨 오기</H>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-foreground">{bp.move.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <button type="button" onClick={() => void copy("move", bp.move!.prompt)} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">{copied === "move" ? "복사했어요" : "옮기기 문장 복사"}</button>
        </section>
      )}

      <section aria-labelledby="bp-open" className="space-y-3">
        <H id="bp-open">AI가 직접 부르게 하기</H>
        <p className="text-sm leading-6 text-muted-foreground">같은 설계도를 AI가 도구로 불러 만들 수 있어요. 모두 무료이고 로그인이 없어요.</p>
        <ul className="space-y-2 text-sm leading-6">
          <li><strong className="text-foreground">Claude 스킬</strong> <span className="text-muted-foreground">· 대화로 묻고 설계도 파일을 폴더에 써 줘요.</span> <a className="underline" href="/downloads/oiyo-ai-company-builder-skill.zip" download>스킬 내려받기</a></li>
          <li><strong className="text-foreground">MCP</strong> <span className="text-muted-foreground">· 도구 이름 plan_shop_ai_adoption, build_ai_company_blueprint</span><code className="mt-1 block break-all text-xs text-foreground">https://api.oiyo.net/mcp</code></li>
          <li><strong className="text-foreground">API</strong> <span className="text-muted-foreground">· 전체 목록과 예시는 </span><a className="underline" href="https://api.oiyo.net/docs">api.oiyo.net/docs</a></li>
        </ul>
      </section>

      <p className="text-xs leading-5 text-muted-foreground">
        표·대시보드·역할을 정하는 설계도예요. 계정을 연결하거나 만들어 주지 않고, 특정 서비스를 소개하지 않아요. 수식은 구글 시트, SQL은 SQLite 기준이라 프로그램에 따라 조금 고쳐야 할 수 있어요. 주민등록번호·카드번호·비밀번호 칸은 만들지 마세요. 기준일 {BLUEPRINT_AS_OF}.
      </p>
    </div>
  );
}
