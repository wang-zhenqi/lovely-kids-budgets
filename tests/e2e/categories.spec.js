import { test, expect } from "@playwright/test";
import { open, stored, cat, dragCoinTo, longPress, spend, openLedger } from "./helpers.js";

test("点添加新建分类：名称必填，最多 6 个字", async ({ page }) => {
  await open(page);
  await cat(page, "添加").click();
  await expect(page.locator("#catOverlay")).toHaveClass(/show/);
  await expect(page.locator("#catSheetTitle")).toHaveText("新建分类");
  await expect(page.locator("#catDelete")).toBeHidden();
  await expect(page.locator("#iconPick button")).toHaveCount(18);
  await expect(page.locator("#iconPick button.is-on")).toHaveText("🍿");

  await page.locator("#catSave").click();
  await expect(page.locator("#catName")).toHaveClass(/shake/);
  await expect(page.locator("#catOverlay")).toHaveClass(/show/);

  await expect(page.locator("#catName")).toHaveAttribute("maxlength", "6");
  await page.locator("#iconPick button", { hasText: "🎈" }).click();
  await page.locator("#catName").fill("  气球  ");
  await page.locator("#catSave").click();
  await expect(page.locator("#catOverlay")).not.toHaveClass(/show/);
  await expect(page.locator("#cats .cat .label")).toHaveText(["零食", "玩具", "书本", "游戏", "冷饮", "气球", "添加"]);
  const s = await stored(page);
  expect(s.cats[5]).toMatchObject({ name: "气球", icon: "🎈" });
  expect(s.cats[5].id).toMatch(/^c\d+$/);
});

test("Enter 键保存分类", async ({ page }) => {
  await open(page);
  await cat(page, "添加").click();
  await page.locator("#catName").fill("文具");
  await page.locator("#catName").press("Enter");
  await expect(cat(page, "文具")).toHaveCount(1);
});

test("长按分类后改名和换图标", async ({ page }) => {
  await open(page);
  await longPress(page, cat(page, "玩具"));
  await expect(page.locator("#catOverlay")).toHaveClass(/show/);
  await expect(page.locator("#catSheetTitle")).toHaveText("修改分类");
  await expect(page.locator("#catName")).toHaveValue("玩具");
  await expect(page.locator("#catDelete")).toBeVisible();
  await expect(page.locator("#iconPick button.is-on")).toHaveText("🧸");
  await page.locator("#iconPick button", { hasText: "⚽" }).click();
  await page.locator("#catName").fill("球类");
  await page.locator("#catSave").click();
  await expect(cat(page, "球类").locator(".cat-icon")).toHaveText("⚽");
  const s = await stored(page);
  expect(s.cats[1]).toEqual({ id: "toy", name: "球类", icon: "⚽" });
});

test("短按已有分类什么也不做", async ({ page }) => {
  await open(page);
  await cat(page, "玩具").click();
  await expect(page.locator("#catOverlay")).not.toHaveClass(/show/);
  await expect(page.locator("#overlay")).not.toHaveClass(/show/);
});

test("长按后删除分类，已有记账照原样显示", async ({ page }) => {
  await open(page);
  await spend(page, "游戏", 8);
  await longPress(page, cat(page, "游戏"));
  await page.locator("#catDelete").click();
  await expect(cat(page, "游戏")).toHaveCount(0);
  await openLedger(page);
  await expect(page.locator("#ledgerList .cat-name")).toHaveText("游戏");
  await expect(page.locator("#ledgerList .ico")).toHaveText("🎮");
});

test("拖硬币到添加：先建分类，再打开记账层", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "添加"));
  await expect(page.locator("#catOverlay")).toHaveClass(/show/);
  await page.locator("#catName").fill("车票");
  await page.locator("#catSave").click();
  await expect(page.locator("#catOverlay")).not.toHaveClass(/show/);
  await expect(page.locator("#overlay")).toHaveClass(/show/);
  await expect(page.locator("#sheetCat")).toHaveText("🍿 车票");
});

test("点遮罩关闭分类编辑层", async ({ page }) => {
  await open(page);
  await cat(page, "添加").click();
  await page.mouse.click(5, 5);
  await expect(page.locator("#catOverlay")).not.toHaveClass(/show/);
});
