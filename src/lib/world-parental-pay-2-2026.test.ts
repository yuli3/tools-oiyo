import { test } from "node:test";
import assert from "node:assert/strict";
import { frMaternity, esBirthLeave, twParental, caEiParental, auParentalLeavePay, sgMaternity } from "./world-parental-pay-2-2026.ts";

test("FR maternité: plafond PMSS, bornes 11,12–104,02 €, durées", () => {
  const a = frMaternity({ monthlyGross: 3000 });
  assert.equal(a.weeks, 16);
  assert.equal(a.daily, Math.round((9000 / 91.25) * 0.79 * 100) / 100); // 77.92
  assert.equal(frMaternity({ monthlyGross: 9000 }).daily, Math.round((3 * 4005 / 91.25) * 0.79 * 100) / 100);
  assert.equal(frMaternity({ monthlyGross: 10 }).daily, 11.12);
  assert.equal(frMaternity({ monthlyGross: 1000, situation: "3" }).weeks, 26);
  assert.equal(frMaternity({ monthlyGross: 1000, situation: "twins" }).weeks, 34);
  assert.equal(frMaternity({ monthlyGross: 1000, situation: "triplets" }).weeks, 46);
});

test("ES nacimiento: 20 semanas desde 26/11/2026 (19 antes), 34/32 monoparental", () => {
  const a = esBirthLeave({ monthlyBase: 3000 });
  assert.equal(a.weeks, 20);
  assert.equal(a.weekly, 700);
  assert.equal(a.total, 14000);
  assert.equal(esBirthLeave({ monthlyBase: 3000, singleParent: true }).weeks, 34);
  assert.equal(esBirthLeave({ monthlyBase: 3000, birthDate: "2026-11-25" }).weeks, 19);
  assert.equal(esBirthLeave({ monthlyBase: 3000, singleParent: true, birthDate: "2026-06-01" }).weeks, 32);
});

test("TW 育嬰津貼 80%、最多 6 個月、生育補足 10 萬", () => {
  const a = twParental({ insuredMonthly: 45800, months: 6, birth: true });
  assert.equal(a.monthly, 36640);
  assert.equal(a.leaveTotal, 219840);
  assert.equal(a.birthTotal, 100000);
  assert.equal(twParental({ insuredMonthly: 45800, months: 9 }).months, 6);
  assert.equal(twParental({ insuredMonthly: 60000, birth: true }).birthTotal, 120000);
});

test("CA EI: 55% cap $729, extended 33% cap $437", () => {
  const a = caEiParental({ weeklyEarnings: 2000, maternity: true });
  assert.equal(a.maternityWeekly, 729);
  assert.equal(a.parentalWeekly, 729);
  assert.equal(a.weeks, 35);
  assert.equal(a.total, 729 * 50);
  const b = caEiParental({ weeklyEarnings: 1000, plan: "extended" });
  assert.equal(b.parentalWeekly, 330);
  assert.equal(b.weeks, 61);
});

test("AU PLP $200.94 a day, 130 days; earlier births not computed", () => {
  assert.equal(auParentalLeavePay({}).total, 26122.2);
  assert.equal(auParentalLeavePay({ days: 200 }).days, 130);
  assert.equal(auParentalLeavePay({ birthDate: "2026-03-01" }).total, null);
});

test("SG GPML: cap $10,000 per 4 weeks, 3rd child all 16 weeks", () => {
  const a = sgMaternity({ monthlyGross: 5200 });
  assert.equal(a.perFourWeeks, 4800);
  assert.equal(a.governmentPaid, 9600);
  assert.equal(a.employerPaid, 9600);
  const b = sgMaternity({ monthlyGross: 20000, childOrder: 3 });
  assert.equal(b.governmentPaid, 40000);
  assert.equal(b.employerPaid, 0);
});
