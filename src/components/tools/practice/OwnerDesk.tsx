// AI 회사 설계도 화면 조각 (2026-12-22). 세운: "사장님이 하실 일은 간단히, 나머지 복잡한 작업은 대신.
// 설명은 원할 때 자세히. 도표·플로우차트·워크플로우·달력·차트, 경영 기법 적용."
// 글은 그림 안의 짧은 말로만 두고, 긴 설명은 접어 둬요. 내용은 lib/company-blueprint.ts.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { taxCalendar } from "../../../lib/biz-checklist";
import { METHODS, METHOD_STAGES, TABLES, breakEven, dayText, type Flow, type Method, type MethodStage } from "../../../lib/company-blueprint";
import type { Scored } from "../../../lib/shop-ai-helper";
import ChartFrame from "../viz/ChartFrame";
import MoneyField from "../viz/MoneyField";
import QuadrantChart from "../viz/QuadrantChart";

const Arrow = () => (
  <svg viewBox="0 0 8 12" aria-hidden="true" className="absolute top-1/2 -right-1.5 z-10 h-3 w-2 -translate-y-1/2 fill-none stroke-muted-foreground" strokeWidth="2"><path d="M1 1l5 5-5 5" /></svg>
);

/** 업무 흐름도: 줄 = 일, 칸 = 신호 → AI 비서 → 사장님 → 결과. 사장님 칸만 진하게. */
export function FlowLanes({ flows }: { flows: Flow[] }) {
  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-4 gap-2 text-center text-xs font-semibold text-muted-foreground">
        <span>신호</span><span>AI 비서</span><span className="text-primary">사장님</span><span>결과</span>
      </div>
      <ul className="mt-1 divide-y divide-border border-y border-border">
        {flows.map((f) => (
          <li key={f.role} className="py-3">
            <p className="text-sm font-semibold text-foreground">{f.label} <span className="font-normal text-muted-foreground">{dayText(f.days)}</span></p>
            <ol className="mt-2 grid grid-cols-4 gap-2 text-center text-xs leading-4 break-keep">
              {[["신호", f.signal, "bg-muted text-foreground"], ["AI 비서", f.ai, "bg-primary/10 text-foreground"], ["사장님", f.owner, "bg-primary font-semibold text-primary-foreground"], ["결과", f.done, "bg-muted text-foreground"]].map(([who, text, tone], i) => (
                <li key={who} className="relative">
                  <span className={"flex h-12 items-center justify-center rounded-md px-1 " + tone}><span className="sr-only">{who}: </span>{text}</span>
                  {i < 3 && <Arrow />}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const MIN_MONTH = 2026 * 12 + 11;
const MAX_MONTH = 2027 * 12 + 11;

/** 업무 달력: 날마다 도는 일은 위에 한 줄, 요일 일과 세금 기한만 칸에 찍어요. 날을 누르면 아래에 그날 일. */
export function WorkCalendar({ flows, employer }: { flows: Flow[]; employer: boolean }) {
  // 오늘 날짜는 브라우저에서만 정해요(미리 만든 화면과 날짜가 어긋나지 않게).
  const [month, setMonth] = useState<number | null>(null);
  const [picked, setPicked] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => {
    const now = new Date();
    const t = ymd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    setToday(t);
    setPicked(t);
    setMonth(Math.min(MAX_MONTH, Math.max(MIN_MONTH, now.getFullYear() * 12 + now.getMonth())));
  }, []);
  const year = month === null ? 0 : Math.floor(month / 12);
  const tax = useMemo(() => (year ? taxCalendar(year, { entity: "indiv", vat: "general", employer }).events.filter((e) => e.area === "tax") : []), [year, employer]);
  if (month === null) return <div className="h-96" />;
  const m = (month % 12) + 1;
  const first = new Date(year, m - 1, 1).getDay();
  const count = new Date(year, m, 0).getDate();
  const daily = flows.filter((f) => f.days.length === 7);
  const weekly = (dow: number) => flows.filter((f) => f.days.length < 7 && f.days.includes(dow));
  const inMonth = picked.startsWith(ymd(year, m, 1).slice(0, 8));
  const pickedDate = inMonth ? picked : ymd(year, m, 1);
  const [py, pm, pd] = pickedDate.split("-").map(Number);
  const pickedFlows = weekly(new Date(py, pm - 1, pd).getDay());
  const pickedTax = tax.filter((e) => e.due === pickedDate);
  const nav = "flex size-11 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted disabled:opacity-40";
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="지난달" disabled={month <= MIN_MONTH} onClick={() => setMonth(month - 1)} className={nav}>‹</button>
        <p className="text-base font-semibold text-foreground" aria-live="polite">{year}년 {m}월</p>
        <button type="button" aria-label="다음 달" disabled={month >= MAX_MONTH} onClick={() => setMonth(month + 1)} className={nav}>›</button>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span><span aria-hidden="true" className="mr-1 inline-block size-2 rounded-full bg-primary" />AI 비서 일</span>
        <span><span aria-hidden="true" className="mr-1 inline-block size-2 bg-foreground" />세금 기한</span>
        {daily.length > 0 && <span>매일: {daily.map((f) => f.label).join(", ")}</span>}
      </p>
      <div className="mt-2 grid grid-cols-7 text-center text-xs text-muted-foreground" aria-hidden="true">{[..."일월화수목금토"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: first }, (_, i) => <span key={"x" + i} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = ymd(year, m, i + 1);
          const jobs = weekly((first + i) % 7);
          const due = tax.filter((e) => e.due === date);
          const on = date === pickedDate;
          return (
            <button key={date} type="button" aria-pressed={on} onClick={() => setPicked(date)}
              aria-label={`${m}월 ${i + 1}일${date === today ? " 오늘" : ""}, AI 비서 일 ${jobs.length}개, 세금 기한 ${due.length}개`}
              className={"flex h-12 flex-col items-center justify-center rounded-md border text-sm " + (on ? "border-primary bg-primary/10 font-semibold text-foreground" : "border-transparent text-foreground hover:bg-muted")}>
              <span className={date === today ? "font-bold text-primary underline underline-offset-2" : ""}>{i + 1}</span>
              <span className="mt-1 flex h-2 gap-0.5">
                {jobs.map((f) => <span key={f.role} className="size-2 rounded-full bg-primary" />)}
                {due.length > 0 && <span className="size-2 bg-foreground" />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 border-t border-border pt-3" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">{pm}월 {pd}일</p>
        <ul className="mt-1 space-y-1 text-sm text-foreground">
          {pickedTax.map((e) => <li key={e.title}><strong>세금</strong> {e.title}</li>)}
          {pickedFlows.map((f) => <li key={f.role}>AI가 {f.ai} → <strong className="text-primary">{f.owner}</strong></li>)}
          {pickedTax.length + pickedFlows.length === 0 && <li className="text-muted-foreground">{daily.length ? "매일 하는 일만 있어요." : "정해진 일이 없어요."}</li>}
        </ul>
      </div>
      <details className="mt-2 text-xs text-muted-foreground">
        <summary className="min-h-11 cursor-pointer py-3">이 달력의 기준</summary>
        <p className="leading-5">세금 기한은 개인사업자·일반과세{employer ? "·직원 있음" : "·직원 없음"} 기준이에요. 간이과세나 법인은 달라요. 요일은 예시라 AI에게 바꿔 달라고 하면 돼요. <a className="underline" href="/ko/tax-calendar/">내 기준으로 보기</a></p>
      </details>
    </div>
  );
}

function LogicTree() {
  const box = "rounded-md px-2 py-2 text-center text-xs leading-4 break-keep ";
  return (
    <ChartFrame title="매출을 둘로 나눠 봐요" table={[["나눈 것", "지난달과 견줌(예시)"], ["매출", "-8%"], ["손님 수", "-10%"], ["한 번에 쓰는 돈", "+2%"]]}>
      <div className="flex flex-col items-center">
        <div className={box + "bg-muted text-foreground"}>매출<strong className="block text-base">-8%</strong></div>
        <div className="h-4 w-px bg-muted-foreground" />
        <div className="grid w-full max-w-md grid-cols-2">
          {([["손님 수", "-10%", true, ["새 손님", "단골"]], ["한 번에 쓰는 돈", "+2%", false, ["가격", "같이 산 개수"]]] as [string, string, boolean, string[]][]).map(([name, v, hot, kids], i) => (
            <div key={name} className="flex flex-col items-center">
              <div className="flex w-full"><span className={"h-px flex-1 " + (i ? "bg-muted-foreground" : "")} /><span className={"h-px flex-1 " + (i ? "" : "bg-muted-foreground")} /></div>
              <div className="h-4 w-px bg-muted-foreground" />
              <div className={box + (hot ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>{name}<strong className="block text-base">{v}</strong></div>
              <div className="h-4 w-px bg-muted-foreground" />
              <p className="text-xs text-muted-foreground">{kids.join(" · ")}</p>
            </div>
          ))}
        </div>
      </div>
    </ChartFrame>
  );
}

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const man = (n: number) => `${Math.round(n / 10000).toLocaleString("ko-KR")}만`;

function BreakEven() {
  const [fixed, setFixed] = useState(6_000_000);
  const [ticket, setTicket] = useState(12_000);
  const [costPct, setCostPct] = useState(40);
  const [days, setDays] = useState(26);
  const r = breakEven({ fixed, ticket, costPct, days });
  const max = r ? Math.max(1, r.day * 2) : 1;
  const top = r ? Math.max(ticket * max * days, 1) : 1;
  const x = (n: number) => 4 + (n / max) * 292;
  const y = (v: number) => 146 - (v / top) * 136;
  const cost = (n: number) => fixed + (ticket * costPct * n * days) / 100;
  return (
    <div className="space-y-4">
      <p className="text-base text-foreground" aria-live="polite">{r ? <>하루 <strong className="text-2xl text-primary">{r.day.toLocaleString("ko-KR")}명</strong>부터 남아요</> : "팔 때 드는 돈이 더 커서 남지 않아요"}</p>
      {r && (
        <ChartFrame title="손님이 늘 때 매출과 나가는 돈" caption={`한 달 ${days}일 영업`} table={[["하루 손님", "한 달 매출", "한 달 나가는 돈"], ...[0, r.day, r.day * 2].map((n) => [`${n}명`, won(ticket * n * days), won(cost(n))])]}>
          <svg viewBox="0 0 300 165" className="mx-auto block h-auto w-full max-w-lg" focusable="false">
            <path d={`M${x(r.day)} ${y(cost(r.day))} L${x(max)} ${y(ticket * max * days)} L${x(max)} ${y(cost(max))} Z`} className="fill-primary/20" />
            <line x1={x(0)} x2={x(max)} y1={y(cost(0))} y2={y(cost(max))} strokeWidth="2" className="stroke-muted-foreground" />
            <line x1={x(0)} x2={x(max)} y1={y(0)} y2={y(ticket * max * days)} strokeWidth="2.5" className="stroke-primary" />
            <line x1={x(r.day)} x2={x(r.day)} y1="10" y2="146" strokeDasharray="3 3" className="stroke-foreground" />
            <text x={x(max) - 2} y={y(ticket * max * days) + 26} textAnchor="end" className="fill-foreground text-xs font-semibold">남는 돈</text>
            <text x="8" y={y(cost(0)) - 24} className="fill-muted-foreground text-xs">나가는 돈 {man(fixed)}</text>
            <text x={x(r.day)} y="161" textAnchor="middle" className="fill-foreground text-xs font-semibold">하루 {r.day}명</text>
          </svg>
        </ChartFrame>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <MoneyField label="매달 나가는 돈(월세·월급 등)" value={fixed} onChange={setFixed} />
        <MoneyField label="손님이 한 번에 쓰는 돈" value={ticket} onChange={setTicket} />
        <label className="text-sm font-medium text-muted-foreground">팔 때 드는 돈(재료·수수료) {costPct}%
          <input type="range" min={0} max={95} step={5} value={costPct} onChange={(e) => setCostPct(Number(e.target.value))} className="mt-1 block h-11 w-full accent-primary" />
        </label>
        <label className="text-sm font-medium text-muted-foreground">한 달 영업일 {days}일
          <input type="range" min={4} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-1 block h-11 w-full accent-primary" />
        </label>
      </div>
    </div>
  );
}

const pct = (n: number) => `${n}`;
function Products() {
  return (
    <QuadrantChart title="많이 팔리나, 많이 남나" caption="예시 상품이에요." xLabel="팔린 수" yLabel="남는 돈(%)" xDomain={[0, 200]} yDomain={[0, 80]} xSplit={100} ySplit={40}
      quadrants={["알리기", "밀기", "빼기", "값·원가 고치기"]} formatX={pct} formatY={pct}
      points={[{ label: "대표 메뉴", x: 150, y: 60 }, { label: "새 메뉴", x: 45, y: 62, tone: "muted" }, { label: "세트", x: 140, y: 24, tone: "muted" }, { label: "계절 메뉴", x: 40, y: 20, tone: "muted" }]} />
  );
}

function Regulars() {
  const rows: [string, [number, string][]][] = [
    ["자주 온 분", [[12, "고마움 전하기"], [8, "먼저 안부"], [5, "꼭 다시 부르기"]]],
    ["가끔 온 분", [[20, "다음 예약 묻기"], [14, "소식 보내기"], [9, "계절 인사"]]],
    ["한 번 온 분", [[31, "첫 방문 인사"], [22, "소식 보내기"], [40, "그냥 두기"]]],
  ];
  const cols = ["30일 안", "31~90일", "90일 넘음"];
  const hot = "먼저 안부";
  return (
    <ChartFrame title="언제 왔나, 몇 번 왔나" caption="예시 숫자예요. 진한 칸부터 연락해요." table={[["", ...cols], ...rows.map(([r, cells]) => [r, ...cells.map(([n, act]) => `${n}명 · ${act}`)])]}>
      <div className="grid grid-cols-4 gap-1 text-center text-xs break-keep">
        <span />
        {cols.map((c) => <span key={c} className="py-1 text-muted-foreground">{c}</span>)}
        {rows.map(([r, cells]) => [
          <span key={r} className="flex items-center text-left font-semibold text-foreground">{r}</span>,
          ...cells.map(([n, act], i) => (
            <span key={r + i} className={"flex h-16 flex-col items-center justify-center rounded-md px-1 " + (act === hot || act === "꼭 다시 부르기" ? "bg-primary text-primary-foreground" : "bg-primary/10 text-foreground")}>
              <strong className="text-base">{n}명</strong>{act}
            </span>
          )),
        ])}
      </div>
    </ChartFrame>
  );
}

/** 우선순위: 도입 도우미가 고른 제안을 쉬움 × 맞는 정도로 놓아요. 예시가 아니라 고른 고민에서 나와요. */
export function PriorityChart({ ranked }: { ranked: Scored[] }) {
  const top = ranked.slice(0, 5);
  if (!top.length) return <p className="text-sm text-muted-foreground">덜고 싶은 일을 하나 골라 주세요.</p>;
  const seen: Record<number, number> = {};
  const points = top.map((s, i) => {
    const d = s.useCase.difficulty;
    const k = (seen[d] = (seen[d] ?? 0) + 1) - 1;
    return { label: s.useCase.short, x: (3 - d) * 40 + 8 + k * 5, y: 92 - i * 18, tone: i < 2 ? ("primary" as const) : ("muted" as const) };
  });
  return (
    <QuadrantChart title="맡길 일의 자리" caption="고른 고민으로 놓았어요. 위로 갈수록 우리 가게에 맞고, 오른쪽일수록 쉬워요." points={points} xDomain={[0, 100]} yDomain={[0, 100]} xSplit={50} ySplit={50}
      xLabel="쉬움" yLabel="맞는 정도" quadrants={["준비해서", "이번 주", "나중에", "틈날 때"]} formatX={(v) => (v >= 80 ? "바로" : v >= 40 ? "표 필요" : "연결 필요")} formatY={(v) => `${Math.round((92 - v) / 18) + 1}번째`} />
  );
}

function Four({ title, caption, cells, hot }: { title: string; caption: string; cells: [string, string][]; hot: number }) {
  return (
    <ChartFrame title={title} caption={caption} table={[["칸", "내용"], ...cells]}>
      <div className="grid grid-cols-2 gap-1 text-sm break-keep">
        {cells.map(([name, text], i) => (
          <div key={name} className={"min-h-24 rounded-md p-3 " + (i === hot ? "bg-primary text-primary-foreground" : "bg-primary/10 text-foreground")}>
            <strong className="block">{name}</strong>
            <span className="text-xs leading-5">{text}</span>
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}

const CHART: Record<Method["id"], (p: { ranked: Scored[] }) => ReactNode> = {
  tree: () => <LogicTree />,
  breakeven: () => <BreakEven />,
  products: () => <Products />,
  regulars: () => <Regulars />,
  priority: ({ ranked }) => <PriorityChart ranked={ranked} />,
  swot: () => <Four title="강점으로 기회를 잡아요" caption="예시예요. 우리 표와 사장님 답으로 채워요." hot={0} cells={[["강점", "리뷰에 '친절' 많음"], ["약점", "점심에 손님이 몰림"], ["기회", "근처에 새 사무실"], ["위협", "재료값 오름"]]} />,
  ansoff: () => <Four title="가까운 칸부터 넓혀요" caption="예시예요. 새 상품과 새 손님을 한꺼번에 하면 가장 위험해요." hot={0} cells={[["지금 상품 · 지금 손님", "단골 다시 부르기"], ["새 상품 · 지금 손님", "세트·계절 메뉴"], ["지금 상품 · 새 손님", "점심 단체 주문"], ["새 상품 · 새 손님", "맨 나중에"]]} />,
};

/** 경영 기법: 네 단계 흐름에서 질문을 고르면 그림 하나만 보여 줘요. */
export function MethodDesk({ ranked, copied, onCopy }: { ranked: Scored[]; copied: boolean; onCopy: (m: Method) => void }) {
  const [stage, setStage] = useState<MethodStage>("find");
  const [id, setId] = useState<Method["id"]>("breakeven");
  const list = METHODS.filter((x) => x.stage === stage);
  const m = list.find((x) => x.id === id) ?? list[0];
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-4 gap-2">
        {METHOD_STAGES.map((s, i) => (
          <li key={s.id} className="relative">
            <button type="button" aria-pressed={stage === s.id} onClick={() => setStage(s.id)}
              className={"flex h-14 w-full flex-col items-center justify-center rounded-md text-xs leading-4 font-semibold break-keep " + (stage === s.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-primary/10")}>
              <span aria-hidden="true">{i + 1}</span>{s.label}
            </button>
            {i < METHOD_STAGES.length - 1 && <Arrow />}
          </li>
        ))}
      </ol>
      {list.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {list.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === m.id} onClick={() => setId(x.id)}
              className={"min-h-11 rounded-md border px-3 text-sm font-semibold " + (x.id === m.id ? "border-primary text-primary" : "border-border text-foreground hover:bg-muted")}>{x.question}</button>
          ))}
        </div>
      )}
      <h4 className="text-lg font-semibold text-foreground">{m.question} <span className="text-sm font-normal text-muted-foreground">{m.name}</span></h4>
      {CHART[m.id]({ ranked })}
      <button type="button" onClick={() => onCopy(m)} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">{copied ? "복사했어요" : "내 AI에게 시키기"}</button>
      <details className="text-sm text-muted-foreground">
        <summary className="min-h-11 cursor-pointer py-3">자세히</summary>
        <p className="leading-6">{m.ask}</p>
        <p className="mt-1 leading-6">읽는 표: {m.tables.map((t) => TABLES[t].label).join(", ")}{m.needs ? ` · AI가 물어볼 것: ${m.needs}` : ""}</p>
      </details>
    </div>
  );
}
