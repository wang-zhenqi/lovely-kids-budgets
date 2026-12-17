import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSpend, recordSpend, removeLog, parseAmount } from "../../src/domain/ledger.js";

function twoKids() {
  return {
    current: "qianqian",
    kids: {
      qianqian: { name: "芊芊", budget: 50, balance: 50 },
      wanwan: { name: "万万", budget: 50, balance: 20 }
    },
    cats: [],
    logs: []
  };
}

test("金额只取数字", () => {
  assert.equal(parseAmount("1x2"), 12);
  assert.ok(Number.isNaN(parseAmount("")));
});

test("余额为 0 时不能记账", () => {
  assert.deepEqual(checkSpend(0, "5"), { error: "empty" });
});

test("金额为空或 0 时无效", () => {
  assert.deepEqual(checkSpend(50, ""), { error: "invalid" });
  assert.deepEqual(checkSpend(50, "0"), { error: "invalid" });
});

test("金额超过余额", () => {
  assert.deepEqual(checkSpend(50, "51"), { error: "over" });
});

test("金额等于余额时可以记", () => {
  assert.deepEqual(checkSpend(50, "50"), { ok: true, amount: 50 });
});

test("记一笔：减余额，插到账本开头", () => {
  const s = twoKids();
  s.logs.push({ id: "old" });
  const log = recordSpend(s, {
    kidId: "qianqian",
    catId: "snack",
    cat: { id: "snack", name: "零食", icon: "🍿" },
    amount: 12,
    note: "  薯片 ",
    now: 1000
  });
  assert.equal(s.kids.qianqian.balance, 38);
  assert.deepEqual(log, { id: "l1000", kid: "qianqian", catId: "snack", name: "零食", icon: "🍿", amount: 12, note: "薯片", at: 1000 });
  assert.equal(s.logs[0], log);
  assert.equal(s.logs[1].id, "old");
});

test("分类已不存在时用默认图标和空名称", () => {
  const s = twoKids();
  const log = recordSpend(s, { kidId: "wanwan", catId: "gone", cat: undefined, amount: 1, note: "", now: 1 });
  assert.equal(log.name, "");
  assert.equal(log.icon, "📦");
});

test("账本缺失时先建空账本", () => {
  const s = twoKids();
  delete s.logs;
  recordSpend(s, { kidId: "qianqian", catId: "x", cat: null, amount: 1, note: "", now: 1 });
  assert.equal(s.logs.length, 1);
});

test("删除一条记账，金额加回那个孩子", () => {
  const s = twoKids();
  s.logs = [{ id: "a", kid: "wanwan", amount: 7 }, { id: "b", kid: "qianqian", amount: 3 }];
  assert.equal(removeLog(s, "a"), true);
  assert.equal(s.kids.wanwan.balance, 27);
  assert.equal(s.kids.qianqian.balance, 50);
  assert.deepEqual(s.logs.map((l) => l.id), ["b"]);
});

test("删除时金额四舍五入，非正数不加回", () => {
  const s = twoKids();
  s.logs = [{ id: "a", kid: "qianqian", amount: 2.6 }, { id: "b", kid: "qianqian", amount: "x" }];
  removeLog(s, "a");
  assert.equal(s.kids.qianqian.balance, 53);
  removeLog(s, "b");
  assert.equal(s.kids.qianqian.balance, 53);
  assert.equal(s.logs.length, 0);
});

test("不认识的孩子：只删记账", () => {
  const s = twoKids();
  s.logs = [{ id: "a", kid: "other", amount: 5 }];
  assert.equal(removeLog(s, "a"), true);
  assert.equal(s.logs.length, 0);
});

test("找不到 id 时不改动", () => {
  const s = twoKids();
  s.logs = [{ id: "a", kid: "qianqian", amount: 5 }];
  assert.equal(removeLog(s, "zzz"), false);
  assert.equal(removeLog(s, ""), false);
  assert.equal(s.logs.length, 1);
});
