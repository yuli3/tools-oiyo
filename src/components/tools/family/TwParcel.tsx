// Taiwan overseas online shopping duty (NT$2,000 exemption, 6 times a half-year). Logic: lib/world-parcel-import-3-2026.ts
import { useState } from "react";
import { PARCEL3_AS_OF, twParcel } from "../../../lib/world-parcel-import-3-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import CurveShell, { TW_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "taiwan-overseas-shopping-2000-duty-calculator";

export default function TwParcel() {
  const [x, setX] = useState({ value: 3000, rate: 10, count: 1 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { dutyRatePct: x.rate, importsThisHalfYear: x.count };
  const r = twParcel({ ...base, value: x.value });
  const ntd = (n: number) => `${Math.round(n).toLocaleString("zh-TW")}元`;
  return (
    <CurveShell toolId={TOOL} lang="zh" currency="TWD" text={TW_VIZ_TEXT}
      curve={{ title: "完稅價格與應繳稅費", caption: "超過 2,000 元就全額課稅。", xLabel: "完稅價格", yLabel: "應繳稅費", min: 0, max: 10_000, step: 100, current: x.value, f: (v) => twParcel({ ...base, value: v }).total, formatX: ntd, formatY: ntd, onPick: (v) => upd({ value: v }), marks: [{ at: 2000, label: "2,000" }] }}
    >
      {(mode) => (
        <>
          <NumberField label="完稅價格（新臺幣，含運費）" value={x.value} onChange={(v) => upd({ value: v })} step={100} />
          <NumberField label="本半年第幾次進口" value={x.count} onChange={(v) => upd({ count: v })} step={1} />
          {mode === "expert" && <NumberField label="關稅稅率（%，依稅則號列）" value={x.rate} onChange={(v) => upd({ rate: v })} step={0.5} />}
          <LaborResult mode={mode} headline={r.exempt ? "免稅" : `應繳約 ${ntd(r.total)}`} items={r.items} dates={[]} datesTitle="" note={`依財政部境外網購注意事項整理的一般資訊，非報關建議。更新 ${PARCEL3_AS_OF}。輸入內容不會離開您的瀏覽器。`} />
        </>
      )}
    </CurveShell>
  );
}
