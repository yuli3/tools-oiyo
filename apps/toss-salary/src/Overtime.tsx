import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState } from "react";
import { krMinWage } from "../../../src/lib/kr-min-wage.ts";
import { overtimePay } from "./calc.ts";

const STORE = "oiyo-overtime:v1";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const digits = (s: string) => s.replace(/[^\d]/g, "").slice(0, 9);
/** 2.5시간처럼 소수 한 자리까지 받아요. */
const hoursText = (s: string) => /^\d{0,3}(\.\d?)?/.exec(s.replace(/[^\d.]/g, ""))?.[0] ?? "";

// 시급을 고치기 전에는 오늘의 최저임금을 써요(2027-01-01부터 10,700원). 그래서 안 고친 값은 비워 둬요.
interface State { isMonthly: boolean; hourly: string | null; monthly: string; overtime: string; night: string; holiday: string; over8: string; smallFirm: boolean }
const DEFAULTS: State = { isMonthly: false, hourly: null, monthly: "2800000", overtime: "10", night: "5", holiday: "8", over8: "0", smallFirm: false };

function load(): State {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

function Field({ label, value, suffix, onChange }: { label: string; value: string; suffix: string; onChange: (v: string) => void }) {
  return <TextField variant="box" label={label} aria-label={label} labelOption="sustain" inputMode="decimal" suffix={suffix} value={value} onChange={(e) => onChange(e.target.value)} />;
}

function Row({ label, value }: { label: string; value: string }) {
  return <ListRow contents={<ListRow.Texts type="1RowTypeA" top={label} />} right={<ListRow.Texts type="Right1RowTypeA" top={value} />} />;
}

export default function Overtime() {
  const [s, setS] = useState<State>(load);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {
      /* 저장이 안 돼도 화면은 그대로 써요. */
    }
  }, [s]);

  const min = krMinWage();
  const hourlyText = s.hourly ?? String(min.hourly);
  const holiday = Number(s.holiday) || 0;
  const over8 = Number(s.over8) || 0;
  const overtime = Number(s.overtime) || 0;
  const wage = Number(s.isMonthly ? s.monthly : hourlyText) || 0;
  const r = overtimePay({ wage, isMonthly: s.isMonthly, overtime, night: Number(s.night) || 0, holiday, holidayOver8: over8, smallFirm: s.smallFirm });
  const max = Math.max(1, ...r.rows.map((x) => x.pay));
  const warn = [
    wage > 0 && r.hourly < min.hourly ? `시급 ${won(r.hourly)}은 ${min.year}년 최저임금 ${won(min.hourly)}보다 낮아요. 회사에 먼저 확인해 보세요.` : "",
    over8 > holiday ? "하루 8시간을 넘긴 시간이 휴일에 일한 시간보다 길어요." : "",
    !s.smallFirm && overtime > 52 ? "연장근로는 1주 12시간, 한 달로 치면 약 52시간이 보통 한도예요." : "",
  ].filter(Boolean);

  return (
    <main className="page">
      <header className="head">
        <h1>야간·연장수당 계산기</h1>
        <p>더 일한 시간을 넣으면 이번 달에 받을 수당을 보여 드려요.</p>
      </header>
      <section className="hero" aria-live="polite">
        <p className="hero-title">이번 달에 받을 수당 (세금 떼기 전)</p>
        <p className="hero-amount">{wage > 0 ? won(r.total) : s.isMonthly ? "월급을 넣어 주세요" : "시급을 넣어 주세요"}</p>
        <p className="hero-sub">{s.smallFirm ? "직원 5명 미만 회사는 일한 시간만큼만 받아요." : `그중 ${won(r.extra)}은 법에서 더 얹어 주는 돈이에요.`}</p>
      </section>
      {r.total > 0 ? (
        <figure className="viz">
          <figcaption>{s.smallFirm ? "일한 시간만큼 받는 돈이에요." : <>파란 부분이 <b>더 얹어 받는 돈</b>이에요.</>}</figcaption>
          <ul className="bars">
            {r.rows.map((x) => (
              <li key={x.id}>
                <span>{x.label}</span>
                <span className="track" aria-hidden="true">
                  {x.plain > 0 ? <span className="p" style={{ width: `${(x.plain / max) * 100}%` }} /> : null}
                  {x.extra > 0 ? <span className="x" style={{ width: `${(x.extra / max) * 100}%` }} /> : null}
                </span>
                <b>{won(x.pay)}</b>
              </li>
            ))}
          </ul>
          <ul className="legend">
            <li><i className="p" />일한 시간만큼</li>
            {s.smallFirm ? null : <li><i className="x" />더 얹어 받는 돈</li>}
          </ul>
        </figure>
      ) : null}
      {warn.map((w) => <p key={w} className="note warn">{w}</p>)}
      <div className="fields">
        <SegmentedControl value={s.isMonthly ? "month" : "hour"} onChange={(v) => set({ isMonthly: v === "month" })} alignment="fluid">
          <SegmentedControl.Item value="hour">시급</SegmentedControl.Item>
          <SegmentedControl.Item value="month">월급</SegmentedControl.Item>
        </SegmentedControl>
        {s.isMonthly ? (
          <Field label="매달 고정으로 받는 월급 (세금 떼기 전)" suffix="원" value={s.monthly ? Number(s.monthly).toLocaleString("ko-KR") : ""} onChange={(v) => set({ monthly: digits(v) })} />
        ) : (
          <Field label="시급" suffix="원" value={hourlyText ? Number(hourlyText).toLocaleString("ko-KR") : ""} onChange={(v) => set({ hourly: digits(v) })} />
        )}
        <Field label="연장: 하루 8시간·주 40시간 넘게 일한 시간" suffix="시간" value={s.overtime} onChange={(v) => set({ overtime: hoursText(v) })} />
        <Field label="야간: 밤 10시~아침 6시에 일한 시간" suffix="시간" value={s.night} onChange={(v) => set({ night: hoursText(v) })} />
        <Field label="휴일: 쉬는 날 일한 시간" suffix="시간" value={s.holiday} onChange={(v) => set({ holiday: hoursText(v) })} />
        {holiday > 8 ? <Field label="휴일 중 하루 8시간을 넘긴 시간" suffix="시간" value={s.over8} onChange={(v) => set({ over8: hoursText(v) })} /> : null}
        <p className="pick">회사 직원 수</p>
        <SegmentedControl value={s.smallFirm ? "small" : "regular"} onChange={(v) => set({ smallFirm: v === "small" })} alignment="fluid">
          <SegmentedControl.Item value="regular">5명 이상</SegmentedControl.Item>
          <SegmentedControl.Item value="small">5명 미만</SegmentedControl.Item>
        </SegmentedControl>
      </div>
      <section className="list">
        <Row label="계산에 쓴 시급" value={won(r.hourly)} />
        <Row label="연장근로" value={s.smallFirm ? "시급의 1배" : "시급의 1.5배"} />
        <Row label="야간근로" value={s.smallFirm ? "더 붙지 않아요" : "시급의 0.5배를 더"} />
        <Row label="휴일근로" value={s.smallFirm ? "시급의 1배" : "1.5배, 8시간 넘으면 2배"} />
      </section>
      <footer className="foot">
        <p>밤 10시 넘어 연장으로 일한 시간은 연장과 야간 두 칸에 모두 넣으세요. 두 가지를 다 받아요. 월급은 주 40시간 기준 209시간으로 나눠 시급을 구해요. 정기상여금이 있으면 시급이 더 높을 수 있어요. 추정치라 실제 금액은 근로계약서와 다를 수 있고, 궁금한 점은 고용노동부 1350에서 물어볼 수 있어요.</p>
        <p>근거: 근로기준법 제11조·제53조·제56조 · 2026-12-30 확인</p>
      </footer>
    </main>
  );
}
