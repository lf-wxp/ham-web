import { expect, test, waitSettled } from "./fixtures";

// 现代风的易错知识点是「归因图谱」：总览读数 → 热度图例 → 域块与热力格。
// 像素风仍由 `mistake_topics.spec.ts`（默认皮肤）覆盖；两套页面的定位契约只有
// `a[href^="/practice?sub="]` / `a[href^="/practice?topic="]` 与页头文案是共用的。
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
});

/** 用闪卡自评「不会」造一条错题（与像素风用例同一条路径）。 */
async function makeOneMistake(page: import("@playwright/test").Page) {
  await page.goto("/flashcards");
  await expect(page.getByRole("heading", { level: 1, name: "闪卡刷题" })).toBeVisible();
  await page.getByRole("button", { name: "显示答案" }).click();
  await page.getByRole("button", { name: "不会 ✗" }).click();
}

/** 几何断言前等字体落地：晚到的字形会把名称列撑宽 / 挤窄，宽 1px 的余量经不起它。 */
async function waitLayout(page: import("@playwright/test").Page) {
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

test("现代风易错知识点：总览、图例与域块都由真实错题聚合", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await makeOneMistake(page);

  await page.goto("/mistake-topics");
  await expect(page.getByRole("heading", { level: 1, name: "易错知识点" })).toBeVisible();

  // 页头出口是描边按钮（`md-btn-line`），不是行内链接：本轮改版把 `md-link` 换掉了，
  // `modern_ui.spec.ts` 的行内链接扫描因此不再覆盖本页。
  await expect(page.getByRole("link", { name: /全部错题/ })).toHaveClass(/md-btn/);

  // 总览：只有一条错题时，总量 / 域 / 知识点 / 累计答错都是 1。
  await expect(page.getByText("已归因错题")).toBeVisible();
  await expect(page.locator(".md-atlas-total")).toHaveText("1");
  await expect(page.getByText("1 个域 · 1 个知识点")).toBeVisible();
  await expect(page.locator(".md-atlas-wrong")).toHaveText(/累计答错 1 次/);
  await expect(page.getByText("只统计带分类码的错题。")).toBeVisible();
  await expect(page.getByText("含同一题重复答错。")).toBeVisible();
  await expect(page.getByText("最热知识点", { exact: true })).toBeVisible();

  // 图例：两张分母说明都在（格色分母 + 交互 / 正确率口径）。
  await expect(page.getByText(/格色 = 知识点错题数 ÷ 最热知识点/)).toBeVisible();
  await expect(page.getByText(/点知识点 → 专项练习 · 点域行 → 练整个域/)).toBeVisible();

  // 域头：整行是链接，份额按「全部已归因错题」算，一条错题就是 100%。
  const domain = page.locator('a[href^="/practice?topic="]').first();
  await expect(domain).toBeVisible();
  await expect(domain).toContainText(/1 题/);
  await expect(domain).toContainText(/累计答错 1 次/);
  await expect(domain).toContainText("占 100%");
  await expect(domain).toContainText("练本域");

  // 唯一的知识点格是最热档：data-lv=4，格内给出名称 / 数量 / P 码 / 正确率。
  const cell = page.locator('a[href^="/practice?sub="]').first();
  await expect(cell).toHaveClass(/md-heat-tile/);
  await expect(cell).toHaveAttribute("data-lv", "4");
  await expect(cell).toContainText("1");
  await expect(cell).toContainText(/P \d/);
  // 闪卡只答错 1 次：累计正确率 0%，不是「正确率 —」（无记录态）。
  await expect(cell).toContainText("正确率 0%");

  // 点击知识点 → 专项练习（与像素风同一条跳转）。
  await cell.click();
  await expect(page).toHaveURL(/practice\?sub=/);
});

test("现代风易错知识点：空态是 NO MISTAKES 面板，窄屏不横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/mistake-topics");
  await expect(page.getByRole("heading", { level: 1, name: "易错知识点" })).toBeVisible();
  await expect(page.getByText("NO MISTAKES")).toBeVisible();
  await expect(page.getByText("暂无错题")).toBeVisible();
  await expect(page.getByText("只有带分类码的错题会参与归因；其余错题见「全部错题」。")).toBeVisible();
  await expect(page.getByRole("link", { name: /全部错题/ })).toBeVisible();
  // 空态不画总览 / 图例 / 域块。
  await expect(page.locator(".md-atlas-summary")).toHaveCount(0);
  await expect(page.locator(".md-heat-scale")).toHaveCount(0);

  const overflow = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.scroll).toBeLessThanOrEqual(overflow.viewport);
});

test("现代风易错知识点：390 宽度下域头折行、格网单列且不横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await makeOneMistake(page);
  await page.goto("/mistake-topics");

  await expect(page.locator(".md-atlas-domain")).toHaveCount(1);
  await expect(page.locator(".md-heat-tile")).toHaveCount(1);
  await waitLayout(page);
  const layout = await page.evaluate(() => {
    const domain = document.querySelector(".md-atlas-domain-link")!;
    const cell = document.querySelector(".md-heat-tile")!;
    const share = document.querySelector(".md-atlas-share")!;
    return {
      scroll: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      domainWidth: domain.getBoundingClientRect().width,
      cellWidth: cell.getBoundingClientRect().width,
      shareWidth: share.getBoundingClientRect().width,
    };
  });
  expect(layout.scroll).toBeLessThanOrEqual(layout.viewport);
  // <640 的域头折成「序号 + 名称 + 动作 / 计数 / 份额」三行：份额条占满整行。
  expect(layout.shareWidth).toBeGreaterThan(layout.domainWidth * 0.8);
  expect(layout.cellWidth).toBeGreaterThan(0);
});

test("现代风易错知识点：320 宽西语长译文，域头折行、动作不出视口", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await makeOneMistake(page);
  // 错题在中文界面里造好，再切西语：「Practicar este dominio」是这一页最长的动作文案。
  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.goto("/mistake-topics");

  const link = page.locator(".md-atlas-domain-link").first();
  await expect(link).toContainText("Practicar este dominio");
  await waitLayout(page);
  const layout = await page.evaluate(() => {
    const action = document.querySelector(".md-atlas-domain-action")!.getBoundingClientRect();
    const name = document.querySelector(".md-atlas-domain-name")!.getBoundingClientRect();
    return {
      scroll: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      actionRight: action.right,
      nameWidth: name.width,
    };
  });
  expect(layout.scroll).toBeLessThanOrEqual(layout.viewport);
  expect(layout.actionRight).toBeLessThanOrEqual(layout.viewport);
  // 名称列至少留出 8rem（128px）：放不进第一行时是动作折行，不是名称逐字断开。
  expect(layout.nameWidth).toBeGreaterThanOrEqual(120);
});

test("现代风易错知识点：英文单数词形，读屏读法不重复数字", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await makeOneMistake(page);
  await page.evaluate(() => localStorage.setItem("locale", "en"));
  await page.goto("/mistake-topics");

  // 「累计答错」按数量选词形：1 次是 answer 而不是 answers。
  await expect(page.locator(".md-atlas-wrong")).toHaveText("1 wrong answer in total");
  const cell = page.locator('a[href^="/practice?sub="]').first();
  await expect(cell).toContainText("1 mistake");
  // 视觉数字对读屏隐藏，读法只有 sr-only 的那一句。
  await expect(cell.locator(".md-heat-tile-count")).toHaveAttribute("aria-hidden", "true");
});
