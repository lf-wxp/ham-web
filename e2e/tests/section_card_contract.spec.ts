import type { Page } from "@playwright/test";
import { bankQuestion, confirmDialog, expect, mistakeRecord, test } from "./fixtures";

// 只数内容卡自身的头和正文，不能把嵌套图表的标题算给父卡，也不能算进无标题的评级栏。
async function openPanels(page: Page, url: string, h2: number, charts: string[] = []) {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const scope = page.locator("main .md-root > .md-page");
  const head = "section.md-panel.md-panel-flush > .md-section-title:first-child";
  const heads = scope.locator(head);
  const count = h2 + charts.length;
  await expect(heads).toHaveCount(count);
  await expect(heads.locator("> h2")).toHaveCount(h2);
  const subheads = scope.locator(`.md-chart-pair > ${head} > h3`);
  await expect(subheads).toHaveText(charts);
  await expect(heads.locator("> .md-card-meta.md-label")).toHaveCount(count);
  const bodies = scope.locator(`${head} + .md-panel-body:last-child`);
  await expect(bodies).toHaveCount(count);
  expect(await bodies.evaluateAll((els) => els.map((el) => getComputedStyle(el).padding)))
    .toEqual(Array(count).fill("14px"));
  return heads;
}

test("分类浏览：筛选结果只有一个常驻播报节点，计数变化不重建标题", async ({ page }) => {
  const heads = await openPanels(page, "/browse", 3, ["分类分布", "题型分布"]);
  const list = heads.filter({
    has: page.getByRole("heading", { level: 2, name: "题库浏览 / LIST", exact: true }),
  });
  const status = list.locator('> p.md-card-meta[role="status"][aria-live="polite"]');
  await expect(status).toHaveText(/^筛选结果 [1-9]\d* 条$/);
  await expect(list.locator("> *")).toHaveCount(2);
  await expect(page.locator("main article").first()).toBeVisible();
  await status.evaluate((el) => el.setAttribute("data-probe", "initial"));
  await page.getByPlaceholder("搜索题干 / 答案 / 解析…").fill("题库中不存在的测试字符串");
  await expect(status).toHaveText("筛选结果 0 条");
  await expect(status).toHaveAttribute("data-probe", "initial");
  await expect(page.getByText("没有匹配的题目")).toBeVisible();
});

async function seedGroups(page: Page) {
  await page.addInitScript(() => {
    const groups = [{ name: "复习", ids: ["A-1"] }];
    localStorage.setItem("bookmarks", JSON.stringify(["A-1", "A-2", "A-3"]));
    localStorage.setItem("bookmark-groups", JSON.stringify({ groups }));
  });
}

test("收藏集：概览图表用三级标题，内凹列表在标题旁播报筛选数", async ({ page }) => {
  await seedGroups(page);
  await openPanels(page, "/bookmarks", 3, ["分组分布", "题库分布"]);
  const list = page.locator("main section.md-panel-inset > .md-section-title");
  await expect(list.locator("> h2")).toHaveAccessibleName("收藏列表 / LIST");
  await expect(list.locator("> *")).toHaveCount(2);
  const status = list.locator('> p.md-card-meta[role="status"][aria-live="polite"]');
  await expect(status).toHaveText("筛选结果 3 条");
  const filters = page.getByRole("group", { name: "分组", exact: true });
  const group = filters.getByRole("button", { name: /^复习\s*1$/ });
  await group.click();
  await expect(group).toHaveAttribute("aria-pressed", "true");
  await expect(filters.locator('.md-chip-tag[data-on="true"] > .md-chip-select')).toHaveCount(1);
  await expect(status).toHaveText("筛选结果 1 条");
  await expect(page.locator("main article")).toHaveCount(1);
});

test("像素风收藏集：窄屏分组键可用键盘选择，有非颜色标记，删除独立确认", async ({ page }) => {
  await seedGroups(page);
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/bookmarks");
  await page.getByRole("button", { name: "更多选项", exact: true }).click();
  const filters = page.getByRole("group", { name: "分组", exact: true });
  const all = filters.getByRole("button", { name: "全部", exact: true });
  const loose = filters.getByRole("button", { name: "未分组", exact: true });
  const group = filters.getByRole("button", { name: /^复习\s*1$/ });
  const remove = filters.getByRole("button", { name: "删除该分组 · 复习", exact: true });
  const rows = page.locator("main article");
  await expect(rows).toHaveCount(3);
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(filters.locator('[class^="md-"], [class*=" md-"], button button')).toHaveCount(0);
  await loose.press("Space");
  await expect(loose).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(2);
  await group.press("Enter");
  await expect(group).toBeFocused();
  await expect(group).toHaveAttribute("aria-pressed", "true");
  await expect(filters.getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(group.locator(".pxl-chip-label")).toHaveCSS("text-decoration-line", "underline");
  await expect(all.locator(".pxl-chip-label")).toHaveCSS("text-decoration-line", "none");
  await expect(rows).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(remove).toBeFocused();
  await remove.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("删除分组「复习」");
  await confirmDialog(page, "删除该分组");
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(group).toHaveCount(0);
  await expect(rows).toHaveCount(3);
});

test("错题集：五块面板保留诊断图、内凹前瞻和列表", async ({ page }) => {
  await page.addInitScript((record) => {
    localStorage.setItem("mistake-book", JSON.stringify({ records: [record] }));
  }, mistakeRecord(bankQuestion(0)));
  await openPanels(page, "/mistakes", 3, ["薄弱分类 / category_counts", "归因热力 / 域 × 知识点"]);
  await expect(page.locator("main section.md-panel-inset > .md-panel-body .md-due-col")).toHaveCount(7);
  await expect(page.locator("main .md-panel-body article")).toHaveCount(1);
});

test("知识卡片：换卡后标题读数更新，下一张卡面接过焦点", async ({ page }) => {
  await openPanels(page, "/cards?deck=phonetic", 3);
  const card = page.locator("main section.md-panel-inset");
  const position = card.locator("> .md-section-title > .md-card-meta");
  await expect(position).toHaveText("第 1 / 10 张");
  const face = card.getByRole("button", { name: "翻面查看答案" });
  await face.click();
  await expect(card.getByTestId("card-back")).toBeVisible();
  await page.getByRole("button", { name: /^记得/ }).click();
  await expect(position).toHaveText("第 2 / 10 张");
  await expect(face).toBeFocused();
  await expect(card.locator("> .md-panel-body")).toHaveCSS("padding", "14px");
});

test("学习统计：延迟面板同样使用标准正文，标题和说明随语言切换", async ({ page }) => {
  const heads = await openPanels(page, "/progress", 11);
  const trend = heads.filter({ hasText: "MOCK TREND" });
  await expect(trend.locator("> h2")).toHaveText("备考状态 / MOCK TREND");
  await expect(trend.locator("> .md-card-meta")).toContainText("次常规模拟考");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  await page.getByRole("dialog").getByRole("radio", { name: "English", exact: true }).click();
  await expect(trend.locator("> h2")).toHaveText("Readiness / MOCK TREND");
  await expect(trend.locator("> .md-card-meta")).toContainText("regular mock exams");
});

for (const style of ["modern", "pixel"] as const) {
  test(`公共页尾（${style}）：自测和相关主题各自只有一层卡片`, async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem("ui:uiStyle", s), style);
    await page.goto("/aprs");
    const modern = style === "modern";
    const section = (name: string) =>
      page.locator(modern ? "main .md-related > section.md-panel" : "main section.pxl-card", {
        has: page.getByRole("heading", { name, exact: true, level: 2 }),
      });
    const quiz = section("自测 3 题");
    const related = section("相关主题");
    await expect(quiz.getByRole("button", { name: "换一组", exact: true })).toBeVisible();
    await expect(related.getByRole("link")).toHaveCount(3);
    if (!modern) {
      for (const card of [quiz, related]) {
        await expect(card.locator("> .pxl-section-title > h2")).toHaveCount(1);
        await expect(card.locator(".md-panel-body, .pxl-card")).toHaveCount(0);
      }
      return;
    }
    const body = quiz.locator('> .md-section-title + .md-panel-body[data-flush="true"]');
    await expect(body).toHaveCSS("padding", "0px");
    await expect(body.locator("> ol.md-quiz-list > li.md-quiz-item")).toHaveCount(3);
    await expect(body.locator("> .md-note-row .md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
    await expect(quiz.locator("> .md-section-title > .md-card-meta")).toHaveText("3 题 · 即时判分");
    await expect(related.locator("> .md-section-title > *")).toHaveCount(1);
    await expect(related.locator("> .md-section-title + .md-panel-body.md-chip-row"))
      .toHaveCSS("padding", "14px");
  });
}
