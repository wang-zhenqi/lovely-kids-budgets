import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ICONS, DEFAULT_CATS, defaultCats, cleanCatName, findCat, addCat, editCat, removeCat
} from "../../src/domain/categories.js";

test("默认分类与图标", () => {
  assert.deepEqual(DEFAULT_CATS.map((c) => c.name), ["零食", "玩具", "书本", "游戏", "冷饮"]);
  assert.equal(ICONS.length, 18);
  assert.equal(ICONS[0], "🍿");
});

test("默认分类每次是新副本", () => {
  const a = defaultCats();
  a[0].name = "改了";
  assert.equal(DEFAULT_CATS[0].name, "零食");
});

test("名称去掉首尾空白，最多 6 个字", () => {
  assert.equal(cleanCatName("  气球  "), "气球");
  assert.equal(cleanCatName("一二三四五六七"), "一二三四五六");
  assert.equal(cleanCatName("   "), "");
});

test("新建分类追加到末尾", () => {
  const s = { cats: defaultCats() };
  const id = addCat(s, { name: " 气球 ", icon: "🎈", now: 42 });
  assert.equal(id, "c42");
  assert.deepEqual(s.cats.at(-1), { id: "c42", name: "气球", icon: "🎈" });
});

test("修改分类", () => {
  const s = { cats: defaultCats() };
  editCat(s, "toy", { name: "球类", icon: "⚽" });
  assert.deepEqual(findCat(s, "toy"), { id: "toy", name: "球类", icon: "⚽" });
  editCat(s, "missing", { name: "x", icon: "y" });
  assert.equal(s.cats.length, 5);
});

test("删除分类", () => {
  const s = { cats: defaultCats() };
  removeCat(s, "game");
  assert.equal(findCat(s, "game"), undefined);
  assert.equal(s.cats.length, 4);
});
