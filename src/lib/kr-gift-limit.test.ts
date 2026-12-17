import { test } from "node:test";
import assert from "node:assert/strict";
import { checkGifts, holidayWindows, windowFor } from "./kr-gift-limit.ts";

test("2027 설날 기간은 1월 14일부터 2월 12일까지", () => {
  const seol = holidayWindows(2027).find((w) => w.name === "설날");
  assert.deepEqual(seol, { name: "설날", day: "2027-02-07", from: "2027-01-14", to: "2027-02-12" });
  assert.equal(windowFor("2027-01-13"), null);
  assert.equal(windowFor("2027-01-14")?.name, "설날");
  assert.equal(windowFor("2027-02-13"), null);
});

test("농수산물 선물은 명절 기간에 30만, 평소 15만", () => {
  assert.equal(checkGifts([{ kind: "agri", amount: 200_000 }], "2027-02-01").ok, true);
  assert.equal(checkGifts([{ kind: "agri", amount: 200_000 }], "2027-03-01").ok, false);
});

test("같은 종류는 합쳐서 보고, 축의금과 화환은 합쳐 10만", () => {
  assert.equal(checkGifts([{ kind: "meal", amount: 30_000 }, { kind: "meal", amount: 30_000 }], "2027-05-01").ok, false);
  assert.equal(checkGifts([{ kind: "cash", amount: 50_000 }, { kind: "wreath", amount: 50_000 }], "2027-05-01").ok, true);
  const r = checkGifts([{ kind: "cash", amount: 50_000 }, { kind: "wreath", amount: 80_000 }], "2027-05-01");
  assert.equal(r.comboLimit?.ok, false);
  assert.equal(r.ok, false);
});

test("현금·금액상품권은 예외가 없고 100만 원 넘으면 안 돼요", () => {
  assert.equal(checkGifts([{ kind: "money", amount: 10_000 }], "2027-05-01").ok, false);
  assert.equal(checkGifts([{ kind: "agri", amount: 300_000 }, { kind: "gift", amount: 50_000 }], "2027-01-20").ok, true);
});
