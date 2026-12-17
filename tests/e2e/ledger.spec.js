import { test, expect } from "@playwright/test";
import { open, stored, cat, dragCoinTo, spend, openLedger, swipeLeft, kidCard } from "./helpers.js";

test("拖硬币到分类打开记账层", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "玩具"));
  await expect(page.locator("#overlay")).toHaveClass(/show/);
  await expect(page.locator("#sheetCat")).toHaveText("🧸 玩具");
  await expect(page.locator("#sheetForm")).toBeVisible();
  await expect(page.locator("#emptyMsg")).toBeHidden();
});

test("点一下存钱罐不打开记账层", async ({ page }) => {
  await open(page);
  await page.locator("#jar").click();
  await expect(page.locator("#overlay")).not.toHaveClass(/show/);
});

test("金额为空或 0 时输入框抖动，不记账", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "零食"));
  await page.locator("#confirm").click();
  await expect(page.locator("#amount")).toHaveClass(/shake/);
  await page.locator("#amount").fill("0");
  await page.locator("#confirm").click();
  await expect(page.locator("#overlay")).toHaveClass(/show/);
  await expect(page.locator("#jarNum")).toHaveText("¥50");
  expect(await stored(page)).toBeNull();
});

test("金额输入只保留数字", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "零食"));
  await page.locator("#amount").pressSequentially("1x2");
  await expect(page.locator("#amount")).toHaveValue("12");
});

test("金额超过余额时提示只剩多少", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 51);
  await expect(page.locator("#toast")).toHaveText("只剩 ¥50");
  await expect(page.locator("#toast")).toHaveClass(/show/);
  await expect(page.locator("#amount")).toHaveClass(/shake/);
  await expect(page.locator("#jarNum")).toHaveText("¥50");
});

test("记账成功：余额减少，账本最上面出现这一条", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 12, "  薯片  ");
  await expect(page.locator("#overlay")).not.toHaveClass(/show/);
  await expect(page.locator("#jarNum")).toHaveText("¥38");
  const s = await stored(page);
  expect(s.kids.qianqian.balance).toBe(38);
  expect(s.logs).toHaveLength(1);
  expect(s.logs[0]).toMatchObject({ kid: "qianqian", catId: "snack", name: "零食", icon: "🍿", amount: 12, note: "薯片" });
  expect(s.logs[0].id).toMatch(/^l\d+$/);
  expect(typeof s.logs[0].at).toBe("number");

  await spend(page, "玩具", 5);
  await openLedger(page);
  const rows = page.locator("#ledgerList .ledger-item");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator(".cat-name")).toHaveText("玩具");
  await expect(rows.nth(0).locator(".amt")).toHaveText("−¥5");
  await expect(rows.nth(1).locator(".kid-name")).toHaveText("芊芊");
  await expect(rows.nth(1).locator(".meta .sub").first()).toHaveText("薯片");
  await expect(rows.nth(1).locator(".meta .sub").last()).toHaveText(/^\d{2}-\d{2} \d{2}:\d{2}$/);
});

test("Enter 键确认记账", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "零食"));
  await page.locator("#amount").fill("3");
  await page.locator("#amount").press("Enter");
  await expect(page.locator("#jarNum")).toHaveText("¥47");
});

test("备注最多 20 个字", async ({ page }) => {
  await open(page);
  await expect(page.locator("#note")).toHaveAttribute("maxlength", "20");
});

test("余额为 0 时显示没钱啦", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 50);
  await expect(page.locator("#jarNum")).toHaveText("¥0");
  await dragCoinTo(page, cat(page, "玩具"));
  await expect(page.locator("#overlay")).toHaveClass(/show/);
  await expect(page.locator("#emptyMsg")).toBeVisible();
  await expect(page.locator("#emptyMsg")).toHaveText("没钱啦");
  await expect(page.locator("#sheetForm")).toBeHidden();
});

test("点遮罩关闭记账层", async ({ page }) => {
  await open(page);
  await dragCoinTo(page, cat(page, "零食"));
  await page.mouse.click(5, 5);
  await expect(page.locator("#overlay")).not.toHaveClass(/show/);
});

test("账本为空时显示还没有记账", async ({ page }) => {
  await open(page);
  await openLedger(page);
  await expect(page.locator("#ledgerList")).toHaveText("还没有记账");
});

test("账本列出两个孩子的记账，左滑删除后金额加回那个孩子", async ({ page }) => {
  await open(page);
  await spend(page, "零食", 10);
  await kidCard(page, "wanwan").locator(".name").click();
  await spend(page, "书本", 7);
  await expect(page.locator("#jarNum")).toHaveText("¥43");

  await openLedger(page);
  const rows = page.locator("#ledgerList .ledger-item");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator(".kid-name")).toHaveText("万万");
  await expect(rows.nth(0).locator(".ledger-row")).toHaveClass(/is-wanwan/);
  await expect(rows.nth(1).locator(".kid-name")).toHaveText("芊芊");

  await swipeLeft(page, rows.nth(1).locator(".ledger-row"));
  await expect(rows.nth(1)).toHaveClass(/is-open/);
  await rows.nth(1).locator(".ledger-del").click();
  await expect(rows).toHaveCount(1);
  const s = await stored(page);
  expect(s.kids.qianqian.balance).toBe(50);
  expect(s.kids.wanwan.balance).toBe(43);
  await expect(page.locator("#jarNum")).toHaveText("¥43");
});

test("账本不认识的孩子 id 只显示分类名", async ({ page }) => {
  await open(page, {
    current: "qianqian",
    kids: {
      qianqian: { name: "芊芊", budget: 50, balance: 50 },
      wanwan: { name: "万万", budget: 50, balance: 50 }
    },
    cats: [{ id: "snack", name: "零食", icon: "🍿" }],
    logs: [{ id: "l1", kid: "other", catId: "snack", name: "零食", icon: "🍿", amount: 3, note: "", at: 0 }]
  });
  await openLedger(page);
  const row = page.locator("#ledgerList .ledger-item");
  await expect(row.locator(".kid-name")).toHaveCount(0);
  await expect(row.locator(".cat-name")).toHaveText("零食");
});
