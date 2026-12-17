import { test } from "node:test";
import assert from "node:assert/strict";
import { coinCount, quad, arcControl } from "../../src/ui/geometry.js";

test("硬币数量在 3 到 8 之间，每 10 元一枚", () => {
  assert.equal(coinCount(0), 0);
  assert.equal(coinCount(1), 3);
  assert.equal(coinCount(40), 4);
  assert.equal(coinCount(500), 8);
});

test("二次贝塞尔在两端落在起点和终点", () => {
  assert.equal(quad(0, 10, 99, 30), 10);
  assert.equal(quad(1, 10, 99, 30), 30);
  assert.equal(quad(0.5, 0, 100, 0), 50);
});

test("飞出的弧线顶点高出两端，抬升在 64 到 150 之间", () => {
  assert.deepEqual(arcControl(0, 100, 10, 100, "out", 400), { x: 5, y: 36 });
  assert.deepEqual(arcControl(0, 500, 0, 0, "out", 400), { x: 0, y: -150 });
});

test("飞入的弧线偏向起点所在的一侧", () => {
  assert.deepEqual(arcControl(100, 0, 200, 100, "in", 400), { x: 64, y: 34 });
  assert.deepEqual(arcControl(300, 0, 200, 100, "in", 400), { x: 336, y: 34 });
});
