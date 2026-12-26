// AI 회사 설계도 그림 3종 (2026-12-22). 세운: "설명은 비주얼라이즈 된 자료를 적극 활용. 텍스트보다 도표·차트가 이해하기 쉬우니까."
// 표 연결 지도, 대시보드 시안(질문 순서 배치·그래프 이름·이번 주 할 일, 예시 값), AI 직원 조직도와 승인선. 공용 틀 viz/ChartFrame(제목·표로 보기)을 써요.
import { useState, type ReactNode } from "react";
import { CHART_KINDS, ZONES, ZONE_ORDER, type Chart, type Kpi, type Role, type Table, type Zone } from "../../../lib/company-blueprint";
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
const LAST_YEAR = [88, 95, 93, 99, 101, 98, 104, 103, 100, 109, 112, 115];
const RANK = [{ name: "매장", a: 520, b: 480 }, { name: "배달앱", a: 410, b: 530 }, { name: "온라인", a: 180, b: 160 }];
const STEPS = [{ label: "지난달 남은 돈", v: 210, total: true }, { label: "매출 늘어남", v: 64 }, { label: "재료비 늘어남", v: -28 }, { label: "광고비 줄어듦", v: 12 }, { label: "이번 달 남은 돈", v: 258, total: true }];
const MARGINS = [{ name: "칼국수", v: 42 }, { name: "만두", v: 35 }, { name: "비빔국수", v: 24 }, { name: "콩국수", v: 18 }];
const HEAT_DAYS = "월화수목금토일";
const HEAT_TIMES = ["11시", "13시", "18시", "20시"];
const HEAT = [[1, 2, 1, 0], [1, 2, 1, 1], [1, 2, 2, 1], [1, 3, 2, 1], [2, 3, 4, 3], [3, 4, 4, 3], [3, 3, 2, 1]];
const HEAT_CLASS = ["bg-muted", "bg-primary/15", "bg-primary/35", "bg-primary/60", "bg-primary"];

function ZoneHead({ zone, first }: { zone: Zone; first?: boolean }) {
  return <p className={"text-xs font-semibold text-muted-foreground " + (first ? "" : "mt-5 border-t border-border pt-3")}>{ZONES[zone].place} · {ZONES[zone].question}</p>;
}

function ChartTitle({ c }: { c: Chart }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold text-foreground">{c.label} <span className="font-normal text-muted-foreground">· {CHART_KINDS[c.kind].name}</span></p>
    </div>
  );
}

function ChartAct({ c }: { c: Chart }) {
  return <p className="mt-1 text-xs text-muted-foreground">그래서 할 일: {c.act}</p>;
}

// 작은 그래프: 글자는 HTML 줄로, 막대·선만 SVG(가로 0~100, 늘려 그리기)로 그려요. 화면 폭이 바뀌어도 글자 크기가 그대로예요.
// 인라인 스타일·임의 값 클래스 없이 길이를 SVG 숫자로 줘요(shadcn lint).
function Track({ children, h = "h-3" }: { children: ReactNode; h?: string }) {
  return <svg viewBox="0 0 100 10" preserveAspectRatio="none" className={"block min-w-0 flex-1 " + h} focusable="false">{children}</svg>;
}

function Rows({ rows }: { rows: { label: string; strong?: boolean; bar: ReactNode; value: string }[] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-2 text-xs">
          <span className={"w-24 shrink-0 " + (r.strong ? "font-semibold text-foreground" : "text-muted-foreground")}>{r.label}</span>
          <Track>{r.bar}</Track>
          <span className="w-12 shrink-0 text-right tabular-nums text-foreground">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

const FLOW_IN = [{ name: "매장", v: 480 }, { name: "배달앱", v: 530 }, { name: "온라인", v: 160 }];
const FLOW_OUT = [{ name: "재료비", v: 420, top: true }, { name: "임차료", v: 220 }, { name: "인건비", v: 270 }, { name: "남은 돈", v: 260 }];

function MiniChart({ c }: { c: Chart }) {
  if (c.kind === "target-bar") {
    const now = 1840, goal = 2200, max = 2400;
    const x = (v: number) => (v / max) * 100;
    return (
      <div className="mt-2">
        <div className="flex"><Track h="h-6"><rect x="0" y="0" width="100" height="10" className="fill-muted" /><rect x="0" y="0" width={x(now)} height="10" className="fill-primary motion-svg-bar" /><rect x={x(goal) - 0.4} y="0" width="0.8" height="10" className="fill-foreground" /></Track></div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs tabular-nums text-muted-foreground"><span>지금 {now.toLocaleString("ko-KR")}만 원</span><span>세로선 = 목표 {goal.toLocaleString("ko-KR")}만 원 · 남은 9일, 하루 40만 원 더</span></div>
      </div>
    );
  }
  if (c.kind === "overlap-bar") {
    const max = Math.max(...WEEKS, ...LAST_YEAR);
    return (
      <div className="mt-2">
        <svg viewBox="0 0 120 40" preserveAspectRatio="none" className="block h-24 w-full" focusable="false">
          {WEEKS.map((v, i) => (
            <g key={i}>
              <rect x={i * 10 + 1} y={40 - (LAST_YEAR[i] / max) * 38} width="8" height={(LAST_YEAR[i] / max) * 38} rx="0.8" className="fill-muted" />
              <rect x={i * 10 + 2.5} y={40 - (v / max) * 38} width="5" height={(v / max) * 38} rx="0.8" className={i === WEEKS.length - 1 ? "fill-primary" : "fill-muted-foreground/50"} />
            </g>
          ))}
        </svg>
        <div className="flex justify-between text-xs text-muted-foreground"><span>12주 전</span><span>옅은 막대 = 작년 같은 주</span><span>이번 주</span></div>
      </div>
    );
  }
  if (c.kind === "slope") {
    const a = [...RANK].sort((p, q) => q.a - p.a);
    const b = [...RANK].sort((p, q) => q.b - p.b);
    const y = (i: number) => 1 + i * 4;
    const moved = (n: string) => a.findIndex((r) => r.name === n) !== b.findIndex((r) => r.name === n);
    const col = (list: typeof RANK, side: "a" | "b") => (
      <ol className="flex w-20 shrink-0 flex-col justify-between text-xs">
        {list.map((r, i) => <li key={r.name} className={(side === "a" ? "text-right " : "") + (moved(r.name) && side === "b" ? "font-semibold text-primary" : "text-muted-foreground")}>{side === "b" ? `${i + 1}위 ${r.name}` : `${r.name} ${i + 1}위`}</li>)}
      </ol>
    );
    return (
      <div className="mt-2">
        <div className="flex justify-between text-xs text-muted-foreground"><span>지난달</span><span>이번 달</span></div>
        <div className="mt-1 flex h-16 gap-2">
          {col(a, "a")}
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="block h-16 min-w-0 flex-1" focusable="false">
            {RANK.map((r) => <line key={r.name} x1="0" y1={y(a.indexOf(r))} x2="100" y2={y(b.indexOf(r))} vectorEffect="non-scaling-stroke" strokeWidth={moved(r.name) ? 2.5 : 1.2} className={moved(r.name) ? "stroke-primary" : "stroke-muted-foreground/50"} />)}
          </svg>
          {col(b, "b")}
        </div>
      </div>
    );
  }
  if (c.kind === "sankey") {
    const total = FLOW_IN.reduce((t, r) => t + r.v, 0);
    const gap = 0.6;
    const stack = (list: { v: number }[]) => { let at = 0; return list.map((r) => { const h = (r.v / total) * (10 - gap * (list.length - 1)); const y0 = at; at += h + gap; return { y0, h }; }); };
    const L = stack(FLOW_IN), R = stack(FLOW_OUT);
    // 들어온 돈 전체를 한 줄기로 모았다가 나가는 곳으로 나눠요(시안). 가장 굵은 지출만 강조 색.
    return (
      <div className="mt-2 flex h-28 gap-2 text-xs">
        <ul className="flex w-16 shrink-0 flex-col justify-around text-right text-muted-foreground">{FLOW_IN.map((r) => <li key={r.name}>{r.name}</li>)}</ul>
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="block h-28 min-w-0 flex-1" focusable="false">
          {L.map((l, i) => <rect key={"l" + i} x="0" y={l.y0} width="2" height={l.h} className="fill-muted-foreground/60" />)}
          {R.map((r, i) => {
            const src = (FLOW_OUT[i].v / total) * 10;
            let acc = 0; for (let k = 0; k < i; k++) acc += (FLOW_OUT[k].v / total) * 10;
            return <path key={"p" + i} d={`M2 ${acc} C50 ${acc} 50 ${r.y0} 98 ${r.y0} L98 ${r.y0 + r.h} C50 ${r.y0 + r.h} 50 ${acc + src} 2 ${acc + src} Z`} className={FLOW_OUT[i].top ? "fill-primary/70" : "fill-muted-foreground/25"} />;
          })}
          {R.map((r, i) => <rect key={"r" + i} x="98" y={r.y0} width="2" height={r.h} className={FLOW_OUT[i].top ? "fill-primary" : "fill-muted-foreground/60"} />)}
        </svg>
        <ul className="flex w-16 shrink-0 flex-col justify-around">{FLOW_OUT.map((r) => <li key={r.name} className={r.top ? "font-semibold text-primary" : "text-muted-foreground"}>{r.name}</li>)}</ul>
      </div>
    );
  }
  if (c.kind === "waterfall") {
    const max = 300;
    let run = 0;
    return (
      <Rows rows={STEPS.map((st) => {
        const from = st.total ? 0 : Math.min(run, run + st.v);
        if (st.total) run = st.v; else run += st.v;
        return { label: st.label, strong: st.total, value: `${st.total ? "" : st.v > 0 ? "+" : "−"}${Math.abs(st.v)}만`, bar: <rect x={(from / max) * 100} y="0" width={(Math.abs(st.v) / max) * 100} height="10" rx="1" className={st.total ? "fill-primary" : st.v > 0 ? "fill-muted-foreground/60" : "fill-muted-foreground/25"} /> };
      })} />
    );
  }
  if (c.kind === "heatmap") {
    return (
      <div className="mt-2 grid grid-cols-8 gap-1 text-xs">
        <span />
        {[...HEAT_DAYS].map((d) => <span key={d} className="text-center text-muted-foreground">{d}</span>)}
        {HEAT_TIMES.map((t, ti) => (
          <div key={t} className="contents">
            <span className="text-muted-foreground">{t}</span>
            {HEAT.map((col, di) => <span key={di} className={"h-6 rounded-sm " + HEAT_CLASS[col[ti]]} />)}
          </div>
        ))}
      </div>
    );
  }
  if (c.kind === "diverging-bar") {
    const base = 30, span = 15;
    return (
      <Rows rows={MARGINS.map((m) => {
        const d = m.v - base;
        const len = (Math.min(Math.abs(d), span) / span) * 50;
        return { label: m.name, value: `${m.v}%`, bar: <><rect x={d < 0 ? 50 - len : 50} y="1" width={len} height="8" rx="1" className={d < 0 ? "fill-primary" : "fill-muted-foreground/40"} /><rect x="49.7" y="0" width="0.6" height="10" className="fill-foreground" /></> };
      })} />
    );
  }
  return null;
}

/** 대시보드 시안: 질문 순서(목표 → 언제 바뀌었나 → 돈 흐름 → 몰리는 곳)로 놓은 숫자 칸·그래프와 이번 주 할 일(예시 값). */
export function DashboardMock({ kpis, charts }: { kpis: Kpi[]; charts: Chart[] }) {
  const [done, setDone] = useState<string[]>([]);
  const todo = kpis.filter((k) => k.act).slice(0, 3);
  const table = [
    ["자리", "칸·그래프", "예시 값·그래프 종류", "그래서 할 일"],
    ...kpis.map((k) => ["맨 위", k.label, EXAMPLE[k.id] ?? "", k.act ?? ""]),
    ...charts.map((c) => [`${ZONES[c.zone].place}`, c.label, CHART_KINDS[c.kind].name, c.act]),
  ];
  return (
    <ChartFrame title="한 장 대시보드" caption="위에서 아래로 질문 순서대로 놓았어요. 강조 색은 꼭 볼 곳에만 썼어요. 숫자는 예시예요." table={table}>
      <ZoneHead zone="goal" first />
      <ul className="mt-2 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3">
        {kpis.slice(0, 6).map((k) => (
          <li key={k.id} className="border-b border-r border-border p-3">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{EXAMPLE[k.id] ?? "–"}</p>
          </li>
        ))}
      </ul>
      {ZONE_ORDER.map((z) => {
        const cs = charts.filter((c) => c.zone === z);
        if (!cs.length) return null;
        return (
          <div key={z}>
            {z !== "goal" && <ZoneHead zone={z} />}
            {cs.map((c) => (
              <div key={c.id}>
                <ChartTitle c={c} />
                <MiniChart c={c} />
                <ChartAct c={c} />
              </div>
            ))}
          </div>
        );
      })}
      {todo.length > 0 && (
        <>
          <p className="mt-5 border-t border-border pt-3 text-xs font-semibold text-muted-foreground">맨 아래 · 이번 주 할 일</p>
          <ul className="mt-2 space-y-1">
            {todo.map((k) => (
              <li key={k.id}>
                <label className="flex min-h-11 items-center gap-3 text-sm text-foreground">
                  <input type="checkbox" className="h-5 w-5 accent-primary" checked={done.includes(k.id)} onChange={() => setDone(done.includes(k.id) ? done.filter((d) => d !== k.id) : [...done, k.id])} />
                  <span className={done.includes(k.id) ? "text-muted-foreground line-through" : ""}>{k.label}: {k.act}</span>
                </label>
              </li>
            ))}
          </ul>
        </>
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
