import { test } from "node:test";
import assert from "node:assert/strict";
import { rebudget, fillRatio, jarMood, BUDGET } from "../../src/domain/kids.js";

test("预算初始为 50", () => {
  assert.equal(BUDGET, 50);
});

test("改预算时保留已花金额", () => {
  assert.deepEqual(rebudget({ budget: 50, balance: 10 }, "60"), { budget: 60, balance: 20 });
});

test("新预算低于已花金额时余额为 0", () => {
  assert.deepEqual(rebudget({ budget: 50, balance: 10 }, "30"), { budget: 30, balance: 0 });
});

test("余额高于预算时已花金额按 0 算", () => {
  assert.deepEqual(rebudget({ budget: 50, balance: 70 }, "40"), { budget: 40, balance: 40 });
});

test("只取数字", () => {
  assert.deepEqual(rebudget({ budget: 50, balance: 50 }, "¥7a0"), { budget: 70, balance: 70 });
});

test("预算可以是 0", () => {
  assert.deepEqual(rebudget({ budget: 50, balance: 50 }, "0"), { budget: 0, balance: 0 });
});

test("没有数字时返回 null", () => {
  assert.equal(rebudget({ budget: 50, balance: 50 }, ""), null);
  assert.equal(rebudget({ budget: 50, balance: 50 }, "abc"), null);
});

test("水位是余额除以预算，限制在 0 到 1", () => {
  assert.equal(fillRatio(25, 50), 0.5);
  assert.equal(fillRatio(80, 50), 1);
  assert.equal(fillRatio(-5, 50), 0);
  assert.equal(fillRatio(10, 0), 0);
});

test("存钱罐的表情", () => {
  assert.deepEqual(jarMood(0), { sad: false, empty: true });
  assert.deepEqual(jarMood(0.1), { sad: true, empty: false });
  assert.deepEqual(jarMood(0.18), { sad: false, empty: false });
  assert.deepEqual(jarMood(1), { sad: false, empty: false });
});
