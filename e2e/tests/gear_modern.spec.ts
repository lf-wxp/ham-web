import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风设备评测与选购（`/gear`，S9 选机决策台 RIG DECISION DESK）。
 *
 * 覆盖：页头 5 组派生计数 / 三类数据口径 / 四步读法 / 范围说明 / 380px 机型矩阵 /
 * 4 项读数 / 01 八张用途卡 / 02 选机台（类别 → 机型 + 对比顺序托盘 → 权重条）/
 * 03 对比台（六轴雷达 + 加权得分 + 三组 12 行对比表 + BEST）/ 04 实测台账 /
 * 05 选购要点；分类 / 机型 / 预设切换、4 台上限、空态、本地实测落库 / 越界 / 半截 /
 * 清空与刷新保留；三语原地切换；三语 × 13 档宽度零溢出与版式断言；Deferred 分批挂载
 * 与占位；深浅色 axe 扫描；像素风旧版冒烟。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other: string };

function loadLocale(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

function loadBody(dir: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadBody(join(__dirname, "../../data/knowledge-i18n/en")),
  es: loadBody(join(__dirname, "../../data/knowledge-i18n/es")),
};

function fill(text: string, args: string[]): string {
  let index = 0;
  return text.replace(/\{\}/g, () => args[index++] ?? "{}");
}

function rawEntry(locale: Locale, key: string): Entry {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return value;
}

function ui(locale: Locale, key: string): string {
  const value = rawEntry(locale, key);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function entryText(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return value;
  return count === 1 ? (value.one ?? value.other) : value.other;
}

function uiCount(locale: Locale, key: string, count: number): string {
  return fill(entryText(locale, key, count), [String(count)]);
}

function uiCountF(locale: Locale, key: string, count: number, args: string[]): string {
  return fill(entryText(locale, key, count), args);
}

/** 计数词条里量词所在的半段（`{} 台` → `台`；`{} rigs` → `rigs`）。 */
function unitText(locale: Locale, key: string, count: number): string {
  const template = entryText(locale, key, count);
  return template.slice(template.indexOf("{}") + 2).trim();
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const COUNTS = { models: 23, categories: 6, picks: 8, tips: 6, rx: 8, max: 4 };
const CHECKED_ON = "2026-10-08";
const REQUIREMENTS = [
  "STATIC LIBRARY",
  "SIG · READ",
  "LOCAL ONLY",
  "逐字照录",
  "原文顺序",
  "呈现派生",
  "取自 core",
  "gear::",
  "crates/",
  "数据契约",
  "版式状态",
  "族级参考",
  "不新增",
  "gear-measurements",
  "localStorage",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.gear-count-models", COUNTS.models),
    uiCount(locale, "knowledge.gear-count-categories", COUNTS.categories),
    uiCount(locale, "knowledge.gear-count-picks", COUNTS.picks),
    uiCount(locale, "knowledge.gear-count-rx", COUNTS.rx),
    uiCount(locale, "knowledge.gear-count-compare", COUNTS.max),
  ].join(" · ");
}

function axisNames(locale: Locale): string[] {
  return [
    ui(locale, "knowledge.axis-imd-narrow"),
    ui(locale, "knowledge.axis-imd-wide"),
    ui(locale, "knowledge.axis-noise-floor"),
    ui(locale, "contest.power"),
    ui(locale, "knowledge.axis-top-band"),
    ui(locale, "radio.modes"),
  ];
}

function radarAria(locale: Locale): string {
  return uiF(locale, "knowledge.gear-radar-aria", [
    "Icom IC-7300 / Yaesu FT-891 / Yaesu FT-710",
    axisNames(locale).join(" / "),
  ]);
}

/** 让本地 / 发布环境都拿到同一份合并后的知识库词典（dev 产物没有它）。 */
async function routeKnowledge(page: Page) {
  await page.route("**/data/knowledge-i18n/*.json", (route) => {
    const lang = route.request().url().endsWith("/es.json") ? "es" : "en";
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(BODY[lang]),
    });
  });
}

async function openGear(page: Page, opts: { locale?: Locale; theme?: "dark" | "light" } = {}) {
  const { locale = "zh", theme = "dark" } = opts;
  await routeKnowledge(page);
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/gear");
  await expect(page.locator(".md-gear-page")).toBeVisible();
  await expect(page.locator(".md-gear-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-gear-after")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-gear-pick")).toHaveCount(8);
  await expect(page.locator(".md-gear-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function settlePage(page: Page) {
  await page.locator("#md-gear-after").scrollIntoViewIfNeeded();
  await settleReveal(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectChrome(page: Page, locale: Locale) {
  const head = page.locator(".md-gear-page > .md-page-head");
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.gear-reviews-buying-guide") }),
  ).toBeVisible();
  await expect(head.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.gear-kicker"));
  await expect(head.locator(".md-gear-title-en")).toHaveText(ui(locale, "knowledge.gear-title-en"));
  await expect(head.locator(".md-gear-count")).toHaveText(countText(locale));
  await expect(head.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.featured-radios-spec-comparison"),
  );
  await expect(head.locator(".md-gear-intro")).toHaveText(ui(locale, "knowledge.gear-intro"));

  const readpath = head.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `01${ui(locale, "knowledge.gear-readpath-picks")}`,
    `02${ui(locale, "knowledge.gear-readpath-select")}`,
    `03${ui(locale, "knowledge.gear-readpath-compare")}`,
    `04${ui(locale, "knowledge.gear-readpath-measure")}`,
  ]);

  const scope = head.locator(".md-gear-scope");
  await expect(scope.locator(".md-gear-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-gear-scope-text")).toHaveText(ui(locale, "knowledge.gear-scope"));

  // 机型矩阵：6 行 × 23 槽、8 个 RX 绿点；槽的 title 说明原表有没有实测。
  const matrix = head.locator(".md-gear-matrix");
  await expect(matrix).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.gear-matrix-aria", ["6", "23"]),
  );
  await expect(matrix.locator(".md-gear-matrix-head span").first()).toHaveText(
    ui(locale, "knowledge.gear-matrix-title"),
  );
  await expect(matrix.locator(".md-gear-matrix-head .md-mono")).toHaveText(
    uiF(locale, "knowledge.gear-matrix-meta", ["23", "6"]),
  );
  const rows = matrix.locator(".md-gear-matrix-row");
  await expect(rows).toHaveCount(6);
  await expect(matrix.locator(".md-gear-matrix-slot")).toHaveCount(23);
  await expect(matrix.locator(".md-gear-matrix-slot[data-rx='1']")).toHaveCount(8);
  await expect(rows.locator(".md-gear-matrix-cat b")).toHaveText(
    [
      "knowledge.gear-short-hf",
      "knowledge.gear-short-portable",
      "knowledge.gear-short-handheld",
      "knowledge.gear-short-mobile",
      "knowledge.ws-scope-sdr",
      "knowledge.gear-short-accessory",
    ].map((key) => ui(locale, key)),
  );
  await expect(rows.locator(".md-gear-matrix-cat span")).toHaveText(["5", "4", "5", "3", "3", "3"]);
  await expect(matrix.locator(".md-gear-matrix-slot").first()).toHaveAttribute(
    "title",
    `Icom IC-7300 · ${ui(locale, "knowledge.gear-matrix-rx")}`,
  );
  const uvSlot = matrix.locator(".md-gear-matrix-slot").filter({ hasText: "UV-5R" });
  await expect(uvSlot).toHaveAttribute(
    "title",
    `Baofeng UV-5R · ${ui(locale, "knowledge.gear-matrix-norx")}`,
  );
  await expect(uvSlot).not.toHaveAttribute("data-rx", "1");
  await expect(matrix.locator(".md-gear-matrix-note")).toHaveText(
    uiF(locale, "knowledge.gear-matrix-note", ["8"]),
  );

  // 4 项读数。
  const band = page.locator(".md-gear-page > .md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.nth(0).locator(".md-readout-band-value b")).toHaveText("23");
  await expect(cells.nth(0).locator(".md-readout-band-value span")).toHaveText(
    ui(locale, "knowledge.rvw-unit-rig"),
  );
  await expect(cells.nth(0)).toContainText(ui(locale, "knowledge.gear-readout-models"));
  await expect(cells.nth(0)).toContainText(
    uiF(locale, "knowledge.gear-readout-models-sub", ["6", "5 / 4 / 5 / 3 / 3 / 3"]),
  );
  await expect(cells.nth(1).locator(".md-readout-band-value b")).toHaveText("8");
  await expect(cells.nth(1).locator(".md-readout-band-value span")).toHaveText(
    unitText(locale, "exam.formula-item-count", 8),
  );
  await expect(cells.nth(1)).toContainText(ui(locale, "knowledge.recommendations-by-use"));
  await expect(cells.nth(1)).toContainText(ui(locale, "knowledge.gear-readout-picks-sub"));
  await expect(cells.nth(2).locator(".md-readout-band-value b")).toHaveText("8");
  await expect(cells.nth(2)).toContainText(ui(locale, "knowledge.gear-readout-rx"));
  await expect(cells.nth(2)).toContainText(uiF(locale, "knowledge.gear-readout-rx-sub", ["8"]));
  await expect(cells.nth(3).locator(".md-readout-band-value b")).toHaveText("4");
  await expect(cells.nth(3)).toContainText(ui(locale, "knowledge.gear-readout-limit"));
  await expect(cells.nth(3)).toContainText(
    uiF(locale, "knowledge.gear-readout-limit-sub", ["4"]),
  );

  // 01 按用途推荐。
  const picks = page.locator("#md-gear-picks");
  await expect(picks.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.gear-picks-title"),
  );
  await expect(picks.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.gear-picks-meta", ["8"]),
  );
  await expect(picks.locator(".md-gear-intro-p")).toHaveText(
    uiF(locale, "knowledge.gear-picks-intro", ["8"]),
  );
  const cards = picks.locator(".md-gear-pick");
  await expect(cards).toHaveCount(8);
  await expect(cards.locator(".md-gear-pick-no")).toHaveText(
    ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"],
  );
  await expect(cards.first().locator(".md-gear-pick-count")).toHaveText(
    uiCountF(locale, "knowledge.gear-count-models", 2, ["2"]),
  );
  await expect(cards.first().locator(".md-gear-pick-use")).toHaveText(
    body(locale, "新手入门（基地台）"),
  );
  await expect(cards.first().locator(".md-gear-pick-models span")).toHaveText([
    "Icom IC-7300",
    "Yaesu FT-710",
  ]);
  await expect(cards.first().locator(".md-gear-pick-why")).toContainText(ui(locale, "knowledge.why"));
  await expect(cards.first().locator(".md-gear-pick-why")).toContainText(
    body(locale, "内置频谱、100W 级、教程与资料多，上手最快。"),
  );
  // `V3/V4` 中间没有空格，不拆成两个 chip。
  await expect(cards.nth(6).locator(".md-gear-pick-models span")).toHaveText([
    "RTL-SDR Blog V3/V4",
    "Airspy HF+ Discovery",
  ]);

  // 02 选机台：A 类别 → B 机型 + 托盘 → C 预设 + 权重条。
  const select = page.locator("#md-gear-select");
  await expect(select.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.gear-select-title"),
  );
  await expect(select.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.gear-select-meta", ["6", "4", "4"]),
  );
  await expect(select.locator(".md-gear-intro-p")).toHaveText(
    uiF(locale, "knowledge.gear-select-intro", ["4"]),
  );
  const steps = select.locator(".md-gear-step-head");
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0).locator("span")).toHaveText(ui(locale, "knowledge.equipment-type"));
  await expect(steps.nth(0).locator("i")).toHaveText(
    uiF(locale, "knowledge.gear-step-category-meta", ["6"]),
  );
  await expect(steps.nth(1).locator("span")).toHaveText(ui(locale, "knowledge.gear-step-models"));
  await expect(steps.nth(1).locator("i")).toHaveText(
    uiF(locale, "knowledge.gear-step-models-meta", [
      ui(locale, "knowledge.gear-category-hf"),
      "3",
      "4",
    ]),
  );
  await expect(steps.nth(2).locator("span")).toHaveText(ui(locale, "knowledge.weigh-by-use"));
  await expect(steps.nth(2).locator("i")).toHaveText(
    uiF(locale, "knowledge.gear-step-presets-meta", [ui(locale, "knowledge.preset-dx"), "6"]),
  );
  const cats = select.locator(".md-gear-cat");
  await expect(cats).toHaveCount(6);
  await expect(cats.locator(".md-gear-cat-name")).toHaveText(
    [
      "knowledge.gear-category-hf",
      "knowledge.gear-category-portable",
      "knowledge.gear-category-handheld",
      "knowledge.gear-category-mobile",
      "knowledge.gear-category-sdr",
      "knowledge.gear-category-accessory",
    ].map((key) => ui(locale, key)),
  );
  await expect(cats.locator(".md-gear-cat-count")).toHaveText(["5", "4", "5", "3", "3", "3"]);
  await expect(cats.first()).toHaveAttribute("aria-pressed", "true");
  await expect(cats.nth(1)).toHaveAttribute("aria-pressed", "false");
  const tiles = select.locator(".md-gear-model");
  await expect(tiles).toHaveCount(5);
  await expect(tiles.locator(".md-gear-model-name")).toHaveText([
    "IC-7300",
    "FT-891",
    "FT-710",
    "IC-7610",
    "FTdx10",
  ]);
  await expect(tiles.first()).toHaveAttribute("aria-pressed", "true");
  await expect(tiles.first()).toHaveAttribute("data-selected", "1");
  await expect(tiles.first()).toHaveAttribute("data-series", "0");
  await expect(tiles.first()).toContainText(
    uiF(locale, "knowledge.gear-model-state-selected", ["1"]),
  );
  await expect(tiles.first().locator(".md-gear-model-brand")).toHaveText("Icom");
  await expect(tiles.first().locator(".md-gear-model-meta i").first()).toHaveText(
    body(locale, "中端"),
  );
  await expect(tiles.first().locator(".md-gear-model-rx")).toHaveText("RX");
  await expect(tiles.nth(3).locator(".md-gear-model-order")).toHaveText("+");
  await expect(tiles.nth(3)).toContainText(ui(locale, "knowledge.gear-model-state-unselected"));
  const tray = select.locator(".md-gear-tray");
  await expect(tray).toHaveAttribute("aria-label", ui(locale, "knowledge.gear-tray-aria"));
  await expect(tray.locator(".md-gear-tray-label")).toHaveText(
    ui(locale, "knowledge.gear-tray-label"),
  );
  await expect(tray.locator(".md-gear-tray-slot")).toHaveText([
    "Icom IC-7300S1",
    "Yaesu FT-891S2",
    "Yaesu FT-710S3",
  ]);
  await expect(tray.locator(".md-gear-tray-count")).toHaveText("3 / 4");
  const presets = select.locator(".md-gear-preset");
  await expect(presets).toHaveCount(4);
  await expect(presets.locator(".md-gear-preset-name")).toHaveText(
    [
      "knowledge.preset-dx",
      "knowledge.preset-contest",
      "knowledge.preset-field",
      "knowledge.preset-satellite",
    ].map((key) => ui(locale, key)),
  );
  await expect(presets.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(presets.locator(".md-gear-preset-hint")).toHaveText(
    [
      "knowledge.gear-preset-dx-hint",
      "knowledge.gear-preset-contest-hint",
      "knowledge.gear-preset-field-hint",
      "knowledge.gear-preset-satellite-hint",
    ].map((key) => ui(locale, key)),
  );
  await expect(presets.locator(".md-gear-preset-axes")).toHaveText([
    uiF(locale, "knowledge.gear-preset-axes", ["6"]),
    uiF(locale, "knowledge.gear-preset-axes", ["4"]),
    uiF(locale, "knowledge.gear-preset-axes", ["4"]),
    uiF(locale, "knowledge.gear-preset-axes", ["4"]),
  ]);
  const weights = select.locator(".md-gear-weight");
  await expect(weights).toHaveCount(6);
  await expect(weights.locator(".md-gear-weight-name")).toHaveText(
    [
      "knowledge.axis-imd-narrow",
      "knowledge.axis-imd-wide",
      "knowledge.axis-noise-floor",
      "contest.power",
      "knowledge.axis-top-band",
      "radio.modes",
    ].map((key) => ui(locale, key)),
  );
  await expect(weights.locator(".md-gear-weight-val")).toHaveText([
    "35%",
    "10%",
    "35%",
    "5%",
    "10%",
    "5%",
  ]);
  await expect(weights.first()).toHaveAttribute("data-on", "1");
  await expect(select.locator(".md-gear-weights")).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.gear-weights-aria", [ui(locale, "knowledge.preset-dx")]),
  );

  // 03 对比台：六轴雷达 + 加权得分 + 三组 12 行表。
  const compare = page.locator("#md-gear-compare");
  await expect(compare.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.gear-compare-title"),
  );
  await expect(compare.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.gear-compare-meta", ["3", ui(locale, "knowledge.preset-dx")]),
  );
  await expect(compare.locator(".md-gear-intro-p")).toHaveText(
    uiF(locale, "knowledge.gear-compare-intro", [
      "60",
      "115",
      "−140",
      "−100",
      "5",
      "150",
      "28",
      "2500",
      "1",
      "8",
    ]),
  );
  const radar = compare.locator(".md-gear-radar");
  await expect(radar.locator(".md-gear-subhead b")).toHaveText(ui(locale, "knowledge.radar-title"));
  await expect(radar.locator(".md-gear-subhead span")).toHaveText(
    ui(locale, "knowledge.gear-radar-sub"),
  );
  const svg = radar.locator("svg.md-gear-radar-svg");
  await expect(svg).toHaveAttribute("role", "img");
  await expect(svg).toHaveAttribute("aria-label", radarAria(locale));
  await expect(svg.locator(".md-gear-radar-ring")).toHaveCount(4);
  await expect(svg.locator(".md-gear-radar-spoke")).toHaveCount(6);
  await expect(svg.locator(".md-gear-radar-poly")).toHaveCount(3);
  await expect(svg.locator(".md-gear-radar-dash")).toHaveCount(0);
  await expect(svg.locator(".md-gear-radar-label")).toHaveText(axisNames(locale));
  // 视口按轴名实宽撑开（不写死 440×400），六个轴名都在图内。
  const viewBox = (await svg.getAttribute("viewBox"))!.split(" ").map(Number);
  expect(viewBox).toHaveLength(4);
  expect(viewBox[2]).toBeGreaterThan(2.4);
  expect(viewBox[3]).toBeGreaterThan(2.0);
  const legend = radar.locator(".md-gear-legend");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.gear-radar-legend-aria"));
  await expect(legend.locator("li")).toHaveCount(4);
  await expect(legend.locator("li").nth(0)).toContainText("Icom IC-7300");
  await expect(legend.locator("li").nth(0)).toContainText(ui(locale, "knowledge.gear-legend-solid"));
  await expect(legend.locator("li").nth(3)).toContainText(ui(locale, "knowledge.gear-legend-own"));
  await expect(legend.locator("li").nth(3)).toContainText(
    ui(locale, "knowledge.gear-legend-own-note"),
  );
  const scores = compare.locator(".md-gear-scores");
  await expect(scores.locator(".md-gear-subhead b")).toHaveText(
    ui(locale, "knowledge.weighted-score"),
  );
  await expect(scores.locator(".md-gear-subhead span")).toHaveText(
    `${ui(locale, "knowledge.preset-dx")} · 0–100`,
  );
  await expect(scores.locator(".md-gear-score")).toHaveCount(3);
  await expect(scores.locator(".md-gear-score-name b")).toHaveText([
    "Icom IC-7300",
    "Yaesu FT-891",
    "Yaesu FT-710",
  ]);
  // 默认 HF 三机 + 追稀有台：71 / 53 / 74（由 gear_score 现场计算）。
  await expect(scores.locator(".md-gear-score-val")).toHaveText(["71", "53", "74"]);
  await expect(scores.locator(".md-gear-score-tag")).toHaveCount(0);
  await expect(scores.locator(".md-gear-score-meta").first()).toContainText(
    ui(locale, "knowledge.gear-score-nomissing"),
  );
  await expect(scores.locator(".md-gear-score-meta").first()).toContainText(
    uiF(locale, "knowledge.gear-score-used", ["6"]),
  );
  await expect(scores.locator(".md-gear-score-foot")).toHaveText(
    ui(locale, "knowledge.gear-score-formula"),
  );

  const table = compare.getByRole("table", { name: ui(locale, "knowledge.gear-table-aria") });
  await expect(table).toBeVisible();
  await expect(table.locator("thead th")).toHaveCount(4);
  await expect(table.locator("thead th").nth(0)).toHaveText(ui(locale, "knowledge.specs"));
  await expect(table.locator("thead th").nth(1)).toContainText("Icom");
  await expect(table.locator("thead th").nth(1)).toContainText("IC-7300");
  await expect(table.locator("thead th .md-gear-dot")).toHaveCount(3);
  await expect(table.locator("tbody tr")).toHaveCount(15);
  await expect(table.locator("tbody tr.md-gear-group th")).toHaveText([
    ui(locale, "knowledge.gear-group-library"),
    ui(locale, "knowledge.gear-group-rx"),
    ui(locale, "knowledge.gear-group-verdict"),
  ]);
  await expect(table.locator("tbody th[scope='row']")).toHaveCount(12);
  await expect(table.locator("td.md-gear-best")).toHaveCount(4);
  const imdRow = table
    .locator("tbody tr")
    .filter({ hasText: ui(locale, "knowledge.rx-imd-narrow") });
  await expect(imdRow.locator("td.md-gear-best")).toHaveCount(1);
  await expect(imdRow.locator("td.md-gear-best")).toContainText("107 dB（2 kHz）");
  await expect(imdRow.locator("td.md-gear-best .md-gear-best-tag")).toHaveText(
    ui(locale, "knowledge.gear-best-tag"),
  );
  await expect(
    table.locator("tbody tr").filter({ hasText: ui(locale, "knowledge.rx-noise-floor") }),
  ).toContainText("−133 dBm");

  const notes = compare.locator(".md-gear-tablenotes");
  await expect(notes.locator("p")).toHaveCount(3);
  await expect(notes.locator("p").nth(0)).toHaveText(
    ui(locale, "knowledge.this-table-compiles-objective"),
  );
  await expect(notes.locator("a").first()).toHaveAttribute("href", "/rig-reviews");
  await expect(notes.locator("a").first()).toHaveText(ui(locale, "knowledge.rig-reviews"));
  await expect(notes).toContainText("Rob Sherwood (NC0B), Receiver Test Data");
  await expect(notes).toContainText(CHECKED_ON);
  await expect(notes.locator("a").last()).toHaveAttribute("href", "http://sherweng.com/table.html");
  await expect(compare.locator(".md-gear-tablehint")).toContainText(
    ui(locale, "knowledge.gear-table-hint-label"),
  );
  await expect(compare.locator(".md-gear-tablehint")).toContainText(
    uiF(locale, "knowledge.gear-table-hint", ["3"]),
  );

  // 04 实测台账。
  const measure = page.locator("#md-gear-measure");
  await expect(measure.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.gear-measure-title"),
  );
  await expect(measure.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.gear-measure-meta", ["4", "3"]),
  );
  await expect(measure.locator(".md-gear-intro-p")).toHaveText(
    ui(locale, "knowledge.gear-measure-intro"),
  );
  const ledger = measure.locator(".md-gear-ledger");
  await expect(ledger).toHaveAttribute("role", "table");
  await expect(ledger).toHaveAttribute("aria-label", ui(locale, "knowledge.gear-ledger-aria"));
  await expect(ledger.locator(".md-gear-ledger-head [role='columnheader']")).toHaveCount(6);
  await expect(ledger.locator(".md-gear-ledger-row")).toHaveCount(3);
  await expect(ledger.locator(".md-gear-ledger-date")).toHaveText(
    [0, 1, 2].map(() => uiF(locale, "knowledge.measured-on", ["—"])),
  );
  await expect(ledger.locator("input.md-gear-input")).toHaveCount(12);
  // 有基准的两项（噪声底 / RMDR）标「叠加」，另两项只作「仅记录」。
  await expect(ledger.locator(".md-gear-field-baseline")).toHaveCount(6);
  await expect(ledger.locator(".md-gear-field-baseline .md-field-extra").first()).toContainText(
    ui(locale, "knowledge.gear-badge-baseline"),
  );
  await expect(ledger.locator(".md-gear-field").first().locator(".md-field-extra")).toContainText(
    ui(locale, "knowledge.gear-badge-record"),
  );
  await expect(
    measure.getByRole("textbox", {
      name: `Yaesu FT-710 ${ui(locale, "knowledge.rx-noise-floor")}`,
    }),
  ).toBeVisible();
  await expect(
    measure.getByRole("textbox", {
      name: `Yaesu FT-710 ${ui(locale, "knowledge.measure-rmdr")}`,
    }),
  ).toBeVisible();
  const conditions = measure.locator(".md-gear-conditions li");
  await expect(conditions).toHaveCount(4);
  await expect(conditions.locator("b")).toHaveText([
    ui(locale, "knowledge.measure-current"),
    ui(locale, "knowledge.rx-noise-floor"),
    ui(locale, "knowledge.measure-rmdr"),
    ui(locale, "knowledge.measure-phase-noise"),
  ]);
  await expect(conditions.locator("span")).toHaveText([
    ui(locale, "knowledge.measure-current-how"),
    ui(locale, "knowledge.measure-noise-floor-how"),
    ui(locale, "knowledge.measure-rmdr-how"),
    ui(locale, "knowledge.measure-phase-noise-how"),
  ]);
  await expect(measure.locator(".md-gear-measure-notes li")).toHaveText([
    ui(locale, "knowledge.gear-measure-note-nodash"),
    ui(locale, "knowledge.gear-measure-note-typing"),
    ui(locale, "knowledge.gear-measure-note-clear"),
  ]);

  // 05 选购要点。
  const after = page.locator("#md-gear-after");
  await expect(after.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.gear-after-title"),
  );
  await expect(after.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "exam.formula-item-count", ["6"]),
  );
  await expect(after.locator(".md-gear-tip")).toHaveCount(6);
  await expect(after.locator(".md-gear-tip-no")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  await expect(after.locator(".md-gear-tip p").first()).toHaveText(
    body(locale, "先定用途与预算，再看参数：基地台、车载、便携、QRP 是完全不同的取舍。"),
  );

  // 设计期说明文字不进产品页。
  const text = await page.locator(".md-gear-page").innerText();
  for (const forbidden of REQUIREMENTS) {
    expect(text, `设计期说明「${forbidden}」不应出现在产品页`).not.toContain(forbidden);
  }
}

test("现代风设备评测与选购：页头机型矩阵、4 项读数、八张用途卡、选机台、对比台、实测台账与要点", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGear(page, { locale: "zh" });
  await settlePage(page);
  await expectChrome(page, "zh");

  // 默认状态：HF 三机 + 追稀有台；雷达三条实线、表头三列。
  await expect(page.locator(".md-gear-radar-poly")).toHaveCount(3);
  await expect(page.locator(".md-gear-scores .md-gear-score-val")).toHaveText(["71", "53", "74"]);
  await expect(page.locator(".md-gear-tray-count")).toHaveText("3 / 4");
});

test("现代风设备评测与选购：类别 / 机型 / 预设、4 台上限、空态与本地实测台账", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGear(page, { locale: "zh" });
  await settlePage(page);

  const select = page.locator("#md-gear-select");
  const compare = page.locator("#md-gear-compare");
  const measure = page.locator("#md-gear-measure");

  // 切到手持：选中集重置为前 3 台，三项都没有原表实测。
  await select.locator(".md-gear-cat").filter({ hasText: "手持对讲机" }).click();
  await expect(select.locator(".md-gear-model-name")).toHaveText([
    "UV-5R",
    "FT-60R",
    "FT-5DR",
    "AT-D878UV II",
    "ID-52A",
  ]);
  await expect(select.locator(".md-gear-tray-slot")).toHaveText([
    "Baofeng UV-5RS1",
    "Yaesu FT-60RS2",
    "Yaesu FT-5DRS3",
  ]);
  await expect(select.locator(".md-gear-step-head").nth(1).locator("i")).toHaveText(
    "手持对讲机 · 已选 3 / 4",
  );

  // 切到竞赛强台：三台都只剩功率一条轴 → 依据不足，不给分。
  await select.locator(".md-gear-preset").filter({ hasText: "竞赛强台" }).click();
  await expect(compare.locator(".md-gear-score")).toHaveCount(3);
  await expect(compare.locator(".md-gear-score-tag")).toHaveText([
    "依据不足",
    "依据不足",
    "依据不足",
  ]);
  await expect(compare.locator(".md-gear-score-val")).toHaveText(["—", "—", "—"]);
  await expect(compare.locator(".md-gear-score-hint").first()).toHaveText(
    "该用途要看的指标里，这台有数据的不足两条 —— 只列依据，不给分数。",
  );
  await expect(compare.locator(".md-gear-score-meta").first()).toContainText(
    "缺：窄间隔 · 宽间隔 · 噪声底",
  );
  await expect(compare.locator(".md-gear-score-meta").first()).toContainText("1 轴计入");
  const table = compare.getByRole("table", { name: "参数对比表" });
  await expect(table.locator("tbody tr").filter({ hasText: "接收机噪声底" })).toContainText(
    "未收录",
  );
  await expect(table.locator("tbody tr").filter({ hasText: "实测时间" })).toContainText("未收录");
  await expect(table.locator("tbody tr").filter({ hasText: "加权得分（按用途）" })).toContainText(
    "依据不足",
  );
  await expect(table.locator("td.md-gear-best")).toHaveCount(0);
  await expect(select.locator(".md-gear-weight[data-on='0']")).toHaveCount(2);
  await expect(select.locator(".md-gear-weight[data-on='0'] .md-gear-weight-val")).toHaveText([
    "—",
    "—",
  ]);

  // 回到 HF：类别名带空格也能点中；默认前 3 台。
  await select.locator(".md-gear-cat").filter({ hasText: "HF / 全段收发信机" }).click();
  await expect(select.locator(".md-gear-tray-count")).toHaveText("3 / 4");

  // 选满 4 台后再点第 5 台：不加入，顶层错误提示；取消一台后后面的序号前移。
  await select.locator(".md-gear-model").filter({ hasText: "IC-7610" }).click();
  await expect(select.locator(".md-gear-tray-count")).toHaveText("4 / 4");
  await expect(select.locator(".md-gear-tray-slot")).toHaveText([
    "Icom IC-7300S1",
    "Yaesu FT-891S2",
    "Yaesu FT-710S3",
    "Icom IC-7610S4",
  ]);
  await select.locator(".md-gear-model").filter({ hasText: "FTdx10" }).click();
  await expect(page.getByText("最多同时对比 4 台，请先取消一台。")).toBeVisible();
  await expect(select.locator(".md-gear-tray-count")).toHaveText("4 / 4");
  await expect(compare.getByRole("table", { name: "参数对比表" }).locator("thead th")).toHaveCount(
    5,
  );
  await select.locator(".md-gear-model").filter({ hasText: "IC-7300" }).click();
  await expect(select.locator(".md-gear-tray-slot")).toHaveText([
    "Yaesu FT-891S1",
    "Yaesu FT-710S2",
    "Icom IC-7610S3",
  ]);
  await expect(select.locator(".md-gear-model").filter({ hasText: "IC-7610" })).toHaveAttribute(
    "data-series",
    "2",
  );
  // 列序 = 对比顺序：表头第一列是 FT-891。
  const table2 = compare.getByRole("table", { name: "参数对比表" });
  await expect(table2.locator("thead th").nth(1)).toContainText("FT-891");

  // 一台都不选：对比台显示空态，04 实测台收起台账并给空态提示，类别与预设仍可操作。
  for (const name of ["FT-891", "FT-710", "IC-7610"]) {
    await select.locator(".md-gear-model").filter({ hasText: name }).click();
  }
  await expect(compare.locator(".md-gear-empty")).toHaveText("请至少选择一台机型进行对比。");
  await expect(compare.getByRole("table")).toHaveCount(0);
  await expect(compare.locator(".md-gear-radar")).toHaveCount(0);
  await expect(measure.locator(".md-gear-ledger")).toHaveCount(0);
  await expect(measure.locator(".md-gear-empty")).toHaveText(
    ui("zh", "knowledge.gear-measure-empty"),
  );
  await expect(measure.locator(".md-panel-head-meta")).toHaveText(
    uiF("zh", "knowledge.gear-measure-meta-empty", ["4"]),
  );
  await expect(measure.locator(".md-gear-conditions")).toBeVisible();
  await select.locator(".md-gear-preset").filter({ hasText: "追稀有台" }).click();
  await expect(compare.locator(".md-gear-empty")).toBeVisible();
  await select.locator(".md-gear-cat").filter({ hasText: "HF / 全段收发信机" }).click();
  await expect(compare.locator(".md-gear-empty")).toHaveCount(0);
  await expect(measure.locator(".md-gear-ledger-row")).toHaveCount(3);
  await expect(measure.locator(".md-gear-empty")).toHaveCount(0);

  // 本地实测：FT-710 录 RMDR 62 → 虚线叠加 + 打分改用 + 表格替换 + 日期写入。
  const rmdr = measure.getByRole("textbox", {
    name: "Yaesu FT-710 2 kHz 间隔动态范围（RMDR）",
  });
  await rmdr.pressSequentially("62");
  await expect(rmdr).toHaveValue("62");
  const readStorage = () =>
    page.evaluate(() => window.localStorage.getItem("gear-measurements") ?? "");
  expect(await readStorage()).toContain('"rmdr_db":62');
  await expect(compare.locator(".md-gear-radar-poly")).toHaveCount(4);
  await expect(compare.locator(".md-gear-radar-dash")).toHaveCount(1);
  await expect(compare.locator(".md-gear-score").nth(2)).toContainText("含你的实测值");
  await expect(
    compare
      .getByRole("table", { name: "参数对比表" })
      .locator("tbody tr")
      .filter({ hasText: "窄间隔（2–3 kHz）三阶互调动态范围" }),
  ).toContainText("62 dB（2 kHz）");
  await expect(measure.locator(".md-gear-ledger-row").nth(2).locator(".md-gear-ledger-date")).toHaveText(
    /录入于 \d{4}-\d{2}-\d{2}/,
  );

  // 刷新后本地实测还在。
  await page.reload();
  await expect(page.locator("#md-gear-after")).toHaveCount(1, { timeout: 15_000 });
  await waitSettled(page);
  await expect(
    page
      .locator("#md-gear-measure")
      .getByRole("textbox", { name: "Yaesu FT-710 2 kHz 间隔动态范围（RMDR）" }),
  ).toHaveValue("62");
  await expect(page.locator(".md-gear-radar-dash")).toHaveCount(1);

  // 越界：留在输入框里、aria-invalid、明确说未保存、存储不改。
  const noise = page
    .locator("#md-gear-measure")
    .getByRole("textbox", { name: "Yaesu FT-710 接收机噪声底" });
  await noise.fill("-200");
  await expect(noise).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("请填 -150–-80 之间的数值，未保存")).toBeVisible();
  expect(await readStorage()).toContain('"noise_floor_dbm":null');

  // 半截输入与负数逐字符输入：不丢字，合法后落库并清除错误态。
  await noise.fill("");
  await noise.pressSequentially("-126.5");
  await expect(noise).toHaveValue("-126.5");
  expect(await readStorage()).toContain('"noise_floor_dbm":-126.5');
  await expect(noise).not.toHaveAttribute("aria-invalid", "true");

  // 清空：四项清空、日期归 —、虚线消失、这条记录删掉。
  await page.getByRole("button", { name: "Yaesu FT-710 清除" }).click();
  await expect(
    page
      .locator("#md-gear-measure")
      .getByRole("textbox", { name: "Yaesu FT-710 2 kHz 间隔动态范围（RMDR）" }),
  ).toHaveValue("");
  await expect(noise).toHaveValue("");
  await expect(page.locator(".md-gear-radar-dash")).toHaveCount(0);
  await expect(
    page.locator("#md-gear-measure .md-gear-ledger-row").nth(2).locator(".md-gear-ledger-date"),
  ).toHaveText("录入于 —");
  expect(await readStorage()).not.toContain("ft-710");
});

test("现代风设备评测与选购：原地切换语言时页头、矩阵、读数、面板与译文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGear(page, { locale: "zh" });
  await settlePage(page);
  await expectChrome(page, "zh");

  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectChrome(page, locale);
    await expect(page.locator(".md-gear-pick-use").first()).toHaveText(
      body(locale, "新手入门（基地台）"),
    );
    await expect(page.locator(".md-gear-tip p").first()).toHaveText(
      body(locale, "先定用途与预算，再看参数：基地台、车载、便携、QRP 是完全不同的取舍。"),
    );
  }
});

test("现代风设备评测与选购：首帧挂页头 / 读数 / 01，02–05 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/countdown");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const { batches, placeholders } = await page.evaluate(() => {
    const root = document.getElementById("route-content")!;
    const markers = [
      ".md-gear-page .md-page-head",
      ".md-gear-page > .md-readout-band",
      "#md-gear-picks",
      "#md-gear-select",
      "#md-gear-compare",
      "#md-gear-measure",
      "#md-gear-after",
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
            root.querySelectorAll<HTMLElement>(".md-gear-page > [aria-hidden='true']"),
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
      link.href = "/gear";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  // 首帧占位：02 32rem = 512px，03 78rem = 1248px，04 32rem = 512px，05 17rem = 272px
  // （三语 × 九档实测下限 528 / 1262 / 524 / 276px）。
  expect(placeholders).toEqual([512, 1248, 512, 272]);
  expect(batches).not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 建议与页头同步出现").toEqual([batches[0], batches[0]]);
  for (const index of [3, 4, 5, 6]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  await expect(page.locator("#md-gear-after")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-gear-select", "#md-gear-compare", "#md-gear-measure", "#md-gear-after"].map((selector) =>
        Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
      ),
    );
    for (const [index, height] of heights.entries()) {
      expect(height, `@ ${width} 第 ${index + 1} 块挂载后不应低于占位`).toBeGreaterThanOrEqual(
        placeholders[index],
      );
    }
  }
});

const WIDTHS = [1440, 1280, 1024, 1023, 900, 899, 720, 719, 640, 480, 390, 360, 320];

for (const locale of LOCALES) {
  test(`现代风设备评测与选购：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openGear(page, { locale });
    await settlePage(page);
    await expectChrome(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const header = rect(".md-gear-page .md-page-head");
        const side = rect(".md-gear-head-side");
        const hanLeaves = Array.from(
          document.querySelectorAll<HTMLElement>(".md-gear-page *"),
          (el) => {
            // SVG 文字的字号是 viewBox 用户单位（雷达轴名 0.09），不是屏幕像素。
            if (el instanceof SVGElement) return null;
            if (el.children.length > 0) return null;
            const own = [...el.childNodes]
              .filter((n) => n.nodeType === Node.TEXT_NODE)
              .map((n) => n.textContent ?? "")
              .join("")
              .trim();
            if (!own || !/\p{Script=Han}/u.test(own)) return null;
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") return null;
            return Number.parseFloat(style.fontSize);
          },
        ).filter((size): size is number => size !== null);
        const tablewrap = q(".md-gear-tablewrap");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          readoutCols: cols(".md-gear-page > .md-readout-band"),
          readoutSize: cs(".md-gear-page .md-readout-band[data-layout='measured'] b").fontSize,
          picksCols: cols(".md-gear-picks-grid"),
          catCols: cols(".md-gear-cats"),
          modelCols: cols(".md-gear-models"),
          presetCols: cols(".md-gear-presets"),
          weightCols: cols(".md-gear-weights"),
          compareCols: cols(".md-gear-compare-top"),
          ledgerHead: cs(".md-gear-ledger-head").display,
          ledgerCols: cols(".md-gear-ledger-row"),
          tablewrapOverflow: tablewrap.scrollWidth - tablewrap.clientWidth,
          stickyFirst:
            getComputedStyle(q(".md-gear-table thead th"), null).position,
          hintDisplay: cs(".md-gear-tablehint").display,
          sideWidth: Math.round(side.width),
          headerWidth: Math.round(header.width),
          sideTop: Math.round(side.top),
          bodyPad: [
            cs("#md-gear-picks .md-panel-body").padding,
            cs("#md-gear-select .md-panel-body").padding,
          ],
          internalPad: [cs(".md-gear-intro-p").padding, cs(".md-gear-picks-grid").padding],
          minHanLeaf: hanLeaves.length ? Math.min(...hanLeaves) : 0,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 无横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.picksCols, `${tag} 用途卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.catCols, `${tag} 类别列数`).toBe(
        width >= 1024 ? 6 : width >= 720 ? 3 : width >= 480 ? 2 : 1,
      );
      expect(layout.modelCols, `${tag} 机型列数`).toBe(
        width >= 1024 ? 5 : width >= 720 ? 2 : 1,
      );
      expect(layout.presetCols, `${tag} 预设列数`).toBe(
        width >= 1024 ? 4 : width >= 480 ? 2 : 1,
      );
      expect(layout.weightCols, `${tag} 权重条列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.compareCols, `${tag} 对比台列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.ledgerHead, `${tag} 台账表头`).toBe(width < 1024 ? "none" : "grid");
      expect(layout.ledgerCols, `${tag} 台账列数`).toBe(width >= 1024 ? 6 : 2);
      if (width < 720) {
        expect(layout.stickyFirst, `${tag} 窄屏表首列固定`).toBe("sticky");
        expect(layout.hintDisplay, `${tag} 窄屏出现 SWIPE 提示`).toBe("flex");
        if (width <= 480) {
          expect(layout.tablewrapOverflow, `${tag} 表格只在自身框内横滚`).toBeGreaterThan(0);
        }
      } else {
        expect(layout.stickyFirst, `${tag} 桌面表首列不吸边`).not.toBe("sticky");
        expect(layout.hintDisplay, `${tag} 桌面隐藏 SWIPE 提示`).toBe("none");
      }
      if (width >= 1024) {
        expect(layout.sideWidth, `${tag} 机型矩阵 380px`).toBe(380);
      } else {
        expect(layout.sideWidth, `${tag} 矩阵铺满整宽`).toBeGreaterThanOrEqual(260);
        expect(
          Math.abs(layout.sideWidth - layout.headerWidth),
          `${tag} 矩阵与页头同宽`,
        ).toBeLessThanOrEqual(2);
        expect(layout.sideTop, `${tag} 矩阵落到页头下方`).toBeGreaterThan(120);
      }
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      for (const pad of layout.internalPad) {
        expect(pad, `${tag} 面板内部容器不再自带内距`).toBe("0px");
      }
      if (locale === "zh") {
        expect(layout.minHanLeaf, `${tag} 汉字叶子最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["dark", 390, "en"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风设备评测与选购：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openGear(page, { theme, locale });
    await settlePage(page);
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

test("像素风设备评测与选购：保留旧版推荐表、参数对比卡与选购要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/gear");
  await expect(page.getByRole("heading", { level: 1, name: "设备评测与选购" })).toBeVisible();
  await expect(page.locator(".md-gear-page")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "按用途推荐" })).toBeVisible();
  await expect(page.getByRole("table").first()).toContainText("新手入门（基地台）");
  await expect(page.getByText("参数对比").first()).toBeVisible();
  await expect(page.locator("svg title")).toHaveText("六轴雷达图");
  await expect(page.getByRole("heading", { name: "选购要点" })).toBeVisible();
});
