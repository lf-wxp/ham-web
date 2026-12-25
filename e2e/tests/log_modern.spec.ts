import { expect, seedLog, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("现代风通联日志：窄屏保留标题栏口径，奖状锚点和原地切换语言生效", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/log#awards");
  const awards = page.locator("#awards").getByRole("heading", { level: 2, name: "奖状进度 / AWARDS" });
  await expect(awards).toBeInViewport();

  const heads = page.locator("main .md-page section.md-panel > .md-section-title");
  await expect(heads.locator("> h2")).toHaveCount(12);
  const bodies = page.locator("main .md-page section.md-panel > .md-section-title + .md-panel-body");
  await expect(bodies).toHaveCount(12);
  expect(await bodies.evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).padding)))
    .toEqual(Array(12).fill("14px"));
  // 英文分布面板的说明也含 overview；只用标题末尾的固定栏目名定位。
  const overview = heads
    .filter({ has: page.locator("h2").filter({ hasText: /\/ OVERVIEW$/ }) })
    .locator(".md-card-meta");
  await expect(overview).toHaveText("统计范围 · 全部台站 · 0 条");
  await expect(overview).toHaveCSS("position", "static");
  const entry = heads.filter({ hasText: "UTC · ADIF" });
  await expect(entry.locator("h2")).toHaveText("添加通联记录");

  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  await settings.getByRole("radio", { name: "English", exact: true }).click();
  await expect(overview).toHaveText("Scope · All stations · 0 QSOs");
  await expect(entry.locator("h2")).toHaveText("Add QSO");
  await expect(entry.locator(".md-card-meta")).toContainText("ADIF fields");
  await settings.getByRole("radio", { name: "Español", exact: true }).click();
  await expect(overview).toHaveText("Alcance · Todas las estaciones · 0 QSO");
  await expect(heads.filter({ hasText: "UTC · campos ADIF" }).locator("h2")).toHaveText("Añadir QSO");
});

test("现代风通联日志：编辑滚到录入标题，补齐网格后体检摘要消失、地图计数更新", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await seedLog(page, [{ callsign: "JA1AA", date: "2024-05-01" }]);
  await page.goto("/log");
  const health = page.locator(".md-section-title").filter({ hasText: "日志体检 / HEALTH" });
  const grids = page.locator(".md-section-title").filter({ hasText: "网格地图 / GRID MAP" });
  await expect(health).toContainText("发现 1 处问题 · 可自动修正 0");
  await expect(grids).toContainText("已通联 0 个网格 · 1 条未绘制");
  const add = page.getByRole("heading", { level: 2, name: "添加通联记录" });
  await expect(add).toBeVisible();
  await expect(add).not.toBeInViewport();

  await page.getByRole("row", { name: /JA1AA/ }).getByRole("button", { name: "编辑" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "编辑通联记录" })).toBeInViewport();
  await expect(page.getByRole("textbox", { name: "对方呼号" })).toHaveValue("JA1AA");
  await page.getByRole("textbox", { name: "对方网格" }).fill("PM95AA");
  await page.getByRole("button", { name: "保存修改" }).click();
  await expect(add).toBeVisible();
  await expect(page.getByText("体检通过", { exact: true })).toBeVisible();
  await expect(health).toHaveText("日志体检 / HEALTH");
  await expect(grids).toContainText("已通联 1 个网格 · 0 条未绘制");
});
