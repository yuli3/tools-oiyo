// 臺灣 使用牌照稅（自用小客車）。Logic: lib/world-car-tax-2026.ts
import { useState } from "react";
import { CAR_TAX_AS_OF, twVehicleLicenseTax, type TwFuel } from "../../../lib/world-car-tax-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "taiwan-vehicle-license-tax-calculator";

export default function TwCarTax() {
  const [x, setX] = useState({ cc: 1798, fuel: "gasoline" as TwFuel });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = twVehicleLicenseTax({ fuel: x.fuel, cc: x.cc, year: 2027 });
  const ntd = (n: number) => `${n.toLocaleString("zh-TW")}元`;
  return (
    <CurveShell toolId={TOOL} lang="zh" currency="TWD"
      curve={{ title: "排氣量與全年稅額", caption: "稅額依排氣量級距跳升。", xLabel: "汽缸總排氣量 (cc)", yLabel: "全年稅額", min: 500, max: 8000, step: 100, current: x.cc, f: (v) => twVehicleLicenseTax({ fuel: "gasoline", cc: v }).yearly ?? 0, formatX: (v) => `${v.toLocaleString("zh-TW")} cc`, formatY: ntd, onPick: (v) => upd({ cc: v, fuel: "gasoline" }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<TwFuel> legend="動力" value={x.fuel} options={[{ value: "gasoline", label: "汽油／柴油／油電" }, { value: "electric", label: "純電動" }]} onChange={(v) => upd({ fuel: v })} />
          {x.fuel !== "electric" && <NumberField label="汽缸總排氣量（行照上的cc數）" value={x.cc} onChange={(v) => upd({ cc: Math.max(0, Math.round(v)) })} step={100} suffix="cc" />}
          <LaborResult mode={mode} headline={`全年使用牌照稅 ${ntd(r.yearly ?? 0)}`} items={r.items} dates={[]} datesTitle="" note={`依財政部稅務入口網公告的一般資訊。${CAR_TAX_AS_OF}更新。輸入內容不會離開您的瀏覽器。`} />
        </>
      )}
    </CurveShell>
  );
}
