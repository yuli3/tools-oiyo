// 自動車税(種別割) 自家用乗用車。Logic: lib/world-car-tax-2026.ts
import { useState } from "react";
import { CAR_TAX_AS_OF, jpAutomobileTax, type JpFuel } from "../../../lib/world-car-tax-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "jidoshazei-keisan-2026";

export default function JpCarTax() {
  const [x, setX] = useState({ cc: 1496, fuel: "gasoline" as JpFuel, registered: "2022-05-10" });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { cc: x.cc, fuel: x.fuel, registered: x.registered, fiscalYear: 2026 };
  const r = jpAutomobileTax(base);
  const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;
  return (
    <CurveShell toolId={TOOL} lang="ja" currency="JPY"
      curve={{ title: "総排気量と年税額", caption: "排気量の区分ごとに税額が段階的に上がります。", xLabel: "総排気量 (cc)", yLabel: "年税額", min: 500, max: 7000, step: 100, current: x.cc, f: (v) => jpAutomobileTax({ ...base, cc: v, fuel: x.fuel === "electric" ? "gasoline" : x.fuel }).yearly, formatX: (v) => `${v.toLocaleString("ja-JP")}cc`, formatY: yen, onPick: (v) => upd({ cc: v, fuel: x.fuel === "electric" ? "gasoline" : x.fuel }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<JpFuel> legend="燃料" value={x.fuel} options={[{ value: "gasoline", label: "ガソリン" }, { value: "diesel", label: "ディーゼル" }, { value: "hybrid", label: "ハイブリッド" }, { value: "electric", label: "電気" }]} onChange={(v) => upd({ fuel: v })} />
          {x.fuel !== "electric" && <NumberField label="総排気量（車検証の「総排気量」）" value={x.cc} onChange={(v) => upd({ cc: Math.max(0, Math.round(v)) })} step={100} suffix="cc" />}
          {(
            <label className="flex flex-col gap-1 text-sm font-medium">
              初回新規登録日（車検証の「初度登録年月」）
              <input type="date" value={x.registered} onChange={(e) => e.target.value && upd({ registered: e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
            </label>
          )}
          <LaborResult mode={mode} headline={`年税額 ${yen(r.yearly)}${r.heavy ? "（重課でおおむね15％増）" : ""}`} items={r.items} dates={[]} datesTitle="" note={`総務省・都道府県の公表資料による一般的な情報です。令和8年度（2026年度）。${CAR_TAX_AS_OF}更新。入力内容はブラウザの外に送られません。`} />
        </>
      )}
    </CurveShell>
  );
}
