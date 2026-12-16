import AxeBuilder from "@axe-core/playwright";
import { expect, test, waitSettled, type Page } from "./fixtures";

/**
 * 现代风备考日历（`/study-calendar`，S9 备考排班台）。
 *
 * 像素风的既有契约在 `calendars.spec.ts`（默认档）；本文件显式切到现代风，
 * 覆盖计划条 / 未来 14 天排班 / 今日任务 / 最近 14 天作答、空态与全零、
 * 设置写回、三语与窄屏布局。所有读数都来自 `localStorage` 的真实存档。
 */

const NOW = new Date("2026-10-14T10:00:00+08:00");
const DAY = 86_400_000;

type Seed = Record<string, unknown>;

async function boot(
  page: Page,
  seed: Seed = {},
  options: { locale?: string; width?: number; height?: number } = {},
) {
  const { locale = "zh", width = 1440, height = 900 } = options;
  await page.setViewportSize({ width, height });
  await page.clock.setFixedTime(NOW);
  await page.addInitScript(
    ([data, code]) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", "dark");
      localStorage.setItem("locale", code as string);
      // 关掉首次启动的历史回填，保证读数只来自这份种子。
      localStorage.setItem("mistake-book:seeded", "1");
      localStorage.setItem("study-stats:seen-seeded", "1");
      for (const [k, v] of Object.entries(data as Seed)) {
        localStorage.setItem(k, JSON.stringify(v));
      }
    },
    [seed, locale] as const,
  );
  await page.goto("/study-calendar");
  await expect(page.locator("main h1")).toBeVisible();
  await waitSettled(page);
}

function record(key: string, due: number) {
  return {
    key,
    question: {
      id: key,
      question: `种子题 ${key}`,
      options: [{ key: "A", text: "选项 A" }],
      answer_keys: ["A"],
      type: "single",
    },
    my_answer: [],
    wrong_count: 1,
    streak: 0,
    last_wrong_ms: NOW.getTime() - DAY,
    due_ms: due,
    banks: ["A"],
    ease: 2.5,
    interval_days: 1,
    last_review_ms: NOW.getTime() - DAY,
    cause: null,
  };
}

const FULL: Seed = {
  "learning-plan": { target_date: "2026-10-20", bank: "A", reminder_time: "20:00" },
  "study-daily": {
    days: {
      "2026-10-14": { answered: 12, new: 3, duration_ms: 600000 },
      "2026-10-12": { answered: 5, new: 2, duration_ms: 200000 },
    },
  },
  "mistake-book": {
    records: [
      // 已过期 → 计入今天；1.5 天后到期 → 落在后天（10-16）。
      record("A-1", NOW.getTime() - 1000),
      record("A-2", NOW.getTime() - 5000),
      record("A-3", NOW.getTime() + 1.5 * DAY),
    ],
  },
};

test("现代风备考日历：计划条、未来 14 天、今日任务与历史柱都由真实数据渲染", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await boot(page, FULL);

  await expect(page.getByRole("heading", { level: 1, name: "备考日历" })).toBeVisible();
  await expect(page.getByText("未来 14 天的复习节奏与压力，一眼看清")).toBeVisible();

  // A 计划条：倒计时 + 阶段 + 日期 + 三件设置。
  const plan = page.locator("#plan");
  await expect(plan.getByText("距 A 类考试")).toBeVisible();
  await expect(plan.locator(".md-scal-count-value")).toHaveText("6");
  await expect(plan.locator(".md-scal-count-unit")).toHaveText("天");
  await expect(plan.getByText("2026-10-20 周二")).toBeVisible();
  await expect(plan.locator(".md-badge", { hasText: "学习期" })).toBeVisible();
  await expect(page.locator("#plan-date")).toContainText("2026-10-20");
  await expect(page.locator("#plan-reminder")).toContainText("20:00");
  await expect(page.getByRole("radio", { name: "A 类" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(plan.getByText("留空关闭提醒")).toBeVisible();

  // C 未来 14 天排班：仍是唯一 ul + 14 li，三列内容为真实错题 / 计划 / 打卡。
  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  const days = roster.locator("ul > li");
  await expect(days).toHaveCount(14);
  const row = (mmdd: string) => days.filter({ hasText: mmdd });
  const today = row("2026/10/14");
  await expect(today).toContainText("今天");
  await expect(today).toContainText("距考试 6 天");
  await expect(today).toContainText("建议模拟考");
  await expect(today).toContainText("已打卡");
  await expect(today).toContainText("2 道");
  await expect(today).toContainText("待复习");
  await expect(row("2026/10/15")).toContainText("—");
  await expect(row("2026/10/15")).not.toContainText("待复习");
  await expect(row("2026/10/16")).toContainText("1 道");
  await expect(row("2026/10/20")).toContainText("考试日");
  await expect(row("2026/10/20")).not.toContainText("建议模拟考");
  await expect(days.filter({ hasText: "建议模拟考" })).toHaveCount(6);
  await expect(days.filter({ hasText: "已过" })).toHaveCount(7);
  await expect(roster.locator(".md-panel-head-meta")).toContainText(
    "2026/10/14 → 2026/10/27 · 含今天 · 全部题库",
  );
  await expect(roster.locator(".md-scal-summary")).toContainText("共 3 道待复习");
  await expect(roster.locator(".md-scal-summary")).toContainText("峰值 2 道");
  await expect(roster.locator(".md-scal-summary")).toContainText("6 天建议模拟考");
  await expect(roster).toContainText("「待复习」为当天到期（含已逾期）的全部题库错题");
  // 待复习条是装饰，宽度按峰值归一（2 道 = 100%，1 道 = 50%）。
  const barWidth = (mmdd: string) =>
    row(mmdd).locator(".md-scal-bar i").evaluate((el) => (el as HTMLElement).style.width);
  expect(await barWidth("2026/10/14")).toBe("100%");
  expect(await barWidth("2026/10/16")).toBe("50%");

  // B 今日任务：真实题量 / 错题数与四条跳转。
  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.locator(".md-panel-head-meta")).toHaveText("A 类");
  await expect(todayPanel.getByText("距 A 类考试还有 6 天")).toBeVisible();
  await expect(
    todayPanel.getByText("今天已作答 12 题（全部题库），其中新题 3 题"),
  ).toBeVisible();
  await expect(todayPanel.locator(".md-task-row")).toHaveCount(4);
  await expect(todayPanel.getByText(/^做新题 3 \/ \d+$/)).toBeVisible();
  await expect(todayPanel.getByText(/A 类还有 \d+ 题没做过/)).toBeVisible();
  await expect(todayPanel.getByText("复习错题 2 题")).toBeVisible();
  await expect(todayPanel.getByText("A 类按间隔复习到期的错题")).toBeVisible();
  await expect(todayPanel.getByText("A 类模拟考试 1 套")).toBeVisible();
  await expect(todayPanel.getByText("必背考点速查")).toBeVisible();
  const taskLinks = todayPanel.locator(".md-task-row a");
  await expect(taskLinks).toHaveCount(4);
  expect(
    await taskLinks.evaluateAll((els) => els.map((e) => e.getAttribute("href"))),
  ).toEqual([
    "/practice?bank=A&unseen=1",
    "/mistakes?review=1&bank=A",
    "/exam?bank=A",
    "/cheat-sheet",
  ]);

  // D 最近 14 天作答：14 根柱、真实汇总、今天实心。
  const history = page
    .locator("section", { has: page.getByRole("heading", { name: "最近 14 天作答" }) })
    .last();
  await expect(history.locator(".md-panel-head-meta")).toHaveText("含今天");
  await expect(history.locator(".md-scal-history-range")).toHaveText(
    "2026/10/1 → 2026/10/14 · 全部题库",
  );
  await expect(history.locator(".md-scal-bar-col")).toHaveCount(14);
  await expect(history.locator('.md-scal-bar-col[data-zero="1"]')).toHaveCount(12);
  await expect(history.locator('.md-scal-bar-col[data-today="1"]')).toHaveCount(1);
  await expect(history.locator(".md-scal-history-summary")).toHaveText(
    "共 17 题 · 峰值 12 题",
  );
  await expect(history.locator(".md-scal-bars")).toHaveAttribute(
    "aria-label",
    "最近 14 天（含今天）共 17 题，峰值 12 题",
  );
  // 零值柱的 2px 基线刻度必须铺满整列（曾因 Tooltip 包裹与伪元素同为 flex item 各占一半宽）。
  const zeroTick = await history
    .locator('.md-scal-bar-col[data-zero="1"]')
    .first()
    .evaluate((el) => {
      const col = el.getBoundingClientRect();
      const after = getComputedStyle(el, "::after");
      return { colWidth: col.width, tickWidth: parseFloat(after.width) };
    });
  expect(zeroTick.tickWidth).toBeGreaterThan(zeroTick.colWidth - 1);

  // 桌面 8/4：排班表在左、右栏两张面板拉伸到与排班表同底。
  const layout = await page.evaluate(() => {
    const rect = (sel: string) => {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect() : null;
    };
    const row = document.querySelector(".md-scal-row")?.getBoundingClientRect();
    const roster = rect(".md-scal-roster-panel");
    const side = rect(".md-scal-side");
    const planGrid = getComputedStyle(document.querySelector(".md-scal-plan-grid")!);
    return {
      rowHeight: row?.height ?? 0,
      rosterRight: roster?.right ?? 0,
      sideLeft: side?.left ?? 0,
      sideBottom: side?.bottom ?? 0,
      rosterBottom: roster?.bottom ?? 0,
      planCols: planGrid.gridTemplateColumns.split(" ").length,
    };
  });
  expect(layout.planCols).toBe(2);
  expect(layout.sideBottom).toBeGreaterThanOrEqual(layout.rosterBottom - 1);
  expect(layout.rosterRight).toBeLessThanOrEqual(layout.sideLeft);
  expect(layout.rowHeight).toBeGreaterThanOrEqual(45);
  expect(layout.rowHeight).toBeLessThan(52);
  expect(errors).toEqual([]);
});

test("现代风备考日历：未设日期 / 全零空态，改设置立即写回并重算排班", async ({
  page,
}) => {
  await boot(page, {});

  const plan = page.locator("#plan");
  await expect(plan.getByText("未设定考试日期")).toBeVisible();
  await expect(plan.getByText("设定日期后，这里显示倒计时与阶段")).toBeVisible();
  await expect(plan.locator(".md-scal-count-value")).toHaveCount(0);

  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel).toContainText(
    "设定考试日期后，会按还没做过的题量、待复习错题和临考阶段，每天安排新题、复习与模拟考试任务。",
  );
  await expect(todayPanel.locator(".md-task-row")).toHaveCount(0);

  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  const days = roster.locator("ul > li");
  await expect(days).toHaveCount(14);
  await expect(roster.locator(".md-panel-head-meta")).toHaveText("未设定考试日 · 仅显示待复习");
  await expect(roster.locator(".md-scal-summary")).toHaveText("14 天内没有到期错题");
  await expect(roster.locator(".md-scal-row .md-scal-due-line b")).toHaveText(
    Array(14).fill("—"),
  );
  await expect(days.filter({ hasText: "距考试" })).toHaveCount(0);
  await expect(days.filter({ hasText: "建议模拟考" })).toHaveCount(0);
  await expect(days.filter({ hasText: "考试日" })).toHaveCount(0);

  const history = page
    .locator("section", { has: page.getByRole("heading", { name: "最近 14 天作答" }) })
    .last();
  await expect(history.getByText("NO SIGNAL")).toBeVisible();
  await expect(history.getByText("最近 14 天还没有作答记录")).toBeVisible();
  await expect(history.locator(".md-scal-bar-col")).toHaveCount(0);
  await expect(history.locator(".md-scal-history-summary")).toHaveText(
    "共 0 题 · 峰值 0 题",
  );

  // 改考试日期：打开日历选 2026-10-20，立即写回并重算 A / B / C。
  await page.locator("#plan-date").click();
  const panel = page.locator('[data-slot="date-picker"]');
  await panel.getByRole("button", { name: "2026年10月20日" }).click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("learning-plan")!));
  expect(stored.target_date).toBe("2026-10-20");
  await expect(plan.locator(".md-scal-count-value")).toHaveText("6");
  await expect(plan.getByText("2026-10-20 周二")).toBeVisible();
  await expect(roster.locator(".md-panel-head-meta")).toContainText(
    "2026/10/14 → 2026/10/27 · 含今天 · 全部题库",
  );
  const examRow = roster.locator("ul > li", { hasText: "2026/10/20" });
  await expect(examRow).toContainText("考试日");
  await expect(examRow).toHaveAttribute("data-exam", "1");
  await expect(roster.locator(".md-scal-summary")).toHaveText("14 天内没有到期错题");
  await expect(todayPanel.getByText("距 A 类考试还有 6 天")).toBeVisible();

  // 改报考类别：写回 bank 并让今日任务的练习 / 复习 / 模拟考链接跟着换题库。
  await page.getByRole("radio", { name: "B 类" }).click();
  const storedBank = await page.evaluate(() => JSON.parse(localStorage.getItem("learning-plan")!));
  expect(storedBank.bank).toBe("B");
  await expect(plan.getByText("距 B 类考试")).toBeVisible();
  await expect(todayPanel.locator(".md-panel-head-meta")).toHaveText("B 类");
  await expect(todayPanel.locator('a[href="/practice?bank=B&unseen=1"]')).toBeVisible();
  // 没有错题：复习任务显示「错题已复习完」，按完成态隐藏按钮。
  const reviewRow = todayPanel.locator(".md-task-row", { hasText: "错题已复习完" });
  await expect(reviewRow).toHaveAttribute("data-done", "1");
  await expect(reviewRow.locator("a")).toHaveCount(0);
  await expect(todayPanel.locator('a[href="/exam?bank=B"]')).toBeVisible();
  await expect(todayPanel.locator('a[href="/cheat-sheet"]')).toBeVisible();
});

test("现代风备考日历：考试已过与非法日期走各自空态，不显示负数或伪造考试日", async ({
  page,
}) => {
  await boot(page, {
    "learning-plan": { target_date: "2026-01-01", bank: "A", reminder_time: "" },
  });

  const plan = page.locator("#plan");
  await expect(plan.locator(".md-scal-count-value")).toHaveText("已过");
  await expect(plan.getByText("2026-01-01 周四")).toBeVisible();
  await expect(plan.getByText("可设定下一次考试")).toBeVisible();

  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  await expect(roster.locator(".md-scal-row")).toHaveCount(14);
  await expect(roster.locator(".md-scal-row .md-scal-passed")).toHaveCount(14);
  await expect(roster.locator(".md-scal-row").filter({ hasText: "考试日" })).toHaveCount(0);
  // 已过不是「窗口外」：不再出现「考试日 … · 不在窗口内」与「0 天建议模拟考」。
  await expect(roster.locator(".md-scal-outside")).toHaveCount(0);
  await expect(roster.locator(".md-scal-summary")).not.toContainText("建议模拟考");

  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.getByText("考试日期已过，可以设定下一次考试。")).toBeVisible();
  await expect(todayPanel.locator(".md-task-row")).toHaveCount(0);

});

test("现代风备考日历：非法日期按未设处理，读数显示「日期无效」且排班没有考试标记", async ({
  page,
}) => {
  await boot(page, {
    "learning-plan": { target_date: "2026-02-31", bank: "A", reminder_time: "" },
  });
  await expect(page.locator("#plan").getByText("日期无效")).toBeVisible();
  await expect(page.locator("#plan").getByText("设定日期后，这里显示倒计时与阶段")).toBeVisible();
  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  await expect(roster.locator(".md-panel-head-meta")).toHaveText("未设定考试日 · 仅显示待复习");
  await expect(roster.locator(".md-scal-row").filter({ hasText: "考试日" })).toHaveCount(0);
  await expect(roster.locator(".md-scal-row").filter({ hasText: "距考试" })).toHaveCount(0);
  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel).toContainText("设定考试日期后，会按还没做过的题量");
});

test("现代风备考日历：三语 × 窄屏无横向溢出，窄屏按排班表 → 今日任务 → 最近 14 天排序", async ({
  page,
}) => {
  for (const locale of ["zh", "en", "es"] as const) {
    await boot(page, FULL, { locale, width: 390, height: 844 });
    await expect(page.locator(".md-scal-main")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${locale} @390`).toBeLessThanOrEqual(0);
    const order = await page.evaluate(() => {
      const top = (sel: string) =>
        document.querySelector(sel)!.getBoundingClientRect().top;
      return {
        roster: top(".md-scal-roster-panel"),
        today: top(".md-scal-side > .md-panel:first-child"),
        history: top(".md-scal-history-panel"),
        gridCols: getComputedStyle(document.querySelector(".md-scal-main")!).gridTemplateColumns
          .split(" ")
          .length,
      };
    });
    expect(order.gridCols, `${locale} @390`).toBe(1);
    expect(order.roster).toBeLessThan(order.today);
    expect(order.today).toBeLessThan(order.history);

    await page.setViewportSize({ width: 320, height: 640 });
    await page.evaluate(() => document.fonts.ready);
    const overflow320 = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow320, `${locale} @320`).toBeLessThanOrEqual(0);
  }

  // 桌面与平板档：1280 / 1024 两栏，900 / 720 单栏。
  await boot(page, FULL, { width: 1280, height: 900 });
  const cols = (sel: string) =>
    page.evaluate(
      (s) =>
        getComputedStyle(document.querySelector(s)!).gridTemplateColumns
          .split(" ")
          .length,
      sel,
    );
  expect(await cols(".md-scal-main")).toBe(2);
  await page.setViewportSize({ width: 900, height: 900 });
  expect(await cols(".md-scal-main")).toBe(1);
  const fields = await page.evaluate(() => {
    const rect = (sel: string) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width) };
    };
    return {
      date: rect("#plan-date"),
      reminder: rect("#plan-reminder"),
      bank: rect(".md-scal-chips"),
    };
  });
  // 900 宽下为单列计划条，三个设置仍在同一行（日期 → 类别 → 提醒）。
  expect(fields.date.y).toBe(fields.bank.y);
  expect(fields.bank.y).toBe(fields.reminder.y);
  expect(fields.date.x).toBeLessThan(fields.bank.x);
  expect(fields.bank.x).toBeLessThan(fields.reminder.x);
  // 390 宽下日期 + 提醒同一行，类别在下一行。
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileFields = await page.evaluate(() => {
    const rect = (sel: string) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width) };
    };
    return {
      date: rect("#plan-date"),
      reminder: rect("#plan-reminder"),
      bank: rect(".md-scal-chips"),
    };
  });
  expect(mobileFields.date.y).toBe(mobileFields.reminder.y);
  expect(mobileFields.bank.y).toBeGreaterThan(mobileFields.date.y);

  // 其余窄屏档位（1024 / 720 / 640 / 480）无整页横向溢出。
  for (const width of [1024, 720, 640, 480]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `zh @${width}`).toBeLessThanOrEqual(0);
  }
});

test("现代风备考日历：考试当天显示阶段句与考试日标签，不安排新题与模拟考任务", async ({
  page,
}) => {
  await boot(page, {
    "learning-plan": { target_date: "2026-10-14", bank: "A", reminder_time: "" },
    "mistake-book": { records: [record("A-1", NOW.getTime() - 1000)] },
  });

  const plan = page.locator("#plan");
  await expect(plan.locator(".md-scal-count-value")).toHaveText("0");
  await expect(plan.locator(".md-badge", { hasText: "考试日" })).toBeVisible();

  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.getByText("今天考试，祝顺利通过")).toBeVisible();
  await expect(todayPanel.getByText(/做新题/)).toHaveCount(0);
  await expect(todayPanel.getByText(/模拟考试/)).toHaveCount(0);
  await expect(todayPanel.getByText("复习错题 1 题")).toBeVisible();
  await expect(todayPanel.getByText("必背考点速查")).toBeVisible();

  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  await expect(roster.locator("ul > li").first()).toContainText("考试日");
});

test("现代风备考日历：题库刷完进入冲刺期，计划条显示冲刺标签", async ({ page }) => {
  // `load_bank(..., strict=false)` 允许空数组：未见题 = 0 → Sprint。
  await page.route("**/questions/A.json*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    }),
  );
  await boot(page, {
    "learning-plan": { target_date: "2026-10-20", bank: "A", reminder_time: "" },
  });

  const plan = page.locator("#plan");
  await expect(plan.locator(".md-badge", { hasText: "冲刺期" })).toBeVisible();
  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.getByText(/冲刺阶段/)).toBeVisible();
  await expect(todayPanel.getByText(/做新题/)).toHaveCount(0);
  await expect(todayPanel.getByText("A 类模拟考试 1 套")).toBeVisible();
});

test("现代风备考日历：题库加载失败显示明确失败文案，不假「加载中」", async ({ page }) => {
  await page.route("**/questions/A.json*", (route) => route.abort());
  await boot(page, {
    "learning-plan": { target_date: "2026-10-20", bank: "A", reminder_time: "" },
  });

  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.getByText("备考题库加载失败，请稍后重试。")).toBeVisible();
  await expect(todayPanel.getByText("加载题库中")).toHaveCount(0);
  await expect(todayPanel.locator(".md-task-row")).toHaveCount(0);
  // A 面板仍应显示阶段标签（不因题库失败整块消失）。
  await expect(page.locator("#plan").locator(".md-badge", { hasText: "学习期" })).toBeVisible();
});

test("现代风备考日历：题库加载失败时已过与考试当天仍显示各自状态", async ({ page }) => {
  await page.route("**/questions/A.json*", (route) => route.abort());
  await boot(page, {
    "learning-plan": { target_date: "2026-01-01", bank: "A", reminder_time: "" },
  });
  await expect(page.locator("#plan").locator(".md-scal-count-value")).toHaveText("已过");
  const todayPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(todayPanel.getByText("考试日期已过，可以设定下一次考试。")).toBeVisible();
  await expect(todayPanel.getByText("备考题库加载失败，请稍后重试。")).toHaveCount(0);
  await expect(todayPanel.getByText("加载题库中")).toHaveCount(0);

  // 换到考试当天：仍显示考试日阶段句、复习任务与必背入口，不等待题库。
  await page.goto("about:blank");
  await page.route("**/questions/A.json*", (route) => route.abort());
  await boot(page, {
    "learning-plan": { target_date: "2026-10-14", bank: "A", reminder_time: "" },
    "mistake-book": { records: [record("A-1", NOW.getTime() - 1000)] },
  });
  await expect(page.locator("#plan").locator(".md-badge", { hasText: "考试日" })).toBeVisible();
  const examPanel = page
    .locator("section", { has: page.getByRole("heading", { name: "今日任务" }) })
    .last();
  await expect(examPanel.getByText("今天考试，祝顺利通过")).toBeVisible();
  await expect(examPanel.getByText("复习错题 1 题")).toBeVisible();
  await expect(examPanel.getByText("必背考点速查")).toBeVisible();
  await expect(examPanel.getByText("备考题库加载失败，请稍后重试。")).toHaveCount(0);
});

test("现代风备考日历：考试在 14 天窗外时汇总下提示，且不伪造考试日行", async ({ page }) => {
  await boot(page, {
    "learning-plan": { target_date: "2026-11-14", bank: "A", reminder_time: "" },
    "mistake-book": { records: [record("A-1", NOW.getTime() + 1000)] },
  });
  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "未来 14 天复习日历" }) })
    .last();
  await expect(roster.locator(".md-scal-row").filter({ hasText: "考试日" })).toHaveCount(0);
  await expect(roster.locator(".md-scal-outside")).toContainText(
    "考试日 2026/11/14 · 不在窗口内",
  );
  await expect(roster.locator(".md-scal-summary")).toContainText("共 1 道待复习");
  await expect(roster.locator(".md-scal-summary")).toContainText("峰值 1 道");
  await expect(roster.locator(".md-scal-summary")).toContainText("0 天建议模拟考");
  await expect(page.locator("#plan").locator(".md-badge", { hasText: "学习期" })).toBeVisible();
});

test("现代风备考日历：英文单数文案不出现 1 questions", async ({ page }) => {
  await boot(
    page,
    {
      "learning-plan": { target_date: "2026-10-20", bank: "A", reminder_time: "" },
      "study-daily": {
        days: { "2026-10-14": { answered: 1, new: 1, duration_ms: 1000 } },
      },
      "mistake-book": { records: [record("A-1", NOW.getTime() - 1000)] },
    },
    { locale: "en" },
  );
  const roster = page
    .locator("section", { has: page.getByRole("heading", { name: "Next 14 days review calendar" }) })
    .last();
  await expect(roster.locator(".md-scal-summary")).toContainText(
    "1 question due for review in total",
  );
  await expect(roster.locator(".md-scal-summary")).toContainText("Peak 1 question");
  await expect(roster.locator(".md-scal-summary")).not.toContainText("1 questions");
  const history = page
    .locator("section", { has: page.getByRole("heading", { name: "Last 14 days" }) })
    .last();
  await expect(history.locator(".md-scal-history-summary")).toContainText("1 question");
  await expect(history.locator(".md-scal-history-summary")).not.toContainText("1 questions");
  await expect(history.locator(".md-scal-history-summary")).toContainText("Peak 1 question");
  await expect(history.locator(".md-scal-bars")).toHaveAttribute(
    "aria-label",
    "1 question in the last 14 days (including today), peak 1",
  );
});

test("现代风备考日历：深浅色静置态零 axe 违规", async ({ page }) => {
  for (const theme of ["dark", "light"] as const) {
    await page.addInitScript((t) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", t);
      localStorage.setItem("locale", "zh");
      localStorage.setItem("mistake-book:seeded", "1");
      localStorage.setItem("study-stats:seen-seeded", "1");
      localStorage.setItem("learning-plan", JSON.stringify({ target_date: "2026-10-20", bank: "A", reminder_time: "20:00" }));
    }, theme);
    await page.clock.setFixedTime(NOW);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/study-calendar");
    await expect(page.locator(".md-scal-row")).toHaveCount(14);
    await waitSettled(page);
    await expect(page.getByText(/做新题/)).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      const deadline = performance.now() + 1500;
      while (performance.now() < deadline) {
        const running = document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" &&
              Number(a.effect?.getTiming().duration ?? 0) > 0,
          );
        if (!running.length) break;
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary, `${theme}`).toBe("");
    await page.evaluate(() => localStorage.clear());
    await page.goto("about:blank");
  }
});
