import { useEffect, useState } from "react";
import SalaryApp from "./App.tsx";
import CarTax from "./CarTax.tsx";
import Overtime from "./Overtime.tsx";
// 연말정산·연차·실업급여 화면은 각 앱 폴더의 것을 그대로 불러요(화면·계산을 두 벌로 두지 않아요).
import YearEndApp from "../../toss-year-end/src/App.tsx";
import LeaveApp from "../../toss-annual-leave/src/App.tsx";
import UnemploymentApp from "../../toss-unemployment/src/App.tsx";

const SECTIONS = [
  { id: "salary", label: "월급·퇴직금", View: SalaryApp },
  { id: "overtime", label: "야간·연장수당", View: Overtime },
  { id: "cartax", label: "자동차세", View: CarTax },
  { id: "yearend", label: "연말정산", View: YearEndApp },
  { id: "leave", label: "연차", View: LeaveApp },
  { id: "unemployment", label: "실업급여", View: UnemploymentApp },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];
const STORE = "oiyo-salary:section";

function loadSection(): SectionId {
  try {
    const saved = localStorage.getItem(STORE);
    if (SECTIONS.some((x) => x.id === saved)) return saved as SectionId;
  } catch {
    /* 저장 공간이 막혀 있으면 첫 화면부터 보여 줘요. */
  }
  return "salary";
}

export default function Root() {
  const [section, setSection] = useState<SectionId>(loadSection);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, section);
    } catch {
      /* 저장이 안 돼도 화면은 그대로 써요. */
    }
    window.scrollTo(0, 0);
  }, [section]);
  const { View } = SECTIONS.find((x) => x.id === section) ?? SECTIONS[0];

  return (
    <>
      <nav className="menu" aria-label="계산기 고르기">
        {SECTIONS.map((x) => (
          <button key={x.id} type="button" className={x.id === section ? "on" : undefined} aria-pressed={x.id === section} onClick={() => setSection(x.id)}>
            {x.label}
          </button>
        ))}
      </nav>
      <div className={`sec-${section}`}>
        <View />
      </div>
    </>
  );
}
