// 세금 사건 파일의 쉬운 화면 (2026-12-27, 세운 카드 「1번으로 묻고 3번으로 정리」).
// 한 번에 하나씩 크게 묻고, 답은 할 일 통장으로 보여 줘요. 말과 순서: lib/tax-easy.ts. 기한 계산은 여기서 하지 않아요.
import { useEffect, useRef, useState } from "react";
import type { TaxCase, caseView } from "../../../lib/tax-case";
import type { Marks } from "../../../lib/tax-case-store";
import { EASY_PHONES, easyMessage, easySteps, koDate, koFull, plainNote, type EasyQuestion, type EasyStep } from "../../../lib/tax-easy";
import CompareBars from "../viz/CompareBars";
import MoneyField from "../viz/MoneyField";
import { BigCalendar, BigNumber, HelpBar, Passbook, bigMain, bigSub } from "./EasyParts";
import { Pick, PickGrid, WhyAsk } from "./GuideParts";
import { copyText } from "./copyText";

const UNIT: Record<string, string> = { count: "채", years: "년", months: "개월", days: "일", people: "명", sqm: "㎡" };
const line = "min-h-12 text-left text-lg font-semibold text-primary underline";

/** 새 화면이 나오면 제목으로 초점을 옮겨요. 화면낭독기와 키보드가 이어서 읽어요. */
function useArrive(focus: boolean) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!focus || !head.current) return;
    head.current.focus({ preventScroll: true });
    const top = head.current.getBoundingClientRect().top;
    if (top < 80 || top > innerHeight * 0.6) head.current.scrollIntoView({ block: "start" });
  }, []);
  return head;
}

export function EasyAsk({ q, value, today, focus, onAnswer, onSkip }: { q: EasyQuestion; value: unknown; today: string; focus: boolean; onAnswer: (v: string | number) => void; onSkip: () => void }) {
  const [money, setMoney] = useState(typeof value === "number" ? value : 0);
  const head = useArrive(focus);
  return (
    <div className="motion-step-in">
      <h2 ref={head} tabIndex={-1} className="scroll-mt-40 text-balance font-sans text-3xl font-bold leading-10 text-foreground outline-none">{q.ask}</h2>
      {q.tip && <p className="mt-2 text-lg leading-8 text-foreground">{q.tip}</p>}
      <WhyAsk>{q.why}</WhyAsk>
      {q.options ? (
        <PickGrid>{q.options.map((o) => <Pick key={o.value} label={o.label} hint={o.hint} onClick={() => onAnswer(o.value)} />)}</PickGrid>
      ) : q.kind === "date" ? (
        <BigCalendar value={typeof value === "string" ? value : undefined} today={today} onAnswer={onAnswer} />
      ) : q.unit === "won" ? (
        <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); if (money > 0) onAnswer(money); }}>
          <MoneyField label="대략 적으세요 (예: 3억 5천)" value={money} onChange={setMoney} quick={[1e8, 1e7, 1e6]} />
          <button type="submit" className={bigMain} disabled={money <= 0}>다음</button>
        </form>
      ) : <BigNumber value={typeof value === "number" ? value : undefined} unit={UNIT[q.unit ?? "count"] ?? ""} onAnswer={onAnswer} />}
      <button type="button" className={`mt-3 ${bigSub}`} onClick={onSkip}>잘 모르겠어요</button>
    </div>
  );
}

/** 지금 할 일 하나만 크게 */
function Now({ s, today, done, onEdit, onStamp }: { s: EasyStep; today: string; done: boolean; onEdit: (key: string) => void; onStamp: () => void }) {
  const passed = !!s.due && s.due < today;
  return (
    <div className="motion-step-in space-y-5" key={s.id}>
      <div>
        <h3 className="font-sans text-2xl font-bold leading-9 text-foreground">{s.label}</h3>
        {s.due && <p className={`mt-1 text-xl font-bold ${passed ? "text-destructive" : "text-primary"}`}>{koFull(s.due, today)}{passed ? "이 지났어요" : "까지"}</p>}
        {s.needs && <button type="button" className={line} onClick={() => onEdit(s.needs!)}>날짜를 알면 눌러서 적으세요</button>}
        <p className="mt-2 text-lg leading-8 text-foreground">{passed && s.late ? s.late : s.what}</p>
      </div>
      {s.where && <div><p className="text-base text-muted-foreground">어디로 가나요</p><p className="text-xl font-bold leading-8 text-foreground">{s.where}</p></div>}
      {s.say && <div className="border-l-4 border-primary pl-4"><p className="text-base text-muted-foreground">가서 이렇게 말하세요</p><p className="text-xl font-bold leading-8 text-foreground">“{s.say}”</p></div>}
      {s.bring.length > 0 && <div><p className="text-base text-muted-foreground">{s.where ? "가져갈 것" : "모을 것"}</p><ul className="list-disc pl-6 text-lg leading-8 text-foreground">{s.bring.map((b) => <li key={b}>{b}</li>)}</ul></div>}
      <a className={bigSub} href={`tel:${s.call.tel}`}>{s.call.tel}에 전화해서 묻기<span className="sr-only"> ({s.call.name})</span></a>
      <button type="button" className={bigMain} onClick={onStamp}>{done ? "아직 안 했어요" : "했어요"}</button>
      {s.formal && <p className="text-base leading-7 text-muted-foreground">서류에는 「{s.formal}」라고 적혀 있어요.</p>}
    </div>
  );
}

/** 냉장고에 붙이는 종이. 화면에서는 숨기고 인쇄할 때만 나와요. */
function Paper({ steps, today }: { steps: EasyStep[]; today: string }) {
  const first = steps.find((s) => s.say);
  return (
    <div id="easy-paper" className="hidden print:block">
      <p className="text-5xl font-bold leading-tight">{steps.some((s) => s.due) ? "이 날짜를 기억하세요" : "이것을 하세요"}</p>
      <ul className="mt-6">
        {steps.map((s) => (
          <li key={s.id} className="flex items-start gap-5 border-t-2 border-foreground py-4">
            <span className="w-52 shrink-0 text-4xl font-bold leading-tight">{s.due ? <>{koDate(s.due)}<span className="block text-lg font-normal">{s.due.slice(0, 4)}년, 이날까지</span></> : s.soon}</span>
            <span><span className="block text-3xl font-bold leading-snug">□ {s.label}</span>{s.where && <span className="mt-1 block text-xl">{s.where}</span>}</span>
          </li>
        ))}
      </ul>
      {first && <div className="mt-2 border-4 border-foreground p-4"><p className="text-lg">먼저 할 일: {first.where}에 가서 이렇게 말하세요</p><p className="text-3xl font-bold leading-snug">“{first.say}”</p><p className="mt-2 text-lg">가져갈 것: {first.bring.join(", ")}</p></div>}
      <p className="mt-5 text-xl font-bold">모르면 전화하세요</p>
      <p className="flex flex-wrap gap-x-6 text-lg">{EASY_PHONES.map((p) => <span key={p.tel}><b className="text-5xl">{p.tel}</b> {p.for}</span>)}</p>
      <p className="mt-4 text-sm">{koFull(today, "")}에 적은 답으로 만들었어요. 신고하기 전에 126이나 세무사에게 확인하세요. tools.oiyo.net/ko/tax-case-file</p>
    </div>
  );
}

interface Props {
  focus: boolean;
  c: TaxCase; view: ReturnType<typeof caseView>; relief: { label: string; value: number; current: boolean }[]; questions: EasyQuestion[]; marks: Marks; today: string;
  onMarks: (m: Marks) => void; onEdit: (key: string) => void; onOther: () => void; onDetail: () => void; onTrack: (event: string) => void;
}
export function EasyResult({ focus, c, view, relief, questions, marks, today, onMarks, onEdit, onOther, onDetail, onTrack }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const now = useRef<HTMLElement>(null);
  const head = useArrive(focus);
  const steps = easySteps(c, view);
  const left = steps.filter((s) => !marks.done.includes(s.id));
  const cur = steps.find((s) => s.id === picked) ?? left[0];
  const stamp = (id: string) => {
    const on = marks.done.includes(id);
    onMarks({ ...marks, done: on ? marks.done.filter((x) => x !== id) : [...marks.done, id] });
    setPicked(on ? id : null);
    if (!on) onTrack("case_done");
  };
  const show = (id: string) => {
    setPicked(id);
    requestAnimationFrame(() => now.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const send = async () => {
    const text = easyMessage(steps, marks.done, today);
    onTrack("case_send");
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
      }
    }
    setNote((await copyText(text)) ? "복사했어요. 문자나 카카오톡에 붙여 넣으세요." : "이 브라우저가 복사를 막았어요. 종이로 인쇄해 주세요.");
  };
  const answered = (key: string) => view.facts.find((f) => f.key === key)?.answer;
  const shownAnswer = (q: EasyQuestion) => q.options?.find((o) => o.value === c.answers[q.key])?.label ?? (q.kind === "date" && typeof c.answers[q.key] === "string" ? koFull(String(c.answers[q.key]), today) : answered(q.key));
  return (
    <div className="space-y-10 break-keep">
      <section aria-labelledby="te-book">
        <h2 id="te-book" ref={head} tabIndex={-1} className="scroll-mt-24 font-sans text-3xl font-bold leading-10 text-foreground outline-none">{left.length ? <>할 일이 <span className="text-primary">{left.length}개</span> 남았어요</> : "모두 하셨어요"}</h2>
        <p className="mb-4 mt-1 text-lg leading-8 text-muted-foreground">{left.length ? "위에서부터 하나씩 하세요. 하고 나면 도장을 누르세요." : "애쓰셨어요. 서류와 영수증은 버리지 말고 모아 두세요."}</p>
        <Passbook rows={steps.map((s) => ({ id: s.id, left: s.due ? <>{koDate(s.due)}{s.due.slice(0, 4) !== today.slice(0, 4) && <span className="block text-base font-normal">{s.due.slice(0, 4)}년</span>}</> : s.soon, label: s.label, hint: s.due && s.due < today && !marks.done.includes(s.id) ? "날짜가 지났어요" : undefined }))} done={marks.done} current={cur?.id} onSelect={show} onStamp={stamp} />
      </section>

      {cur && (
        <section ref={now} aria-labelledby="te-now" className="scroll-mt-20">
          <h2 id="te-now" className="mb-2 font-sans text-lg font-bold text-primary">{cur.id === left[0]?.id ? "지금은 이것 하나만 하세요" : "이 일은 이렇게 해요"}</h2>
          <Now key={cur.id} s={cur} today={today} done={marks.done.includes(cur.id)} onEdit={onEdit} onStamp={() => stamp(cur.id)} />
        </section>
      )}

      {relief.length > 0 && <CompareBars title="빨리 신고할수록 더 붙는 돈이 줄어요" caption="신고를 안 했거나 덜 해서 붙는 돈(가산세) 전체를 100으로 본 그림이에요. (국세기본법 제48조②)" items={relief} format={(n) => `${n}%`} />}

      {(view.flags.length > 0 || view.handOff) && (
        <section aria-labelledby="te-know">
          <h2 id="te-know" className="font-sans text-2xl font-bold text-foreground">알아 두세요</h2>
          <ul className="mt-2 space-y-4">{view.flags.map((f) => <li key={f.text} className={`border-l-4 pl-4 text-lg leading-8 text-foreground ${f.tone === "warn" ? "border-warning" : "border-primary"}`}>{plainNote(f.text)}</li>)}{view.handOff && <li className="border-l-4 border-warning pl-4 text-lg leading-8 text-foreground">{view.handOff}</li>}</ul>
        </section>
      )}

      <section aria-label="가족에게 알리기와 인쇄" className="space-y-3">
        <button type="button" className={bigSub} onClick={() => void send()}>가족에게 문자로 보내기</button>
        <button type="button" className={bigSub} onClick={() => { onTrack("case_print"); print(); }}>큰 글씨 종이로 인쇄하기</button>
        <p className="text-lg text-foreground empty:hidden" aria-live="polite">{note}</p>
        <HelpBar />
      </section>

      <section aria-label="더 보기">
        <details>
          <summary className="flex min-h-14 cursor-pointer items-center text-lg font-bold text-primary">내가 적은 것 보고 고치기</summary>
          <ul className="divide-y divide-border">
            {questions.map((q) => (
              <li key={q.key} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0"><span className="block text-base text-muted-foreground">{q.ask}</span><span className="block text-lg font-bold text-foreground">{shownAnswer(q) ?? "아직 몰라요"}</span></span>
                <button type="button" aria-label={`${q.ask} 고치기`} className={`shrink-0 px-2 ${line}`} onClick={() => onEdit(q.key)}>고치기</button>
              </li>
            ))}
          </ul>
        </details>
        <button type="button" className="flex min-h-14 w-full items-center text-left text-lg font-bold text-primary" onClick={onDetail}>자세히 보기 (계산기, 법 조문, AI에게 넘기기)</button>
        <button type="button" className="flex min-h-14 w-full items-center text-left text-lg font-bold text-primary" onClick={onOther}>다른 일 보기</button>
      </section>
      <Paper steps={left.length ? left : steps} today={today} />
    </div>
  );
}
