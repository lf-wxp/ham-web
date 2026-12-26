import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { confirmDialog, expect, settleFrames, test, wrongLetter } from "./fixtures";

// 每日挑战（/daily-challenge）：现代风的四个节拍 —— 今日简报 → 答题控制台 → 结算 → 复盘。
// 抽题、计时与判分口径在 core（单测在 `crates/core`），这里只验**渲染与交互**：
// 读数一律与页面自己的格子 / 文案对账，不写死题目内容；判分取「一题未答」的确定结果。

const KEY = "daily-challenge";

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

async function open(
  page: Page,
  seed?: Record<string, unknown>,
  theme: "dark" | "light" = "dark",
  locale?: "es" | "en",
) {
  await page.addInitScript(
    ({ key, days, theme, locale }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", theme);
      if (locale) localStorage.setItem("locale", locale);
      localStorage.removeItem(key);
      if (days) localStorage.setItem(key, JSON.stringify(days));
    },
    { key: KEY, days: seed, theme, locale },
  );
  await page.goto("/daily-challenge");
  if (locale) {
    // 标题文案随语言变：用页面骨架判断「已挂载」，不绑中文。
    await expect(page.locator(".md-daily")).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { level: 1, name: "每日挑战" })).toBeVisible();
  }
}

/** 第 `number` 题（1 起）的选项行，按选项键字母取。 */
const option = (page: Page, number: number, letter: string) =>
  page
    .locator(`#daily-q-${number} label`)
    .filter({ has: page.locator(".md-opt-key", { hasText: new RegExp(`^${letter}\\s*$`) }) });

/**
 * 准备一轮「一题答对、一题答错」的作答，停在答题态。
 *
 * 题目是真实题集、答案不在作答态的 DOM 里：先空卷交一次、在复盘里读出每题的正确答案
 * （「正确答案：B」），再「再挑战一次」—— 同一天同一组题、顺序不变。只选**单选**题
 * （正确答案只有一个字母），免得多选题的「勾几个才算对」让用例依赖题目内容。
 * 返回答对 / 答错那两题的序号（1 起）。
 */
async function answerOneRightOneWrong(page: Page) {
  await page.getByRole("button", { name: "开始挑战" }).click();
  await page.getByRole("button", { name: "交卷" }).click();
  await page.getByRole("button", { name: "查看题目" }).click();
  const rows = page.locator("main").getByText(/^正确答案：/);
  await expect(rows).toHaveCount(10);
  const correct = await rows.evaluateAll((els) =>
    els.map((el) => {
      // 只取冒号后紧跟的那串字母：同一行后面可能还跟着判定文字，里面的字母不是答案。
      const m = (el.textContent ?? "").match(/^正确答案：\s*((?:[A-D][,，\s]*)+)/);
      return m?.[1].match(/[A-D]/g) ?? [];
    }),
  );
  const single = correct.map((letters, i) => ({ letters, number: i + 1 })).filter((q) => q.letters.length === 1);
  expect(single.length, "10 题里至少要有两道单选题才能构造一对一错").toBeGreaterThanOrEqual(2);
  const [right, wrong] = single;

  await page.getByRole("button", { name: "再挑战一次" }).click();
  await expect(page.locator(".md-daily-count")).toHaveText("0 / 10");
  await option(page, right.number, right.letters[0]).click();
  await option(page, wrong.number, wrongLetter(wrong.letters)).click();
  await expect(page.locator(".md-daily-count")).toHaveText("2 / 10");
  return { right: right.number, wrong: wrong.number };
}

const session = (page: Page) => page.locator("#daily-session");
const recordRows = (page: Page) => page.locator(".md-daily-record-row");

/** WCAG 2.1 A/AA 零违规（四个节拍各扫一次）。 */
async function expectClean(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await settleFrames(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test.describe("每日挑战：现代风", () => {
  test("今日简报：题量与限时来自真实题集，题库行可切题库", async ({ page }) => {
    await open(page);

    await expect(page.getByText("PRACTICE / DAILY CHALLENGE")).toBeVisible();
    // 简报的两个大数字：题量 = 题集长度（10），限时 = 10:00。
    const metrics = page.locator(".md-daily-metric");
    await expect(metrics).toHaveCount(2);
    await expect(metrics.nth(0)).toContainText("题量");
    await expect(metrics.nth(0)).toContainText("10");
    await expect(metrics.nth(1)).toContainText("10:00");
    await expect(page.locator(".md-daily-brief-top")).toContainText("今日未挑战");
    await expect(page.getByRole("button", { name: "开始挑战" })).toBeVisible();

    // 战绩三行：没有历史时一律 `—`，不写 0 冒充数据。
    await expect(recordRows(page)).toHaveCount(3);
    for (const row of await recordRows(page).all()) {
      await expect(row).toContainText("—");
    }

    // 本轮规则三条都在。
    await expect(page.locator(".md-daily-rule")).toHaveCount(3);

    // 题库范围行：A 选中；切到 B 会带 `?bank=B` 重新抽题。
    const bank = page.getByRole("radiogroup", { name: "题库类别" });
    await expect(bank.getByRole("radio", { name: "A 类" })).toHaveAttribute("aria-checked", "true");
    await bank.getByRole("radio", { name: "B 类" }).click();
    await expect(page).toHaveURL(/bank=B/);
    await expect(bank.getByRole("radio", { name: "B 类" })).toHaveAttribute("aria-checked", "true");
  });

  test("答题控制台：会话条常驻、答题卡 5×2、点题号跳到对应题", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "开始挑战" }).click();

    // 会话条：计时是 role=timer，已答计数与进度格同源。
    await expect(session(page)).toBeVisible();
    await expect(page.locator('[role="timer"]')).toContainText("剩余时间");
    await expect(page.locator(".md-daily-meter i")).toHaveCount(10);
    await expect(page.locator(".md-daily-count")).toHaveText("0 / 10");

    // 答题卡：10 格、5 格一行、格内是两位题号。
    const cells = page.locator(".md-daily-sheet-grid .md-cell");
    await expect(cells).toHaveCount(10);
    await expect(cells.first()).toHaveText("01");
    const tops = await cells.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(tops.filter((top) => top === tops[0])).toHaveLength(5);

    // 答一题：已答 1 / 10、进度第一格点亮、答题卡第 1 格变已答。
    await page.locator("main .md-q .md-opt").first().click();
    await expect(page.locator(".md-daily-count")).toHaveText("1 / 10");
    await expect(page.locator(".md-daily-meter i").first()).toHaveAttribute("data-on", "true");
    await expect(cells.first()).toHaveClass(/md-cell-answered/);
    await expect(cells.first()).toHaveAttribute("aria-label", "第 1 题 · 已答");

    // 作答中不泄漏判分：没有正确答案行，也没有判分色（对错只在交卷后公开）。
    await expect(page.locator("main").getByText(/^正确答案：/)).toHaveCount(0);
    await expect(
      page.locator("main .md-opt-right, main .md-opt-wrong, main .md-verdict"),
    ).toHaveCount(0);

    // 点第 5 格：滚到第 5 题，且目标不被吸顶会话条盖住。
    await cells.nth(4).click();
    await expect
      .poll(async () => {
        const [questionTop, sessionBottom] = await page.evaluate(() => {
          const q = document.getElementById("daily-q-5");
          const s = document.getElementById("daily-session");
          if (!q || !s) return [0, 0];
          return [
            q.getBoundingClientRect().top,
            s.getBoundingClientRect().bottom,
          ];
        });
        return questionTop >= sessionBottom + 8;
      })
      .toBe(true);
  });

  test("结算 → 复盘：分数、逐题条、正确答案与可展开解析", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "开始挑战" }).click();
    await page.getByRole("button", { name: "交卷" }).click();

    // 交卷按钮随会话条卸载：焦点交给结算区，键盘用户不用重新找结果。
    await expect(page.locator(".md-daily-report")).toBeFocused();

    // 一题未答：0 / 10，答对 0 · 答错 0 · 未答 10；逐题条 10 格全空。
    await expect(page.locator(".md-daily-score")).toContainText("0");
    await expect(page.locator(".md-daily-breakdown")).toHaveText("答对 0 · 答错 0 · 未答 10");
    const strip = page.locator(".md-daily-report .md-verdict-cell");
    await expect(strip).toHaveCount(10);
    for (const cell of await strip.all()) {
      await expect(cell).toHaveAttribute("data-state", "blank");
    }
    await expect(page.locator(".md-daily-checkin-line")).toHaveText(
      "今日已完成：答对 0 / 10（0%）",
    );
    // 分数落盘：今日一条，total 与题集一致。
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), KEY))
      .toBeTruthy();
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), KEY);
    const days = Object.keys(saved.days ?? {});
    expect(days).toHaveLength(1);
    expect(saved.days[days[0]]).toMatchObject({ total: 10 });

    // 查看题目 → 复盘：10 张只读卡、10 条答案行、10 个折叠解析。
    await page.getByRole("button", { name: "查看题目" }).click();
    await expect(page.locator(".md-daily-review-list .md-q")).toHaveCount(10);
    await expect(page.locator("main").getByText(/^正确答案：/)).toHaveCount(10);
    // 作答中的卡片不再可改：原生控件全部禁用。不写死 4 选项 × 10 题（题库数据一改就红），
    // 只要求每题至少有一个控件、且全部禁用。
    const inputs = page.locator(".md-daily-review-list .md-opt-input");
    const allDisabled = await inputs.evaluateAll(
      (els) => els.length > 0 && els.every((el) => (el as HTMLInputElement).disabled),
    );
    expect(allDisabled, "复盘里的选项控件应全部禁用").toBe(true);

    const explain = page.getByRole("button", { name: "答案解析" });
    await expect(explain).toHaveCount(10);
    await expect(explain.first()).toHaveAttribute("aria-expanded", "false");
    await explain.first().click();
    await expect(explain.first()).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".md-x-panel[data-open='true']")).toHaveCount(1);

    // 复盘索引同样是 10 格可点的按钮，点第 7 格滚到第 7 题。
    const index = page.locator(".md-daily-review-head .md-verdict-cell");
    await expect(index).toHaveCount(10);
    await index.nth(6).click();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const q = document.getElementById("daily-q-7");
          if (!q) return false;
          const box = q.getBoundingClientRect();
          return box.top >= 0 && box.top < window.innerHeight;
        }),
      )
      .toBe(true);

    // 再挑战一次：回到答题态，作答清零。
    await page.getByRole("button", { name: "再挑战一次" }).click();
    await expect(session(page)).toBeVisible();
    await expect(page.locator(".md-daily-count")).toHaveText("0 / 10");
    await expect(page.locator("main .md-daily-q").first()).toHaveAttribute("data-state", "blank");
  });

  test("今日战绩：有任何历史成绩时不写 0，最长取真实记录", async ({ page }) => {
    // 只有很久以前的一次成绩：今日 `—`、连续 0 天（真实的断连）、最长 1 天。
    await open(page, { days: { "2020-01-01": { correct: 7, total: 10 } } });

    await expect(recordRows(page).nth(0)).toContainText("今日");
    await expect(recordRows(page).nth(0)).toContainText("—");
    await expect(recordRows(page).nth(1)).toContainText("0 天");
    await expect(recordRows(page).nth(2)).toContainText("1 天");
    await expect(page.locator(".md-daily-brief-top")).toContainText("今日未挑战");
    await expect(page.getByRole("button", { name: "开始挑战" })).toBeVisible();
  });

  test("窄屏：答题卡一行 10 格、无横向溢出、会话条折两行", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.getByRole("button", { name: "开始挑战" }).click();

    const cells = page.locator(".md-daily-sheet-grid .md-cell");
    await expect(cells).toHaveCount(10);
    const tops = await cells.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(tops.filter((top) => top === tops[0])).toHaveLength(10);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, "窄屏不得出现整页横向滚动").toBeLessThanOrEqual(1);

    const rows = await session(page).evaluate((el) => {
      const clock = el.querySelector(".md-daily-session-clock")?.getBoundingClientRect().top ?? 0;
      const progress =
        el.querySelector(".md-daily-session-progress")?.getBoundingClientRect().top ?? 0;
      return { clock, progress };
    });
    expect(rows.progress, "窄屏进度换到第二行").toBeGreaterThan(rows.clock);
  });

  test("无障碍：四个节拍与浅色主题零违规", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page);
    await expectClean(page);

    await page.getByRole("button", { name: "开始挑战" }).click();
    await expectClean(page);

    await page.getByRole("button", { name: "交卷" }).click();
    await expectClean(page);

    await page.getByRole("button", { name: "查看题目" }).click();
    await expectClean(page);

    // 浅色主题：判分色与读数色都在浅底上过一遍对比度。
    await open(page, undefined, "light");
    await expectClean(page);
    await page.getByRole("button", { name: "开始挑战" }).click();
    await expectClean(page);
  });
  test("答对 / 答错：状态词、逐题条、分数与复盘口径一致", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page);
    const { right, wrong } = await answerOneRightOneWrong(page);

    // 作答中不显示对错：两题都只是「已答」，状态轨是蓝色的 done。
    for (const n of [right, wrong]) {
      await expect(page.locator(`#daily-q-${n}`)).toHaveAttribute("data-state", "done");
      await expect(page.locator(`#daily-q-${n} .md-q-state`)).toHaveText("已答");
    }
    const blankRail = await page.locator(".md-daily-q[data-state='blank'] .md-q").first().evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        leftWidth: style.borderLeftWidth,
        topWidth: style.borderTopWidth,
        radius: style.borderTopLeftRadius,
        leftColor: style.borderLeftColor,
      };
    });
    expect(blankRail.leftWidth, "未答题卡左缘状态轨是题卡自己的 3px 左边框").toBe("3px");
    expect(blankRail.topWidth, "其余三边仍是 1px 描边").toBe("1px");
    expect(blankRail.radius, "状态轨跟着题卡圆角走").toBe("10px");
    expect(blankRail.leftColor, "未答状态轨走中性描边 token").toBe(
      await tokenColor(page, "--md-border-strong"),
    );
    const doneRail = await page.locator(`#daily-q-${right} .md-q`).evaluate((el) => {
      return getComputedStyle(el).borderLeftColor;
    });
    expect(doneRail, "已答状态轨走蓝色 token").toBe(await tokenColor(page, "--md-blue"));
    await expect(page.locator(".md-daily-meter i[data-on='true']")).toHaveCount(2);
    await expect(page.locator(".md-daily-sheet-grid .md-cell-answered")).toHaveCount(2);
    await expectClean(page);

    await page.getByRole("button", { name: "交卷" }).click();

    // 结算：1 / 10、答对 1 · 答错 1 · 未答 8，逐题条的对错格落在正确的题号上。
    await expect(page.locator(".md-daily-score b")).toHaveText("1");
    await expect(page.locator(".md-daily-score em")).toHaveText("10%");
    await expect(page.locator(".md-daily-breakdown")).toHaveText("答对 1 · 答错 1 · 未答 8");
    await expect(page.locator(".md-daily-checkin-line")).toHaveText("今日已完成：答对 1 / 10（10%）");
    const strip = page.locator(".md-daily-report .md-verdict-cell");
    await expect(strip).toHaveCount(10);
    await expect(strip.nth(right - 1)).toHaveAttribute("data-state", "right");
    await expect(strip.nth(right - 1)).toHaveAttribute("aria-label", `第 ${right} 题 · 答对`);
    await expect(strip.nth(wrong - 1)).toHaveAttribute("data-state", "wrong");
    await expect(strip.nth(wrong - 1)).toHaveAttribute("aria-label", `第 ${wrong} 题 · 答错`);
    await expect(page.locator(".md-daily-report .md-verdict-cell[data-state='blank']")).toHaveCount(8);
    // 落盘的成绩与页面读数同源。
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), KEY);
    expect(Object.values<{ correct: number; total: number }>(saved.days)[0]).toMatchObject({
      correct: 1,
      total: 10,
    });
    await expectClean(page);

    // 复盘：状态轨与卡头状态词跟判分一致，索引格与结算同一组结论。
    await page.getByRole("button", { name: "查看题目" }).click();
    await expect(page.locator(".md-daily-q[data-state='right']")).toHaveCount(1);
    await expect(page.locator(".md-daily-q[data-state='wrong']")).toHaveCount(1);
    await expect(page.locator(".md-daily-q[data-state='blank']")).toHaveCount(8);
    await expect(page.locator(`#daily-q-${right} .md-q-state`)).toHaveText("✓ 答对");
    await expect(page.locator(`#daily-q-${wrong} .md-q-state`)).toHaveText("✗ 答错");
    const railColor = (state: string) =>
      page
        .locator(`.md-daily-q[data-state='${state}'] .md-q`)
        .first()
        .evaluate((el) => getComputedStyle(el).borderLeftColor);
    expect(await railColor("right"), "答对状态轨走绿色 token").toBe(
      await tokenColor(page, "--md-green"),
    );
    expect(await railColor("wrong"), "答错状态轨走危险色 token").toBe(
      await tokenColor(page, "--md-danger"),
    );
    const index = page.locator(".md-daily-review-head .md-verdict-cell");
    await expect(index.nth(right - 1)).toHaveAttribute("data-state", "right");
    await expect(index.nth(wrong - 1)).toHaveAttribute("data-state", "wrong");
    // 进复盘后焦点交给摘要条（页面回到顶部，不停在结算的滚动位置）。
    await expect(page.locator(".md-daily-review-head")).toBeFocused();
    await expectClean(page);

    // 点索引格：焦点跟着落到目标题卡，读屏用户不会停在格子上。
    await index.nth(wrong - 1).click();
    await expect(page.locator(`#daily-q-${wrong}`)).toBeFocused();
  });

  test("答对 / 答错：浅色主题下判分色与状态词零违规", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, undefined, "light");
    await answerOneRightOneWrong(page);
    await expectClean(page);
    await page.getByRole("button", { name: "交卷" }).click();
    await expectClean(page);
    await page.getByRole("button", { name: "查看题目" }).click();
    await expectClean(page);
  });

  test("答题中切换题库：先确认，取消保留作答，确认才丢弃", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "开始挑战" }).click();
    await page.locator("main .md-q .md-opt").first().click();
    await expect(page.locator(".md-daily-count")).toHaveText("1 / 10");

    const bank = page.getByRole("radiogroup", { name: "题库类别" });
    // 取消：留在原题库，作答还在。
    await bank.getByRole("radio", { name: "B 类" }).click();
    const dialog = page.getByRole("dialog").last();
    await expect(dialog).toContainText("切换题库？");
    await dialog.getByRole("button", { name: "取消" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).not.toHaveURL(/bank=B/);
    await expect(page.locator(".md-daily-count")).toHaveText("1 / 10");

    // 确认：导航到 B 类，本轮作答被丢弃、回到简报。
    await bank.getByRole("radio", { name: "B 类" }).click();
    await confirmDialog(page, "切换并放弃本轮");
    await expect(page).toHaveURL(/bank=B/);
    await expect(page.getByRole("button", { name: "开始挑战" })).toBeVisible();
    await expect(page.locator("#daily-session")).toHaveCount(0);

    // 点当前题库本身：不弹确认、也不重抽。
    await page.getByRole("button", { name: "开始挑战" }).click();
    await bank.getByRole("radio", { name: "B 类" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("#daily-session")).toBeVisible();
  });

  test("手机宽度下切换说明常显（它是误触时唯一的提示）", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator(".md-daily-scope-note")).toBeVisible();
    await expect(page.locator(".md-daily-scope-note")).toContainText("切换题库会重新抽题");
  });

  test("西语 320px：卡头状态词不撑出横向滚动，可点格子不小于 24px", async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, undefined, "dark", "es");

    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // 卡头右标签（题型 + 状态词）整体不能越出题卡右缘。
    const metaInside = () =>
      page.evaluate(() => {
        const cards = [...document.querySelectorAll<HTMLElement>(".md-daily-q")];
        return cards.every((card) => {
          const meta = card.querySelector(".md-q-meta")?.getBoundingClientRect();
          return !meta || meta.right <= card.getBoundingClientRect().right + 0.5;
        });
      });

    await page.locator(".md-daily-cta button").click();
    await expect(page.locator("#daily-session")).toBeVisible();
    await page.locator("main .md-q .md-opt").first().click();
    expect(await overflow(), "答题态：文档横向溢出").toBeLessThanOrEqual(0);
    expect(await metaInside(), "答题态：卡头右标签越出题卡").toBe(true);

    await page.locator("#daily-session .md-btn").click();
    await expect(page.locator(".md-daily-report")).toBeVisible();
    expect(await overflow(), "结算态：文档横向溢出").toBeLessThanOrEqual(0);

    await page.locator(".md-daily-actions .md-btn").first().click();
    await expect(page.locator(".md-daily-review-list .md-q")).toHaveCount(10);
    expect(await overflow(), "复盘态：文档横向溢出").toBeLessThanOrEqual(0);
    expect(await metaInside(), "复盘态：卡头右标签越出题卡（「✓ …」状态词最长）").toBe(true);

    // 复盘索引是可点按钮：WCAG 2.5.8 要求目标至少 24px。
    const sizes = await page
      .locator(".md-daily-review-head .md-verdict-cell")
      .evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return Math.min(r.width, r.height);
        }),
      );
    expect(sizes).toHaveLength(10);
    for (const size of sizes) expect(size).toBeGreaterThanOrEqual(24);
  });
});
