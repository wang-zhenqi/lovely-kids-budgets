import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, normalize } from "../../src/domain/state.js";
import { load, save, STORE } from "../../src/storage.js";

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    map
  };
}

test("初始状态", () => {
  const s = initialState();
  assert.equal(s.current, "qianqian");
  assert.deepEqual(s.kids, {
    qianqian: { name: "芊芊", budget: 50, balance: 50 },
    wanwan: { name: "万万", budget: 50, balance: 50 }
  });
  assert.equal(s.cats.length, 5);
  assert.deepEqual(s.logs, []);
});

test("没有数据时 normalize 返回 null", () => {
  assert.equal(normalize(null), null);
});

test("缺分类或分类为空时恢复默认分类", () => {
  assert.equal(normalize({ logs: [] }).cats.length, 5);
  assert.equal(normalize({ cats: [], logs: [] }).cats.length, 5);
  const own = [{ id: "x", name: "其他", icon: "🎁" }];
  assert.equal(normalize({ cats: own, logs: [] }).cats, own);
});

test("缺记账时补空数组，不校验孩子", () => {
  const s = normalize({ cats: [{ id: "x" }], kids: "whatever" });
  assert.deepEqual(s.logs, []);
  assert.equal(s.kids, "whatever");
});

test("键名", () => {
  assert.equal(STORE, "lovely-kids-budget-v1");
});

test("读出：没有数据或 JSON 损坏时返回 null", () => {
  assert.equal(load(fakeStorage()), null);
  assert.equal(load(fakeStorage({ [STORE]: "{bad" })), null);
  assert.deepEqual(load(fakeStorage({ [STORE]: '{"a":1}' })), { a: 1 });
});

test("读出时存储抛错也返回 null", () => {
  assert.equal(load({ getItem() { throw new Error("denied"); } }), null);
});

test("写回整个状态，失败时静默", () => {
  const st = fakeStorage();
  save(st, { a: 1 });
  assert.equal(st.map.get(STORE), '{"a":1}');
  assert.doesNotThrow(() => save({ setItem() { throw new Error("full"); } }, { a: 1 }));
});
