// 3D 출력비·시간 계산기 (2026-12-23). Claude 3D Builds 같은 도구로 만든 모델을 뽑기 전에 "얼마·몇 시간"을 어림해요.
// 재료 밀도는 흔히 쓰는 근삿값(g/cm³), 단가·전력·속도는 예시값이라 화면에서 고쳐 쓰게 해요.
import { ELECTRICITY } from "./kr-electricity-2026.ts";
import { KR_RATES_2026 } from "./kr-rates-2026.mjs";

export type Material = "pla" | "petg" | "abs" | "tpu" | "resin";
export type Printer = "basic" | "fast" | "resin";

export const MATERIALS: Record<Material, { label: string; density: number }> = {
  pla: { label: "PLA", density: 1.24 },
  petg: { label: "PETG", density: 1.27 },
  abs: { label: "ABS·ASA", density: 1.05 },
  tpu: { label: "TPU", density: 1.21 },
  resin: { label: "Resin", density: 1.12 },
};

/** 시간당 뽑아내는 양(g/h)과 평균 전력(W). 노즐 0.4mm·기본 설정 기준 어림값. */
export const PRINTERS: Record<Printer, { gramsPerHour: number; watts: number }> = {
  basic: { gramsPerHour: 15, watts: 120 },
  fast: { gramsPerHour: 35, watts: 150 },
  resin: { gramsPerHour: 25, watts: 60 },
};

export type Currency = "KRW" | "USD" | "JPY" | "CNY" | "EUR";

/** 예시 단가: 재료 1kg, 전기 1kWh, 프린터 값. 고지서·영수증 값으로 바꿔 쓰는 출발점. */
export const EXAMPLE_PRICES: Record<Currency, { perKg: Record<Material, number>; kwh: number; printer: number; resinPrinter: number; labor: number }> = {
  KRW: { perKg: { pla: 25_000, petg: 27_000, abs: 27_000, tpu: 40_000, resin: 45_000 }, kwh: krMarginalKwh(), printer: 500_000, resinPrinter: 400_000, labor: KR_RATES_2026.minimumWage },
  USD: { perKg: { pla: 20, petg: 22, abs: 22, tpu: 32, resin: 35 }, kwh: 0.18, printer: 400, resinPrinter: 300, labor: 15 },
  JPY: { perKg: { pla: 2_800, petg: 3_000, abs: 3_000, tpu: 4_500, resin: 5_000 }, kwh: 31, printer: 60_000, resinPrinter: 45_000, labor: 1_100 },
  CNY: { perKg: { pla: 80, petg: 85, abs: 85, tpu: 130, resin: 150 }, kwh: 0.6, printer: 2_500, resinPrinter: 2_000, labor: 25 },
  EUR: { perKg: { pla: 22, petg: 24, abs: 24, tpu: 35, resin: 40 }, kwh: 0.25, printer: 400, resinPrinter: 300, labor: 12 },
};

/** 주택용 2구간(201~400kWh) 한 kWh 더 쓸 때 값: 전력량요금+기후환경+연료비조정에 부가세·전력기금. */
export function krMarginalKwh(): number {
  const e = ELECTRICITY;
  const base = e.energy[1] + e.climate + e.fuelAdjustment;
  return Math.round(base * (1 + e.vatRate + e.fundRate) * 10) / 10;
}

export interface PrintJob {
  material: Material;
  printer: Printer;
  grams: number;
  /** 0이면 무게와 프린터 속도로 어림 */
  hours: number;
  pricePerKg: number;
  kwhPrice: number;
  /** 서포트·브림·퍼지로 버리는 비율 0~1 */
  waste: number;
  printerPrice: number;
  printerLifeHours: number;
  laborRate: number;
  laborMinutes: number;
  /** 실패해서 다시 뽑을 확률 0~1 */
  failRate: number;
  /** 판매가 이윤율 0~ (1 = 원가의 2배) */
  markup: number;
}

export interface PrintCost {
  hours: number;
  hoursEstimated: boolean;
  material: number;
  electricity: number;
  wear: number;
  labor: number;
  failure: number;
  total: number;
  perGram: number;
  sellPrice: number;
  kwh: number;
}

const pos = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

export function gramsFromVolume(cm3: number, material: Material): number {
  return pos(cm3) * MATERIALS[material].density;
}

export function printCost(j: PrintJob): PrintCost {
  const grams = pos(j.grams);
  const hoursEstimated = !(pos(j.hours) > 0);
  const hours = hoursEstimated ? grams / PRINTERS[j.printer].gramsPerHour : pos(j.hours);
  const kwh = (PRINTERS[j.printer].watts * hours) / 1000;
  const material = (grams * (1 + pos(j.waste)) / 1000) * pos(j.pricePerKg);
  const electricity = kwh * pos(j.kwhPrice);
  const wear = pos(j.printerLifeHours) > 0 ? (pos(j.printerPrice) / j.printerLifeHours) * hours : 0;
  const labor = (pos(j.laborRate) * pos(j.laborMinutes)) / 60;
  const machine = material + electricity + wear;
  // 실패하면 재료·전기·마모를 다시 써요(손질 시간은 한 번). 기댓값 = p/(1-p)번 더 뽑기.
  const p = Math.min(0.9, pos(j.failRate));
  const failure = machine * (p / (1 - p));
  const total = machine + labor + failure;
  return { hours, hoursEstimated, material, electricity, wear, labor, failure, total, perGram: grams > 0 ? total / grams : 0, sellPrice: total * (1 + pos(j.markup)), kwh };
}

/** 가정 하나씩 바꿔 본 총액 차이, 큰 순서. */
export function swings(j: PrintJob): { key: string; delta: number }[] {
  const base = printCost(j).total;
  const alt: [string, Partial<PrintJob>][] = [
    ["weight×2", { grams: j.grams * 2, hours: j.hours * 2 }],
    ["filament×1.5", { pricePerKg: j.pricePerKg * 1.5 }],
    ["electricity×2", { kwhPrice: j.kwhPrice * 2 }],
    ["fail+20pt", { failRate: Math.min(0.9, j.failRate + 0.2) }],
    ["labor+30min", { laborMinutes: j.laborMinutes + 30 }],
  ];
  return alt.map(([key, patch]) => ({ key, delta: printCost({ ...j, ...patch }).total - base })).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}
