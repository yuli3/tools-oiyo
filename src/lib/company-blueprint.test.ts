import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { CHART_KINDS, METHODS, METHOD_STAGES, TABLES, ZONE_ORDER, breakEven, buildBlueprint, pickTables, toSql, type BlueprintInput } from "./company-blueprint.ts";

const base: BlueprintInput = { industry: "food", size: "small", pains: ["stock", "review", "noshow"], channels: ["store", "delivery"], level: "some", budget: "free" };

test("고민에 맞는 표만, 관계가 가리키는 표는 같이", () => {
  const ids = pickTables(base).map((t) => t.id);
  for (const id of ["sales", "expenses", "inventory", "suppliers", "reviews", "bookings", "customers"]) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes("shifts"));
  const org = pickTables({ ...base, builds: ["org"] }).map((t) => t.id);
  assert.ok(org.includes("tasks") && org.includes("decisions"));
});

test("SQL이 실제 SQLite에서 만들어지고 대시보드 SQL이 돈다", () => {
  const bp = buildBlueprint({ ...base, pains: ["money", "stock", "review", "noshow", "repeat", "staff", "promo", "price"], builds: ["db", "dashboard", "org"], target: "sqlite" });
  const db = new DatabaseSync(":memory:");
  db.exec(toSql(bp.tables));
  db.exec("INSERT INTO suppliers(name) VALUES ('A'); INSERT INTO inventory(item, qty, min_qty, supplier_id) VALUES ('우유', 2, 5, 1), ('컵', 9, 5, 1);");
  for (const k of bp.dashboard.kpis) assert.doesNotThrow(() => db.prepare(k.sql).get(), k.id);
  assert.equal(Object.values(db.prepare(bp.dashboard.kpis.find((k) => k.id === "low-stock")!.sql).get()!)[0], 1);
  assert.throws(() => db.exec("INSERT INTO sales(date, channel, amount) VALUES ('2027-01-01', '없는 경로', 1)"));
});

test("Postgres(Supabase)용 SQL은 IDENTITY와 RLS", () => {
  const sql = toSql(pickTables(base), "postgres");
  assert.match(sql, /GENERATED ALWAYS AS IDENTITY/);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/);
});

test("AI 직원: 혼자면 인사 담당 없음, 사장님과 비서실장은 늘 있음, 승인선 포함", () => {
  const solo = buildBlueprint({ ...base, size: "solo", pains: ["staff", "money"], builds: ["org"] });
  const ids = solo.org.map((r) => r.id);
  assert.deepEqual(ids.slice(0, 2), ["owner", "chief"]);
  assert.ok(!ids.includes("people") && ids.includes("books"));
  assert.ok(solo.files.some((f) => f.path === "AI-직원-구조.md" && f.content.includes("돈이 나가는 일")));
});

test("만들기 문장·옮겨 오기·파일", () => {
  const bp = buildBlueprint({ ...base, shopName: "골목 국수집", target: "notion", builds: ["db", "move"], from: "엑셀 장부" });
  assert.ok(bp.prompt.includes("골목 국수집") && bp.prompt.includes("노션") && bp.prompt.includes("관계"));
  assert.ok(bp.move!.prompt.includes("엑셀 장부"));
  assert.ok(bp.files.some((f) => f.path === "표/재고.csv" && f.content.startsWith("품목,")));
  assert.equal(JSON.parse(bp.files.find((f) => f.path === "설계도.json")!.content).target, "notion");
  for (const t of Object.values(TABLES)) for (const fl of t.fields) if (fl.ref) assert.ok(TABLES[fl.ref], fl.ref);
});

test("업무 흐름: 고른 AI 직원마다 한 줄, 사장님 결정이 늘 있음", () => {
  const bp = buildBlueprint({ ...base, builds: ["db", "org"] });
  assert.deepEqual(bp.flows.map((f) => f.role), bp.org.filter((r) => !r.human).map((r) => r.id));
  for (const f of bp.flows) assert.ok(f.owner && bp.prompt.includes(f.owner), f.role);
  assert.equal(buildBlueprint({ ...base, builds: ["db"] }).flows.length, 0);
});

test("경영 기법: 단계마다 하나 이상, 읽는 표가 실제로 있고 만들기 문장에 들어감", () => {
  const { prompt } = buildBlueprint(base);
  for (const s of METHOD_STAGES) assert.ok(METHODS.some((m) => m.stage === s.id), s.id);
  for (const m of METHODS) {
    for (const t of m.tables) assert.ok(TABLES[t], t);
    assert.ok(prompt.includes(m.name), m.name);
  }
  assert.ok(prompt.includes("결정만"));
});

test("손익분기점", () => {
  assert.deepEqual(breakEven({ fixed: 6_000_000, ticket: 12_000, costPct: 50, days: 25 }), { unit: 6000, month: 1000, day: 40, sales: 12_000_000 });
  assert.equal(breakEven({ fixed: 1, ticket: 10_000, costPct: 100, days: 25 }), null);
});

test("대시보드: 질문 순서 배치, 그래프 6개까지, 이름·규칙·할 일이 만들기 문장에", () => {
  const bp = buildBlueprint({ ...base, pains: ["money", "stock", "review", "noshow", "repeat", "staff", "promo", "price"] });
  const { charts, kpis } = bp.dashboard;
  assert.ok(charts.length > 0 && charts.length <= 6);
  const order = charts.map((c) => ZONE_ORDER.indexOf(c.zone));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  for (const z of ZONE_ORDER) assert.ok(charts.filter((c) => c.zone === z).length <= 2, z);
  for (const k of kpis) assert.ok(k.act, k.id);
  for (const c of charts) assert.ok(bp.prompt.includes(CHART_KINDS[c.kind].en), c.id);
  assert.ok(bp.prompt.includes("강조 색은 하나만") && bp.prompt.includes("이번 주 할 일"));
  // 매출 표만 있으면 흐름도·색칠 표는 안 나와요(필요한 표가 없으니까).
  const thin = buildBlueprint({ ...base, pains: [] }).dashboard.charts.map((c) => c.id);
  assert.ok(thin.includes("month-goal") && !thin.includes("booking-heat"));
});
