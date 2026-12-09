// 제2의 뇌 세팅 꾸러미 (2026-12-09). 세운: "옵시디언·노션·구글 시트 세팅을 도와주는 스킬과 도구. 어느 AI에서나 바로."
// 12-09 추가: 쓰는 AI 비서(피클·오픈워커·오픈닷츠 등)를 고르면 방식을 미리 골라 주고 그 비서용 세팅 파일을 더해요.
// 세 번 고르면(누구 · 어디에 · AI 방식) 파일 묶음과 AI 지침, 세팅 순서를 만들어 줘요.
// 내용: lib/second-brain-kit.ts (스킬 oiyo-second-brain-setup과 같은 코드). 고른 것은 서버로 보내지 않아요.
import { useMemo, useState } from "react";
import { AI_MODES, APPS, ASSISTANTS, KIT_AS_OF, WHO, assistantMode, buildKit, type AiMode, type App, type Assistant, type Who } from "../../../lib/second-brain-kit";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const options = <T extends string>(o: Record<T, { label: string }>) => (Object.keys(o) as T[]).map((value) => ({ value, label: o[value].label }));

export default function SecondBrainSetup() {
  const [who, setWho] = useState<Who>("person");
  const [app, setApp] = useState<App>("obsidian");
  const [ai, setAi] = useState<AiMode>("chat");
  const [assistant, setAssistant] = useState<Assistant>("any");
  const pickAssistant = (a: Assistant) => {
    setAssistant(a);
    if (a !== "any") setAi(assistantMode(a, app));
  };
  const pickApp = (next: App) => {
    setApp(next);
    if (assistant !== "any") setAi(assistantMode(assistant, next));
  };
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const kit = useMemo(() => buildKit({ who, app, ai, assistant, today: today() }), [who, app, ai, assistant]);

  const download = async () => {
    const { strToU8, zipSync } = await import("fflate");
    const entries: Record<string, Uint8Array> = {};
    // 엑셀·구글 시트가 한글 CSV를 바로 읽게 BOM을 붙여요.
    for (const f of kit.files) entries[`${kit.root}/${f.path}`] = strToU8((f.path.endsWith(".csv") ? "﻿" : "") + f.content);
    const blob = new Blob([zipSync(entries, { level: 6 }) as BlobPart], { type: "application/zip" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `second-brain-${who}-${app}.zip`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("second_brain_download", { tool_id: "second-brain-setup", who, app, ai, assistant }, true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(kit.instructions);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      track("second_brain_copy", { tool_id: "second-brain-setup", who, app, ai, assistant }, true);
    } catch {
      setCopied(false);
    }
  };
  const shownFile = kit.files.find((f) => f.path === open);

  return (
    <div className="space-y-6">
      <section aria-labelledby="sb-pick" className="space-y-4">
        <h3 id="sb-pick" className="text-base font-semibold text-foreground">1. 고르세요</h3>
        <div>
          <ChoiceChips legend="누가 쓰나요?" value={who} options={options(WHO)} onChange={setWho} />
          <p className="mt-1 text-xs text-muted-foreground">{WHO[who].hint}</p>
        </div>
        <div>
          <ChoiceChips legend="어디에 모으나요?" value={app} options={options(APPS)} onChange={pickApp} />
          <p className="mt-1 text-xs text-muted-foreground">{APPS[app].hint}</p>
        </div>
        <div>
          <ChoiceChips
            legend="쓰는 AI 비서가 있나요? (없으면 그대로 두세요)"
            value={assistant}
            options={(Object.keys(ASSISTANTS) as Assistant[]).map((value) => ({ value, label: ASSISTANTS[value].label }))}
            onChange={pickAssistant}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {ASSISTANTS[assistant].hint}
            {ASSISTANTS[assistant].source && (
              <>
                {" "}· <a className="underline" href={ASSISTANTS[assistant].source} target="_blank" rel="noopener noreferrer">확인한 곳</a> ({KIT_AS_OF})
              </>
            )}
          </p>
        </div>
        <div>
          <ChoiceChips legend="그 AI는 어떻게 일하나요?" value={ai} options={options(AI_MODES)} onChange={setAi} />
          <p className="mt-1 text-xs text-muted-foreground">{AI_MODES[ai].hint}. {assistant === "any" ? '잘 모르면 "대화만 하는 AI"를 고르세요. 어느 AI에서나 돼요.' : `${ASSISTANTS[assistant].label}에 맞게 미리 골랐어요. 바꿔도 돼요.`}</p>
        </div>
      </section>

      <section aria-labelledby="sb-get" className="space-y-3 rounded-md border border-border bg-background p-4">
        <h3 id="sb-get" className="text-base font-semibold text-foreground">2. 꾸러미 받기</h3>
        <p className="text-sm text-muted-foreground" aria-live="polite">파일 {kit.files.length}개, 표 {kit.tables.length}개가 들어 있어요.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void download()} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">꾸러미(zip) 내려받기</button>
          <button type="button" onClick={copy} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">{copied ? "복사했어요" : "AI 지침만 복사"}</button>
        </div>
        <ul className="space-y-1">
          {kit.files.map((f) => (
            <li key={f.path}>
              <button type="button" aria-expanded={open === f.path} onClick={() => setOpen(open === f.path ? null : f.path)} className="min-h-11 w-full rounded-md border border-border px-3 text-left text-sm text-foreground hover:bg-muted">
                {f.path}
              </button>
              {open === f.path && shownFile && <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs leading-5 text-foreground">{shownFile.content}</pre>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sb-steps" className="space-y-2">
        <h3 id="sb-steps" className="text-base font-semibold text-foreground">3. 세팅 순서</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-foreground">
          {kit.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section aria-labelledby="sb-tables" className="space-y-2">
        <h3 id="sb-tables" className="text-base font-semibold text-foreground">들어 있는 표</h3>
        <ul className="space-y-2">
          {kit.tables.map((t) => (
            <li key={t.id} className="rounded-md border border-border bg-background p-3 text-sm">
              <p className="font-semibold text-foreground">{t.name}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{t.purpose}</p>
              <p className="mt-1 text-xs text-muted-foreground">칸: {t.columns.join(" · ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs leading-5 text-muted-foreground">
        정리 틀과 AI에게 줄 지침이에요. 계정을 연결하거나 자료를 대신 옮기지 않고, 세금·법 판단을 하지 않아요. 주민등록번호·계좌번호 전체·비밀번호는 어디에도 적지 마세요. 기준일 {KIT_AS_OF}.
      </p>
    </div>
  );
}
