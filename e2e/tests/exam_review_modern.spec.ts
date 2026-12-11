import { expect, test, waitSettled } from "./fixtures";
import { AUDIT } from "./layout_audit";

/**
 * 现代风考后复盘（`/exam-review`）。
 *
 * 像素风的既有契约在 `exam_review.spec.ts`（默认档）；本文件显式切到现代风，
 * 覆盖判读台独有的成绩判读、全卷判读带、分类诊断、逐题判读与 10 题 / 页分页。
 */

const REVIEW = {
  bank: "A",
  finished_at_ms: 1_700_000_000_000,
  items: [
    {
      id: "A-1",
      code: "LK0001",
      question: "第一题题干",
      options: ["A. 甲", "B. 乙"],
      answer: ["A"],
      given: ["A"],
      explanation: "第一题解析",
      category: "1.1.1",
    },
    {
      id: "A-2",
      code: "LK0002",
      question: "第二题题干",
      options: ["A. 甲", "B. 乙"],
      answer: ["B"],
      given: ["A"],
      explanation: "第二题解析",
      category: "2.2.2",
    },
    {
      id: "A-3",
      code: "LK0003",
      question: "第三题题干",
      options: ["A. 甲", "B. 乙"],
      answer: ["B"],
      given: [],
      explanation: "",
      category: "2.2.2",
    },
  ],
};

/**
 * 题目按 `[答案 A, 答案 B, 空答]` 循环，题量可控；每 10 题一页。
 * `stress` 把题干 / 选项换成超长文本（含一段无空格长串），用来逼出换行与溢出问题。
 */
function reviewOf(count: number, stress = false) {
  const items = Array.from({ length: count }, (_, i) => {
    const blank = i % 3 === 2;
    const ok = i % 3 === 0;
    return {
      id: `A-${i + 1}`,
      code: `LK${String(1001 + i)}`,
      question: stress
        ? `第 ${i + 1} 题：${"业余无线电台的设置与使用须符合管理规定，".repeat(4)}${"x".repeat(60)}`
        : `第 ${i + 1} 题题干`,
      options: stress
        ? [`A. ${"天线增益与馈线损耗的综合影响".repeat(3)}`, `B. ${"y".repeat(50)}`]
        : ["A. 甲", "B. 乙"],
      answer: [ok ? "A" : "B"],
      given: blank ? [] : ["A"],
      explanation: i % 4 === 3 ? "" : `第 ${i + 1} 题解析`,
      category: i % 2 === 0 ? "1.1.1" : "2.2.2",
    };
  });
  return { bank: "A", finished_at_ms: 1_700_000_000_000, items };
}

async function boot(page: import("@playwright/test").Page, data: unknown | null, locale = "zh") {
  await page.addInitScript(([review, code]) => {
    localStorage.setItem("locale", code as string);
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
    if (review) localStorage.setItem("exam:last-review", JSON.stringify(review));
  }, [data, locale] as const);
  await page.goto("/exam-review");
  if (locale === "zh") {
    await expect(page.getByRole("heading", { level: 1, name: "考后复盘" })).toBeVisible();
  } else {
    await expect(page.locator("main h1")).toBeVisible();
  }
}

test("现代风复盘：空态只留一个出口", async ({ page }) => {
  await boot(page, null);
  await expect(page.getByText("NO SESSION")).toBeVisible();
  await expect(page.getByText("还没有可复盘的考试记录。")).toBeVisible();
  const cta = page.getByRole("link", { name: "去做一套模拟考试" });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute("href", "/exam");
  // 没有快照时不显示题库标签与范围注。
  await expect(page.locator("header .md-review-tags")).not.toContainText("题库");
  await expect(page.locator(".md-page-head-note")).toHaveCount(0);
});

test("现代风复盘：成绩判读、分类诊断与逐题判读读同一份快照", async ({ page }) => {
  await boot(page, REVIEW);

  // 成绩判读：正确率 33%、答对 1 / 3、已答 2、未得分 2、未作答 1。
  await expect(page.locator(".md-review-score-value")).toHaveText("33%");
  const readouts = page.locator(".md-review-readouts .md-tile");
  await expect(readouts.nth(0)).toContainText("已答");
  await expect(readouts.nth(0)).toContainText("2");
  await expect(readouts.nth(1)).toContainText("未得分");
  await expect(readouts.nth(1)).toContainText("2");
  await expect(readouts.nth(2)).toContainText("未作答");
  await expect(readouts.nth(2)).toContainText("1");

  // 题量 < 20：不画判读带，图例仍在。
  await expect(page.locator(".md-tape")).toHaveCount(0);
  await expect(page.locator(".md-review-legend")).toContainText("答对 1");
  await expect(page.locator(".md-review-legend")).toContainText("未作答 1");

  // 分类诊断：错得多的在前；「错」含未作答。
  const cats = page.locator(".md-review-cat");
  await expect(cats).toHaveCount(2);
  await expect(cats.nth(0)).toContainText("2.2.2");
  await expect(cats.nth(0)).toContainText("错 2");
  await expect(cats.nth(1)).toContainText("1.1.1");

  // 逐题判读：三态文字、题序、答案与你的作答。
  const rows = page.locator(".md-review-q");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("正确");
  await expect(rows.nth(1)).toContainText("错误");
  await expect(rows.nth(2)).toContainText("未作答");
  await expect(rows.nth(2)).toContainText("你的作答");
  await expect(rows.nth(2).locator(".md-review-ans-blank")).toHaveText("—");
  await expect(rows.nth(2)).toContainText("此题暂无解析");
  // 无解析提示走行内紧凑档：曾因选择器带 `.md-x-inline` 祖先而回退成大虚线框。
  const emptyNote = rows.nth(2).locator(".md-empty-note-inline");
  await expect(emptyNote).toBeVisible();
  const noteStyle = await emptyNote.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { border: cs.borderTopWidth, background: cs.backgroundColor };
  });
  expect(noteStyle.border, "行内提示不应带虚线描边").toBe("0px");
  expect(noteStyle.background, "行内提示应有浅底").not.toBe("rgba(0, 0, 0, 0)");
});

test("现代风复盘：解析默认收起、首次展开才构建正文", async ({ page }) => {
  await boot(page, REVIEW);
  const explain = page.getByRole("button", { name: "答案解析" });
  await expect(explain).toHaveCount(2);
  // 一页多行时切换键的无障碍名带题号，读屏才能区分目标。
  await expect(explain.first()).toHaveAccessibleName("第 1 题答案解析");
  await expect(explain.first()).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText("第二题解析")).toHaveCount(0);
  await explain.nth(1).click();
  await expect(explain.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("第二题解析")).toBeVisible();
});

test("现代风复盘：收藏写入 bookmarks，刷新后保留", async ({ page }) => {
  await boot(page, REVIEW);
  const bookmark = page.locator(".md-review-q").first().getByRole("button", { name: /收藏/ });
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await expect(bookmark).toContainText("已收藏");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("bookmarks")))
    .toContain("A-1");

  // 真的刷新一次：状态从 localStorage 重新读回，而不是只留在当前组件里。
  await page.reload();
  const afterReload = page.locator(".md-review-q").first().getByRole("button", { name: /收藏/ });
  await expect(afterReload).toHaveAttribute("aria-pressed", "true");
  await expect(afterReload).toContainText("已收藏");
});

test("现代风复盘：90 题画判读带，10 题一页，切页只切连续区间", async ({ page }) => {
  await boot(page, reviewOf(90));

  await expect(page.locator(".md-tape-cell")).toHaveCount(90);
  await expect(page.locator(".md-tape")).toHaveAttribute("aria-label", /全卷 90 题/);

  const rows = page.locator(".md-review-q");
  await expect(rows).toHaveCount(10);
  await expect(page.locator(".md-review-range").first()).toHaveText("第 1–10 / 共 90 题");
  const prev = page.getByRole("button", { name: "上一页" }).first();
  await expect(prev).toBeDisabled();

  await page
    .locator(".md-pagination")
    .first()
    .getByRole("button", { name: "2", exact: true })
    .click();
  await expect(page.locator(".md-review-range").first()).toHaveText("第 11–20 / 共 90 题");
  await expect(page.locator(".md-review-q-index").first()).toHaveText("11");
  await expect(rows).toHaveCount(10);
  await expect(page.locator(".md-page-btn[aria-current='page']").first()).toHaveText("2");

  // 末页只有 10 题：下一页禁用。
  await page
    .locator(".md-pagination")
    .first()
    .getByRole("button", { name: "9", exact: true })
    .click();
  await expect(page.locator(".md-review-range").first()).toHaveText("第 81–90 / 共 90 题");
  await expect(page.getByRole("button", { name: "下一页" }).first()).toBeDisabled();
});

test("现代风复盘：快照没有题目时走防御态，不画 0 / 0", async ({ page }) => {
  await boot(page, { bank: "C", finished_at_ms: 1_700_000_000_000, items: [] });
  await expect(page.getByText("EMPTY SNAPSHOT")).toBeVisible();
  await expect(page.getByText("这份复盘快照没有题目。")).toBeVisible();
  await expect(page.locator(".md-review-score-value")).toHaveCount(0);
  await expect(page.locator(".md-tape")).toHaveCount(0);
});

// 初始化脚本每次加载都会重写快照，所以两档题量各开一个用例，不在同一页里 reload。
for (const [count, drawn] of [
  [19, false],
  [20, true],
] as const) {
  test(`现代风复盘：题量 ${count} ${drawn ? "画" : "不画"}判读带（门槛 20）`, async ({ page }) => {
    await boot(page, reviewOf(count));
    await expect(page.locator(".md-tape-cell")).toHaveCount(drawn ? count : 0);
    // 不画判读带时图例仍在，读数不丢。
    await expect(page.locator(".md-review-legend")).toBeVisible();
  });
}

test("现代风复盘：判读带三态有形状线索，不只靠颜色", async ({ page }) => {
  await boot(page, reviewOf(30));
  const cell = (state: string) => page.locator(`.md-tape-cell[data-state="${state}"]`).first();
  // 答错：中心有镂空点（伪元素存在）；未作答：金色空心框（背景透明 + 内描边）。
  const afterContent = (state: string) =>
    cell(state).evaluate((el) => getComputedStyle(el, "::after").content);
  expect(await afterContent("wrong")).not.toBe("none");
  expect(await afterContent("right")).toBe("none");
  const blank = await cell("blank").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, shadow: cs.boxShadow };
  });
  expect(blank.bg).toBe("rgba(0, 0, 0, 0)");
  expect(blank.shadow).not.toBe("none");
});

test("现代风复盘：收藏按钮的无障碍名跟着状态走", async ({ page }) => {
  await boot(page, REVIEW);
  const row = page.locator(".md-review-q").first();
  await expect(row.getByRole("button", { name: "收藏第 1 题" })).toBeVisible();
  await row.getByRole("button", { name: "收藏第 1 题" }).click();
  const marked = row.getByRole("button", { name: "已收藏第 1 题" });
  await expect(marked).toBeVisible();
  await expect(marked).toHaveAttribute("aria-pressed", "true");
});

test("现代风复盘：窄屏分页只留上一页 / 第 X / Y 页 / 下一页", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await boot(page, reviewOf(90));
  const pager = page.locator(".md-pagination").first();
  await expect(pager.locator(".md-pagination-now")).toHaveText("第 1 / 9 页");
  await expect(pager.getByRole("button", { name: "2", exact: true })).toBeHidden();
  await expect(pager.getByRole("button", { name: "上一页" })).toBeVisible();
  await pager.getByRole("button", { name: "下一页" }).click();
  await expect(pager.locator(".md-pagination-now")).toHaveText("第 2 / 9 页");
  await expect(page.locator(".md-review-range").first()).toHaveText("第 11–20 / 共 90 题");
});

test("现代风复盘：西语单题错用单数「fallo」", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  // 一个分类只错 1 题：窄屏下分类 Chip 行可见。
  await boot(
    page,
    {
      bank: "A",
      finished_at_ms: 1_700_000_000_000,
      items: [
        { ...REVIEW.items[0], category: "1.1.1" },
        { ...REVIEW.items[1], category: "2.2.2" },
      ],
    },
    "es",
  );
  const chips = page.locator(".md-review-score-chips");
  await expect(chips).toContainText("2.2.2 · 1 fallo");
  await expect(chips).not.toContainText("1 fallos");
});

for (const lang of [
  { code: "zh", name: "中文" },
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
]) {
  test(`现代风复盘：满量超长快照 320 / 390px 无溢出与文本裁剪（${lang.name}）`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await boot(page, reviewOf(90, true), lang.code);
    await waitSettled(page);
    // 展开第一条的解析：展开区也是版式的一部分。
    await page.locator(".md-review-q").first().locator(".md-x-toggle").click();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      const r = await page.evaluate(AUDIT);
      const where = `${lang.code} @ ${width}px`;
      expect(r.hScroll, `${where} 文档横向滚动`).toBeLessThanOrEqual(1);
      expect(r.clipped, `${where} 文本裁剪`).toEqual([]);
      expect(r.overRight, `${where} 越过右边界`).toEqual([]);
    }
  });
}
