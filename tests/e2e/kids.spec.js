import { test, expect } from "@playwright/test";
import { open, stored, kidCard, setBudget, spend } from "./helpers.js";

test("初始状态：两个孩子，预算 50，存钱罐 ¥50，5 个默认分类", async ({ page }) => {
  await open(page);
  await expect(page.locator(".kid")).toHaveCount(2);
  await expect(kidCard(page, "qianqian").locator(".name")).toHaveText("芊芊");
  await expect(kidCard(page, "wanwan").locator(".name")).toHaveText("万万");
  await expect(kidCard(page, "qianqian")).toHaveClass(/is-on/);
  for (const id of ["qianqian", "wanwan"]) {
    await expect(kidCard(page, id).locator("[data-budget]")).toHaveValue("50");
  }
  await expect(page.locator("#jarNum")).toHaveText("¥50");
  await expect(page.locator("#cats .cat .label")).toHaveText(["零食", "玩具", "书本", "游戏", "冷饮", "添加"]);
  await expect(page.title()).resolves.toBe("芊芊和万万的存钱罐");
});

test("切换孩子并在重新载入后保持", async ({ page }) => {
  await open(page);
  await kidCard(page, "wanwan").locator(".name").click();
  await expect(kidCard(page, "wanwan")).toHaveClass(/is-on/);
  await expect(kidCard(page, "wanwan")).toHaveAttribute("aria-pressed", "true");
  await expect(kidCard(page, "qianqian")).not.toHaveClass(/is-on/);
  expect((await stored(page)).current).toBe("wanwan");
  await page.reload();
  await expect(kidCard(page, "wanwan")).toHaveClass(/is-on/);
});

test("键盘 Enter 切换孩子", async ({ page }) => {
  await open(page);
  await kidCard(page, "wanwan").focus();
  await page.keyboard.press("Enter");
  await expect(kidCard(page, "wanwan")).toHaveClass(/is-on/);
});

test("聚焦另一个孩子的预算输入框会切到那个孩子", async ({ page }) => {
  await open(page);
  await kidCard(page, "wanwan").locator("[data-budget]").click();
  await expect(kidCard(page, "wanwan")).toHaveClass(/is-on/);
});

test("改预算时保留已花金额：50 花 40 后改成 60，余额 20", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 40);
  await expect(page.locator("#jarNum")).toHaveText("¥10");
  await setBudget(page, "qianqian", 60);
  await expect(page.locator("#jarNum")).toHaveText("¥20");
  const s = await stored(page);
  expect(s.kids.qianqian).toMatchObject({ budget: 60, balance: 20 });
});

test("预算改小到低于已花金额时余额为 0", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 40);
  await setBudget(page, "qianqian", 30);
  await expect(page.locator("#jarNum")).toHaveText("¥0");
  await expect(page.locator("#jar")).toHaveClass(/is-empty/);
});

test("预算输入为空时恢复原值", async ({ page }) => {
  await open(page);
  await setBudget(page, "qianqian", "");
  await expect(kidCard(page, "qianqian").locator("[data-budget]")).toHaveValue("50");
  await expect(page.locator("#jarNum")).toHaveText("¥50");
});

test("预算输入只保留数字", async ({ page }) => {
  await open(page);
  const input = kidCard(page, "qianqian").locator("[data-budget]");
  await input.click();
  await input.fill("");
  await input.pressSequentially("7a0");
  await expect(input).toHaveValue("70");
  await input.press("Escape");
  await expect(input).toHaveValue("50");
});

test("余额低于预算 18% 时存钱罐难过", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 45);
  await expect(page.locator("#jar")).toHaveClass(/is-sad/);
});
