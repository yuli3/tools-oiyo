// 토스 미니앱 「이사·집 비용」 계산 묶음. 새 공식은 없고 tools.oiyo.net과 같은 함수를 그대로 불러요.
// 세 얻기: kr-rent-move-flow-2026.ts (공인중개사법 시행규칙 별표1, 조세특례제한법 제95조의2, 부동산거래신고법 제6조의2)
// 집 사기: kr-real-estate-tax.ts (지방세법 제11조·제13조의2·제151조) + kr-brokerage-fee.ts
// 전세를 월세로: kr-home-scenarios.ts (주택임대차보호법 제7조의2, 시행령 제9조)
import { brokerageFee, leaseBase } from "../../../src/lib/kr-brokerage-fee.ts";
import { convertRent, legalConversionCap } from "../../../src/lib/kr-home-scenarios.ts";
import { acquisitionTax, type AcquisitionInput } from "../../../src/lib/kr-real-estate-tax.ts";
import { rentMoveFlow } from "../../../src/lib/kr-rent-move-flow-2026.ts";

export interface RentForm {
  deposit: number;
  rent: number;
  salary: number;
  /** 무주택 세대주이고 집이 85㎡ 이하 또는 기준시가 4억 원 이하(사용자가 직접 확인) */
  eligible: boolean;
}

/** 세 들어 이사할 때: 복비, 열두 달 월세, 연말정산에서 줄어드는 세금, 할 일 날짜. */
export function rentMove(f: RentForm, year: number) {
  // 청년월세 지원은 나이·부모 소득까지 물어야 해서 이 화면에서는 계산하지 않아요(livesApart: false → 지원 없음).
  const r = rentMoveFlow({ deposit: f.deposit, monthlyRent: f.rent, salary: f.salary, age: 40, rentCreditEligible: f.eligible, livesApart: false, youthAssets: 0, year });
  const months = Array.from({ length: 12 }, (_, i) => ({ rent: f.rent, fee: i === 0 ? r.oneTime : 0 }));
  return {
    fee: r.brokerage.fee,
    vat: r.brokerage.vat,
    feeTotal: r.oneTime,
    feeRate: r.brokerage.rate,
    rentYear: f.rent * 12,
    credit: f.rent > 0 ? r.rentCredit.yearly : 0,
    creditState: r.rentCredit.state,
    firstYear: r.oneTime + f.rent * 12,
    months,
    reportRequired: r.report.required,
  };
}

/** 집을 살 때 집값 말고 더 드는 돈: 취득세 세 가지 + 복비. */
export function buyHome(i: AcquisitionInput) {
  const t = acquisitionTax(i);
  const b = brokerageFee("sale", i.price);
  return { ...t, fee: b.fee, vat: b.vat, feeTotal: b.fee + b.vat, extra: t.total + b.fee + b.vat };
}

/** 취득세율 곡선: 지금 고른 조건 그대로 집값만 바꿔 본 값. */
export function rateCurve(i: AcquisitionInput, max: number, steps = 60) {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const price = (max / steps) * k;
    return { price, rate: acquisitionTax({ ...i, price }).rate };
  });
}

export interface ConvertForm {
  jeonse: number;
  deposit: number;
  /** % 단위 */
  rate: number;
  baseRate: number;
}

export function convert(f: ConvertForm) {
  const cap = legalConversionCap(f.baseRate / 100);
  const at = (deposit: number, rate: number) => convertRent({ jeonse: f.jeonse, deposit, rate, baseRate: f.baseRate / 100 });
  const deposit = Math.min(f.deposit, f.jeonse);
  return { deposit, rent: at(deposit, f.rate / 100), cap, capRent: at(deposit, cap), overCap: f.rate / 100 > cap + 1e-9, rentAtZero: at(0, f.rate / 100), capAtZero: at(0, cap) };
}

export interface FeeForm {
  kind: "sale" | "lease";
  price: number;
  deposit: number;
  rent: number;
}

/** 구간 이름은 별표1의 금액 경계, 요율은 각 구간 안의 값으로 엔진에 물어봐요(요율을 여기 다시 적지 않아요). */
const BANDS = {
  sale: [[0, 0.5], [0.5, 2], [2, 9], [9, 12], [12, 15], [15, Infinity]],
  lease: [[0, 0.5], [0.5, 1], [1, 6], [6, 12], [12, 15], [15, Infinity]],
} as const;
const EOK = 100_000_000;
const eok = (n: number) => (n < 1 ? "5천만" : `${n}억`);

export function fee(f: FeeForm) {
  const base = f.kind === "sale" ? f.price : leaseBase(f.deposit, f.rent);
  const r = brokerageFee(f.kind, base);
  const bands = BANDS[f.kind].map(([from, to]) => ({
    label: to === Infinity ? `${eok(from)} 이상` : `${eok(to)} 미만`,
    rate: brokerageFee(f.kind, from * EOK).rate,
    on: base >= from * EOK && base < to * EOK,
  }));
  return { base, ...r, total: r.fee + r.vat, bands };
}
