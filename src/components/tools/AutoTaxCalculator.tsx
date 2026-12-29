import { useEffect, useState } from "react";
import ChoiceChips from "./payroll/ChoiceChips";
import NumberField from "./payroll/NumberField";
import CompareBars from "./viz/CompareBars";
import { autoTax, defaultTaxYear, nextPrepayMonth, prepayPlan, type FuelKind, type Half, type PrepayMonth } from "../../lib/kr-auto-tax";
import { localIsoDate } from "../../lib/local-date";
import RollNumber from "../motion/RollNumber";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const day = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;
const SIZES = [
  { label: "경차", cc: 998 },
  { label: "준중형", cc: 1598 },
  { label: "중형", cc: 1998 },
  { label: "대형", cc: 2497 },
] as const;

export default function AutoTaxCalculator() {
  // 서버가 그린 화면과 같게 2027년으로 시작하고, 화면이 뜨면 기기 날짜로 맞춰요.
  const [taxYear, setTaxYear] = useState(2027);
  const [baseYear, setBaseYear] = useState(2027);
  const [fuel, setFuel] = useState<FuelKind>("engine");
  const [cc, setCc] = useState(1998);
  const [regYear, setRegYear] = useState(2023);
  const [regHalf, setRegHalf] = useState<Half>("first");
  const [month, setMonth] = useState<PrepayMonth>(1);

  useEffect(() => {
    const today = localIsoDate();
    const year = defaultTaxYear(today);
    setBaseYear(year);
    setTaxYear(year);
    setMonth(nextPrepayMonth(today, prepayPlan({ fuel: "engine", cc: 1998, taxYear: year, regYear: year, regHalf: "first" }).options));
  }, []);

  const input = { fuel, cc: Number.isFinite(cc) ? cc : 0, taxYear, regYear, regHalf };
  const { base, options, oneBill } = prepayPlan(input);
  const pick = options.find((o) => o.month === month) ?? options[0];
  const outlook = [0, 1, 2, 3, 4].map((i) => ({ year: taxYear + i, total: autoTax({ ...input, taxYear: taxYear + i }).total }));

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <ChoiceChips
          legend="어떤 차인가요? (자가용 승용차)"
          value={fuel}
          options={[
            { value: "engine", label: "휘발유·경유·LPG·하이브리드" },
            { value: "electric", label: "전기·수소차" },
          ]}
          onChange={setFuel}
        />
        {fuel === "engine" && (
          <div className="space-y-3">
            <ChoiceChips
              legend="차 크기 (배기량을 모르면 골라 주세요)"
              value={String(cc)}
              options={SIZES.map((s) => ({ value: String(s.cc), label: `${s.label} ${s.cc.toLocaleString("ko-KR")}cc` }))}
              onChange={(v) => setCc(Number(v))}
            />
            <NumberField label="배기량 (자동차등록증에 적혀 있어요)" value={cc} onChange={setCc} suffix="cc" step={1} min={0} />
          </div>
        )}
        <label className="block">
          <span className="text-sm font-medium text-muted-foreground">처음 등록한 해</span>
          <select
            value={regYear}
            onChange={(event) => setRegYear(Number(event.target.value))}
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground"
          >
            {Array.from({ length: 26 }, (_, i) => baseYear - 1 - i).map((y) => (
              <option key={y} value={y}>{y}년</option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-muted-foreground">{baseYear}년에 새로 등록한 차는 그해 세금을 등록한 날부터 날짜로 나눠 내서 이 계산과 달라요.</span>
        </label>
        <ChoiceChips
          legend="등록한 때"
          value={regHalf}
          options={[
            { value: "first", label: "1~6월" },
            { value: "second", label: "7~12월" },
          ]}
          onChange={setRegHalf}
        />
        <ChoiceChips
          legend="언제 한 번에 낼까요?"
          value={String(pick.month)}
          options={options.map((o) => ({ value: String(o.month), label: `${o.month}월` }))}
          onChange={(v) => setMonth(Number(v) as PrepayMonth)}
        />
      </div>

      <div className="space-y-4 rounded-2xl border-2 border-primary/30 bg-card p-5 shadow-sm">
        <div>
          <div className="text-sm font-semibold text-muted-foreground">{taxYear}년 {pick.month}월에 한 번에 내면</div>
          <div className="mt-1 text-3xl font-black text-primary"><RollNumber value={won(pick.saving)} /> 덜 내요</div>
          <p className="mt-2 text-sm text-foreground" aria-live="polite">
            1년 세금 {won(base.total)} → <strong>{won(pick.total)}</strong>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{pick.automatic ? "신청하지 않아도 6월 고지서에서 저절로 깎여요. 6월 30일까지 내면 돼요." : `신청하고 내는 기간: ${day(pick.opens)}~${day(pick.closes)}`}</p>
          {oneBill && !pick.automatic && <p className="mt-1 text-sm text-muted-foreground">이 차는 1년 세금이 10만 원 이하라 6월에 한꺼번에 고지돼요. 그 전에 내면 조금 더 깎여요.</p>}
        </div>
        <CompareBars
          title="내는 달마다 덜 내는 돈"
          caption="빨리 낼수록 남은 날이 많아서 더 깎여요."
          items={options.map((o) => ({ label: `${o.month}월 (${day(o.closes)}까지)`, value: o.saving, current: o.month === pick.month }))}
          currentNote=" · 고른 달"
          format={won}
        />
      </div>

      <div className="space-y-2 text-sm">
        <h2 className="text-base font-semibold text-foreground">{taxYear}년 세금은 이렇게 나왔어요</h2>
        {base.periods.map((p) => (
          <div key={p.period} className="flex justify-between gap-3 text-muted-foreground">
            <span>{p.period === 1 ? "6월" : "12월"}에 내는 자동차세{p.age > 0 ? ` (${p.age}년째 차${p.relief > 0 ? `, ${Math.round(p.relief * 100)}% 깎임` : ""})` : " (등록 전이라 없음)"}</span>
            <span className="shrink-0 font-medium tabular-nums text-foreground">{won(p.tax)}</span>
          </div>
        ))}
        <div className="flex justify-between gap-3 text-muted-foreground">
          <span>지방교육세 (자동차세의 30%)</span>
          <span className="shrink-0 font-medium tabular-nums text-foreground">{won(base.educationTax)}</span>
        </div>
      </div>

      {fuel === "engine" && (
        <CompareBars
          title="이 차를 계속 타면 해마다 내는 세금"
          caption="3년째부터 해마다 5%씩, 12년째에 절반까지 줄어요. 지금 세율이 그대로일 때예요."
          items={outlook.map((o) => ({ label: `${o.year}년`, value: o.total, current: o.year === taxYear }))}
          currentNote=" · 이번 계산"
          format={won}
        />
      )}

      <section className="space-y-2 text-sm">
        <h2 className="text-base font-semibold text-foreground">신청하고 내는 곳</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>인터넷: 아래 위택스, 서울은 이택스</li>
          <li>휴대폰 앱: 스마트 위택스, 서울은 「서울시 세금납부」(STAX)</li>
          <li>전화·방문: 차를 등록한 시·군·구청 세무과. 서울은 전화로 신청하면 낼 돈과 가상계좌를 문자로 보내 줘요(번호를 모르면 120).</li>
        </ul>
        <p>
          <a className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4" href="https://www.wetax.go.kr" target="_blank" rel="noopener">위택스에서 연납 신청하기</a>
          <span className="text-muted-foreground"> · 서울은 </span>
          <a className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4" href="https://etax.seoul.go.kr" target="_blank" rel="noopener">이택스(ETAX)</a>
        </p>
      </section>
    </div>
  );
}
