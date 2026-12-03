// Year chips for tools whose figures change on 1 January (2026-12-03). Logic: lib/world-year.ts
import { useEffect, useState } from "react";
import { worldYear, type WorldYear } from "../../../lib/world-year";
import ChoiceChips from "../payroll/ChoiceChips";

type Y = "2026" | "2027";
const OPTIONS = [{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }] as const;

/** Renders 2026 on the server, then moves to the reader's calendar year once the page is live, so the default changes on 1 January. */
export function useWorldYear() {
  const [year, setYear] = useState<WorldYear>(2026);
  useEffect(() => { setYear(worldYear()); }, []);
  return [year, setYear] as const;
}

export default function YearChoice({ year, onChange, legend = "Year" }: { year: WorldYear; onChange: (y: WorldYear) => void; legend?: string }) {
  return <ChoiceChips<Y> legend={legend} value={String(year) as Y} options={OPTIONS} onChange={(v) => onChange(Number(v) as WorldYear)} />;
}
