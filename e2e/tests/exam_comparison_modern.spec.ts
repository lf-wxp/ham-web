import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风多国题库对照（`/exam-comparison`，S9 三体系对照台）。
 *
 * 覆盖：页头派生计数 / 码位后缀 / 三旗刻度 / 静态标签、三体系对照矩阵（3 序位 × 3 体系、
 * 9 格逐字数据、语义角色与 aria-label）、体系档案（站内 / 外链与收录徽标）、数字口径三栏、
 * 通用溯源行 `ModernProvenance`、三语 × 多档宽度无横向溢出与断点重排、深浅色 axe 扫描。
 * 像素风保留旧三张卡片布局，由既有 `p3.spec.ts` 冒烟覆盖。
 */

const SYSTEMS = [
  {
    code: "CN",
    country: "中国",
    title: "A / B / C 类操作技术能力验证",
    state: "home",
    badge: "本站主场",
    authority: "无线电管理机构（考试形式以当地通知为准）",
    source: "《业余无线电台管理办法》（条文见本站法规原文库）",
    href: "/radio-law",
    external: false,
    coverage: "本站已收录 A/B/C 全量题库与练习、模考（这是本站的主场）。",
    levels: [
      {
        name: "A 类",
        privileges: "30MHz 以上 VHF/UHF（≤25W）",
        exam: "笔试机考，题数与时长以当地通知为准",
      },
      {
        name: "B 类",
        privileges: "A 类全部 + HF 短波（30MHz 以下 ≤15W）",
        exam: "笔试机考，题数与时长以当地通知为准",
      },
      {
        name: "C 类",
        privileges: "B 类频段 + 大功率（30MHz 以下 ≤1000W）",
        exam: "笔试机考，题数与时长以当地通知为准",
      },
    ],
  },
  {
    code: "US",
    country: "美国",
    title: "FCC 业余无线电执照",
    state: "reference",
    badge: "仅结构对照",
    authority: "FCC 出题，NCVEC 维护题库，VE（志愿考官）执考",
    source: "NCVEC 题库（ncvec.org）",
    href: "https://www.ncvec.org",
    external: true,
    coverage: "本站暂未收录 FCC 题库全文 —— 数据量与翻译质量考量；此处只做结构对照。",
    levels: [
      {
        name: "Technician",
        privileges: "VHF/UHF 及部分 HF 窄段语音与数据（初级）",
        exam: "35 题，答对 26 题（74%）通过",
      },
      {
        name: "General",
        privileges: "大部分 HF 频段全模式",
        exam: "35 题，答对 26 题（74%）通过",
      },
      {
        name: "Amateur Extra",
        privileges: "全部业余频段与满功率",
        exam: "50 题，答对 37 题（74%）通过",
      },
    ],
  },
  {
    code: "UK",
    country: "英国",
    title: "Ofcom 业余无线电执照",
    state: "reference",
    badge: "仅结构对照",
    authority: "Ofcom 发证，RSGB 组织考试",
    source: "RSGB 官方考纲（2024 v1.6b）",
    href: "https://rsgb.org",
    external: true,
    coverage: "本站暂未收录 Ofcom 题库全文 —— 同上，只做结构对照。",
    levels: [
      {
        name: "Foundation",
        privileges: "受限功率的入门执照",
        exam: "26 题 / 60 分钟，73%（19 题）通过",
      },
      {
        name: "Intermediate",
        privileges: "中等功率与更多频段",
        exam: "46 题 / 90 分钟，61%（28 题）通过",
      },
      {
        name: "Full",
        privileges: "最高功率（400W 级）与全部业余频段",
        exam: "58 题 / 2 小时，60%（35 题）通过",
      },
    ],
  },
] as const;

async function openPage(page: Page, theme: "dark" | "light" = "dark", locale = "zh") {
  // 每个用例只播种一次。导航时重新执行的固定深色脚本会覆盖浅色用例的设置。
  await page.addInitScript(({ theme, locale }) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", theme);
    localStorage.setItem("locale", locale);
  }, { theme, locale });
  await page.goto("/exam-comparison");
  await page.waitForSelector(".md-ec-page");
  await waitSettled(page);
}

test("现代风多国题库对照：三体系对照台由真实数据派生，布局与设计板一致", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await openPage(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "exam");

  // 页头：眉标 / 30px 标题 + 码位后缀 + 派生计数 / 副标题 / 范围说明 / 静态标签 / 三旗刻度与注。
  const title = page.getByRole("heading", { level: 1, name: "多国题库对照" });
  await expect(title).toBeVisible();
  expect(
    await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "桌面标题 30px",
  ).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / EXAM COMPARISON");
  await expect(page.locator(".md-ec-title-mod")).toHaveText("CN · US · UK");
  await expect(page.locator(".md-ec-count")).toHaveText("3 体系 · 9 级别 · 3 来源");
  await expect(page.locator(".md-lede")).toHaveText(
    "中国 A/B/C · 美国 FCC · 英国 Ofcom —— 结构与官方入口",
  );
  await expect(page.locator(".md-ec-scope")).toHaveText(
    "只做结构对照：本站暂未收录 FCC / Ofcom 题库全文，数字以各官方来源为准。",
  );
  await expect(page.locator(".md-ec-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · INDEX",
  ]);
  await expect(page.locator(".md-ec-head-tags .md-badge").nth(1)).toHaveClass(/md-badge-blue/);
  const ribbon = page.locator(".md-ec-ribbon");
  await expect(ribbon).toHaveAttribute("aria-hidden", "true");
  await expect(ribbon.locator("i")).toHaveCount(3);
  await expect(ribbon.locator("i").nth(0)).toHaveAttribute("data-code", "CN");
  await expect(page.locator('.md-ec-ribbon i[data-code="US"]')).toHaveCount(1);
  await expect(page.locator('.md-ec-ribbon i[data-code="UK"]')).toHaveCount(1);
  // CN 刻度按原型取行动文字色 `--accent-ink`，与标题后缀同色（不是实心行动色）。
  const ribbonCnColor = await page
    .locator('.md-ec-ribbon i[data-code="CN"]')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(page.locator(".md-ec-title-mod")).toHaveCSS("color", ribbonCnColor);
  await expect(page.locator(".md-ec-head-note")).toHaveText(
    "序位刻度 · 装饰，不代表等级等价",
  );

  // 三体系对照矩阵面板：标题 H2 / 口径 / 提示行 / 滚动区域 / 语义表 / 面板脚注。
  const matrix = page.locator(".md-ec-matrix");
  const matrixTitle = matrix.locator(".md-panel-head-title");
  await expect(matrixTitle).toHaveText("三体系对照矩阵 / TIER MATRIX");
  await expect(matrixTitle).toHaveJSProperty("tagName", "H2");
  await expect(matrix.locator(".md-panel-head-meta")).toHaveText("3 体系 · 3 序位 · 9 级别");
  const note = matrix.locator(".md-ec-matrix-note");
  await expect(note).toContainText(
    "三套体系各 3 级，按由低到高的序位横向对齐；序位对齐只为对照阅读，",
  );
  await expect(note.locator("b")).toHaveText("非官方等价认定");
  await expect(note).toContainText("。");
  await expect(note.locator("svg")).toHaveCount(1);
  await expect(note.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(matrix.locator(".md-ec-matrix-note-tag")).toHaveText("呈现对齐 · 非等价");

  const scroll = matrix.locator(".md-ec-matrix-scroll");
  await expect(scroll).toHaveAttribute("tabindex", "0");
  await expect(scroll).toHaveAttribute("role", "region");
  await expect(scroll).toHaveAccessibleName("三体系对照矩阵");

  const table = matrix.locator(".md-ec-grid");
  await expect(table).toHaveAttribute("role", "table");
  await expect(table).toHaveAttribute("aria-label", "中国 / 美国 / 英国认证体系结构对照");
  await expect(table.getByRole("row")).toHaveCount(4);
  await expect(table.getByRole("columnheader")).toHaveCount(4);
  await expect(table.getByRole("rowheader")).toHaveCount(3);
  await expect(table.getByRole("cell")).toHaveCount(9);

  const sysHeads = table.locator(".md-ec-sys-head");
  await expect(sysHeads).toHaveCount(3);
  for (const [index, system] of SYSTEMS.entries()) {
    const head = sysHeads.nth(index);
    await expect(head.locator(".md-ec-sys-code")).toHaveText(system.code);
    await expect(head.locator(".md-ec-sys-country")).toHaveText(system.country);
    await expect(head.locator(".md-ec-sys-title")).toHaveText(system.title);
    await expect(head.locator(".md-badge")).toHaveText(system.badge);
  }
  await expect(matrix.locator(".md-ec-grid-head .md-ec-tier-head")).toHaveText("序位");

  const tierRows = table.locator(".md-ec-grid-row");
  await expect(tierRows).toHaveCount(3);
  const tierHints = ["各体系入门档", "权限随序位递增", "各体系最高档"];
  for (let tier = 0; tier < 3; tier += 1) {
    const row = tierRows.nth(tier);
    await expect(row).toHaveAttribute("data-tier", String(tier + 1));
    await expect(row.locator(".md-ec-tier-no")).toHaveText(String(tier + 1).padStart(2, "0"));
    await expect(row.locator(".md-ec-tier-label")).toHaveText(`第 ${tier + 1} 级`);
    await expect(row.locator(".md-ec-tier-hint")).toHaveText(tierHints[tier]);
    for (const [index, system] of SYSTEMS.entries()) {
      const cell = row.locator(".md-ec-cell").nth(index);
      const level = system.levels[tier];
      await expect(cell).toHaveAttribute("data-code", system.code);
      await expect(cell).toHaveAttribute("data-tier", String(tier + 1));
      await expect(cell.locator(".md-ec-cell-name")).toHaveText(level.name);
      await expect(cell.locator(".md-ec-cell-priv")).toHaveText(level.privileges);
      await expect(cell.locator(".md-ec-cell-exam")).toHaveText(level.exam);
    }
  }
  await expect(page.locator('.md-ec-cell[data-code="UK"][data-tier="3"] .md-ec-cell-exam')).toContainText(
    "58 题 / 2 小时，60%（35 题）通过",
  );
  await expect(matrix.locator(".md-ec-matrix-foot")).toHaveText(
    "每格三级字段均逐字照录 core：等级名 / 权限摘要 / 考试形式。中国「题数与时长以当地通知为准」是刻意不写数字，不是缺数据。",
  );

  // 体系档案：三张卡，站内来源普通跳转、外链新窗并带外链图标。
  const dossiers = page.locator(".md-ec-dossiers");
  const dossierTitle = dossiers.locator(".md-panel-head-title");
  await expect(dossierTitle).toHaveText("体系档案 / AUTHORITY & COVERAGE");
  await expect(dossierTitle).toHaveJSProperty("tagName", "H2");
  await expect(dossiers.locator(".md-panel-head-meta")).toHaveText("3 套官方来源 · 收录状态");
  const cards = dossiers.locator(".md-ec-dossier");
  await expect(cards).toHaveCount(3);
  for (const [index, system] of SYSTEMS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-code", system.code);
    await expect(card).toHaveAttribute("data-state", system.state);
    await expect(card.locator(".md-ec-dossier-code")).toHaveText(system.code);
    await expect(card.locator("h3")).toHaveText(`${system.country} · ${system.title}`);
    await expect(card.locator(".md-ec-authority")).toHaveText(system.authority);
    await expect(card.locator(".md-ec-dossier-head .md-badge")).toHaveText(system.badge);
    await expect(card.locator(".md-ec-dossier-source .md-label")).toHaveText("官方来源");
    const link = card.locator(".md-ec-link");
    await expect(link).toHaveText(system.source);
    await expect(link).toHaveAttribute("href", system.href);
    if (system.external) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link.locator("svg")).toHaveCount(1);
    } else {
      await expect(link).not.toHaveAttribute("target", "_blank");
      await expect(link.locator("svg")).toHaveCount(0);
    }
    await expect(card.locator(".md-ec-coverage .md-label")).toHaveText("本站收录");
    await expect(card.locator(".md-ec-coverage")).toContainText(system.coverage);
  }
  await expect(dossiers.locator(".md-ec-dossier .md-ec-link-ico")).toHaveCount(2);

  // 数字口径：三条注释，CN / UK 关键词加粗，矩阵单元格数字不动。
  const discipline = page.locator(".md-ec-discipline");
  const disciplineTitle = discipline.locator(".md-panel-head-title");
  await expect(disciplineTitle).toHaveText("数字口径 / NUMBER DISCIPLINE");
  await expect(disciplineTitle).toHaveJSProperty("tagName", "H2");
  await expect(discipline.locator(".md-panel-head-meta")).toHaveText(
    "注释 · 派生说明，不新增数据",
  );
  const rules = discipline.locator(".md-ec-rule");
  await expect(rules).toHaveCount(3);
  await expect(discipline.locator(".md-ec-rule-code")).toHaveText(["CN", "US", "UK"]);
  await expect(rules.nth(0).locator("p")).toContainText("题数 / 时长各地机考口径不一，");
  await expect(rules.nth(0).locator("b")).toHaveText("不写具体数字");
  await expect(rules.nth(0).locator("p")).toContainText("以当地无线电管理机构通知为准。");
  await expect(rules.nth(1).locator("p")).toHaveText(
    "Technician / General 各 35 题、26 题（74%）通过；Extra 为 50 题、37 题通过 —— 及格线同为 74%。",
  );
  await expect(rules.nth(2).locator("p")).toContainText(
    "数字逐字转录 RSGB 考纲（2024 v1.6b）：Full 是 ",
  );
  await expect(rules.nth(2).locator("b")).toHaveText("58 题");
  await expect(rules.nth(2).locator("p")).toContainText("（网传 62 为误传）。");
  await expect(discipline.locator(".md-ec-discipline-note")).toHaveText(
    "以上口径来自 crates/core/src/exam_comparison.rs 的模块注释与单元测试；矩阵单元格仍只显示 core 原文。",
  );

  // 通用溯源行：图标 + 依据 + 来源原文 + 核对日期。
  const provenance = page.locator(".md-provenance");
  await expect(provenance).toContainText("依据");
  await expect(provenance).toContainText(
    "各官方考纲与考试制度：中国《业余无线电台管理办法》权限口径、FCC / NCVEC 考试制度、RSGB 官方考纲（2024 v1.6b）",
  );
  await expect(provenance.locator(".md-provenance-date")).toHaveText("2026-10 核对");
  await expect(provenance.locator("svg")).toHaveCount(1);
  await expect(provenance.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-ec-page > :last-child")).toHaveClass(/md-provenance/);

  // 设计板专用块不进产品页。
  await expect(page.locator("main")).not.toContainText("版式状态");
  await expect(page.locator("main")).not.toContainText("数据契约");
  await expect(page.locator("main")).not.toContainText("族级参考");
  await expect(page.locator("main")).not.toContainText("LAYOUT");
  await expect(page.locator("main")).not.toContainText("FAMILY REFERENCE");
  await expect(page.locator("main")).not.toContainText("knowledge.");
  await expect(page.locator("main")).not.toContainText("common.");

  // 桌面版式：序位栏 132px + 三体系等宽；档案 / 口径三栏；字体层级与设计板一致。
  const desktop = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ");
    return {
      gridCols: cols(".md-ec-grid-head"),
      rowCols: cols(".md-ec-grid-row"),
      tierW: Math.round(q(".md-ec-tier").getBoundingClientRect().width),
      dossierCols: cols(".md-ec-dossier-list"),
      disciplineCols: cols(".md-ec-discipline-grid"),
      cellName: cs(".md-ec-cell-name").fontSize,
      cellPriv: cs(".md-ec-cell-priv").fontSize,
      tierNo: cs(".md-ec-tier-no").fontSize,
      count: cs(".md-ec-count").fontSize,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      matrixOverflow: q(".md-ec-matrix-scroll").scrollWidth - q(".md-ec-matrix-scroll").clientWidth,
    };
  });
  expect(desktop.gridCols.length, "矩阵四列").toBe(4);
  expect(desktop.rowCols.length, "序位行四列").toBe(4);
  expect(desktop.gridCols[0], "序位栏 132px").toBe("132px");
  expect(desktop.tierW, "序位栏实测 132px").toBe(132);
  expect(desktop.dossierCols.length, "档案三栏").toBe(3);
  expect(desktop.disciplineCols.length, "口径三栏").toBe(3);
  expect(desktop.cellName).toBe("18px");
  expect(desktop.cellPriv).toBe("12px");
  expect(desktop.tierNo).toBe("22px");
  expect(desktop.count).toBe("12px");
  expect(desktop.overflow).toBe(0);
  expect(desktop.matrixOverflow).toBe(0);

  // 单元格悬停：120ms 只换洗底，不改高度、不出现指针手型。
  const cell = page.locator(".md-ec-cell").first();
  const before = await cell.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      bg: cs.backgroundColor,
      height: Math.round(r.height),
      cursor: cs.cursor,
      transition: cs.transitionDuration,
    };
  });
  await cell.hover();
  await settleFrames(page);
  const after = await cell.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, height: Math.round(r.height) };
  });
  expect(after.bg, "悬停铺洗底").not.toBe(before.bg);
  expect(after.height, "悬停不改高度").toBe(before.height);
  expect(before.cursor, "不是链接、不出手型").not.toBe("pointer");
  expect(before.transition).toBe("0.12s");
});

test("现代风多国题库对照：站内和外部来源链接悬停换色且无下划线", async ({ page }) => {
  await openPage(page);
  // 档案面板在首屏以下。先让它完成上浮，否则链接会在换色过程中移出指针。
  await page.locator(".md-ec-dossiers").evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await settleReveal(page);
  const links = page.locator(".md-ec-dossier-source a");
  await expect(links).toHaveCount(3);
  const foreground = await page.locator(".md-ec-dossier h3").first().evaluate(
    (el) => getComputedStyle(el).color,
  );
  for (const link of await links.all()) {
    await expect(link).not.toHaveCSS("color", foreground);
    await link.hover();
    await expect(link).toHaveCSS("color", foreground);
    await expect(link).toHaveCSS("text-decoration-line", "none");
  }
});

const LANGS = [
  {
    code: "zh",
    head: "3 体系 · 9 级别 · 3 来源",
    matrixMeta: "3 体系 · 3 序位 · 9 级别",
    dossierMeta: "3 套官方来源 · 收录状态",
    firstLevel: "A 类",
    badge: "本站主场",
    sourceLabel: "官方来源",
    rulesHead: "数字口径 / NUMBER DISCIPLINE",
    emphasis: ["非官方等价认定", "不写具体数字", "58 题"],
  },
  {
    code: "en",
    head: "3 systems · 9 levels · 3 sources",
    matrixMeta: "3 systems · 3 tiers · 9 levels",
    dossierMeta: "3 official sources · Coverage",
    firstLevel: "Class A",
    badge: "Home ground",
    sourceLabel: "Official source",
    rulesHead: "NUMBER DISCIPLINE",
    emphasis: ["is not an official equivalence claim", "no specific figures are given", "58 questions"],
  },
  {
    code: "es",
    head: "3 sistemas · 9 niveles · 3 fuentes",
    matrixMeta: "3 sistemas · 3 posiciones · 9 niveles",
    dossierMeta: "3 fuentes oficiales · Estado de cobertura",
    firstLevel: "Clase A",
    badge: "Nuestro terreno",
    sourceLabel: "Fuente oficial",
    rulesHead: "DISCIPLINA NUMÉRICA",
    emphasis: ["no constituye una equivalencia oficial", "no se dan cifras concretas", "58 preguntas"],
  },
];

for (const lang of LANGS) {
  test(`现代风多国题库对照：${lang.code} 多档宽度重排且无横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPage(page, "dark", lang.code);

    await expect(page.locator(".md-ec-count")).toHaveText(lang.head);
    await expect(page.locator(".md-ec-matrix .md-panel-head-meta")).toHaveText(lang.matrixMeta);
    await expect(page.locator(".md-ec-dossiers .md-panel-head-meta")).toHaveText(lang.dossierMeta);
    await expect(page.locator(".md-ec-cell-name").first()).toHaveText(lang.firstLevel);
    await expect(page.locator(".md-ec-dossiers .md-badge").first()).toHaveText(lang.badge);
    await expect(page.locator(".md-ec-dossier-source .md-label").first()).toHaveText(
      lang.sourceLabel,
    );
    await expect(page.locator(".md-ec-discipline .md-panel-head-title")).toHaveText(lang.rulesHead);
    await expect(page.locator(".md-ec-matrix-note b, .md-ec-rule b")).toHaveText(lang.emphasis);
    await expect(page.locator(".md-ec-page")).not.toContainText("{}");
    await expect(page.locator("main")).not.toContainText("knowledge.");
    await expect(page.locator("main")).not.toContainText("common.");
    await expect(page.locator(".md-ec-cell")).toHaveCount(9);
    await expect(page.locator(".md-ec-dossier")).toHaveCount(3);
    await expect(page.locator(".md-ec-rule")).toHaveCount(3);
    // 界面包和正文词典独立到达。译文就绪后只调整视口，避免重载时量到中文回退。
    await expect(page.locator(".md-ec-authority")).toHaveCount(3);
    if (lang.code !== "zh") {
      await expect(page.locator(".md-ec-dossier-list")).not.toContainText(/\p{Script=Han}/u);
    }
    await page.evaluate(() => document.fonts.ready);
    const labelSize = lang.code === "zh" ? "12px" : "11px";
    await expect(page.locator(".md-ec-tier-head")).toHaveCSS("font-size", labelSize);
    // 设计板 11px 的微标签：中文经字号令牌抬到 12px，英西语保持 11px。
    await expect(page.locator(".md-ec-sys-title").first()).toHaveCSS("font-size", labelSize);
    await expect(page.locator(".md-ec-tier-hint").first()).toHaveCSS("font-size", labelSize);

    // 单列手机和刚恢复三栏的桌面都可能挤压正文。只量整页溢出抓不到单词碎成几行。
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const widths = await page.locator(".md-ec-dossier-head :is(h3, p)").evaluateAll((nodes) => {
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return nodes.map((el) => el.getBoundingClientRect().width / rem);
      });
      expect(widths).toHaveLength(6);
      expect.soft(Math.min(...widths), `${width} 标题和机构说明至少 9rem`).toBeGreaterThanOrEqual(9);
    }

    // 800px（<1024 平板）：序位栏 104px，档案与口径单列；矩阵由滚动容器承接。
    await page.setViewportSize({ width: 800, height: 1000 });
    await settleFrames(page);
    const tablet = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      return {
        rowCols: cs(".md-ec-grid-row").gridTemplateColumns.split(" "),
        gridMinWidth: cs(".md-ec-grid").minWidth,
        dossierCols: cs(".md-ec-dossier-list").gridTemplateColumns.split(" ").length,
        disciplineCols: cs(".md-ec-discipline-grid").gridTemplateColumns.split(" ").length,
        gridHead: q(".md-ec-grid-head").getBoundingClientRect().height,
        pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(tablet.rowCols.length, "800 仍四列").toBe(4);
    expect(tablet.rowCols[0], "800 序位栏 104px").toBe("104px");
    expect(tablet.gridMinWidth).toBe("660px");
    expect(tablet.dossierCols, "800 档案单列").toBe(1);
    expect(tablet.disciplineCols, "800 口径单列").toBe(1);
    expect(tablet.gridHead).toBeGreaterThan(1);
    expect(tablet.pageOverflow, "800 页面不溢出").toBe(0);

    // 窄屏只收起视觉表头，不能让读屏失去四列的含义。
    const table = page.getByRole("table");
    await page.setViewportSize({ width: 720, height: 1000 });
    await expect(table.locator(".md-ec-grid-head")).toHaveCSS("clip-path", "none");
    for (const width of [719, 640, 480, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      await expect(table.getByRole("columnheader")).toHaveCount(4);
      await expect(table.getByRole("columnheader")).toHaveText([/\S/, /CN/, /US/, /UK/]);
      await expect(table.getByRole("rowheader")).toHaveCount(3);
      await expect(table.getByRole("cell")).toHaveCount(9);
      const narrow = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const firstCell = q(".md-ec-cell");
        return {
          headClip: cs(".md-ec-grid-head").clipPath,
          headHeight: q(".md-ec-grid-head").getBoundingClientRect().height,
          rowCols: cs(".md-ec-grid-row").gridTemplateColumns.split(" ").length,
          cellDisplay: cs(".md-ec-cell").display,
          cellCols: cs(".md-ec-cell").gridTemplateColumns.split(" ").length,
          cellBefore: getComputedStyle(firstCell, "::before").content,
          ribbonDisplay: cs(".md-ec-ribbon").display,
          headNoteDisplay: cs(".md-ec-head-note").display,
          titleSize: cs("h1").fontSize,
          countSize: cs(".md-ec-count").fontSize,
          dossierCols: cs(".md-ec-dossier-list").gridTemplateColumns.split(" ").length,
          disciplineCols: cs(".md-ec-discipline-grid").gridTemplateColumns.split(" ").length,
          provenanceLayout: cs(".md-provenance").display,
          provenanceDateMargin: cs(".md-provenance-date").marginLeft,
          metaVisible: cs(".md-ec-matrix .md-panel-head-meta").clipPath,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          gridWidth: q(".md-ec-grid").scrollWidth - q(".md-ec-grid").clientWidth,
          cellCount: document.querySelectorAll(".md-ec-cell").length,
          dossierCount: document.querySelectorAll(".md-ec-dossier").length,
          ruleCount: document.querySelectorAll(".md-ec-rule").length,
        };
      });
      expect(narrow.headClip, `${width} 仅视觉隐藏表头`).toBe("inset(50%)");
      expect(narrow.headHeight).toBeLessThanOrEqual(1);
      expect(narrow.rowCols, `${width} 行单列`).toBe(1);
      expect(narrow.cellDisplay, `${width} 单元格两列网格`).toBe("grid");
      expect(narrow.cellCols, `${width} 40px + 1fr`).toBe(2);
      expect(narrow.cellBefore, `${width} 前置码位`).toMatch(/CN/);
      expect(narrow.ribbonDisplay, `${width} 隐藏刻度`).toBe("none");
      expect(narrow.headNoteDisplay, `${width} 隐藏刻度注`).toBe("none");
      if (width < 480) {
        expect(narrow.titleSize, `${width} 手机标题 24px`).toBe("24px");
        expect(narrow.metaVisible, `${width} 面板头口径保持可见`).not.toBe("inset(50%)");
      } else {
        expect(narrow.titleSize, `${width} 窄屏标题 26px`).toBe("26px");
      }
      expect(narrow.countSize, `${width} 中文窄屏读数 12px / 西文 11px`).toBe(labelSize);
      expect(narrow.dossierCols, `${width} 档案单列`).toBe(1);
      expect(narrow.disciplineCols, `${width} 口径单列`).toBe(1);
      expect(narrow.provenanceLayout, `${width} 溯源保留自然换行，不套用操作证页网格`).toBe("flex");
      expect(narrow.provenanceDateMargin, `${width} 溯源日期不靠右`).toBe("0px");
      expect(narrow.overflow, `${width} 页面不溢出`).toBe(0);
      expect(narrow.gridWidth, `${width} 矩阵无横向溢出`).toBe(0);
      expect(narrow.cellCount).toBe(9);
      expect(narrow.dossierCount).toBe(3);
      expect(narrow.ruleCount).toBe(3);
    }
  });
}

for (const theme of ["dark", "light"] as const) {
  for (const width of [1440, 320]) {
    test(`现代风多国题库对照：${theme} ${width}px 静置态零 axe 违规`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await openPage(page, theme);
      await page.evaluate(() => document.fonts.ready);
      await settleReveal(page);
      const html = page.locator("html");
      await expect(html).toHaveCSS("color-scheme", theme);
      expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(theme === "dark");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
        .disableRules(AXE_DISABLED_RULES)
        .analyze();
      const violations = results.violations.map((v) => {
        const targets = v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ");
        return `${v.id} (${v.impact}): ${targets}`;
      });
      expect(violations, `${theme} ${width}px axe 违规`).toEqual([]);
    });
  }
}
