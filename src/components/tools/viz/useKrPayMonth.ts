// 화면에서 쓰는 "이번 달"(YYYY-MM). 처음 그릴 때는 서버가 만든 글과 같게 2026-12를 쓰고(하이드레이션 불일치 방지),
// 화면이 뜬 뒤 쓰는 사람 기기의 날짜로 바꿔요. 2027-01부터 국민연금 근로자 5.0%(국민연금법 부칙 법률 제20903호 제4조).
import { useEffect, useState } from "react";
import { localIsoDate } from "../../../lib/local-date";

export function useKrPayMonth() {
  const [month, setMonth] = useState("2026-12");
  useEffect(() => setMonth(localIsoDate().slice(0, 7)), []);
  return month;
}
