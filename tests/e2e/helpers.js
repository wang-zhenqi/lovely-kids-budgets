import { test as base, expect } from "@playwright/test";

export { expect };

export const test = base.extend({
  noPageErrors: [
    async ({ page }, use) => {
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await use();
      expect(errors, "页面抛出了未捕获的错误").toEqual([]);
    },
    { auto: true }
  ]
});

export const STORE = "lovely-kids-budget-v1";

export async function open(page, data) {
  await page.goto("/");
  if (data !== undefined) {
    await page.evaluate(
      ([key, raw]) => localStorage.setItem(key, raw),
      [STORE, typeof data === "string" ? data : JSON.stringify(data)]
    );
    await page.reload();
  }
  await expect(page.locator("#cats .cat").first()).toBeVisible();
}

export function stored(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORE);
}

export function cat(page, name) {
  return page.locator("#cats .cat").filter({ has: page.locator(".label", { hasText: name }) });
}

async function center(locator) {
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export async function dragCoinTo(page, target) {
  const from = await center(page.locator("#jar"));
  const to = await center(target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, from.y - 20, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

export async function spend(page, catName, amount, note) {
  await dragCoinTo(page, cat(page, catName));
  await expect(page.locator("#overlay")).toHaveClass(/show/);
  await page.locator("#amount").fill(String(amount));
  if (note !== undefined) await page.locator("#note").fill(note);
  await page.locator("#confirm").click();
}

export async function longPress(page, target) {
  const p = await center(target);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.waitForTimeout(650);
  await page.mouse.up();
}

export async function setBudget(page, kidId, value) {
  const input = page.locator(`.kid[data-kid="${kidId}"] [data-budget]`);
  await input.click();
  await input.fill(String(value));
  await input.press("Enter");
}

export function kidCard(page, kidId) {
  return page.locator(`.kid[data-kid="${kidId}"]`);
}

export async function openLedger(page) {
  await page.locator("#ledgerBtn").click();
  await expect(page.locator("#ledgerOverlay")).toHaveClass(/show/);
}

export async function swipeLeft(page, row) {
  const p = await center(row);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x - 30, p.y, { steps: 3 });
  await page.mouse.move(p.x - 100, p.y, { steps: 6 });
  await page.mouse.up();
}
