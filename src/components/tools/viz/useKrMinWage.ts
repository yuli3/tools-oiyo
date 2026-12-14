// 화면에서 쓰는 최저임금. 처음 그릴 때는 서버가 만든 글과 같게 2026 값을 쓰고(하이드레이션 불일치 방지),
// 화면이 뜬 뒤 쓰는 사람 기기의 오늘 날짜로 바꿔요. 2027-01-01부터 10,700원.
import { useEffect, useState } from "react";
import { krMinWage } from "../../../lib/kr-min-wage";

export function useKrMinWage() {
  const [mw, setMw] = useState(() => krMinWage("2026-12-31"));
  const [today, setToday] = useState<string | undefined>("2026-12-31");
  useEffect(() => { setMw(krMinWage()); setToday(undefined); }, []);
  /** today는 계산 함수에 넘겨요. 화면이 뜬 뒤에는 undefined(오늘)예요. */
  return { ...mw, today };
}
