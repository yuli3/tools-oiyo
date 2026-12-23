import { test } from "node:test";
import assert from "node:assert/strict";
import { auInheritedHouseCgt, caEstateDeadlines, cnInheritanceShares, sgIntestateSuccession } from "./world-inheritance-2-2026.ts";

test("CN first order excludes second, equal shares", () => {
  const r = cnInheritanceShares({ spouse: true, children: 2, parents: 1, siblings: 3 });
  assert.equal(r.order, 1);
  assert.equal(r.heirs.length, 4);
  assert.equal(r.heirs[0].share, 0.25);
  assert.equal(cnInheritanceShares({ spouse: false, children: 0, parents: 0, siblings: 2 }).order, 2);
});
test("SG intestacy rules", () => {
  const a = sgIntestateSuccession({ spouse: true, issueBranches: 2, parents: 2 });
  assert.deepEqual(a.heirs.map((h) => h.share), [0.5, 0.25, 0.25]);
  assert.deepEqual(sgIntestateSuccession({ spouse: true, issueBranches: 0, parents: 2 }).heirs.map((h) => h.share), [0.5, 0.25, 0.25]);
  assert.equal(sgIntestateSuccession({ spouse: true, issueBranches: 0, parents: 0 }).heirs[0].share, 1);
  assert.equal(sgIntestateSuccession({ spouse: false, issueBranches: 0, parents: 0 }).heirs[0].who, "government");
});
test("CA final return dates", () => {
  const due = (r: ReturnType<typeof caEstateDeadlines>, k: string) => r.rows.find((x) => x.key === k)?.due;
  assert.equal(due(caEstateDeadlines({ death: "2026-03-10" }), "final_file"), "2027-04-30");
  assert.equal(due(caEstateDeadlines({ death: "2026-11-15" }), "final_file"), "2027-05-15");
  assert.equal(due(caEstateDeadlines({ death: "2026-03-10", business: true }), "final_file"), "2027-06-15");
  assert.equal(due(caEstateDeadlines({ death: "2026-03-10", business: true }), "final_pay"), "2027-04-30");
  assert.equal(due(caEstateDeadlines({ death: "2026-03-10", priorYearFiled: false }), "prior_year"), "2026-09-10");
  assert.equal(due(caEstateDeadlines({ death: "2026-03-10", noticeOfAssessment: "2027-02-20" }), "rights_or_things"), "2027-05-21");
});
test("AU inherited dwelling", () => {
  const base = { deathBefore1985: false, deceasedAcquiredBefore1985: false, mainResidenceAtDeath: true, incomeProducingAtDeath: false, settleWithin2Years: true, afterDeathHome: false, afterDeathIncome: false };
  assert.equal(auInheritedHouseCgt(base).verdict, "exempt");
  assert.equal(auInheritedHouseCgt({ ...base, settleWithin2Years: false }).verdict, "partial");
  assert.equal(auInheritedHouseCgt({ ...base, mainResidenceAtDeath: false }).verdict, "maybe");
});
