import { expect, expectTextBaselines, test } from "./fixtures";

// 设计板 PIXEL PRESS 的「全站路由」面板（顶栏「更多」）：键盘契约；以及内嵌 S9 的「数字模式」板轨道基线。
// 设计板不在产品 dist 里，由 playwright.config.ts 起的第二个静态服务托管（见 design_board_a11y.spec.ts 的说明）。

const DESIGN_ORIGIN =
  process.env.E2E_DESIGN_URL ?? `http://127.0.0.1:${process.env.E2E_DESIGN_PORT ?? "4174"}`;
const PRESS = `${DESIGN_ORIGIN}/docs/design/pixel/pixel-press.html`;

test.use({ viewport: { width: 1280, height: 800 } });
// 每次首载要并发拉几百个静态文件；多 worker 同时首载会把本地静态服务压到重置连接
// （同 design_board_a11y.spec.ts），串行跑更稳。
test.describe.configure({ mode: "serial" });

async function openMore(page: import("@playwright/test").Page) {
  await page.goto(PRESS);
  const trigger = page.locator(".pp-site-more-trigger").first();
  await expect(trigger, "设计板首载后顶栏才渲染").toBeVisible({ timeout: 30_000 });
  await trigger.click();
  await expect(page.locator("#more-layer")).toBeVisible();
}

test("全站路由面板：焦点在搜索框时 ↑↓ 移动高亮、Enter 跳转", async ({ page }) => {
  await openMore(page);
  const q = page.locator("#pp-more-q");
  await expect(q, "打开后焦点应在搜索框").toBeFocused();
  // 高亮项挂在持焦点的输入框上，读屏才知道当前选的是哪一条。
  await expect(q).toHaveAttribute("aria-activedescendant", /^pp-more-opt-\d+$/);
  const first = await q.getAttribute("aria-activedescendant");

  await page.keyboard.press("ArrowDown");
  const second = await q.getAttribute("aria-activedescendant");
  expect(second, "↓ 应把高亮移到下一项").not.toBe(first);
  await expect(page.locator(`#${second}`)).toHaveAttribute("data-active", "1");

  const target = await page.locator(`#${second}`).getAttribute("data-path");
  await page.keyboard.press("Enter");
  await expect(page.locator("#more-layer")).toBeHidden();
  expect(new URL(page.url()).hash, "Enter 应跳到高亮项").toBe(`#${target}`);
});

test("全站路由面板：关闭键在桌面可见，Enter 只关面板，不会点中高亮的路由", async ({ page }) => {
  await openMore(page);
  const close = page.locator(".pp-more-close");
  await expect(close, "桌面也要有可见关闭入口").toBeVisible();
  await close.focus();
  await expect(close).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#more-layer")).toBeHidden();
  // 首载后路由器才补 `#/`（首页）；点中高亮条目会变成别的路由。
  expect(["", "#/"], "关闭不应带来跳转").toContain(new URL(page.url()).hash);
});

test("全站路由面板：Tab / Shift+Tab 在面板内首尾循环", async ({ page }) => {
  await openMore(page);
  const q = page.locator("#pp-more-q");
  await expect(q).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(() => document.querySelector("#pp-more-panel")!.contains(document.activeElement)),
    "Shift+Tab 不应离开面板",
  ).toBe(true);
  await expect(page.locator(".pp-more-foot .pp-chip").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(q, "末项 Tab 回绕到面板首项").toBeFocused();
});

test("全站路由面板：搜索框里的 Home / End 仍是移动光标，不被面板抢走", async ({ page }) => {
  await openMore(page);
  const q = page.locator("#pp-more-q");
  await q.fill("exam");
  const active = await q.getAttribute("aria-activedescendant");
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  expect(await q.getAttribute("aria-activedescendant"), "Home / End 不应改动高亮").toBe(active);
});

// 设计板首载要并发拉几百个静态文件（本文件已串行），等待放宽到 30s 与 openMore 同口径。
test("数字模式设计板：四条文字读数保留居中虚线", async ({ page }) => {
  await page.goto(`${PRESS}#/modes`);
  const board = page.locator(".pp-s9-embed .s9-dma-page");
  await expect(board, "设计板首载后模式图谱才渲染").toBeVisible({ timeout: 30_000 });
  const tracks = page.locator(".pp-s9-embed .s9-dma-track");
  await expect(tracks).toHaveCount(19, { timeout: 30_000 });
  await expectTextBaselines(page.locator('.pp-s9-embed .s9-dma-track[data-kind="text"]'));
});
