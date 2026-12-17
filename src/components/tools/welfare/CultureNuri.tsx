// 문화누리카드 남은 돈·마감·2027 자동재충전 확인 (2026-12-17). 계산: lib/kr-culture-nuri.ts
import { useEffect, useState } from "react";
import {
  AUTO_RECHARGE_MIN_2027,
  AUTO_RECHARGE_MIN_OLD,
  NURI_AS_OF,
  NURI_INTRO_URL,
  NURI_NOTICE_URL,
  lifeStageExtra,
  nuriCheck,
} from "../../../lib/kr-culture-nuri";
import { kstIsoDate } from "../../../lib/local-date";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, YES_NO, useSaved } from "./common";

const TOOL_ID = "culture-nuri-card-checker";
type YN = "yes" | "no";
type State = { birth: number; used: number; extraPaid: YN };
const EXAMPLE: State = { birth: 1990, used: 30_000, extraPaid: "yes" };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export default function CultureNuri() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("culture-nuri", EXAMPLE);
  const [today, setToday] = useState(NURI_AS_OF);
  useEffect(() => setToday(kstIsoDate()), []);
  const easy = mode === "easy";
  const extraEligible = lifeStageExtra(s.birth);
  const r = nuriCheck({ birthYear: s.birth, used: s.used, today, extraPaid: easy || s.extraPaid === "yes" });
  const headline = !r.eligibleAge
    ? "문화누리카드는 6세 이상(2020년 12월 31일 이전 출생)부터 받아요."
    : r.expired
      ? `2026년 카드 사용 기간이 끝났어요. ${r.autoOk ? "5만 원 이상 썼으니 수급자격이 유지되면 2027년 지원금이 자동으로 충전돼요." : "2027년 지원금은 새로 신청해야 해요."}`
      : r.autoOk
        ? `남은 ${won(r.remaining)}을 12월 31일 밤 11시 59분까지 쓰세요. 5만 원 이상 써서 2027년 자동재충전 조건은 채웠어요.`
        : `남은 ${won(r.remaining)}을 12월 31일까지 쓰세요. ${won(r.toAuto)}을 더 써야 2027년에 자동으로 충전돼요.`;

  const memo = () =>
    [
      `[문화누리카드 ${today}]`,
      `받은 돈 ${won(r.granted)}, 쓴 돈 ${won(r.used)}, 남은 돈 ${won(r.remaining)}`,
      r.expired ? "2026년 사용 기간 끝" : `마감 2026-12-31 23:59까지 ${r.days}일`,
      r.autoOk ? "2027 자동재충전 조건(5만 원 이상 사용) 충족" : `2027 자동재충전까지 ${won(r.toAuto)} 더 쓰기`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <NumberField label="태어난 해" value={s.birth} onChange={(v) => setS({ ...s, birth: v })} suffix="년" quick={[1964, 1990, 2010]} />
        <MoneyField label="올해 문화누리카드로 쓴 돈" value={s.used} onChange={(v) => setS({ ...s, used: v })} hint="누리집·앱·1544-3412에서 확인" />
        {!easy && extraEligible && (
          <ChoiceChips legend="생애주기 추가 1만 원을 받았어요?" value={s.extraPaid} options={YES_NO} onChange={(v) => setS({ ...s, extraPaid: v })} />
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `2026년은 1인당 15만 원${extraEligible ? "에 생애주기 추가 1만 원(청소년기 2008~2013년생, 준고령기 1962~1966년생)" : ""}을 줬어요.`,
            "남은 돈은 2027년으로 넘어가지 않아요. 사용 기간은 2026년 12월 31일(목) 23시 59분까지예요.",
            `2027년 자동재충전 조건이 '${won(AUTO_RECHARGE_MIN_OLD)} 이상 사용'에서 '${won(AUTO_RECHARGE_MIN_2027)} 이상 사용'으로 바뀌었어요. 2027년에도 수급자격이 유지돼야 해요.`,
          ]}
          easy={easy}
          stats={[
            { label: "남은 돈", value: won(r.remaining) },
            { label: "마감까지", value: r.expired ? "끝남" : r.days === 0 ? "오늘" : `${r.days}일` },
            { label: "자동재충전까지", value: r.autoOk ? "충족" : won(r.toAuto) },
          ]}
        />
        <CompareBars
          title="쓴 돈과 자동재충전 기준"
          items={[
            { label: "쓴 돈", value: r.used, current: true },
            { label: "2027 자동재충전 기준", value: AUTO_RECHARGE_MIN_2027 },
            { label: "받은 돈", value: r.granted },
          ]}
          format={won}
        />
        {easy && (
          <HowToApply
            title="남은 돈 이렇게 써요"
            items={[
              "공연·영화·전시, 국내 여행, 4대 프로스포츠(축구·농구·야구·배구) 관람 등 문화예술·여행·체육 가맹점에서 써요.",
              "가맹점은 문화누리 누리집 「오프라인·온라인 가맹점」에서 찾아요.",
              "잔액은 누리집·앱이나 고객지원센터 1544-3412(평일 9~18시, 점심 12~13시 제외)에서 확인해요.",
            ]}
            note="카드 분실·결제는 NH농협카드 고객센터 1644-4000"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          기준:{" "}
          <a className="underline" href={NURI_INTRO_URL} target="_blank" rel="noopener">
            문화누리 「문화누리카드란?」
          </a>
          ,{" "}
          <a className="underline" href={NURI_NOTICE_URL} target="_blank" rel="noopener">
            「2027년 자동재충전 요건 변경」(2026-12-15)
          </a>
          (한국문화예술위원회, 확인 {NURI_AS_OF}). 예산이 소진되면 추가지원금 없이 15만 원만 지급될 수 있어요.
        </p>
      </div>
    </div>
  );
}
