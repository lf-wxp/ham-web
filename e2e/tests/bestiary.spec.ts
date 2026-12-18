import AxeBuilder from "@axe-core/playwright";
import { AXE_DISABLED_RULES, bankQuestion, bankQuestions, expect, mistakeRecord, test } from "./fixtures";

/**
 * 干扰图鉴（现代风）：按 `docs/design/modern/s9/src/pages/pg_bestiary.js` 落地后的版式与行为。
 *
 * 种子全部来自题库第一页的真题（题号 / 分类码 / 题干都真实），只把错题状态改成本用例需要的值：
 * - 到期项 `due_ms` 在现在之前，等待项在一天以后；
 * - `wrong_count` 决定目标连对次数（3–5），`streak` 决定「还差几次」。
 */
const DAY = 86_400_000;

type BankItem = ReturnType<typeof bankQuestion>;

/** 题库里每个一级分类（P 码第一段）取一道：错题本要跨专题，专题筛选才有可点的第二行。 */
const spread: BankItem[] = (() => {
  const seen = new Set<string>();
  const picked: BankItem[] = [];
  for (const q of bankQuestions("A")) {
    const p = (q as { codes?: { P?: string } }).codes?.P ?? "";
    const top = p.split(".")[0];
    if (!top || seen.has(top)) {
      continue;
    }
    seen.add(top);
    picked.push(q);
    if (picked.length === 5) {
      break;
    }
  }
  return picked;
})();

function seedRecord(question: BankItem, patch: Record<string, unknown> = {}) {
  return {
    ...mistakeRecord(question),
    key: `seed-${question.id}`,
    wrong_count: 1,
    streak: 0,
    due_ms: Date.now() - 1000,
    ...patch,
  };
}

/** 8 条错题 / 3 条已消除：5 个专题各一道，另补 3 道；4 条到期、4 条等待。 */
function seedEight() {
  const questions = [...spread, ...bankQuestions("A").slice(8, 11)];
  return {
    records: questions.map((q, i) =>
      seedRecord(q, i < 4 ? { due_ms: Date.now() - 1000 } : { due_ms: Date.now() + (i - 3) * DAY }),
    ),
    bestiary: { defeated: ["x1", "x2", "x3"] },
  };
}

async function gotoDex(
  page: import("@playwright/test").Page,
  seed: { records: unknown[]; bestiary: { defeated: string[] } },
  style: "modern" | "pixel" = "modern",
) {
  await page.addInitScript(
    ({ data, uiStyle }) => {
      localStorage.setItem("ui:uiStyle", uiStyle);
      localStorage.setItem("mistake-book", JSON.stringify({ records: data.records }));
      localStorage.setItem("rpg-bestiary", JSON.stringify(data.bestiary));
    },
    { data: seed, uiStyle: style },
  );
  await page.goto("/bestiary");
}

/** 整页横向溢出量（手机是覆盖式滚动条，这就是「整页能横向滚」的表现）。 */
function pageOverflow(page: import("@playwright/test").Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test.describe("干扰图鉴（现代风）", () => {
  test("读数 / 专题筛选 / 档案行按设计板排版", async ({ page }) => {
    await gotoDex(page, seedEight());

    await expect(page.getByRole("heading", { level: 1, name: "干扰图鉴" })).toBeVisible();
    // 三格大号读数：活跃 8 / 已消除 3 / 可排查 4。
    const values = page.locator(".md-readout-row .md-readout-row-value");
    await expect(values).toHaveText(["8", "3", "4"]);
    await expect(page.getByText("已消除 27%")).toBeVisible();

    // 左栏专题行：「全部专题」+ 若干专题，当前项是「全部专题」。
    const rows = page.locator(".md-filter-row");
    expect(await rows.count()).toBeGreaterThan(2);
    await expect(rows.first()).toHaveAttribute("aria-pressed", "true");
    // 「全部专题」不画占比条，但有计数；专题行两样都有。
    await expect(rows.first().locator(".md-bar-track")).toHaveCount(0);
    await expect(rows.nth(1).locator(".md-bar-track")).toHaveCount(1);

    // 右栏工具条：当前专题 + 条数 + 到期优先 + 主 CTA。
    const toolbar = page.locator(".md-dex-toolbar");
    await expect(toolbar).toContainText("全部专题");
    await expect(toolbar).toContainText("8 个干扰");
    await expect(toolbar).toContainText("到期优先");
    const cta = toolbar.getByRole("link", { name: /排查到期干扰/ });
    await expect(cta).toHaveAttribute("aria-label", "排查到期干扰（范围：全部专题）");

    // 档案行：8 条，前 4 条到期（橙轨 + 「可以排查了」），标题栏给「第 P / T 页 · 共 N 个」。
    const entries = page.locator(".md-dex-row");
    await expect(entries).toHaveCount(8);
    await expect(page.locator('.md-dex-row[data-due="true"]')).toHaveCount(4);
    await expect(entries.first().getByText("可以排查了")).toBeVisible();
    await expect(page.locator(".md-dex-entries .md-panel-head-meta")).toContainText(
      "第 1 / 1 页 · 共 8 个",
    );
    // 只有一页时不画分页条。
    await expect(page.locator(".md-dex-more")).toHaveCount(0);

    // 强度条是 3–5 段：aria 读「还差 N 次 / 目标 M 次」，可见文字另有「答错 N 次」。
    const meter = entries.first().getByRole("progressbar");
    const max = Number(await meter.getAttribute("aria-valuemax"));
    const now = Number(await meter.getAttribute("aria-valuenow"));
    expect(max).toBeGreaterThanOrEqual(3);
    expect(max).toBeLessThanOrEqual(5);
    expect(now).toBeLessThanOrEqual(max);
    await expect(entries.first()).toContainText(/还差 \d+ 次/);
    // 「还差 N 次」是行动读数：颜色要和同行的「答错 N 次」区分开（曾经样式挂在不存在的 <b> 上）。
    const [leftColor, wrongColor] = await entries.first().evaluate((row) => [
      getComputedStyle(row.querySelector(".md-dex-left")!).color,
      getComputedStyle(row.querySelector(".md-dex-meta > span:first-child")!).color,
    ]);
    expect(leftColor).not.toBe(wrongColor);

    // 排查链接：可访问名仍是「排查」，上下文用 aria-describedby 指向题号 + 专题。
    const link = entries.first().getByRole("link", { name: "排查", exact: true });
    // 错题 key 是题面指纹（加载时按题干重算），不是用例里写的 key。
    await expect(link).toHaveAttribute("href", /^\/battle\?mode=revenge&key=[0-9a-f]+$/);
    const describedBy = await link.getAttribute("aria-describedby");
    expect(describedBy, "排查链接要有 aria-describedby").toBeTruthy();
    const topic = (await entries.first().locator(".md-dex-row-topic").innerText()).trim();
    const contextText = await page.evaluate((ids) => {
      return ids!
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
        .join(" ");
    }, describedBy);
    expect(contextText).toContain(topic);
  });

  test("专题筛选：列表与主 CTA 同范围", async ({ page }) => {
    await gotoDex(page, seedEight());
    const second = page.locator(".md-filter-row").nth(1);
    const topic = (await second.locator(".md-filter-row-name").innerText()).trim();
    await second.click();

    await expect(second).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('.md-filter-row[aria-pressed="true"]')).toHaveCount(1);
    const total = await page.locator(".md-dex-row").count();
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThan(8);
    await expect(page.locator(".md-dex-entries .md-panel-head-meta")).toContainText(
      `共 ${total} 个`,
    );
    const cta = page.locator(".md-dex-toolbar").getByRole("link", { name: /排查到期干扰/ });
    // 链接参数是专题 key（「法规」这类短 key），可见名是完整专题名。
    await expect(cta).toHaveAttribute("href", /topic=[^&]+/);
    await expect(cta).toHaveAttribute("aria-label", `排查到期干扰（范围：${topic}）`);

    // 回到「全部专题」
    await page.locator(".md-filter-row").first().click();
    await expect(page.locator(".md-dex-row")).toHaveCount(8);
  });

  test("页码分页：一页 24 条，切页只换当前页", async ({ page }) => {
    const records = bankQuestions("A")
      .slice(0, 30)
      .map((q) => seedRecord(q));
    await gotoDex(page, { records, bestiary: { defeated: [] } });

    const rows = page.locator(".md-dex-row");
    const meta = page.locator(".md-dex-entries .md-panel-head-meta");
    const pager = page.locator('[data-slot="pagination"]');
    await expect(rows).toHaveCount(24);
    await expect(meta).toContainText("第 1 / 2 页 · 共 30 个");
    // 不再是追加式：没有「显示更多」。
    await expect(page.getByRole("button", { name: /显示更多/ })).toHaveCount(0);

    // 滚到底再切页：切页后档案面板回到吸顶条下方，新一页从第一行开始看。
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await pager.getByRole("button", { name: "2", exact: true }).click();
    await expect(rows).toHaveCount(6);
    await expect(meta).toContainText("第 2 / 2 页 · 共 30 个");
    await expect(pager.getByRole("button", { name: "2", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // 回滚落点相对吸顶工具条：档案面板应紧贴工具条下沿（只隔一个块距），
    // 而不是停在上一页的深处。不写绝对像素 —— 顶栏 / 工具条高度变了不该让这条红。
    const toolbarBottom = await page
      .locator(".md-dex-dock")
      .evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
    const panelTop = await page
      .locator(".md-dex-entries")
      .evaluate((el) => Math.round(el.getBoundingClientRect().top));
    expect(panelTop).toBeGreaterThanOrEqual(toolbarBottom - 2);
    expect(panelTop - toolbarBottom).toBeLessThan(48);

    // 上一页回到 24 条；换专题后页码回到第 1 页。
    await pager.getByRole("button", { name: "上一页" }).click();
    await expect(rows).toHaveCount(24);
    await pager.getByRole("button", { name: "2", exact: true }).click();
    await expect(rows).toHaveCount(6);
    await page.locator(".md-filter-row").nth(1).click();
    await expect(meta).toContainText("第 1 / ");
  });

  test("空图鉴：引导去通联", async ({ page }) => {
    await gotoDex(page, { records: [], bestiary: { defeated: [] } });
    await expect(page.getByText("图鉴还是空的")).toBeVisible();
    await expect(page.getByRole("link", { name: "去通联" })).toHaveAttribute("href", "/map");
    await expect(page.locator(".md-dex-grid")).toHaveCount(0);
  });

  test("全部消除：只保留计数，不画已消除条目", async ({ page }) => {
    await gotoDex(page, { records: [], bestiary: { defeated: ["x1", "x2", "x3"] } });
    await expect(page.getByText("干扰已全部消除")).toBeVisible();
    await expect(page.getByText("已消除 100%")).toBeVisible();
    await expect(page.locator(".md-dex-row")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "去通联" })).toHaveAttribute("href", "/map");
  });

  test("窄屏：专题换成横滚胶囊，档案行操作落到内容下方", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoDex(page, seedEight());

    // 窄屏只挂胶囊形态（桌面行式不建第二份，避免同一专题名出现两次）。
    await expect(page.locator(".md-filter-row")).toHaveCount(0);
    const chips = page.locator('.md-dex-topic-chips [data-slot="chip"]');
    await expect(chips.first()).toBeVisible();
    await chips.nth(1).click();

    const row = page.locator(".md-dex-row").first();
    await expect(row).toBeVisible();
    // 行内操作在内容下方：操作列占满整行，起点与纹章列对齐。
    const sigil = await row.locator(".md-sigil").boundingBox();
    const action = await row.locator(".md-dex-row-action").boundingBox();
    expect(sigil && action).toBeTruthy();
    expect(Math.abs(action!.x - sigil!.x)).toBeLessThan(2);
    expect(action!.y).toBeGreaterThan(sigil!.y);

    // 320 / 390 两档都不横向溢出（胶囊行在自己的容器里滚）。
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  // 全站的 `mobile_overflow.spec.ts` / `i18n_layout.spec.ts` 用空存档扫 `/bestiary`，只会看到空态；
  // 带数据的档案行、强度说明、工具条长文案（西语最长）要在这里单独量。
  for (const lang of ["zh", "en", "es"] as const) {
    test(`三语窄屏（${lang}）：长文案不撑破档案行与工具条`, async ({ page }) => {
      await page.addInitScript((code) => localStorage.setItem("locale", code), lang);
      await gotoDex(page, seedEight());
      await expect(page.locator(".md-dex-row").first()).toBeVisible();
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await pageOverflow(page), `${lang} ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
  // 数量为 1 时单位与页脚都不能用复数：`1 items` / `1 total` 之外，页脚还写着可数名词。
  // 「条目数」改用不可数的 total 后，两条都要能被这条用例守住。
  for (const [lang, unit, meta] of [
    ["en", "item", "1 total"],
    ["es", "ud", "1 en total"],
  ] as const) {
    test(`单条记录用单数（${lang}）`, async ({ page }) => {
      await page.addInitScript((code) => localStorage.setItem("locale", code), lang);
      await gotoDex(page, {
        records: [seedRecord(bankQuestion(0))],
        bestiary: { defeated: [] },
      });
      // 活跃 / 可排查都是 1，已消除是 0；第一格就是「1 个」。
      await expect(page.locator(".md-readout-row-unit").first()).toHaveText(unit);
      await expect(page.locator(".md-dex-entries .md-panel-head-meta")).toContainText(meta);
    });
  }
});

test.describe("干扰图鉴（像素风，不改版）", () => {
  test("专题胶囊 + 两列怪物卡；超过一批时「显示更多」追加", async ({ page }) => {
    const records = bankQuestions("A")
      .slice(0, 30)
      .map((q) => seedRecord(q));
    await gotoDex(page, { records, bestiary: { defeated: [] } }, "pixel");

    await expect(page.getByRole("heading", { level: 1, name: "干扰图鉴" })).toBeVisible();
    // 像素风不挂现代风的任何版式。
    await expect(page.locator(".md-dex-grid, .md-filter-row, .md-sigil")).toHaveCount(0);
    await expect(page.getByRole("radiogroup", { name: "按专题筛选" })).toBeVisible();

    const cards = page.locator("ul.grid > li.pxl-window");
    await expect(cards).toHaveCount(24);
    await page.getByRole("button", { name: /显示更多/ }).click();
    await expect(cards).toHaveCount(30);
    await expect(page.getByRole("button", { name: /显示更多/ })).toHaveCount(0);

    // 换专题回到第一批：条数不超过一批，且「显示更多」按新结果重新计算。
    await page.getByRole("radiogroup", { name: "按专题筛选" }).getByRole("radio").nth(1).click();
    expect(await cards.count()).toBeLessThanOrEqual(24);
  });

  for (const lang of ["zh", "en", "es"] as const) {
    test(`三语窄屏（${lang}）：不横向溢出`, async ({ page }) => {
      await page.addInitScript((code) => localStorage.setItem("locale", code), lang);
      await gotoDex(page, seedEight(), "pixel");
      await expect(page.locator("ul.grid > li.pxl-window").first()).toBeVisible();
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await pageOverflow(page), `${lang} ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test("无障碍：筛选行 / 工具条 / 档案行零违规", async ({ page }) => {
  await gotoDex(page, seedEight());
  // 入场动画会把文字短暂压到低不透明度，等它们跑完再扫。
  await page.evaluate(async () => {
    await document.fonts.ready;
    const deadline = performance.now() + 2000;
    while (performance.now() < deadline) {
      const running = document
        .getAnimations()
        .filter((a) => a.playState === "running" && Number(a.effect?.getTiming().duration ?? 0) > 0);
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
