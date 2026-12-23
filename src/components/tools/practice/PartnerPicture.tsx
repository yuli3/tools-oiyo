// 거래처 점검 그림 (2026-12-23). 네모 하나가 거래 하나(많으면 여러 건), 색과 무늬로 다시 볼 것만 도드라지게 해요.
import type { Level, PartnerLine } from "../../../lib/partner-check";

const CELLS = 120;
const KIND: { level: Level; label: string; cell: string }[] = [
  { level: "check", label: "다시 보기", cell: "bg-warning" },
  { level: "note", label: "알아만 두기", cell: "border-2 border-primary" },
  { level: "ok", label: "괜찮아요", cell: "bg-primary/30" },
  { level: "pending", label: "조회 전", cell: "border border-dashed border-muted-foreground" },
];

export default function PartnerPicture({ lines }: { lines: PartnerLine[] }) {
  const per = Math.max(1, Math.ceil(lines.length / CELLS));
  const rows = KIND.map((k) => ({ ...k, n: lines.filter((l) => l.verdict.level === k.level).length })).filter((k) => k.n > 0);
  return (
    <figure>
      <div className="flex flex-wrap gap-1.5" role="img" aria-label={rows.map((k) => `${k.label} ${k.n}건`).join(", ")}>
        {rows.flatMap((k) => Array.from({ length: Math.ceil(k.n / per) }, (_, i) => <span key={`${k.level}${i}`} className={`h-6 w-6 rounded ${k.cell}`} />))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground">
        {rows.map((k) => <span key={k.level} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`h-3 w-3 rounded-sm ${k.cell}`} />{k.label} <strong className="tabular-nums">{k.n.toLocaleString("ko-KR")}</strong></span>)}
        <span className="text-muted-foreground">네모 하나가 거래 {per}건이에요</span>
      </figcaption>
    </figure>
  );
}

const md = (s: string) => `${+s.slice(5, 7)}.${+s.slice(8, 10)}`;
/** 폐업일과 거래일의 앞뒤를 선 하나로 보여요. */
export function ClosedLine({ closed, deal }: { closed: string; deal: string }) {
  const days = Math.round((Date.parse(deal) - Date.parse(closed)) / 86_400_000);
  const late = days > 0;
  const points = [{ name: "폐업", day: closed, on: !late }, { name: "거래", day: deal, on: late }];
  if (!late) points.reverse();
  return (
    <p className="mt-2 flex items-center gap-2 text-xs text-foreground">
      <span className="tabular-nums">{points[0].name} {md(points[0].day)}</span>
      <span aria-hidden="true" className={`h-1 min-w-6 flex-1 rounded-full ${late ? "bg-warning" : "bg-primary/30"}`} />
      <strong className="tabular-nums">{days === 0 ? "같은 날" : `${Math.abs(days)}일 ${late ? "뒤 거래" : "뒤 폐업"}`}</strong>
      <span aria-hidden="true" className={`h-1 min-w-6 flex-1 rounded-full ${late ? "bg-warning" : "bg-primary/30"}`} />
      <span className="tabular-nums">{points[1].name} {md(points[1].day)}</span>
    </p>
  );
}
