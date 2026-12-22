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
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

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
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
      track("shop_ai_copy", { tool_id: "shop-ai-helper", what: key }, true);
    } catch {
      setCopied(null);
    }
  };
  const download = async () => {
    const { strToU8, zipSync } = await import("fflate");
    const entries: Record<string, Uint8Array> = {};
    for (const f of kit.files) entries[`우리가게-AI/${f.path}`] = strToU8((f.path.endsWith(".csv") ? "\uFEFF" : "") + f.content);
    const blob = new Blob([zipSync(entries, { level: 6 }) as BlobPart], { type: "application/zip" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `shop-ai-kit-${industry}.zip`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("shop_ai_download", { tool_id: "shop-ai-helper", industry, size, form: kit.pick.form }, true);
  };

  return (
    <div className="space-y-8">
      <section aria-labelledby="sa-shop" className="space-y-4">
        <h3 id="sa-shop" className="text-base font-semibold text-foreground">1. 우리 가게</h3>
        <ChoiceChips legend="어떤 일을 하세요?" value={industry} options={options(INDUSTRIES)} onChange={setIndustry} />
        <ChoiceChips legend="몇 명이 일해요?" value={size} options={options(SIZES)} onChange={setSize} />
        <MultiChips legend="손님은 어디서 만나요? (여러 개)" values={channels} options={options(CHANNELS)} onToggle={(c) => setChannels(toggle(channels, c))} />
        <div>
          <ChoiceChips legend="AI(ChatGPT·Claude·Gemini 등)를 써 봤어요?" value={level} options={options(LEVELS)} onChange={setLevel} />
          <p className="mt-1 text-xs text-muted-foreground">{LEVELS[level].hint}</p>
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
      </section>

      <section aria-labelledby="sa-pain" className="space-y-3">
        <h3 id="sa-pain" className="text-base font-semibold text-foreground">2. 덜고 싶은 일</h3>
        <MultiChips legend="요즘 가장 귀찮거나 걱정되는 일을 골라요. 모르겠으면 비워 두세요." values={pains} options={options(PAINS)} onToggle={(p) => setPains(toggle(pains, p))} />
        {pains.length > 0 && <p className="text-xs leading-5 text-muted-foreground">{pains.map((p) => PAINS[p].hint).join(" ")}</p>}
      </section>

      {ask && (
        <section aria-labelledby="sa-ask" className="space-y-4 border-l-4 border-primary bg-muted/40 py-4 pl-4 pr-3">
          <h3 id="sa-ask" className="text-base font-semibold text-foreground">먼저 몇 가지만 여쭐게요</h3>
          <p className="text-sm text-muted-foreground">{ask.reason}</p>
          {ask.questions.map((q) => (
            <fieldset key={q.id}>
              <legend className="text-sm font-semibold text-foreground">{q.ask}</legend>
              <p className="text-xs text-muted-foreground">{q.why}</p>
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
            답으로 고민 정하기
          </button>
        </section>
      )}

      {ready && (
        <>
          <section aria-labelledby="sa-ideas" className="space-y-3">
            <h3 id="sa-ideas" className="text-base font-semibold text-foreground">3. 이런 건 어떠세요? ({kit.ranked.length}가지)</h3>
            <p className="text-sm text-muted-foreground" aria-live="polite">고른 고민과 가게에 맞는 순서예요. 눌러서 할 일, 바로 쓸 문장, 사용 예를 보세요.</p>
            <ol className="divide-y divide-border border-y border-border">
              {kit.ranked.map(({ useCase: u, why }, idx) => (
                <li key={u.id} className="py-3">
                  <button type="button" aria-expanded={open === u.id} onClick={() => setOpen(open === u.id ? null : u.id)} className="flex min-h-11 w-full items-start justify-between gap-3 text-left">
                    <span>
                      <span className="text-sm font-semibold text-foreground">{idx + 1}. {u.title}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{FORMS[u.form].label} · {DIFF[u.difficulty]} · {u.saves}</span>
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
          </section>

          <section aria-labelledby="sa-form" className="space-y-3">
            <h3 id="sa-form" className="text-base font-semibold text-foreground">4. 어떤 형태로 시작할까요?</h3>
            <p className="text-base font-semibold text-foreground">추천: {FORMS[kit.pick.form].label}</p>
            <p className="text-sm leading-6 text-foreground">{kit.pick.why}</p>
            <p className="text-sm leading-6 text-muted-foreground">{FORMS[kit.pick.form].what} {FORMS[kit.pick.form].where}</p>
            {kit.pick.also.length > 0 && <p className="text-xs text-muted-foreground">같이 쓰면 좋은 것: {kit.pick.also.map((f) => FORMS[f].label).join(", ")}</p>}
            <dl className="grid gap-3 sm:grid-cols-3">
              {([["이번 주", kit.plan.week1], ["한 달 안에", kit.plan.month1], ["석 달 안에", kit.plan.month3]] as const).map(([when, list]) => (
                <div key={when} className="border-t-2 border-primary pt-2">
                  <dt className="text-sm font-semibold text-foreground">{when}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{list.length ? list.map((u) => u.title).join(", ") : "앞 단계가 손에 익으면 다시 골라요."}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="sa-mock" className="space-y-3">
            <h3 id="sa-mock" className="text-base font-semibold text-foreground">5. 시안: 우리 가게 한 장 대시보드</h3>
            <p className="text-sm text-muted-foreground">꾸러미의 표를 채우면 이런 화면을 볼 수 있어요. 아래 숫자는 모두 예시예요.</p>
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">{shopName.trim() || `우리 ${INDUSTRIES[industry].noun}`} · 오늘 볼 숫자</p>
              <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-border sm:grid-cols-3">
                {kit.tiles.map((t) => (
                  <li key={t.id} className="bg-background p-3">
                    <p className="text-xs text-muted-foreground">{t.label}</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-foreground">{t.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.note}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">AI 비서에게 이 표를 붙여 넣고 "달라진 숫자 3개와 이번 주 할 일 3개"를 물으면 월요일 브리핑이 돼요.</p>
            </div>
          </section>

          <section aria-labelledby="sa-kit" className="space-y-3">
            <h3 id="sa-kit" className="text-base font-semibold text-foreground">6. 꾸러미 받기</h3>
            <p className="text-sm text-muted-foreground">AI 비서 지침, 도입 계획(템플릿 문장 포함), 표 {kit.files.filter((f) => f.path.endsWith(".csv")).length}개(CSV)가 들어 있어요. 구글 시트·엑셀에서 열면 돼요.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void download()} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">꾸러미(zip) 내려받기</button>
              <button type="button" onClick={() => void copy("instructions", kit.instructions)} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">{copied === "instructions" ? "복사했어요" : "AI 비서 지침만 복사"}</button>
            </div>
            <p className="text-sm text-muted-foreground">표·대시보드·AI 직원 구조를 노션·에어테이블·데이터베이스로 짜고 싶으면 <a className="underline" href="/ko/ai-company-blueprint/">AI 회사 설계도</a>로 이어 가세요. 같은 내용을 <a className="underline" href="/downloads/oiyo-ai-company-builder-skill.zip" download>Claude 스킬</a>로도 써요.</p>
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-sm text-foreground">AI 비서 지침 미리 보기</summary>
              <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs leading-5 text-foreground">{kit.instructions}</pre>
            </details>
          </section>
        </>
      )}

      {!ask && kit.ranked.length === 0 && <p className="text-sm text-muted-foreground">고른 업종·규모에 맞는 제안이 아직 없어요. 고민을 하나 더 골라 보세요.</p>}

      <section aria-labelledby="sa-official" className="space-y-2">
        <h3 id="sa-official" className="text-base font-semibold text-foreground">공식 창구</h3>
        <ul className="space-y-2 text-sm leading-6">
          {OFFICIAL.map(([name, href, body]) => (
            <li key={name}><a className="font-semibold text-foreground underline underline-offset-4" href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{name}</a> <span className="text-muted-foreground">· {body}</span></li>
          ))}
        </ul>
      </section>

      <p className="text-xs leading-5 text-muted-foreground">
        AI 도입 순서를 고르는 도구예요. 특정 유료 서비스를 소개하거나 계정을 연결하지 않고, 세금·노무·계약의 판단을 하지 않아요. 시간 절약은 추정이고 사용 예는 가상 예시예요. 손님 이름·전화번호·주소와 비밀번호는 AI 대화창에 넣지 마세요. 기준일 {SHOP_AS_OF}.
      </p>
    </div>
  );
}
