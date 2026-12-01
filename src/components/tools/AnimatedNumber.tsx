import RollNumber from "../motion/RollNumber";

interface Props {
  value: number;
  format?: Intl.NumberFormatOptions;
  locales?: string | string[];
  prefix?: string;
  suffix?: string;
  className?: string;
}

/* WHY 2026-10-27 (W8): Blog animated this with @number-flow/react. Tools does not ship that package.
 * 2026-12-01: 우리 RollNumber(자리마다 굴러 멈추는 숫자)로 바꿨어요. 의존성 없음. */
export default function AnimatedNumber({ value, format, locales, prefix = "", suffix = "", className }: Props) {
  return <RollNumber className={className} value={`${prefix}${new Intl.NumberFormat(locales, format).format(value)}${suffix}`} />;
}
