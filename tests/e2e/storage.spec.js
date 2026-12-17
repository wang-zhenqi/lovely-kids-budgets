import { test, expect } from "@playwright/test";
import { open, stored, STORE, setBudget } from "./helpers.js";

const kids = {
  qianqian: { name: "芊芊", budget: 80, balance: 30 },
  wanwan: { name: "万万", budget: 40, balance: 40 }
};

test("首次打开不写入本地保存，第一次改动后写入", async ({ page }) => {
  await open(page);
  expect(await stored(page)).toBeNull();
  await setBudget(page, "qianqian", 70);
  const s = await stored(page);
  expect(Object.keys(s).sort()).toEqual(["cats", "current", "kids", "logs"]);
  expect(s.kids.qianqian).toEqual({ name: "芊芊", budget: 70, balance: 70 });
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([STORE]);
});

test("读出已保存的数据", async ({ page }) => {
  await open(page, { current: "wanwan", kids, cats: [{ id: "x", name: "其他", icon: "🎁" }], logs: [] });
  await expect(page.locator('.kid[data-kid="wanwan"]')).toHaveClass(/is-on/);
  await expect(page.locator("#jarNum")).toHaveText("¥40");
  await expect(page.locator('.kid[data-kid="qianqian"] [data-budget]')).toHaveValue("80");
  await expect(page.locator("#cats .cat .label")).toHaveText(["其他", "添加"]);
});

test("缺消费分类或分类为空时恢复默认分类", async ({ page }) => {
  await open(page, { current: "qianqian", kids, cats: [], logs: [] });
  await expect(page.locator("#cats .cat .label")).toHaveText(["零食", "玩具", "书本", "游戏", "冷饮", "添加"]);
  await expect(page.locator("#jarNum")).toHaveText("¥30");
});

test("缺记账时当作空账本", async ({ page }) => {
  await open(page, { current: "qianqian", kids, cats: [{ id: "x", name: "其他", icon: "🎁" }] });
  await page.locator("#ledgerBtn").click();
  await expect(page.locator("#ledgerList")).toHaveText("还没有记账");
});

test("损坏的 JSON 时用初始状态", async ({ page }) => {
  await open(page, "{not json");
  await expect(page.locator("#jarNum")).toHaveText("¥50");
  await expect(page.locator('.kid[data-kid="qianqian"]')).toHaveClass(/is-on/);
  await expect(page.locator("#cats .cat")).toHaveCount(6);
});
