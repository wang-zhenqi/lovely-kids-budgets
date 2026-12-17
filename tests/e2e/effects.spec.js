import { test, expect, open, spend, setBudget, cat } from "./helpers.js";

test.use({ reducedMotion: "no-preference" });

test("记账时硬币飞向分类，水位动画结束后停在新余额", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 40);
  await expect(page.locator(".fly-coin").first()).toBeAttached();
  await expect(cat(page, "零食")).toHaveClass(/is-catch/);
  await expect(page.locator("#jarNum")).toHaveText("¥10", { timeout: 4000 });
  await expect(page.locator(".fly-coin")).toHaveCount(0, { timeout: 4000 });
  await expect(page.locator("#fill")).toHaveAttribute("style", /height: 20%/);
  await expect(page.locator("#jar")).not.toHaveClass(/is-sad/);
});

test("改预算让余额增加时硬币飞进存钱罐", async ({ page }) => {
  await open(page);
  await setBudget(page, "qianqian", 80);
  await expect(page.locator("#jar")).toHaveClass(/is-filling/);
  await expect(page.locator(".fly-coin").first()).toBeAttached();
  await expect(page.locator("#jarNum")).toHaveText("¥80", { timeout: 4000 });
  await expect(page.locator("#jar")).not.toHaveClass(/is-filling/, { timeout: 4000 });
  await expect(page.locator("#fill")).toHaveAttribute("style", /height: 100%/);
});

test("动画进行中切换孩子会取消动画", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 30);
  await page.locator('.kid[data-kid="wanwan"] .name').click();
  await expect(page.locator(".fly-coin")).toHaveCount(0);
  await expect(page.locator("#jarNum")).toHaveText("¥50");
  await page.waitForTimeout(1500);
  await expect(page.locator("#jarNum")).toHaveText("¥50");
});
