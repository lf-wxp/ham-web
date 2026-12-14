import AxeBuilder from "@axe-core/playwright";
import {
  AXE_DISABLED_RULES,
  bankQuestion,
  expect,
  mistakeRecord,
  test,
} from "./fixtures";

/**
 * 抗干扰（现代风）：按 `docs/design/modern/s9/src/pages/pg_battle.js` 落地的 7/5 版式。
 *
 * 种子只用一道真题构造复仇队（单题一回合就能分出胜负），闯关用第一关的**真实**题目；
 * 读数（回合 / 连对 / 信号格）全部由本局作答派生，测试里逐个核对。
 */
const first = bankQuestion(0);
const second = bankQuestion(1);

/** 现代风 + 一队复仇的干扰（`bankQuestion` 的题干 / 分类码都是题库原文）。 */
async function seedRevenge(page: import("@playwright/test").Page, questions = [first]) {
  const records = questions.map((q, i) => ({
    ...mistakeRecord(q),
    key: `rev-${i}`,
    wrong_count: 1,
    streak: 0,
    due_ms: Date.now() - 1000,
  }));
  await page.addInitScript((data) => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "light");
    localStorage.setItem("mistake-book", JSON.stringify({ records: data }));
    localStorage.setItem("rpg-bestiary", JSON.stringify({ defeated: [] }));
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  }, records);
}

/** 现代风的选项整行（`.md-opt`）—— 复选框本身被题号键盖住，要点整行。 */
function modernOption(page: import("@playwright/test").Page, letter: string) {
  return page
    .locator("main .md-opt")
    .filter({
      has: page.locator(".md-opt-key").filter({ hasText: new RegExp(`^${letter}\\s*$`) }),
    })
    .first();
}

/** 选对当前这道 `question` 并出招。 */
async function answerCorrectly(page: import("@playwright/test").Page, question: typeof first) {
  for (const letter of question.answer_keys) {
    await modernOption(page, letter).click();
  }
  await page.getByRole("button", { name: "发射", exact: true }).click();
}

test.describe("抗干扰（现代风）", () => {
  test("战斗舞台 / 本关目标 / 结算按设计板排版", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", "light");
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
      localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
    });
    await page.goto(`/battle?stage=${encodeURIComponent("法规")}`);

    await expect(page.getByRole("heading", { level: 1, name: "抗干扰" })).toBeVisible();
    // 页头徽标：当前分类 + 题库类别。
    await expect(page.locator(".md-page-head-badge .md-badge").nth(0)).toContainText("法规");
    await expect(page.locator(".md-page-head-badge .md-badge").nth(1)).toHaveText("A 类");

    // 左栏舞台面板：标题 + 「回合 / 信号格」口径。
    const stage = page.locator(".md-battle-panel");
    await expect(stage.locator(".md-panel-head-title")).toHaveText("战斗舞台");
    await expect(stage.locator(".md-panel-head-meta")).toHaveText(
      "回合 1 / 10 · 信号格 — / 3",
    );
    // 舞台两侧的血条要有宽度（曾经退化成 2px 的细线）。
    for (const bar of await stage.locator(".md-bar-track").all()) {
      expect((await bar.boundingBox())!.width).toBeGreaterThan(60);
    }
    await expect(page.locator("main [data-slot=card-content]")).toBeVisible();

    // 右栏：三个整行读数 + 结算预览（满宽 3 格条 + 图鉴入口）。
    const values = page.locator(".md-battle-objective .md-readout-row-value");
    await expect(values).toHaveText(["1 / 10", "0", "— / 3"]);
    await expect(page.locator(".md-battle-objective .md-panel-head-meta")).toHaveText(
      "答对 10 题",
    );
    await expect(page.locator(".md-panel-head-title").filter({ hasText: "结算" })).toBeVisible();
    const meter = page.locator(".md-battle-result-meter .md-seg-meter");
    await expect(meter).toBeVisible();
    // 恒为 0 的占位条是装饰：不暴露成进度条（读屏会读出「信号格 0 / 3」的噪音）。
    await expect(meter).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".md-battle-result-meter").getByRole("progressbar")).toHaveCount(0);
    expect((await meter.boundingBox())!.width).toBeGreaterThan(300);
    await expect(page.getByRole("link", { name: /查看干扰图鉴/ })).toBeVisible();

    // 未作答时主行动禁用。
    await expect(page.getByRole("button", { name: "发射", exact: true })).toBeDisabled();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("答对：反馈出现，回合与连对前进", async ({ page }) => {
    await seedRevenge(page, [first, second]);
    await page.goto("/battle?mode=revenge");
    await expect(page.locator(".md-battle-panel")).toBeVisible();

    await answerCorrectly(page, first);
    await expect(page.getByText("锁定！")).toBeVisible();
    await page.getByRole("button", { name: "继续" }).click();

    await expect(page.locator(".md-battle-panel .md-panel-head-meta")).toContainText("回合 2 / 2");
    const values = page.locator(".md-battle-objective .md-readout-row-value");
    await expect(values.nth(1)).toHaveText("1");
  });

  test("复仇：页头写「复仇」，目标是排查 N 个干扰", async ({ page }) => {
    await seedRevenge(page, [first, second]);
    await page.goto("/battle?mode=revenge");
    await expect(page.locator(".md-page-head-badge .md-badge").first()).toHaveText("复仇");
    await expect(page.locator(".md-battle-objective .md-panel-head-meta")).toHaveText(
      "排查 2 个干扰",
    );
    await expect(page.locator(".md-battle-panel .md-label").last()).toContainText(
      "待排查的干扰群",
    );
  });

  test("英语：单个干扰的目标口径用单数", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("locale", "en"));
    await seedRevenge(page, [first]);
    await page.goto("/battle?mode=revenge");
    await expect(page.locator(".md-battle-objective .md-panel-head-meta")).toHaveText(
      "Clear 1 QRM entry",
    );
  });

  test("结算：保留页头与舞台，给出胜负与去向", async ({ page }) => {
    await seedRevenge(page, [first]);
    await page.goto("/battle?mode=revenge");
    await answerCorrectly(page, first);
    await page.getByRole("button", { name: /出信号报告/ }).click();

    await expect(page.getByRole("heading", { name: "排查完成！" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "抗干扰" })).toBeVisible();
    await expect(page.locator(".md-battle-panel")).toBeVisible();
    // 复仇不记星级：即使赢了，信号格仍显示 `—`。
    await expect(page.locator(".md-battle-panel .md-panel-head-meta")).toContainText(
      "信号格 — / 3",
    );
    await expect(page.getByRole("link", { name: "查看干扰图鉴" })).toBeVisible();
  });

  // 全站的溢出 / 三语排版扫描访问 `/battle` 时没有关卡参数，只会看到「没有指定通联目标」；
  // 带舞台与题卡的真实版式在这里按三语 × 两档窄屏量（西语的面板头 / 目标口径最长）。
  for (const lang of ["zh", "en", "es"] as const) {
    test(`窄屏（${lang}）：单列堆叠，页头与舞台不溢出`, async ({ page }) => {
      await page.addInitScript((code) => localStorage.setItem("locale", code), lang);
      await seedRevenge(page, [first, second]);
      await page.goto("/battle?mode=revenge");
      await expect(page.locator(".md-battle-panel")).toBeVisible();
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${lang} ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test("像素风不改版：仍是单列大按钮，不挂现代风面板", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("ui:uiStyle", "pixel");
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
      localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
    });
    await page.goto(`/battle?stage=${encodeURIComponent("法规")}`);
    await expect(page.getByRole("heading", { level: 1, name: "抗干扰" })).toBeAttached();
    await expect(page.getByRole("button", { name: "发射", exact: true })).toBeVisible();
    await expect(
      page.locator(".md-battle-panel, .md-battle-objective, .md-seg-meter, .md-page-head"),
    ).toHaveCount(0);
  });

  test("无障碍：战斗页零违规", async ({ page }) => {
    await seedRevenge(page, [first]);
    await page.goto("/battle?mode=revenge");
    await expect(page.locator(".md-battle-panel")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      const deadline = performance.now() + 2000;
      while (performance.now() < deadline) {
        const running = document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" && Number(a.effect?.getTiming().duration ?? 0) > 0,
          );
        if (!running.length) {
          break;
        }
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
  });
});
