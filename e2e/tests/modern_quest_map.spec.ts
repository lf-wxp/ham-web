import type { Page } from "@playwright/test";
import { expect, settleFrames, test } from "./fixtures";

// 通联路线（/map）现代风版式：关卡带 + 下一站 / 读数面板。
// 数据口径在 `core::rpg::RouteSummary`（单测在 core），这里只验**渲染结果**与可访问性契约：
// 状态与链接是否对应、读数是否来自同一份汇总、全部通关后的分支。
// 像素风的通联流程（点开始通联 → 通关 → 解锁下一关）见 `rpg_flow.spec.ts`，两边不要互相代替。

/** 现代风下一级分类的顺序（`core::categories::TOP_CATEGORIES`），A 类题库每一类都有题。 */
const STAGES = ["法规", "频率", "操作", "用语", "调制", "设备", "天线", "传播", "基础", "安全"];

/** 预置现代风与 `rpg-stars` 存档（键为「题库:分类」；题库默认 A）。 */
async function seed(page: Page, best: Record<string, number>, locale: "zh" | "en" = "zh") {
  await page.addInitScript(
    ({ best, locale }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", "dark");
      localStorage.setItem("locale", locale);
      if (Object.keys(best).length > 0) {
        localStorage.setItem("rpg-stars", JSON.stringify({ best }));
      }
    },
    { best, locale },
  );
}

/** 前 `n` 站按 `stars` 格通关的存档。 */
function cleared(n: number, stars = 3) {
  return Object.fromEntries(STAGES.slice(0, n).map((s) => [`A:${s}`, stars]));
}

const flow = (page: Page) => page.getByRole("list", { name: "通联路线" });

test.describe("现代风：通联路线", () => {
  test("新存档：只有首站可挑战（aria-current），其余 9 站是不可点的 disabled 按钮", async ({ page }) => {
    await seed(page, {});
    await page.goto("/map");
    const steps = flow(page).locator(".md-stage-flow-step");
    await expect(steps).toHaveCount(10);

    // 首站：真链接 + 当前站标记；其余：原生 disabled 按钮（不进焦点链）。
    await expect(steps.first()).toHaveAttribute("data-state", "open");
    await expect(steps.first()).toHaveAttribute("aria-current", "step");
    await expect(steps.first()).toHaveAttribute("href", /\/battle\?.*stage=/);
    const locked = flow(page).locator("button.md-stage-flow-step[data-state='locked']");
    await expect(locked).toHaveCount(9);
    await expect(locked.first()).toBeDisabled();
    await expect(flow(page).locator("[aria-current]")).toHaveCount(1);

    await expect(page.getByText("QUEST · 0 / 10")).toBeVisible();
    await expect(page.getByText("信号格 0 / 30")).toBeVisible();
  });

  test("信号格规则面板：规则表贴在面板内沿，首末列保留 14px 内距", async ({ page }) => {
    await seed(page, {});
    await page.goto("/map");
    const panel = page.locator("section.md-panel", {
      has: page.getByRole("heading", { name: "信号格规则 / STARS", exact: true }),
    });
    const body = panel.locator('> .md-section-title + .md-panel-body[data-flush="true"]');
    const table = body.locator('[data-slot="table-container"] table');
    await expect(table).toBeVisible();

    const geometry = await table.evaluate((el) => {
      const panel = el.closest("section.md-panel")!;
      const body = el.closest(".md-panel-body")!;
      const wrap = el.closest('[data-slot="table-container"]')!;
      const foot = body.querySelector(".md-panel-foot")!;
      const pr = panel.getBoundingClientRect();
      const tr = el.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      const br = body.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(panel).borderLeftWidth);
      const cs = getComputedStyle;
      return {
        tableLeft: Math.round(tr.left - (pr.left + border)),
        tableRight: Math.round(pr.right - border - tr.right),
        tableTop: Math.round(tr.top - br.top),
        wrapLeft: Math.round(wr.left - (pr.left + border)),
        wrapRight: Math.round(pr.right - border - wr.right),
        firstPad: cs(el.querySelector("th:first-child")!).paddingLeft,
        lastPad: cs(el.querySelector("th:last-child")!).paddingRight,
        bodyPad: cs(body).padding,
        footPad: cs(foot).padding,
      };
    });
    expect(geometry).toEqual({
      tableLeft: 0,
      tableRight: 0,
      tableTop: 0,
      wrapLeft: 0,
      wrapRight: 0,
      firstPad: "14px",
      lastPad: "14px",
      bodyPad: "0px",
      footPad: "8px 14px 14px",
    });
  });

  test("通关两站：已通关站带读屏格数、页头与面板读数来自同一份汇总", async ({ page }) => {
    await seed(page, { "A:法规": 3, "A:频率": 1 });
    await page.goto("/map");
    const steps = flow(page).locator(".md-stage-flow-step");
    await expect(steps).toHaveCount(10);

    // 已通关站仍是链接（可重复挑战），格数写进名字里，读屏不念方块字符。
    await expect(steps.nth(0)).toHaveAttribute("data-state", "cleared");
    await expect(steps.nth(0)).toHaveAttribute("href", /stage=/);
    await expect(steps.nth(0)).toContainText("3 / 3 格信号");
    await expect(steps.nth(1)).toContainText("1 / 3 格信号");
    await expect(steps.nth(2)).toHaveAttribute("data-state", "open");
    await expect(steps.nth(2)).toHaveAttribute("aria-current", "step");

    await expect(page.getByText("QUEST · 2 / 10")).toBeVisible();
    await expect(page.getByText("信号格 4 / 30")).toBeVisible();
    // 「关卡状态」面板：路线进度 2 / 10，信号数读数 4，满分 / 30。
    const save = page.locator(".md-data-readout", { hasText: "信号数" });
    await expect(save.locator(".md-data-readout-value")).toHaveText("4");
    await expect(save).toContainText("/ 30");
    await expect(page.getByRole("progressbar", { name: "路线进度" })).toBeVisible();
  });

  test("站名只有一个口径：关卡带、下一站与路线提示用同一个短名", async ({ page }) => {
    await seed(page, cleared(2));
    await page.goto("/map");
    // 当前站是第 3 站「操作」→ 短名「通联操作」（不是完整分类名「通联程序与规范」）。
    const current = flow(page).locator("[aria-current='step'] .md-stage-flow-label");
    await expect(current).toHaveText("03 通联操作");
    await expect(page.locator("#next-quest-title")).toHaveText("通联操作");
    await expect(page.getByText("当前停在「通联操作」；通关后解锁「用语缩语」。")).toBeVisible();
  });

  test("全部通关：没有当前站，下一站面板换成奖杯与「呼叫稀有台」", async ({ page }) => {
    await seed(page, cleared(10));
    await page.goto("/map");
    await expect(flow(page).locator(".md-stage-flow-step[data-state='cleared']")).toHaveCount(10);
    await expect(flow(page).locator("[aria-current]")).toHaveCount(0);
    await expect(page.getByText("QUEST · 10 / 10")).toBeVisible();
    await expect(page.getByText("信号格 30 / 30")).toBeVisible();
    await expect(page.locator("#next-quest-title")).toHaveText("整条路线都通联完了！");
    await expect(page.getByRole("link", { name: "呼叫稀有台" })).toHaveAttribute("href", /\/exam/);
    // 没有「当前停在」那一段（不留空段落）。
    await expect(page.getByText(/当前停在/)).toHaveCount(0);
  });

  test("存档里的脏数据（星数 > 3）：信号格总数封顶，不超过满分", async ({ page }) => {
    await seed(page, { "A:法规": 9 });
    await page.goto("/map");
    await expect(page.getByText("信号格 3 / 30")).toBeVisible();
    await expect(flow(page).locator(".md-stage-flow-step").first()).toContainText("3 / 3 格信号");
  });

  test("点首站进入战斗：地址带题库与站点", async ({ page }) => {
    await seed(page, {});
    await page.goto("/map");
    await page.getByRole("link", { name: "开始通联" }).click();
    await expect(page).toHaveURL(/\/battle\?.*stage=/);
  });

  for (const width of [320, 390, 1024]) {
    test(`${width}px：关卡带与面板没有横向溢出`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await seed(page, cleared(3, 2));
      await page.goto("/map");
      await expect(flow(page).locator(".md-stage-flow-step").first()).toBeVisible();
      await settleFrames(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, "页面出现横向滚动条").toBeLessThanOrEqual(0);
    });
  }

  // `rpg.station-modulation` 的 en 译文由 Modes 校正为 Modulation（LoRa 页头复用），
  // 这里锁住关卡带在窄屏下用长一档的短标签也不溢出。
  test("en 界面：关卡带短标签用 Modulation，320 / 390px 不溢出", async ({ page }) => {
    await seed(page, cleared(3, 2), "en");
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/map");
      const steps = page.locator(".md-stage-flow-step");
      await expect(steps).toHaveCount(10);
      await expect(steps.nth(4)).toContainText("Modulation");
      await settleFrames(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width}px 页面出现横向滚动条`).toBeLessThanOrEqual(0);
    }
  });
});
