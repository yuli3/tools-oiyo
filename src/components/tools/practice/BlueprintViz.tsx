// AI 회사 설계도 그림 3종 (2026-12-22). 세운: "설명은 비주얼라이즈 된 자료를 적극 활용. 텍스트보다 도표·차트가 이해하기 쉬우니까."
// 표 연결 지도, 대시보드 시안(예시 숫자·주별 막대), AI 직원 조직도와 승인선. 공용 틀 viz/ChartFrame(제목·표로 보기)을 써요.
import type { Kpi, Role, Table } from "../../../lib/company-blueprint";
import ChartFrame from "../viz/ChartFrame";
import { useWidth } from "../viz/useWidth";

/** 표 연결 지도: 왼쪽은 날마다 적는 표, 오른쪽은 그 표가 가리키는 기준 표. 선 = "이 칸이 저 표를 가리켜요". */
export function TableMap({ tables }: { tables: Table[] }) {
  const [box, width] = useWidth<HTMLDivElement>();
  const ids = new Set(tables.map((t) => t.id));
  const links = tables.flatMap((t) => t.fields.filter((f) => f.ref && ids.has(f.ref)).map((f) => ({ from: t.id, to: f.ref!, label: f.label })));
  const targets = new Set(links.map((l) => l.to));
  const right = tables.filter((t) => targets.has(t.id));
  const left = tables.filter((t) => !targets.has(t.id));
  const ROW = 44;
  const rows = Math.max(left.length, right.length, 1);
  const W = Math.max(300, Math.min(width, 640));
  const boxW = Math.min(150, Math.floor(W * 0.36));
  const H = rows * ROW + 8;
  const yOf = (list: Table[], id: string) => {
    const i = list.findIndex((t) => t.id === id);
    const offset = ((rows - list.length) * ROW) / 2;
    return 4 + offset + i * ROW + ROW / 2;
  };
  const xL = boxW;
  const xR = W - boxW;
  const table = [["표", "가리키는 표"], ...tables.map((t) => [t.label, links.filter((l) => l.from === t.id).map((l) => `${l.label} → ${tables.find((x) => x.id === l.to)?.label}`).join(", ") || "없음"])];
  return (
    <ChartFrame title="표 연결 지도" caption="왼쪽은 날마다 적는 표, 오른쪽은 기준 표예요. 선은 '이 칸이 저 표의 줄을 골라요'라는 뜻이에요." table={table}>
      <div ref={box} className="w-full">
        <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-2xl select-none" focusable="false">
          {links.map((l) => {
            const y1 = yOf(left, l.from) || yOf(right, l.from);
            const y2 = yOf(right, l.to);
            const fromRight = right.some((t) => t.id === l.from);
            const x1 = fromRight ? xR : xL;
            const mid = (x1 + xR) / 2;
            return <path key={l.from + l.to + l.label} d={`M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${xR} ${y2}`} className="fill-none stroke-primary" strokeWidth="1.5" />;
          })}
          {[...left.map((t) => ({ t, x: 0, list: left })), ...right.map((t) => ({ t, x: xR, list: right }))].map(({ t, x, list }) => {
            const y = yOf(list, t.id);
            const personal = t.fields.some((f) => f.personal);
            return (
              <g key={t.id}>
                <rect x={x + 1} y={y - 15} width={boxW - 2} height="30" rx="6" className={list === right ? "fill-primary/10 stroke-primary" : "fill-background stroke-border"} strokeWidth="1" />
                <text x={x + 10} y={y + 5} className="fill-foreground text-sm font-semibold">{t.label}</text>
                {personal && <text x={x + boxW - 10} y={y + 4} textAnchor="end" className="fill-muted-foreground text-xs">개인정보</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </ChartFrame>
  );
}

// 예시 숫자: 화면에서만 보여 주는 시안이에요. 실제 값은 사장님 표에서 계산돼요.
const EXAMPLE: Record<string, string> = {
  "week-sales": "1,284,000원",
  "month-margin": "2,310,000원",
  "no-proof": "7줄",
  "low-stock": "3품목",
  unconfirmed: "2건",
  unreplied: "6개",
  dormant: "14명",
  "week-hours": "96시간",
  "posts-left": "1개",
  "low-margin": "2개",
  approvals: "3건",
};
const WEEKS = [92, 101, 88, 110, 97, 105, 118, 99, 112, 121, 108, 128];

/** 대시보드 시안: 오늘 볼 숫자 칸과 주별 매출 막대(예시 값). */
export function DashboardMock({ kpis, hasSales }: { kpis: Kpi[]; hasSales: boolean }) {
  const max = Math.max(...WEEKS);
  const table = [["칸", "예시 값", "계산"], ...kpis.map((k) => [k.label, EXAMPLE[k.id] ?? "", k.plain])];
  return (
    <ChartFrame title="대시보드 시안 (예시 숫자)" caption="AI가 만들어 줄 첫 화면 모습이에요. 숫자는 예시이고, 실제로는 사장님 표에서 계산돼요." table={table}>
      <ul className="grid grid-cols-2 border-l border-t border-border sm:grid-cols-3">
        {kpis.slice(0, 6).map((k) => (
          <li key={k.id} className="border-b border-r border-border p-3">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{EXAMPLE[k.id] ?? "–"}</p>
          </li>
        ))}
      </ul>
      {hasSales && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground">주별 매출 (최근 12주, 만 원, 예시)</p>
          <svg viewBox="0 0 120 40" preserveAspectRatio="none" className="mt-1 block h-24 w-full" focusable="false">
            {WEEKS.map((v, i) => (
              <rect key={i} x={i * 10 + 1.5} y={40 - (v / max) * 38} width="7" height={(v / max) * 38} rx="0.8" className={(i === WEEKS.length - 1 ? "fill-primary" : "fill-muted-foreground/40") + " motion-svg-bar"} />
            ))}
          </svg>
          <div className="flex justify-between text-xs text-muted-foreground"><span>12주 전</span><span>이번 주</span></div>
        </div>
      )}
    </ChartFrame>
  );
}

/** AI 직원 조직도: 사장님 → 승인선 → AI 비서실장 → 담당들. 담당 아래 작은 글씨는 먼저 묻는 일. */
export function OrgChart({ org, gates }: { org: Role[]; gates: string[] }) {
  const owner = org.find((r) => r.human);
  const chief = org.find((r) => r.id === "chief");
  const staff = org.filter((r) => !r.human && r.id !== "chief");
  const table = [["역할", "하는 일", "먼저 묻는 일"], ...org.map((r) => [r.label, r.does.join(" "), r.asksBefore.join(", ") || "없음"])];
  const short = (g: string) => g.replace(/\(.*\)/, "").trim();
  return (
    <ChartFrame title="AI 직원 조직도" caption="위에서 아래로 일을 맡기고, 점선(승인선)을 넘는 일은 AI가 사장님께 먼저 물어요." table={table}>
      <div className="flex flex-col items-center text-center">
        {owner && <div className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{owner.label}</div>}
        <div className="h-3 w-px bg-border" />
        <div className="w-full border-y border-dashed border-primary py-2">
          <p className="text-xs font-semibold text-primary">승인선</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{gates.map(short).join(" · ")}</p>
        </div>
        <div className="h-3 w-px bg-border" />
        {chief && <div className="rounded-md border border-primary px-4 py-2 text-sm font-semibold text-foreground">{chief.label}</div>}
        {staff.length > 0 && (
          <>
            <div className="h-3 w-px bg-border" />
            <ul className="grid w-full grid-cols-2 border-l border-t border-border sm:grid-cols-3">
              {staff.map((r) => (
                <li key={r.id} className="border-b border-r border-border p-2">
                  <p className="text-sm font-semibold text-foreground">{r.label.replace(/^AI /, "")}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.routine}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </ChartFrame>
  );
}

/** 맡기는 단계: 1 → 2 → 3 가로 진행 막대. */
export function LadderSteps({ steps }: { steps: { step: number; label: string; what: string }[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {steps.map((s) => (
        <li key={s.step} className="border-t-2 border-primary pt-2">
          <p className="text-sm font-semibold text-foreground"><span className="mr-1 tabular-nums text-primary">{s.step}</span>{s.label}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{s.what}</p>
        </li>
      ))}
    </ol>
  );
}

/** 누가 어떤 표를 쓰나: 줄 = 표, 칸 = 역할. ● 고쳐 써요, ○ 읽기만 해요. */
export function AccessMatrix({ org, tables }: { org: Role[]; tables: Table[] }) {
  const roles = org.filter((r) => r.reads.length || r.writes.length);
  const used = tables.filter((t) => roles.some((r) => r.reads.includes(t.id) || r.writes.includes(t.id)));
  const mark = (r: Role, id: string) => (r.writes.includes(id) ? "●" : r.reads.includes(id) ? "○" : "");
  const name = (r: Role) => r.label.replace(/^AI /, "").replace(/\(.*\)/, "").replace(/ 담당$/, "");
  const table = [["표", ...roles.map(name)], ...used.map((t) => [t.label, ...roles.map((r) => ({ "●": "고쳐 씀", "○": "읽음", "": "" })[mark(r, t.id)])])];
  return (
    <ChartFrame title="누가 어떤 표를 쓰나" caption="● 고쳐 써요 · ○ 읽기만 해요. 빈칸은 그 역할이 손대지 않는 표예요." table={table}>
      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-1 pr-2 text-left text-xs font-normal text-muted-foreground" scope="col">표</th>
              {roles.map((r) => <th key={r.id} scope="col" className="px-1 py-1 text-xs font-semibold text-foreground">{name(r)}</th>)}
            </tr>
          </thead>
          <tbody>
            {used.map((t) => (
              <tr key={t.id} className="border-b border-border">
                <th scope="row" className="py-1.5 pr-2 text-left text-xs font-semibold text-foreground">{t.label}</th>
                {roles.map((r) => <td key={r.id} className={"px-1 py-1.5 " + (mark(r, t.id) === "●" ? "text-primary" : "text-muted-foreground")}>{mark(r, t.id)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartFrame>
  );
}
