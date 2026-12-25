// 법인세법 감가상각 내용연수·상각범위액. 계산: lib/kr-tax-depreciation-2026.ts
import { useState } from "react";
import { KR_DEPRECIATION_AS_OF, krDepreciation, type KrDepreciationInput } from "../../lib/kr-tax-depreciation-2026";
import type { LItem } from "../../lib/world-labor-pack-2026";
import LaborResult from "./labor/LaborResult";
import ChoiceChips from "./payroll/ChoiceChips";
import NumberField from "./payroll/NumberField";
import CurveShell from "./viz/CurveShell";
import { track } from "./viz/track";

const TOOL = "kr-tax-depreciation-useful-life-calculator";
type Basis = "building" | "industry";
type Row = "1" | "2" | "3" | "4";
type YN = "y" | "n";
type M = "straight" | "declining";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

export default function KrTaxDepreciation() {
  const [x, setX] = useState({ basis: "building" as Basis, row: "1" as Row, special: "n" as YN, ksic: 25, years: 0, cost: 30_000_000, method: "straight" as M });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const input = (years: number): KrDepreciationInput => ({ basis: x.basis, row: Number(x.row), special: x.special === "y", ksic: String(x.ksic).padStart(2, "0"), reportedYears: years || undefined, cost: x.cost, method: x.method });
  const r = krDepreciation(input(x.years));
  if ("error" in r) {
    return <p className="text-sm text-warning" role="alert">{r.error}</p>;
  }
  const items: LItem[] = [
    { tone: "info", text: `${r.basis}: 기준내용연수 ${r.range.base}년, 범위 ${r.range.min}~${r.range.max}년`, cite: "시행규칙 별표 5·6" },
    { tone: r.usedReported ? "good" : "info", text: r.usedReported ? `신고한 ${r.years}년을 써요.` : `신고하지 않으면 기준내용연수 ${r.years}년을 써요.`, cite: "시행령 제28조 ①2" },
    { tone: "info", text: `${x.method === "declining" ? "정률법" : "정액법"} 상각률 ${r.rate.toFixed(3)} → 첫해 상각범위액 ${won(r.firstYearLimit)}`, cite: "시행규칙 별표 4" },
    ...(r.reportedOutOfRange ? [{ tone: "warn" as const, text: `넣은 연수가 범위(${r.range.min}~${r.range.max}년) 밖이라 기준내용연수로 계산했어요.`, cite: "시행령 제28조 ①2" }] : []),
    ...(r.exception ? [{ tone: "warn" as const, text: `이 업종의 단서: ${r.exception}`, cite: "시행규칙 별표 6" }] : []),
    ...r.rules.map((t) => ({ tone: "info" as const, text: t, cite: "법인세법 시행령 제28조" })),
  ];
  return (
    <CurveShell toolId={TOOL} lang="ko" currency="KRW"
      curve={{ title: "신고 내용연수별 첫해 상각범위액", caption: "범위 안에서 짧게 신고할수록 첫해에 비용으로 넣을 수 있는 한도가 커져요.", xLabel: "내용연수(년)", yLabel: "첫해 상각범위액", min: r.range.min, max: r.range.max, step: 1, current: r.years, f: (v) => { const k = krDepreciation(input(v)); return "error" in k ? 0 : k.firstYearLimit; }, formatX: (v) => `${v}년`, formatY: won, onPick: (v) => upd({ years: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<Basis> legend="어느 표를 쓰나요?" value={x.basis} options={[{ value: "building", label: "건물·차량·비품 (별표 5)" }, { value: "industry", label: "업종별 기계 등 (별표 6)" }]} onChange={(v) => upd({ basis: v, years: 0 })} />
          {x.basis === "building" ? (
            <ChoiceChips<Row> legend="자산" value={x.row} options={[{ value: "1", label: "차량·공구·비품 5년" }, { value: "2", label: "선박·항공기 12년" }, { value: "3", label: "연와조·목조 등 건물 20년" }, { value: "4", label: "철골·철근콘크리트 건물 40년" }]} onChange={(v) => upd({ row: v, years: 0 })} />
          ) : (
            <NumberField label="한국표준산업분류 중분류 2자리 (예: 25 금속가공, 62 소프트웨어)" value={x.ksic} onChange={(v) => upd({ ksic: Math.max(1, Math.min(99, Math.round(v))), years: 0 })} step={1} />
          )}
          <NumberField label="취득가액 (원)" value={x.cost} onChange={(v) => upd({ cost: v })} step={1_000_000} />
          <ChoiceChips<M> legend="상각 방법" value={x.method} options={[{ value: "straight", label: "정액법" }, { value: "declining", label: "정률법" }]} onChange={(v) => upd({ method: v })} />
          {mode === "expert" && (
            <>
              <NumberField label="신고한 내용연수 (0 = 신고 안 함)" value={x.years} onChange={(v) => upd({ years: Math.max(0, Math.round(v)) })} step={1} />
              {x.basis === "building" && (x.row === "3" || x.row === "4") && <ChoiceChips<YN> legend="공장·창고·변전소·차고 등이거나 진동·부식이 심한가요? (별표 5 비고 3)" value={x.special} options={[{ value: "n", label: "아니요" }, { value: "y", label: "예" }]} onChange={(v) => upd({ special: v, years: 0 })} />}
            </>
          )}
          <LaborResult mode={mode} headline={`내용연수 ${r.years}년 · 첫해 상각범위액 약 ${won(r.firstYearLimit)}`} sub={`범위 ${r.range.min}~${r.range.max}년`} items={items} dates={[]} datesTitle="" note={`법인세법 시행규칙(2026. 7. 1. 시행) 별표 4·5·6과 시행령 제28조 기준, ${KR_DEPRECIATION_AS_OF} 확인. 일반 정보이며 세무 대리가 아니에요. 입력은 브라우저 밖으로 나가지 않아요.`} />
          {mode === "expert" && (
            <table className="mt-4 w-full text-sm tabular-nums">
              <caption className="text-left font-semibold">연도별 상각범위액</caption>
              <thead><tr><th className="text-left">연도</th><th className="text-right">상각범위액</th><th className="text-right">미상각잔액</th></tr></thead>
              <tbody>{r.schedule.map((s) => <tr key={s.year}><td>{s.year}년차</td><td className="text-right">{won(s.limit)}</td><td className="text-right">{won(s.bookValue)}</td></tr>)}</tbody>
            </table>
          )}
        </>
      )}
    </CurveShell>
  );
}
