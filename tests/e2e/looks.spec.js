import { test, expect, open, kidCard, spend, openLedger } from "./helpers.js";

const QIAN = "rgb(240, 75, 93)";
const WAN = "rgb(59, 134, 246)";

test("每个孩子有自己的头像、预算输入框标签和颜色", async ({ page }) => {
  await open(page);
  await expect(kidCard(page, "qianqian").locator(".avatar")).toHaveText("🐯");
  await expect(kidCard(page, "wanwan").locator(".avatar")).toHaveText("🐰");
  await expect(kidCard(page, "qianqian").locator("[data-budget]")).toHaveAttribute("aria-label", "芊芊的预算");
  await expect(kidCard(page, "wanwan").locator("[data-budget]")).toHaveAttribute("aria-label", "万万的预算");

  await expect(kidCard(page, "qianqian")).toHaveCSS("background-color", QIAN);
  await expect(kidCard(page, "qianqian").locator(".budget")).toHaveCSS("color", QIAN);
  await expect(page.locator("#jar .slot")).toHaveCSS("background-color", QIAN);

  await kidCard(page, "wanwan").locator(".name").click();
  await expect(kidCard(page, "wanwan")).toHaveCSS("background-color", WAN);
  await expect(kidCard(page, "wanwan").locator(".budget")).toHaveCSS("color", WAN);
  await expect(kidCard(page, "qianqian")).not.toHaveCSS("background-color", QIAN);
  await expect(page.locator("#jar .slot")).toHaveCSS("background-color", WAN);
});

test("账本里每行金额用那个孩子的颜色，不认识的孩子用芊芊的颜色", async ({ page }) => {
  await open(page, {
    current: "qianqian",
    kids: {
      qianqian: { name: "芊芊", budget: 50, balance: 50 },
      wanwan: { name: "万万", budget: 50, balance: 50 }
    },
    cats: [{ id: "snack", name: "零食", icon: "🍿" }],
    logs: [
      { id: "l3", kid: "wanwan", catId: "snack", name: "零食", icon: "🍿", amount: 3, note: "", at: 0 },
      { id: "l2", kid: "qianqian", catId: "snack", name: "零食", icon: "🍿", amount: 2, note: "", at: 0 },
      { id: "l1", kid: "other", catId: "snack", name: "零食", icon: "🍿", amount: 1, note: "", at: 0 }
    ]
  });
  await openLedger(page);
  const rows = page.locator("#ledgerList .ledger-row");
  await expect(rows.nth(0).locator(".amt")).toHaveCSS("color", WAN);
  await expect(rows.nth(0).locator(".kid-name")).toHaveCSS("color", WAN);
  await expect(rows.nth(1).locator(".amt")).toHaveCSS("color", QIAN);
  await expect(rows.nth(2).locator(".amt")).toHaveCSS("color", QIAN);
});
