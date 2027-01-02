import AxeBuilder from "@axe-core/playwright";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风 Maidenhead 网格定位（`/grid`，S9 网格定位尺 GRID LOCATOR RULER）。
 *
 * 覆盖：页头派生计数、4 级索引卡（`<1024` 铺满整宽并按序落在范围说明下方）/
 * 01 字位拆解（OM89EW 六槽 + 扩展 +2 + 三组托架 + 三条读法带）/ 02 精度阶梯
 * （10×10 / 24×24 缩放台 + 4 行账簿）/ 03 三条读法（键图 + 整句 + 跨页入口）；
 * 三语 × 15 档宽度版式与溢出、知识库词典翻译、原地切换语言、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版两张卡片。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other?: string };

function loadJsonDir(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadJsonDir(join(__dirname, "../../data/i18n/zh")),
  en: loadJsonDir(join(__dirname, "../../data/i18n/en")),
  es: loadJsonDir(join(__dirname, "../../data/i18n/es")),
};

/** 合并后的知识库词典（只收 en / es；zh 原文直接写在用例里）。 */
const BODY: Record<"en" | "es", Record<string, string>> = {
  en: loadJsonDir(join(__dirname, "../../data/knowledge-i18n/en")) as Record<string, string>,
  es: loadJsonDir(join(__dirname, "../../data/knowledge-i18n/es")) as Record<string, string>,
};

/** `crates/core/src/grid_system.rs` 的 4 级 × 3 字段与 3 条说明（中文原文）。 */
const CORE_LEVELS: [string, string, string][] = [
  ["2 位", "字段（Field），如 OM", "经度 20° × 纬度 10°，覆盖大区域。"],
  ["4 位", "网格（Square），如 OM89", "经度 2° × 纬度 1°，最常用，交换台址的标准精度。"],
  ["6 位", "子网格（Subsquare），如 OM89EW", "经度 5′ × 纬度 2.5′，约 9×5 km（赤道附近，随纬度收缩）。"],
  ["8 位", "扩展精度", "更高精度，用于卫星、测向等。"],
];
const CORE_NOTES = [
  "网格由经纬度编码而成，第一个字母按经度 20° 分，第二个字母按纬度 10° 分。",
  "通联中通常交换 4 位网格（如 OM89），用于距离与方向计算。",
  "本工具支持经纬度 ↔ 网格互转，见「小工具 · Maidenhead 网格定位」。",
];

function fmt(template: string, args: string[]): string {
  let index = 0;
  return template.replace(/\{\}/g, () => args[index++] ?? "{}");
}

function ui(locale: Locale, key: string, args: string[] = []): string {
  const entry = UI[locale][key];
  if (entry === undefined) throw new Error(`缺少词条：${locale} ${key}`);
  let template: string;
  if (typeof entry === "string") {
    template = entry;
  } else {
    const count = Number(args[0] ?? 0);
    template = count === 1 ? (entry.one ?? entry.other ?? "") : (entry.other ?? "");
  }
  return fmt(template, args);
}

/** 核心原文译文：zh 用 core 字面量，en / es 走知识库词典。 */
function coreText(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const text = BODY[locale][zh];
  if (text === undefined) throw new Error(`知识库词典缺少 ${locale}: ${zh}`);
  return text;
}

const KIND_EN = ["FIELD", "SQUARE", "SUBSQUARE", "EXTENDED"];
const TONES = ["accent", "gold", "blue", "green"];
const LEVEL_NAMES = (l: Locale) => [
  ui(l, "knowledge.radiogram-field"),
  ui(l, "log.grid"),
  ui(l, "knowledge.gr-level-name-3"),
  ui(l, "knowledge.gr-level-name-4"),
];
const SHORTS = (l: Locale) => [1, 2, 3, 4].map((i) => ui(l, `knowledge.gr-short-${i}`));
const USES = (l: Locale) => [
  ui(l, "knowledge.gr-use-1"),
  ui(l, "knowledge.dvn-tier-tag-t2"),
  ui(l, "knowledge.gr-use-3"),
  ui(l, "knowledge.gr-use-4"),
];
const EXAMPLES = ["OM", "OM89", "OM89EW"];
const COUNT = (l: Locale) =>
  `${ui(l, "knowledge.rst-level-count", ["4"])} · ${ui(l, "knowledge.eqsl-count-notes", ["3"])}`;
const LADDER_META = (l: Locale) =>
  [
    ui(l, "knowledge.rst-level-count", ["4"]),
    ui(l, "knowledge.gr-zoom-numeric", ["3"]),
    ui(l, "knowledge.gr-zoom-unknown", ["1"]),
  ].join(" · ");
const NOTES_META = (l: Locale) => ui(l, "exam.formula-item-count", ["3"]);
const CHARS_META = (l: Locale) =>
  ui(l, "knowledge.gr-chars-meta", ["OM89EW", "6", "2"]);
const SCOPE = (l: Locale) =>
  fmt(ui(l, "knowledge.gr-scope"), [ui(l, "shell.grid-map"), ui(l, "knowledge.gr-link-tools")]);
const PAIR_ARIA = (l: Locale, index: number) => {
  const chars = [["O", "M"], ["8", "9"], ["E", "W"]][index].join(" ");
  const base = ui(l, "knowledge.gr-pair-aria", [
    LEVEL_NAMES(l)[index],
    KIND_EN[index],
    chars,
    SHORTS(l)[index],
  ]);
  return index === 1 ? `${base} · ${ui(l, "knowledge.gr-standard")}` : base;
};
const GHOST_ARIA = (l: Locale) =>
  ui(l, "knowledge.gr-ghost-aria", [
    LEVEL_NAMES(l)[3],
    KIND_EN[3],
    "2",
    SHORTS(l)[3],
    ui(l, "knowledge.gr-note-no-example"),
  ]);
const CODE_ARIA = (l: Locale) => ui(l, "knowledge.gr-code-aria", ["OM89EW", "2"]);
const ZOOM_FACTORS = (l: Locale) => ["×1", "×10", "×24", ui(l, "knowledge.gr-zoom-factor-unknown")];
const ZOOM_LABELS = (l: Locale) => [
  ui(l, "knowledge.gr-zoom-label-cells", ["10", "10"]),
  "1 / 10 × 1 / 10",
  "1 / 24 × 1 / 24",
  ui(l, "knowledge.gr-zoom-label-none"),
];
const ZOOM_NOTE = (l: Locale) => ui(l, "knowledge.gr-zoom-note", ["10", "10", "24", "24"]);
const NOTE_KEYS = (l: Locale) => [
  ui(l, "knowledge.gr-note-key-order"),
  ui(l, "knowledge.gr-note-key-standard"),
  ui(l, "knowledge.gr-note-key-cross"),
];
const NOTE_TONES = ["accent", "gold", "blue"];

const WIDTHS = [1440, 1280, 1024, 1023, 900, 899, 720, 719, 640, 540, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [576, 208];

async function routeKnowledge(page: Page) {
  await page.route("**/data/knowledge-i18n/*.json", (route) => {
    if (!route.request().url().endsWith(".json")) return route.continue();
    const lang = route.request().url().endsWith("/es.json") ? "es" : "en";
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(BODY[lang]),
    });
  });
}

async function openGridPage(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light"; width?: number; height?: number } = {},
) {
  const { locale = "zh", theme = "dark", width = 1440, height = 1000 } = opts;
  await routeKnowledge(page);
  await page.setViewportSize({ width, height });
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/grid");
  await expect(page.locator(".md-gr-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  await expect(page.locator(".md-gr-count")).toHaveText(COUNT(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-gr-ladder", "#md-gr-notes"]) {
    await expect(page.locator(selector)).toHaveCount(1, { timeout: 10_000 });
  }
  await page.locator("#md-gr-notes").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

async function waitCoreText(page: Page, locale: Locale) {
  if (locale === "zh") return;
  const expected = coreText(locale, CORE_LEVELS[0][2]);
  await expect(page.locator(".md-gr-level-precision").first()).toHaveText(expected, {
    timeout: 15_000,
  });
  await expect(page.locator(".md-gr-note-text").first()).toHaveText(
    coreText(locale, CORE_NOTES[0]),
  );
}

async function expectGridCopy(page: Page, locale: Locale) {
  const names = LEVEL_NAMES(locale);
  const shorts = SHORTS(locale);
  const uses = USES(locale);

  // 页头
  await expect(page.getByRole("heading", { level: 1, name: ui(locale, "radio.maidenhead-grid-locator") })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.gr-kicker"));
  await expect(page.locator(".md-gr-title-en")).toHaveText(ui(locale, "knowledge.gr-title-en"));
  await expect(page.locator(".md-gr-count")).toHaveText(COUNT(locale));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "radio.grid-levels-precision-uses"));
  const scope = page.locator(".md-gr-scope");
  await expect(scope).toHaveText(SCOPE(locale));
  await expect(scope.locator("a")).toHaveText([
    ui(locale, "shell.grid-map"),
    ui(locale, "knowledge.gr-link-tools"),
  ]);
  expect(await scope.locator("a").evaluateAll((els) => els.map((el) => el.getAttribute("href")))).toEqual([
    "/grid-map",
    "/tools",
  ]);
  for (const forbidden of [
    "STATIC",
    "SIG ·",
    "版式状态",
    "数据契约",
    "族级参考",
    "逐字照录",
    "原文顺序",
    "路由外壳",
    "页尾自测",
    "s9-",
  ]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 4 级索引卡
  const index = page.locator(".md-gr-index");
  await expect(index).toHaveAttribute("aria-label", ui(locale, "knowledge.gr-index-aria"));
  await expect(index.locator(".md-gr-index-head span")).toHaveText([
    ui(locale, "knowledge.gr-index-title"),
    ui(locale, "knowledge.gr-index-range"),
  ]);
  await expect(index.locator(".md-gr-index-row")).toHaveCount(4);
  expect(
    await index.locator(".md-gr-index-row").evaluateAll((rows) => rows.map((row) => row.getAttribute("data-tone"))),
  ).toEqual(TONES);
  await expect(index.locator(".md-gr-index-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(index.locator(".md-gr-index-bits b")).toHaveText(["2", "4", "6", "8"]);
  await expect(index.locator(".md-gr-index-bits i")).toHaveText([
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
  ]);
  await expect(index.locator(".md-gr-index-en")).toHaveText(KIND_EN);
  await expect(index.locator(".md-gr-index-name i")).toHaveText(names);
  await expect(index.locator(".md-gr-index-prec")).toHaveText(shorts);
  expect(
    await index.locator(".md-gr-index-row").evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.querySelectorAll(".md-gr-pips i"), (pip) => pip.getAttribute("data-on")),
      ),
    ),
  ).toEqual([
    ["1", "0", "0", "0"],
    ["1", "1", "0", "0"],
    ["1", "1", "1", "0"],
    ["1", "1", "1", "1"],
  ]);

  // 01 字位拆解
  await expect(page.locator("#md-gr-chars .md-panel-head-title")).toHaveText(ui(locale, "knowledge.gr-chars-title"));
  await expect(page.locator("#md-gr-chars .md-panel-head-meta")).toHaveText(CHARS_META(locale));
  await expect(page.locator(".md-gr-plate-head span")).toHaveText([
    ui(locale, "knowledge.gr-plate-title"),
    "LON · LAT · LON · LAT · LON · LAT",
  ]);
  const code = page.locator(".md-gr-code");
  await expect(code).toHaveAttribute("role", "group");
  await expect(code).toHaveAttribute("aria-label", CODE_ARIA(locale));
  await expect(code.locator(".md-gr-pair")).toHaveCount(4);
  await expect(code.locator(".md-gr-pair").nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(code.locator(".md-gr-pair").nth(1)).toHaveAttribute("data-tone", "gold");
  await expect(code.locator(".md-gr-pair").nth(1)).toHaveAttribute("data-standard", "1");
  await expect(code.locator(".md-gr-pair").nth(2)).toHaveAttribute("data-tone", "blue");
  await expect(code.locator(".md-gr-pair").nth(3)).toHaveAttribute("data-tone", "green");
  await expect(code.locator(".md-gr-pair").nth(0)).toHaveAttribute("aria-label", PAIR_ARIA(locale, 0));
  await expect(code.locator(".md-gr-pair").nth(1)).toHaveAttribute("aria-label", PAIR_ARIA(locale, 1));
  await expect(code.locator(".md-gr-pair").nth(2)).toHaveAttribute("aria-label", PAIR_ARIA(locale, 2));
  await expect(code.locator(".md-gr-pair").nth(3)).toHaveAttribute("aria-label", GHOST_ARIA(locale));
  expect(
    await code.locator(".md-gr-slot b").evaluateAll((els) => els.map((el) => el.textContent?.trim())),
  ).toEqual(["O", "M", "8", "9", "E", "W", "+2"]);
  await expect(code.locator(".md-gr-pair").nth(0).locator(".md-gr-slot i")).toHaveText(["LON", "LAT"]);
  await expect(code.locator(".md-gr-pair-name b")).toHaveText([names[0], names[1], names[2], names[3]]);
  await expect(code.locator(".md-gr-pair-name i")).toHaveText(KIND_EN);
  await expect(code.locator(".md-gr-pair-prec")).toHaveText([shorts[0], shorts[1], shorts[2], shorts[3]]);
  await expect(code.locator(".md-gr-pair-flag")).toHaveText([ui(locale, "knowledge.gr-standard")]);
  await expect(code.locator(".md-gr-pair-note")).toHaveText([ui(locale, "knowledge.gr-note-no-example")]);
  await expect(code.locator(".md-gr-slot-ghost i")).toHaveText(["EXT"]);
  const readbar = page.locator(".md-gr-readbar-cell");
  await expect(readbar).toHaveCount(3);
  expect(await readbar.evaluateAll((cells) => cells.map((cell) => cell.getAttribute("data-tone")))).toEqual([
    "accent",
    "blue",
    "gold",
  ]);
  await expect(page.locator(".md-gr-readbar-no")).toHaveText(["01", "02", "03"]);
  await expect(page.locator(".md-gr-readbar-main")).toHaveText([
    `1 · 3 · 5 ${ui(locale, "radio.longitude")}`,
    `2 · 4 · 6 ${ui(locale, "radio.latitude")}`,
    `${coreText(locale, CORE_LEVELS[1][0])} = OM89`,
  ]);
  await expect(page.locator(".md-gr-readbar-en")).toHaveText([
    ui(locale, "knowledge.gr-readbar-lon-en"),
    ui(locale, "knowledge.gr-readbar-lat-en"),
    ui(locale, "knowledge.gr-readbar-std-en"),
  ]);
  await expect(page.locator("#md-gr-chars .md-panel-foot")).toHaveText(ui(locale, "knowledge.gr-chars-foot"));

  // 02 精度阶梯
  await expect(page.locator("#md-gr-ladder .md-panel-head-title")).toHaveText(ui(locale, "knowledge.gr-ladder-title"));
  await expect(page.locator("#md-gr-ladder .md-panel-head-meta")).toHaveText(LADDER_META(locale));
  await expect(page.locator(".md-gr-zoom-head span")).toHaveText([
    ui(locale, "knowledge.gr-zoom-title"),
    ui(locale, "knowledge.gr-zoom-sub"),
  ]);
  const figures = page.locator(".md-gr-zoom-fig");
  await expect(figures).toHaveCount(4);
  expect(await figures.evaluateAll((els) => els.map((el) => [el.getAttribute("data-tone"), el.getAttribute("data-level")]))).toEqual([
    ["accent", "1"],
    ["gold", "2"],
    ["blue", "3"],
    ["green", "4"],
  ]);
  expect(await page.locator(".md-gr-zoom-frame").evaluateAll((els) => els.map((el) => el.getAttribute("data-n")))).toEqual([
    "10",
    "10",
    "24",
    "none",
  ]);
  await expect(page.locator(".md-gr-zoom-hit")).toHaveCount(3);
  await expect(page.locator(".md-gr-zoom-q")).toHaveText("?");
  await expect(page.locator(".md-gr-zoom-factor")).toHaveText(ZOOM_FACTORS(locale));
  await expect(page.locator(".md-gr-zoom-fig figcaption b")).toHaveText(KIND_EN);
  await expect(page.locator(".md-gr-zoom-fig figcaption span")).toHaveText(ZOOM_LABELS(locale));
  await expect(page.locator(".md-gr-zoom-note")).toHaveText(ZOOM_NOTE(locale));
  const rows = page.locator(".md-gr-level");
  await expect(rows).toHaveCount(4);
  expect(await rows.evaluateAll((els) => els.map((el) => [el.getAttribute("data-tone"), el.getAttribute("data-standard")]))).toEqual([
    ["accent", null],
    ["gold", "1"],
    ["blue", null],
    ["green", null],
  ]);
  await expect(rows.locator(".md-gr-level-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(rows.locator(".md-gr-level-bits b")).toHaveText(["2", "4", "6", "8"]);
  await expect(rows.locator(".md-gr-level-bits i")).toHaveText([
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
    ui(locale, "knowledge.gr-bits-unit"),
  ]);
  await expect(rows.locator(".md-gr-level-head h3")).toHaveText(names);
  await expect(rows.locator(".md-gr-level-en")).toHaveText(KIND_EN);
  await expect(rows.locator(".md-gr-level-use")).toHaveText(uses);
  await expect(rows.locator(".md-gr-level-flag")).toHaveText([ui(locale, "knowledge.gr-standard")]);
  await expect(rows.locator(".md-gr-example")).toHaveText([
    ...EXAMPLES,
    ui(locale, "knowledge.gr-example-empty"),
  ]);
  await expect(rows.locator(".md-gr-level-precision")).toHaveText(
    CORE_LEVELS.map((level) => coreText(locale, level[2])),
  );
  await expect(rows.locator(".md-gr-level-bits-label")).toHaveText(
    CORE_LEVELS.map((level) => coreText(locale, level[0])),
  );
  await expect(page.locator("#md-gr-ladder .md-panel-foot")).toHaveText(ui(locale, "knowledge.gr-ladder-foot"));

  // 03 三条读法
  await expect(page.locator("#md-gr-notes .md-panel-head-title")).toHaveText(ui(locale, "knowledge.gr-notes-title"));
  await expect(page.locator("#md-gr-notes .md-panel-head-meta")).toHaveText(NOTES_META(locale));
  const notes = page.locator(".md-gr-note");
  await expect(notes).toHaveCount(3);
  expect(await notes.evaluateAll((els) => els.map((el) => [el.getAttribute("data-tone"), el.getAttribute("data-kind")]))).toEqual([
    ["accent", "order"],
    ["gold", "standard"],
    ["blue", "cross"],
  ]);
  await expect(notes.locator(".md-gr-note-no")).toHaveText(["01", "02", "03"]);
  await expect(notes.locator(".md-gr-note-key")).toHaveText(NOTE_KEYS(locale));
  const glyphs = page.locator(".md-gr-note-glyphs");
  await expect(glyphs.locator("b")).toHaveText(["O", "M"]);
  await expect(glyphs.locator("i")).toHaveText([ui(locale, "knowledge.gr-glyph-lon"), ui(locale, "knowledge.gr-glyph-lat")]);
  await expect(glyphs).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-gr-note-standard b")).toHaveText("4");
  await expect(page.locator(".md-gr-note-standard i")).toHaveText(ui(locale, "knowledge.gr-bits-unit"));
  await expect(page.locator(".md-gr-note-standard span")).toHaveText("OM89");
  await expect(page.locator(".md-gr-note-cross b")).toHaveText("↔");
  await expect(page.locator(".md-gr-note-cross span")).toHaveText(["/grid-map", "/tools"]);
  await expect(notes.locator(".md-gr-note-text")).toHaveText(
    CORE_NOTES.map((note) => coreText(locale, note)),
  );
  const links = page.locator(".md-gr-note-links");
  await expect(links).toHaveCount(1);
  await expect(links.locator("a")).toHaveText([
    ui(locale, "shell.grid-map"),
    ui(locale, "knowledge.gr-link-tools"),
  ]);
  expect(await links.locator("a").evaluateAll((els) => els.map((el) => el.getAttribute("href")))).toEqual([
    "/grid-map",
    "/tools",
  ]);
  await expect(page.locator(".md-gr-note").nth(0).locator(".md-gr-note-links")).toHaveCount(0);
  await expect(page.locator(".md-gr-note").nth(1).locator(".md-gr-note-links")).toHaveCount(0);
  await expect(page.locator(".md-gr-note").nth(2).locator(".md-gr-note-links")).toHaveCount(1);
}

test("现代风网格定位：页头、字位拆解、精度阶梯与三条读法", async ({ page }) => {
  await openGridPage(page);
  await revealAll(page);
  await expectGridCopy(page, "zh");

  // 页头右栏 360px；左文右索引两列，索引顶部与眉标对齐。
  const head = await page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().toJSON();
    return {
      head: rect(".md-page-head"),
      side: rect(".md-gr-head-side"),
      kicker: rect(".md-page-head-kicker"),
      main: rect(".md-gr-head-main"),
      notesGrid: rect(".md-gr-notes-grid"),
      notes: rect("#md-gr-notes"),
    };
  });
  expect(head.side.width).toBeCloseTo(360, 0);
  expect(head.side.right).toBeCloseTo(head.head.right, 0);
  expect(Math.abs(head.side.top - head.kicker.top)).toBeLessThan(1);
  expect(head.main.top).toBeGreaterThan(head.side.top);

  // 三块面板走 ModernPanel 默认正文内距：14px；读法网格按 14px 规则贴到面板内沿。
  const insets = await page.evaluate(() =>
    ["md-gr-chars", "md-gr-ladder", "md-gr-notes"].map((id) => {
      const section = document.getElementById(id)!;
      const body = section.querySelector(".md-panel-body")!;
      const cs = getComputedStyle(body);
      return [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft];
    }),
  );
  expect(insets).toEqual([
    ["14px", "14px", "14px", "14px"],
    ["14px", "14px", "14px", "14px"],
    ["14px", "14px", "14px", "14px"],
  ]);
  expect(await page.locator(".md-gr-notes-grid").evaluate((el) => getComputedStyle(el).marginLeft)).toBe("-14px");
  expect(Math.abs(head.notesGrid.left - head.notes.left)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(head.notesGrid.right - head.notes.right)).toBeLessThanOrEqual(1.5);

  // 无设计板专用面板、类名与签名徽标。
  expect(await page.locator("[class*='s9-']").count()).toBe(0);
  const pageText = (await page.locator(".md-gr-page").textContent()) ?? "";
  for (const forbidden of [
    "STATIC ·",
    "SIG ·",
    "版式状态",
    "数据契约",
    "族级参考",
    "逐字照录",
    "原文顺序",
    "原文未给",
    "路由外壳",
    "设计板",
    "crates/",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  const tones = await page
    .locator(".md-gr-page [data-tone]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(expect.arrayContaining(["blue", "accent", "green", "gold"]));
});

for (const locale of LOCALES) {
  test(`现代风网格定位：${locale} 译文`, async ({ page }) => {
    await openGridPage(page, { locale });
    await revealAll(page);
    await waitCoreText(page, locale);
    await expectGridCopy(page, locale);
    if (locale !== "zh") {
      const text = (await page.locator(".md-gr-page").textContent()) ?? "";
      expect(/\p{Script=Han}/u.test(text), `${locale} 页面残留中文`).toBe(false);
    }
  });

  test(`现代风网格定位：${locale} 各档版式与溢出`, async ({ page }) => {
    await openGridPage(page, { locale });
    await revealAll(page);
    await waitCoreText(page, locale);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (selector: string) => document.querySelector(selector) as HTMLElement;
        const cs = (selector: string) => getComputedStyle(q(selector));
        const cols = (selector: string) => cs(selector).gridTemplateColumns.split(" ").length;
        const rect = (selector: string) => q(selector).getBoundingClientRect();
        const slot = rect(".md-gr-slot");
        const leafSelectors = [
          ".md-gr-scope",
          ".md-gr-scope a",
          ".md-gr-index-head span",
          ".md-gr-index-no",
          ".md-gr-index-bits b",
          ".md-gr-index-bits i",
          ".md-gr-index-en",
          ".md-gr-index-name i",
          ".md-gr-index-prec",
          ".md-gr-plate-head span",
          ".md-gr-slot i",
          ".md-gr-slot b",
          ".md-gr-pair-name b",
          ".md-gr-pair-name i",
          ".md-gr-pair-prec",
          ".md-gr-pair-flag",
          ".md-gr-pair-note",
          ".md-gr-readbar-no",
          ".md-gr-readbar-main",
          ".md-gr-readbar-en",
          ".md-gr-zoom-head span",
          ".md-gr-zoom-factor",
          ".md-gr-zoom-fig figcaption b",
          ".md-gr-zoom-fig figcaption span",
          ".md-gr-zoom-note",
          ".md-gr-level-no",
          ".md-gr-level-bits b",
          ".md-gr-level-bits i",
          ".md-gr-level-head h3",
          ".md-gr-level-en",
          ".md-gr-level-use",
          ".md-gr-level-flag",
          ".md-gr-example",
          ".md-gr-level-precision",
          ".md-gr-note-no",
          ".md-gr-note-key",
          ".md-gr-note-glyphs b",
          ".md-gr-note-glyphs i",
          ".md-gr-note-standard b",
          ".md-gr-note-standard i",
          ".md-gr-note-standard span",
          ".md-gr-note-cross b",
          ".md-gr-note-cross span",
          ".md-gr-note-text",
          ".md-gr-note-links a",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-panel-foot",
        ];
        const leaves = Array.from(
          document.querySelectorAll(leafSelectors.join(", ")),
        ).filter((el) => el.children.length === 0);
        const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-gr-index, .md-gr-index-row, .md-gr-index-bits, .md-gr-plate, .md-gr-code, .md-gr-pair, .md-gr-pair-slots, .md-gr-slot, .md-gr-readbar, .md-gr-readbar-cell, .md-gr-zoom, .md-gr-zoom-fig, .md-gr-zoom-frame, .md-gr-level, .md-gr-level-bits, .md-gr-level-head, .md-gr-note, .md-gr-note-links, .md-domain-tag",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return {
              cls: el.className,
              overflow: Math.max(
                parent.left - box.left - 1,
                box.right - parent.right - 1,
                el.scrollWidth - el.clientWidth,
                el.scrollHeight - el.clientHeight,
              ),
            };
          },
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-gr-head-side").width,
          actions: rect(".md-page-head-actions"),
          main: rect(".md-gr-head-main"),
          codeDir: cs(".md-gr-code").flexDirection,
          pairDisplay: cs(".md-gr-pair").display,
          readbarCols: cols(".md-gr-readbar"),
          readbarGap: cs(".md-gr-readbar").columnGap,
          ladderCols: cols(".md-gr-ladder-body"),
          zoomCols: cols(".md-gr-zoom-grid"),
          levelCols: cols(".md-gr-level"),
          levelSide: cs(".md-gr-level-side").display,
          notesCols: cols(".md-gr-notes-grid"),
          notesGap: cs(".md-gr-notes-grid").columnGap,
          pips: cs(".md-gr-index-row .md-gr-pips").display,
          slotW: slot.width,
          slotH: slot.height,
          panelPads: ["md-gr-chars", "md-gr-ladder", "md-gr-notes"].map((id) => {
            const pad = getComputedStyle(q(`#${id} .md-panel-body`));
            return [pad.paddingTop, pad.paddingRight, pad.paddingBottom, pad.paddingLeft].join(" ");
          }),
          hanCount: han.length,
          minHan: han.length ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize))) : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 盒内裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width >= 720 ? "30px" : width >= 480 ? "26px" : "24px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(360, 0);
        expect(layout.actions.top, `${tag} 索引顶部对齐眉标`).toBeLessThan(layout.main.top);
      } else {
        expect(layout.sideW, `${tag} 索引铺满整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.actions.top, `${tag} 索引在范围说明下方`).toBeGreaterThan(layout.main.bottom);
        expect(Math.round(layout.actions.top - layout.main.bottom), `${tag} 页头栏距`).toBe(14);
      }
      expect(layout.codeDir, tag).toBe(width >= 720 ? "row" : "column");
      expect(layout.pairDisplay, tag).toBe(width >= 720 ? "flex" : "grid");
      expect(layout.readbarCols, tag).toBe(width >= 720 ? 3 : 1);
      expect(layout.readbarGap, `${tag} 读法带列间距`).toBe(width >= 720 ? "1px" : "0px");
      expect(layout.ladderCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.zoomCols, tag).toBe(width >= 1024 ? 2 : width >= 720 ? 4 : 2);
      expect(layout.levelCols, tag).toBe(width >= 720 ? 4 : 3);
      expect(layout.levelSide, tag).toBe(width >= 720 ? "flex" : "none");
      expect(layout.notesCols, tag).toBe(width >= 720 ? 3 : 1);
      expect(layout.notesGap, tag).toBe(width >= 720 ? "1px" : "0px");
      expect(layout.pips, tag).toBe(width >= 480 ? "flex" : "none");
      expect(layout.slotH, `${tag} 字位槽高度`).toBe(width >= 480 ? 74 : 66);
      expect(layout.slotW, `${tag} 字位槽宽度`).toBeLessThanOrEqual(58.5);
      expect(layout.slotW, `${tag} 字位槽宽度下限`).toBeGreaterThanOrEqual(44);
      expect(layout.panelPads, tag).toEqual([
        "14px 14px 14px 14px",
        "14px 14px 14px 14px",
        "14px 14px 14px 14px",
      ]);
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风网格定位：原地切换语言时索引、字位、账簿与读法同步更新", async ({ page }) => {
  await openGridPage(page, { locale: "zh", width: 390, height: 844 });
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expect(page.locator(".md-article-title")).toHaveText(ui(locale, "radio.maidenhead-grid-locator"));
    await expect(page.locator(".md-gr-count")).toHaveText(COUNT(locale));
    await expect(page.locator(".md-gr-scope")).toHaveText(SCOPE(locale));
    await expect(page.locator(".md-gr-index-name i")).toHaveText(LEVEL_NAMES(locale));
    await expect(page.locator(".md-gr-index-prec")).toHaveText(SHORTS(locale));
    await expect(page.locator(".md-gr-pair").nth(0)).toHaveAttribute("aria-label", PAIR_ARIA(locale, 0));
    await expect(page.locator(".md-gr-pair").nth(3)).toHaveAttribute("aria-label", GHOST_ARIA(locale));
    await expect(page.locator(".md-gr-pair-name b")).toHaveText([
      ...LEVEL_NAMES(locale),
    ]);
    await expect(page.locator(".md-gr-level-precision")).toHaveText(
      CORE_LEVELS.map((level) => coreText(locale, level[2])),
    );
    await expect(page.locator(".md-gr-note-text")).toHaveText(
      CORE_NOTES.map((note) => coreText(locale, note)),
    );
    await expect(page.locator(".md-gr-zoom-fig figcaption span")).toHaveText(ZOOM_LABELS(locale));
    await expect(page.locator(".md-gr-zoom-note")).toHaveText(ZOOM_NOTE(locale));
    await expect(page.locator("#md-gr-ladder .md-panel-head-meta")).toHaveText(LADDER_META(locale));
    await expect(page.locator("#md-gr-notes .md-panel-head-meta")).toHaveText(NOTES_META(locale));
    await expect(page.locator("#md-gr-chars .md-panel-foot")).toHaveText(ui(locale, "knowledge.gr-chars-foot"));
    await expect(page.locator(".md-gr-note-key")).toHaveText(NOTE_KEYS(locale));
  };
  await check("zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await check(locale);
  }
});

test("现代风网格定位：首帧挂页头与 01，02 / 03 分批挂载且占位不高于实高", async ({ page }) => {
  await routeKnowledge(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const locale of LOCALES) {
    await page.goto("/");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-gr-page .md-page-head",
        "#md-gr-chars .md-gr-pair",
        "#md-gr-ladder .md-gr-level",
        "#md-gr-notes .md-gr-note",
      ];
      return new Promise<{ batches: number[]; placeholders: number[] }>((resolve) => {
        const seen = markers.map(() => 0);
        let placeholders: number[] = [];
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen[0] === batch) {
            placeholders = Array.from(
              root.querySelectorAll<HTMLElement>(".md-gr-page > [aria-hidden='true']"),
              (el) => el.offsetHeight,
            );
          }
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve({ batches: seen, placeholders });
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/grid";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02 与 03 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 字位拆解应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 精度阶梯不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 三条读法不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await waitCoreText(page, locale);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-gr-ladder", "#md-gr-notes"].map((selector) =>
          Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
        ),
      );
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(heights[index], `${locale} @ ${width} 第 ${index + 2} 块不应低于占位`).toBeGreaterThanOrEqual(
          placeholder,
        );
      }
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
  ["dark", 390, "en"],
] as const) {
  test(`现代风网格定位：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await openGridPage(page, { locale, theme, width, height: 1000 });
    await revealAll(page);
    await waitCoreText(page, locale);
    await waitSettled(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风网格定位：保留旧版页头与两张卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "zh");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/grid");
  await expect(page.getByRole("heading", { name: "Maidenhead 网格定位" })).toBeVisible();
  await expect(page.locator(".md-gr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("网格层级");
  expect(mainText).toContain("位数");
  expect(mainText).toContain("名称示例");
  expect(mainText).toContain("说明要点");
  expect(mainText).toContain("扩展精度");
});
