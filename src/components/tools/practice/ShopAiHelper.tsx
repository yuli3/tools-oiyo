// 우리 가게 AI 도입 도우미 (2026-12-22). 세운: "사업자의 욕구 확인, 불명확하면 되묻기, 여러 가지 제안, 시안, 템플릿·사용사례."
// ① 가게·고민 고르기 → ② 모자라면 되묻기 → ③ 할 일 제안 → ④ 알맞은 형태와 순서 → ⑤ 대시보드 시안 → ⑥ 꾸러미(표·AI 지침·계획).
// 내용: lib/shop-ai-helper.ts. 고른 것은 서버로 보내지 않아요.
import { useMemo, useState } from "react";
import {
  BUDGETS, CHANNELS, FORMS, INDUSTRIES, LEVELS, OFFICIAL, PAINS, SHOP_AS_OF, SIZES,
  buildKit, clarify, painsFromAnswers, promptFor,
  type Budget, type Channel, type Industry, type Input, type Level, type Pain, type Size,
} from "../../../lib/shop-ai-helper";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { PriorityChart } from "./OwnerDesk";

const options = <T extends string>(o: Record<T, { label: string }>) => (Object.keys(o) as T[]).map((value) => ({ value, label: o[value].label }));
const DIFF = ["", "바로 시작", "표·설정 필요", "연결·자동화"];

function MultiChips<T extends string>({ legend, values, options: opts, onToggle }: { legend: string; values: T[]; options: { value: T; label: string }[]; onToggle: (v: T) => void }) {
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

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function ShopAiHelper() {
  const [industry, setIndustry] = useState<Industry>("food");
  const [size, setSize] = useState<Size>("solo");
  const [channels, setChannels] = useState<Channel[]>(["store"]);
  const [level, setLevel] = useState<Level>("none");
  const [budget, setBudget] = useState<Budget>("free");
  const [pains, setPains] = useState<Pain[]>([]);
  const [shopName, setShopName] = useState("");
  const [tone, setTone] = useState("");
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const input: Input = { industry, size, channels, level, budget, pains, shopName, tone };
  const ask = clarify(input);
  const kit = useMemo(() => buildKit(input), [industry, size, channels, level, budget, pains, shopName, tone]);
  const ready = !ask && kit.ranked.length > 0;

  const answer = (qid: string, i: number, multi?: boolean) =>
    setAnswers((a) => ({ ...a, [qid]: multi ? toggle(a[qid] ?? [], i) : [i] }));
  const applyAnswers = () => {
    if (!ask) return;
    const next = painsFromAnswers(answers, ask.questions);
    if (next.length) {
      setPains(next);
      setAnswers({});
      track("shop_ai_clarify", { tool_id: "shop-ai-helper", pains: next.join(",") }, true);
    }
  };
  const copy = async (key: string, text: string) => {
    const ok = await copyText(text);
    setCopyFailed(!ok);
    setCopied(ok ? key : null);
    if (!ok) return;
    setTimeout(() => setCopied(null), 1500);
    track("shop_ai_copy", { tool_id: "shop-ai-helper", what: key }, true);
  };
  const download = async () => {
    const { strToU8, zipSync } = await import("fflate");
    const entries: Record<string, Uint8Array> = {};
    for (const f of kit.files) entries[`우리가게-AI/${f.path}`] = strToU8((f.path.endsWith(".csv") ? "\uFEFF" : "") + f.content);
    const blob = new Blob([zipSync(entries, { level: 6 }) as BlobPart], { type: "application/zip" });
    saveBlob(blob, `shop-ai-kit-${industry}.zip`);
    track("shop_ai_download", { tool_id: "shop-ai-helper", industry, size, form: kit.pick.form }, true);
  };

  return (
    <div className="space-y-8">
      <section aria-label="가게와 덜고 싶은 일" className="space-y-4">
        <ChoiceChips legend="하는 일" value={industry} options={options(INDUSTRIES)} onChange={setIndustry} />
        <MultiChips legend="덜고 싶은 일 (모르겠으면 비워 두세요)" values={pains} options={options(PAINS)} onToggle={(p) => setPains(toggle(pains, p))} />
        <details className="border-y border-border">
          <summary className="flex min-h-12 cursor-pointer items-center text-sm font-semibold text-foreground">더 맞추기</summary>
          <div className="space-y-4 pb-4">
        <ChoiceChips legend="몇 명이 일해요?" value={size} options={options(SIZES)} onChange={setSize} />
        <MultiChips legend="손님을 만나는 곳" values={channels} options={options(CHANNELS)} onToggle={(c) => setChannels(toggle(channels, c))} />
        <div>
          <ChoiceChips legend="AI를 써 봤어요?" value={level} options={options(LEVELS)} onChange={setLevel} />
        </div>
        <ChoiceChips legend="한 달에 쓸 수 있는 돈" value={budget} options={options(BUDGETS)} onChange={setBudget} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium text-muted-foreground">가게 이름 (선택)
            <input value={shopName} onChange={(e) => setShopName(e.target.value)} maxLength={40} placeholder="예: 골목 국수집" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
          </label>
          <label className="text-sm font-medium text-muted-foreground">원하는 말투 (선택)
            <input value={tone} onChange={(e) => setTone(e.target.value)} maxLength={40} placeholder="예: 정 많고 짧게, 반말 없이" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
          </label>
        </div>
          </div>
        </details>
      </section>

      {ask && (
        <section aria-labelledby="sa-ask" className="space-y-4 border-l-4 border-primary bg-muted/40 py-4 pl-4 pr-3">
          <h3 id="sa-ask" className="text-base font-semibold text-foreground">하나씩 골라 주세요</h3>
          {ask.questions.map((q) => (
            <fieldset key={q.id}>
              <legend className="text-sm font-semibold text-foreground">{q.ask}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.options.map((o, i) => {
                  const on = (answers[q.id] ?? []).includes(i);
                  return (
                    <button key={o.label} type="button" aria-pressed={on} onClick={() => answer(q.id, i, q.multi)}
                      className={"min-h-11 rounded-md border px-3 text-sm " + (on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted")}>
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <button type="button" onClick={applyAnswers} disabled={Object.keys(answers).length === 0} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            이걸로 정하기
          </button>
        </section>
      )}

      {ready && (
        <>
          <section aria-labelledby="sa-ideas" className="space-y-3">
            <h3 id="sa-ideas" className="text-lg font-semibold text-foreground" aria-live="polite">이것부터 맡겨 보세요</h3>
            <PriorityChart ranked={kit.ranked} />
            <ol className="divide-y divide-border border-y border-border">
              {kit.ranked.slice(0, all ? undefined : 3).map(({ useCase: u, why }, idx) => (
                <li key={u.id} className="py-3">
                  <button type="button" aria-expanded={open === u.id} onClick={() => setOpen(open === u.id ? null : u.id)} className="flex min-h-11 w-full items-start justify-between gap-3 text-left">
                    <span>
                      <span className="text-sm font-semibold text-foreground">{idx + 1}. {u.title}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{DIFF[u.difficulty]} · {u.saves}</span>
                    </span>
                    <span aria-hidden className="text-muted-foreground">{open === u.id ? "−" : "+"}</span>
                  </button>
                  {open === u.id && (
                    <div className="mt-2 space-y-3 text-sm leading-6">
                      <p className="text-foreground">{u.what}</p>
                      <p className="text-xs text-muted-foreground">고른 까닭: {why.join(" · ")}</p>
                      <ol className="list-decimal space-y-1 pl-5 text-foreground">{u.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground">AI에 붙여 넣을 문장 (템플릿)</p>
                        <pre className="mt-1 max-h-60 overflow-auto font-sans whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs leading-5 text-foreground">{promptFor(u, input)}</pre>
                        <button type="button" onClick={() => void copy(u.id, promptFor(u, input))} className="mt-2 min-h-11 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted">
                          {copied === u.id ? "복사했어요" : "문장 복사"}
                        </button>
                      </div>
                      <p className="text-muted-foreground"><strong className="text-foreground">사용 예</strong> {u.example}</p>
                      {u.caution && <p className="text-xs text-muted-foreground">주의: {u.caution}</p>}
                      {u.links && <p className="flex flex-wrap gap-2">{u.links.map(([href, label]) => (
                        <a key={href} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex min-h-11 items-center rounded-full border border-border px-3 text-sm text-foreground hover:bg-muted">{label}</a>
                      ))}</p>}
                    </div>
                  )}
                </li>
              ))}
            </ol>
            {!all && kit.ranked.length > 3 && <button type="button" onClick={() => setAll(true)} className="min-h-11 w-full rounded-md border border-border text-sm font-semibold text-foreground hover:bg-muted">{kit.ranked.length - 3}가지 더 보기</button>}
          </section>

          <section aria-labelledby="sa-form" className="space-y-3">
            <h3 id="sa-form" className="text-base font-semibold text-foreground">석 달 계획</h3>
            <dl className="grid gap-3 sm:grid-cols-3">
              {([["이번 주", kit.plan.week1], ["한 달 안에", kit.plan.month1], ["석 달 안에", kit.plan.month3]] as const).map(([when, list]) => (
                <div key={when} className="border-t-2 border-primary pt-2">
                  <dt className="text-sm font-semibold text-foreground">{when}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{list.length ? list.map((u) => u.short).join(", ") : "익숙해지면 하나 더"}</dd>
                </div>
              ))}
            </dl>
            <details className="text-sm text-muted-foreground">
              <summary className="min-h-11 cursor-pointer py-3 text-foreground">시작하는 형태: {FORMS[kit.pick.form].label}</summary>
              <p className="leading-6">{kit.pick.why} {FORMS[kit.pick.form].where}</p>
            </details>
          </section>

          <section aria-labelledby="sa-mock" className="space-y-3">
            <h3 id="sa-mock" className="text-base font-semibold text-foreground">매일 볼 숫자</h3>
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">{shopName.trim() || `우리 ${INDUSTRIES[industry].noun}`} <span className="font-normal text-muted-foreground"> · 예시 숫자</span></p>
              <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-border sm:grid-cols-3">
                {kit.tiles.map((t) => (
                  <li key={t.id} className="bg-background p-3">
                    <p className="text-xs text-muted-foreground">{t.label}</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-foreground">{t.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="sa-kit" className="space-y-3">
            <h3 id="sa-kit" className="text-lg font-semibold text-foreground">AI 비서에게 맡기기</h3>
            <button type="button" onClick={() => void copy("instructions", kit.instructions)} className="min-h-14 w-full rounded-md bg-primary px-4 text-base font-semibold text-primary-foreground">{copied === "instructions" ? "복사했어요. 쓰는 AI에 붙여 넣으세요" : "우리 가게 비서 지침 복사"}</button>
            {copyFailed && <p role="alert" className="text-center text-sm font-semibold text-foreground">이 브라우저가 복사를 막았어요. 아래 「지침 미리 보기」에서 글을 길게 눌러 복사해 주세요.</p>}
            <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold">
              <button type="button" onClick={() => void download()} className="min-h-11 rounded-md border border-border px-2 text-foreground hover:bg-muted">표까지 받기(zip)</button>
              <a href="/ko/ai-company-blueprint/" className="flex min-h-11 items-center justify-center rounded-md border border-border px-2 text-foreground hover:bg-muted">데이터베이스로 짜기</a>
            </div>
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-sm text-foreground">지침 미리 보기</summary>
              <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs leading-5 text-foreground">{kit.instructions}</pre>
            </details>
          </section>
        </>
      )}

      {!ask && kit.ranked.length === 0 && <p className="text-sm text-muted-foreground">고른 업종·규모에 맞는 제안이 아직 없어요. 고민을 하나 더 골라 보세요.</p>}

      <details className="border-y border-border">
        <summary className="flex min-h-12 cursor-pointer items-center text-sm font-semibold text-foreground">공식 창구와 알아 둘 점</summary>
        <ul className="space-y-2 text-sm leading-6">
          {OFFICIAL.map(([name, href, body]) => (
            <li key={name}><a className="font-semibold text-foreground underline underline-offset-4" href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{name}</a> <span className="text-muted-foreground">· {body}</span></li>
          ))}
        </ul>
      <p className="py-4 text-xs leading-5 text-muted-foreground">
        AI 도입 순서를 고르는 도구예요. 특정 유료 서비스를 소개하거나 계정을 연결하지 않고, 세금·노무·계약의 판단을 하지 않아요. 시간 절약은 추정이고 사용 예는 가상 예시예요. 손님 이름·전화번호·주소와 비밀번호는 AI 대화창에 넣지 마세요. 기준일 {SHOP_AS_OF}.
      </p>
      </details>
    </div>
  );
}
