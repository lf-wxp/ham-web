import AxeBuilder from "@axe-core/playwright";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, stubApi, test, waitSettled } from "./fixtures";

/**
 * 现代风呼号知识（`/callsign`，S9 呼号解剖台 CALLSIGN LAB）。
 *
 * 覆盖：页头派生计数与 4 枚标签、四格读数带、01 解剖条（B / G / 4 / XYZ / — 五段 +
 * 输入 + 5 项解析）、02 解码台（查询条 + 5 示例 + 身份 / 结构 / 关系三组 12 项 + 在线补全）、
 * 03 DX 判读（5 项独立事实 + 缺输入空态）、04 参考台账（4 表 26 行 + 6 条规则）、
 * 05 分区地图（CQ / ITU 切换 + 当前实体读数 + 图例）、06 五条用法；
 * 三语 × 15 档宽度版式与溢出、知识库词典翻译、原地切换语言、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版页面。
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

const EXAMPLE = "BG4XYZ";
const EXAMPLES = ["BG4XYZ", "JA1ABC", "K1ZZ/QRP", "P5ABC", "BV9PAA"];
const SEG_ROLES = ["prefix", "class", "area", "suffix", "slash"];
const SEG_CHARS = ["B", "G", "4", "XYZ", "—"];
const SEG_EN = ["PREFIX", "CLASS", "AREA", "SUFFIX", "SLASH"];
const GROUP_TONES = ["blue", "accent", "gold"];
const SEG_NOTES = (l: Locale) => [
  ui(l, "knowledge.cls-seg-note-1"),
  ui(l, "knowledge.cls-seg-note-2"),
  coreText(l, "上海 · 山东 · 江苏"),
  ui(l, "knowledge.cls-seg-note-4"),
  ui(l, "knowledge.cls-seg-note-5"),
];
const SEG_LABELS = (l: Locale) => [
  `${ui(l, "radio.prefix")} / ${SEG_EN[0]}`,
  `${ui(l, "radio.station-class")} / ${SEG_EN[1]}`,
  `${ui(l, "radio.zone-label")} / ${SEG_EN[2]}`,
  `${ui(l, "radio.suffix")} / ${SEG_EN[3]}`,
  `${ui(l, "radio.slash-suffix")} / ${SEG_EN[4]}`,
];

const CORE = {
  structureRule: "国际电联分配的国家 / 地区代号：中国大陆为 B，台湾地区为 BM–BQ、BU–BX，香港为 VR，澳门为 XX9",
  stationLetter: "BA–BI、BK、BL",
  stationCategory: "个人业余电台",
  stationNote: "一般业余无线电台，省级机构按 G、H、I、D、A、B、C、E、F、K、L 的顺序依次核发，BG 最常见",
  areaRegion: "北京",
  slashMeaning: "便携操作（Portable，在临时地点设台）",
  ruleFirst:
    "国际电联《无线电规则》第 19.68 款：业余呼号由前缀、一位数字和不超过 4 个字符的后缀组成，后缀末位必须是字母；前缀为 2 个字符，或 1 个字符（仅限字母 B、F、G、I、K、M、N、R、W）。业余台可以使用数字 0 和 1；特殊场合经主管部门批准，后缀可以更长（第 19.68A 款）。",
  tipFirst: "本地解析完全离线：不联网也能查国家 / 地区、DXCC 实体、CQ / ITU 分区与稀有度。",
  entityJapan: "日本",
  stationPersonal: "个人业余电台",
  areaRegions4: "上海 · 山东 · 江苏",
};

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

const HEAD_TAGS = (l: Locale) => [
  ui(l, "knowledge.cls-count-fields", ["12"]),
  ui(l, "knowledge.cls-count-rows", ["26"]),
  ui(l, "knowledge.cls-count-rules", ["6"]),
  ui(l, "knowledge.cls-count-dx", ["5"]),
];
const READOUT_VALUES = ["12", "340", "26", "02"];
const READOUT_LABELS = (l: Locale) => [
  ui(l, "knowledge.cls-readout-parsed"),
  ui(l, "knowledge.cls-readout-dxcc"),
  ui(l, "knowledge.cls-readout-ref"),
  ui(l, "knowledge.zn-mode-aria"),
];
const READOUT_NOTES = (l: Locale) => [
  ui(l, "knowledge.cls-readout-parsed-note"),
  ui(l, "knowledge.cls-readout-dxcc-note"),
  ui(l, "knowledge.cls-readout-ref-note", ["4"]),
  ui(l, "knowledge.cls-readout-zones-note", ["40", "90"]),
];
const DECODE_META = (l: Locale) => ui(l, "knowledge.cls-decode-meta", ["12", "5"]);
const ATLAS_META = (l: Locale) =>
  [
    ui(l, "knowledge.cls-count-tables", ["4"]),
    ui(l, "knowledge.cls-count-rows", ["26"]),
    ui(l, "knowledge.cls-count-rules", ["6"]),
  ].join(" · ");
const ATLAS_CHIPS = (l: Locale) =>
  [
    ui(l, "knowledge.rg-format-structure"),
    ui(l, "exam.class-column"),
    ui(l, "knowledge.cls-atlas-chip-area"),
    ui(l, "knowledge.cls-atlas-chip-slash"),
    ui(l, "radio.rule"),
  ].join("|");
const ATLAS_CHIP_COUNTS = ["05", "04", "10", "07", "06"];
const BLOCK_NAMES = (l: Locale) => [
  ui(l, "radio.callsign-structure"),
  ui(l, "radio.chinese-station-class-second"),
  ui(l, "radio.call-area-table"),
  ui(l, "radio.slash-suffix"),
  ui(l, "radio.callsign-rules"),
];
const TIP_TAGS = (l: Locale) => [
  ui(l, "knowledge.cls-tip-tag-1"),
  ui(l, "knowledge.cls-tip-tag-2"),
  ui(l, "knowledge.cls-tip-tag-3"),
  ui(l, "knowledge.cls-tip-tag-4"),
  ui(l, "knowledge.cls-tip-tag-5"),
];
const ONLINE_FIELDS_TEXT = (l: Locale) =>
  [
    ui(l, "radio.name"),
    ui(l, "radio.qth"),
    ui(l, "log.grid"),
    ui(l, "radio.country"),
    ui(l, "radio.data-source"),
  ].join(" · ");

const WIDTHS = [1440, 1280, 1024, 1023, 900, 899, 720, 719, 640, 540, 480, 479, 390, 360, 320];
/** Deferred 占位：03 DX 判读 / 04 参考台账 / 05 分区地图 / 06 用法（px）。 */
const PLACEHOLDERS = [336, 960, 416, 240];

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

const SOLAR = { k_index: 2, solar_flux: 150, sunspots: 100 };
const DXCC_ONLY = { name: "", grid: "", qth: "", country: "Japan", source: "DXCC" };

async function openCallsign(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    width?: number;
    height?: number;
    call?: string;
  } = {},
) {
  const { locale = "zh", theme = "dark", width = 1440, height = 1000, call = "JA1ABC" } = opts;
  await routeKnowledge(page);
  await stubApi(page, { "/api/solar": SOLAR, "/api/callsign": DXCC_ONLY });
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
  await page.goto(`/callsign?call=${call}`);
  await expect(page.locator(".md-cls-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of [
    "#cls-decode",
    "#cls-dx .md-cls-dx-rows",
    "#cls-atlas",
    "#cls-map",
    "#cls-tips",
  ]) {
    await expect(page.locator(selector)).toHaveCount(1, { timeout: 10_000 });
  }
  await expect(page.locator(".md-cls-map-wrap svg").first()).toBeVisible({ timeout: 15_000 });
  await page.locator("#cls-tips").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
  await waitSettled(page);
}

async function waitCoreText(page: Page, locale: Locale) {
  if (locale === "zh") return;
  await expect(page.locator(".md-cls-structure-rule").first()).toHaveText(
    coreText(locale, CORE.structureRule),
    { timeout: 15_000 },
  );
  await expect(page.locator(".md-cls-rule-row p").first()).toHaveText(coreText(locale, CORE.ruleFirst));
  await expect(page.locator(".md-cls-tip-text").first()).toContainText(coreText(locale, CORE.tipFirst));
}

async function expectCopy(page: Page, locale: Locale) {
  // 页头
  await expect(page.getByRole("heading", { level: 1, name: ui(locale, "tools.callsign-knowledge") })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.cls-kicker"));
  await expect(page.locator(".md-cls-title-en")).toHaveText(ui(locale, "knowledge.cls-title-en"));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "radio.callsign-knowledge-hub"));
  await expect(page.locator(".md-cls-scope")).toHaveText(ui(locale, "knowledge.cls-scope"));
  await expect(page.locator(".md-cls-head-tag")).toHaveText(HEAD_TAGS(locale));
  expect(
    await page.locator(".md-cls-head-tag").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["accent", "blue", "green", "gold"]);

  // 四格读数带
  const readouts = page.locator(".md-readout-band .md-readout-band-label");
  await expect(readouts).toHaveText(READOUT_LABELS(locale));
  await expect(page.locator(".md-readout-band b")).toHaveText(READOUT_VALUES);
  await expect(page.locator(".md-readout-band [role='listitem'] > i")).toHaveText(READOUT_NOTES(locale));

  // 01 解剖条
  await expect(page.locator("#cls-anatomy .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-anatomy-title"));
  await expect(page.locator("#cls-anatomy .md-panel-head-meta")).toHaveText(
    ui(locale, "knowledge.cls-anatomy-meta", [EXAMPLE, "5"]),
  );
  const segs = page.locator(".md-cls-seg");
  await expect(segs).toHaveCount(5);
  expect(await segs.evaluateAll((els) => els.map((el) => el.getAttribute("data-role")))).toEqual(SEG_ROLES);
  expect(await segs.evaluateAll((els) => els.map((el) => el.getAttribute("data-empty")))).toEqual([
    null,
    null,
    null,
    null,
    "1",
  ]);
  await expect(page.locator(".md-cls-seg-label")).toHaveText(SEG_LABELS(locale));
  await expect(page.locator(".md-cls-seg-ch")).toHaveText(SEG_CHARS);
  await expect(page.locator(".md-cls-seg-note")).toHaveText(SEG_NOTES(locale));
  await expect(page.locator(".md-cls-anatomy-note")).toHaveText(ui(locale, "radio.taking-bg4xyz-as-an"));
  await expect(page.locator(".md-cls-parse .md-field-label")).toHaveText(ui(locale, "radio.enter-a-callsign-to-analyze"));
  await expect(page.locator(".md-cls-parse .md-field-extra")).toHaveText(ui(locale, "knowledge.cls-live-parse"));
  await expect(page.locator(".md-cls-parse .md-field-hint")).toHaveText(ui(locale, "knowledge.cls-parse-help"));
  await expect(page.locator(".md-cls-parse input")).toHaveValue(EXAMPLE);
  await expect(page.locator(".md-cls-parse-rows .md-cls-kv-label")).toHaveText([
    ui(locale, "radio.country-region"),
    ui(locale, "radio.station-class"),
    ui(locale, "radio.zone-label"),
    ui(locale, "radio.suffix"),
    ui(locale, "radio.slash-suffix"),
  ]);
  await expect(page.locator(".md-cls-parse-rows .md-cls-kv-value")).toHaveText([
    coreText(locale, "中国"),
    coreText(locale, CORE.stationPersonal),
    ui(locale, "common.zone-with-regions", ["4", coreText(locale, CORE.areaRegions4)]),
    "XYZ",
    "—",
  ]);

  // 02 解码台
  await expect(page.locator("#cls-decode .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-decode-title"));
  await expect(page.locator("#cls-decode .md-panel-head-meta")).toHaveText(DECODE_META(locale));
  await expect(page.locator(".md-cls-query .md-field-label")).toHaveText(ui(locale, "radio.callsign-lookup"));
  await expect(page.locator(".md-cls-query .md-field-hint")).toHaveText(ui(locale, "radio.enter-a-callsign-to"));
  await expect(page.locator(".md-cls-query input")).toHaveValue("JA1ABC");
  await expect(page.locator(".md-cls-example")).toHaveText(EXAMPLES);
  await expect(page.locator(".md-cls-examples .md-label")).toHaveText(ui(locale, "radio.callsign-example"));

  const cols = page.locator(".md-cls-decode-col");
  await expect(cols).toHaveCount(2);
  expect(await cols.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(GROUP_TONES.slice(0, 2));
  await expect(page.locator(".md-cls-relation")).toHaveAttribute("data-tone", GROUP_TONES[2]);
  await expect(page.locator(".md-cls-decode-head .md-label")).toHaveText([
    ui(locale, "knowledge.cls-group-identity"),
    ui(locale, "knowledge.cls-group-anatomy"),
    ui(locale, "knowledge.cls-group-relation"),
  ]);
  await expect(page.locator(".md-cls-decode-head b")).toHaveText(["05", "04", "03"]);
  const rowLabels = [
    ui(locale, "radio.country-region"),
    ui(locale, "log.dxcc-entities"),
    ui(locale, "radio.continent"),
    ui(locale, "radio.cq-itu-zones"),
    ui(locale, "radio.rarity"),
    ui(locale, "radio.station-class"),
    ui(locale, "radio.zone-label"),
    ui(locale, "radio.suffix"),
    ui(locale, "radio.slash-suffix"),
    ui(locale, "radio.my-log"),
    ui(locale, "radio.azimuth-from-home"),
    ui(locale, "radio.distance-from-home"),
  ];
  await expect(page.locator(".md-cls-decode-col .md-cls-kv-label, .md-cls-relation-grid .md-cls-kv-label")).toHaveText(
    rowLabels,
  );
  const identity = cols.nth(0).locator(".md-cls-kv-value");
  await expect(identity.nth(0)).toHaveText(coreText(locale, CORE.entityJapan));
  await expect(identity.nth(1)).toHaveText("#339 Japan");
  await expect(identity.nth(2)).not.toHaveText("");
  await expect(identity.nth(3)).toHaveText("CQ 25 / ITU 45");
  await expect(identity.nth(4)).toHaveText(ui(locale, "radio.regular-entity"));
  await expect(cols.nth(1).locator(".md-cls-kv-value")).toHaveText([
    ui(locale, "radio.non-chinese-callsign"),
    "—",
    "1ABC",
    "—",
  ]);
  await expect(page.locator(".md-cls-relation-grid .md-cls-kv-value")).toHaveText([
    ui(locale, "radio.never-worked"),
    ui(locale, "radio.fill-home-grid"),
    "—",
  ]);

  // 在线补全（stub 返回 country=Japan / source=DXCC，按非空过滤后两行）
  const online = page.locator(".md-cls-online");
  await expect(online.locator(".md-cls-online-title")).toHaveText(ui(locale, "knowledge.cls-online-title"));
  await expect(online.locator(".md-cls-online-fields")).toHaveText(ONLINE_FIELDS_TEXT(locale));
  await expect(online.locator(".md-cls-kv")).toHaveCount(2);
  await expect(online.locator(".md-cls-kv-label")).toHaveText([ui(locale, "radio.country"), ui(locale, "radio.data-source")]);
  await expect(online.locator(".md-cls-kv-value")).toHaveText(["Japan", "DXCC"]);
  await expect(online.locator(".md-cls-online-note")).toHaveText(ui(locale, "radio.no-public-operator-data"));
  await expect(page.locator("#cls-decode .md-panel-foot")).toHaveText(ui(locale, "radio.offline-parsing-uses-the"));

  // 03 DX 判读
  await expect(page.locator("#cls-dx .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-dx-title"));
  await expect(page.locator("#cls-dx .md-panel-head-meta")).toHaveText(ui(locale, "knowledge.cls-count-dx", ["5"]));
  await expect(page.locator(".md-cls-dx-label")).toHaveText([
    ui(locale, "radio.dxf-bearing"),
    ui(locale, "radio.dxf-reliability"),
    ui(locale, "radio.dxf-terminator"),
    ui(locale, "radio.dxf-standing"),
    ui(locale, "radio.dxf-nec"),
  ]);
  await expect(page.getByTestId("dxf-bearing")).toContainText(ui(locale, "radio.fill-home-grid"));
  await expect(page.getByTestId("dxf-reliability")).toContainText(ui(locale, "radio.fill-home-grid"));
  await expect(page.getByTestId("dxf-terminator")).toContainText(ui(locale, "radio.fill-home-grid"));
  await expect(page.getByTestId("dxf-standing")).toContainText(ui(locale, "radio.dxf-empty-log"));
  await expect(page.getByTestId("dxf-nec")).toContainText(ui(locale, "radio.dxf-no-design"));
  await expect(page.getByTestId("dxf-nec").getByRole("link", { name: ui(locale, "radio.dxf-open-nec") })).toHaveAttribute(
    "href",
    "/nec",
  );
  await expect(page.locator("#cls-dx .md-panel-foot")).toHaveText(ui(locale, "radio.dxf-note"));

  // 04 参考台账
  await expect(page.locator("#cls-atlas .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-atlas-title"));
  await expect(page.locator("#cls-atlas .md-panel-head-meta")).toHaveText(ATLAS_META(locale));
  await expect(page.locator(".md-cls-atlas-chip")).toHaveCount(5);
  await expect(page.locator(".md-cls-atlas-chip")).toHaveText(
    ATLAS_CHIPS(locale)
      .split("|")
      .map((label, index) => `${label}${ATLAS_CHIP_COUNTS[index]}`),
  );
  await expect(page.locator(".md-cls-atlas-block .md-cls-atlas-name")).toHaveText(
    BLOCK_NAMES(locale)
      .slice(0, 4)
      .map((name, index) => `${"ABCD"[index]}·${name}`),
  );
  await expect(page.locator(".md-cls-rules .md-cls-atlas-name")).toHaveText(`E·${BLOCK_NAMES(locale)[4]}`);
  await expect(page.locator(".md-cls-atlas-block .md-cls-atlas-letter")).toHaveText(["A", "B", "C", "D"]);
  await expect(page.locator(".md-cls-rules .md-cls-atlas-letter")).toHaveText("E");
  await expect(page.locator(".md-cls-atlas-head > b")).toHaveText(ATLAS_CHIP_COUNTS);
  await expect(page.locator(".md-cls-structure-row")).toHaveCount(5);
  await expect(page.locator(".md-cls-station-row")).toHaveCount(4);
  await expect(page.locator(".md-cls-area-cell")).toHaveCount(10);
  await expect(page.locator(".md-cls-slash-row")).toHaveCount(7);
  await expect(page.locator(".md-cls-rule-row")).toHaveCount(6);
  await expect(page.locator(".md-cls-structure-rule").first()).toHaveText(coreText(locale, CORE.structureRule));
  await expect(page.locator(".md-cls-station-letters").first()).toHaveText(coreText(locale, CORE.stationLetter));
  await expect(page.locator(".md-cls-station-main b").first()).toHaveText(coreText(locale, CORE.stationCategory));
  await expect(page.locator(".md-cls-station-main p").first()).toHaveText(coreText(locale, CORE.stationNote));
  await expect(page.locator(".md-cls-area-regions").first()).toHaveText(coreText(locale, CORE.areaRegion));
  await expect(page.locator(".md-cls-slash-token").first()).toHaveText("/P");
  await expect(page.locator(".md-cls-slash-meaning").first()).toHaveText(coreText(locale, CORE.slashMeaning));
  await expect(page.locator(".md-cls-rule-no")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  await expect(page.locator(".md-cls-rule-row p").first()).toHaveText(coreText(locale, CORE.ruleFirst));
  await expect(page.locator(".md-cls-atlas-foot a")).toHaveAttribute("href", "/prefixes");
  await expect(page.locator(".md-cls-atlas-foot")).toContainText(ui(locale, "radio.see-prefix-page-for"));
  await expect(page.locator(".md-cls-atlas-foot")).toContainText(ui(locale, "shell.callsign-prefixes"));
  await expect(page.locator(".md-cls-atlas-note")).toHaveText(ui(locale, "knowledge.cls-atlas-number-note"));

  // 05 分区地图
  await expect(page.locator("#cls-map .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-map-title"));
  await expect(page.locator("#cls-map .md-panel-head-meta")).toHaveText(ui(locale, "knowledge.zn-count-zones", ["40", "90"]));
  await expect(page.locator(".md-cls-map-modes [role='radio']")).toHaveText([
    ui(locale, "knowledge.cls-map-mode-cq", ["40"]),
    ui(locale, "knowledge.cls-map-mode-itu", ["90"]),
  ]);
  await expect(page.locator(".md-cls-map-modes [role='radio']").nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".md-cls-map-current .md-label")).toHaveText(ui(locale, "knowledge.cls-map-current"));
  await expect(page.locator(".md-cls-map-entity")).toHaveText(`${coreText(locale, CORE.entityJapan)} · 339`);
  await expect(page.locator(".md-cls-map-zones")).toHaveText("CQ 25 / ITU 45");
  await expect(page.locator(".md-cls-map-legend span")).toHaveText([
    ui(locale, "knowledge.cls-map-legend-highlight"),
    ui(locale, "knowledge.cls-map-legend-land"),
    ui(locale, "knowledge.cls-map-legend-line"),
  ]);
  await expect(page.locator(".md-cls-map-foot")).toContainText(ui(locale, "radio.coloured-by-each-dxcc"));
  await expect(page.locator(".md-cls-map-foot a")).toHaveAttribute("href", "/zone-map?q=JA1ABC");
  await expect(page.locator(".md-cls-map-foot a")).toContainText(ui(locale, "radio.open-the-full-zone"));

  // 06 用法
  await expect(page.locator("#cls-tips .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-tips-title"));
  await expect(page.locator("#cls-tips .md-panel-head-meta")).toHaveText(ui(locale, "knowledge.cls-count-tips", ["5"]));
  await expect(page.locator(".md-cls-tip-row")).toHaveCount(5);
  await expect(page.locator(".md-cls-tip-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(page.locator(".md-cls-tip-tag")).toHaveText(TIP_TAGS(locale));
  expect(
    await page.locator(".md-cls-tip-row").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["green", "blue", "gold", "accent", "blue"]);
  await expect(page.locator(".md-cls-tip-text").first()).toContainText(coreText(locale, CORE.tipFirst));
  await expect(page.locator(".md-cls-tip-code")).toHaveText("?call=BA1XX");
}

test("现代风呼号知识：页头、六块面板与全部文案", async ({ page }) => {
  await openCallsign(page);
  await revealAll(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、s9 类名与说明文字。
  expect(await page.locator("[class*='s9-']").count()).toBe(0);
  const pageText = (await page.locator(".md-cls-page").textContent()) ?? "";
  for (const forbidden of [
    "STATIC ·",
    "SIG ·",
    "版式状态",
    "数据契约",
    "族级参考",
    "逐字照录",
    "原文顺序",
    "按原文分组",
    "路由外壳",
    "页尾自测",
    "crates/",
    "本板只画静态样本",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }

  // 六块面板走 ModernPanel 默认正文内距：14px。
  const pads = await page.evaluate(() =>
    ["cls-anatomy", "cls-decode", "cls-dx", "cls-atlas", "cls-map", "cls-tips"].map((id) => {
      const cs = getComputedStyle(document.getElementById(id)!.querySelector(".md-panel-body")!);
      return [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(" ");
    }),
  );
  expect(pads).toEqual(Array(6).fill("14px 14px 14px 14px"));
});

test("现代风呼号知识：01 解析与 02 查询随输入重算（含非中国 / 未识别 / 空态）", async ({ page }) => {
  await openCallsign(page, { call: "" });
  await expect(page.locator(".md-cls-empty")).toHaveText(ui("zh", "radio.enter-a-callsign-to-begin"));
  await expect(page.locator(".md-cls-decode-body")).toHaveCount(0);
  await expect(page.getByTestId("dx-facts")).toHaveCount(0);

  // 01 解剖条：输入即重算 5 项（不联网）。
  const parse = page.getByLabel("输入呼号，解析各部分含义");
  await parse.fill("JA1ABC");
  await expect(page.locator(".md-cls-parse-rows .md-cls-kv-value")).toHaveText([
    "日本",
    "—（非中国呼号）",
    "—",
    "1ABC",
    "—",
  ]);
  await parse.fill("BG4XYZ/P");
  await expect(page.locator(".md-cls-parse-rows .md-cls-kv-value")).toHaveText([
    "中国",
    "个人业余电台",
    "4 区（上海 · 山东 · 江苏）",
    "XYZ",
    "便携操作（Portable，在临时地点设台）",
  ]);

  // 02 解码台：查询框输入小写会转大写并实时解析 12 项。
  const lookup = page.getByLabel("呼号解析与查询");
  await lookup.fill("bg4xyz");
  await expect(lookup).toHaveValue("BG4XYZ");
  await expect(page.locator(".md-cls-decode-body")).toHaveCount(1);
  const bgIdentity = page.locator(".md-cls-decode-col").nth(0).locator(".md-cls-kv-value");
  await expect(bgIdentity.nth(0)).toHaveText("中国");
  await expect(bgIdentity.nth(1)).toHaveText("#318 China");
  await expect(bgIdentity.nth(2)).not.toHaveText("");
  await expect(bgIdentity.nth(3)).toHaveText("CQ 24 / ITU 44");
  await expect(bgIdentity.nth(4)).toHaveText("常规实体");
  await expect(page.locator(".md-cls-decode-col").nth(1).locator(".md-cls-kv-value")).toHaveText([
    "个人业余电台",
    "4 区（上海 · 山东 · 江苏）",
    "XYZ",
    "—",
  ]);
  await expect(page.getByTestId("dx-facts")).toBeVisible();
  await expect(page.locator(".md-cls-map-entity")).toHaveText("中国 · 318");
  await expect(page.locator(".md-cls-map-zones")).toHaveText("CQ 24 / ITU 44");

  // 未识别呼号：国家 / DXCC 与地图读数都如实留空，DX 给固定句。
  await lookup.fill("??");
  await expect(page.locator(".md-cls-decode-col").nth(0).locator(".md-cls-kv-value").first()).toHaveText("未识别");
  await expect(page.getByTestId("dxf-no-entity")).toHaveText(ui("zh", "radio.dxf-no-entity"));
  await expect(page.locator(".md-cls-map-entity")).toHaveText("—");
  await expect(page.locator(".md-cls-empty")).toHaveCount(0);
});

test("现代风呼号知识：05 地图切换 CQ / ITU 且保持当前实体，示例呼号触发在线查询", async ({ page }) => {
  const asked: string[] = [];
  await routeKnowledge(page);
  await stubApi(page, {
    "/api/solar": SOLAR,
    "/api/callsign": (url: URL) => {
      asked.push(url.searchParams.get("callsign") ?? "");
      return DXCC_ONLY;
    },
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/callsign?call=JA1ABC");
  await expect(page.locator(".md-cls-page")).toBeVisible();
  await revealAll(page);
  await expect.poll(() => asked.length).toBe(1);
  expect(asked).toEqual(["JA1ABC"]);

  const itu = page.getByRole("radio", { name: "ITU（90）" });
  await itu.click();
  await expect(itu).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio", { name: "CQ（40）" })).toHaveAttribute("aria-checked", "false");
  await expect(page.locator(".md-cls-map-entity")).toHaveText("日本 · 339");

  // 示例呼号点一下：填入并立即发起一次在线查询。
  await page.locator(".md-cls-example").nth(1).click();
  await expect(page.getByLabel("呼号解析与查询")).toHaveValue("JA1ABC");
  await expect.poll(() => asked.length).toBe(2);
  expect(asked).toEqual(["JA1ABC", "JA1ABC"]);
});

test("现代风呼号知识：在线补全结果只对应当前查询呼号（换呼号后不残留旧资料）", async ({ page }) => {
  await routeKnowledge(page);
  await stubApi(page, {
    "/api/solar": SOLAR,
    "/api/callsign": (url: URL) =>
      url.searchParams.get("callsign") === "JA1ABC"
        ? {
            name: "Taro",
            grid: "PM95",
            qth: "Tokyo",
            country: "Japan",
            source: "HamQTH",
          }
        : {},
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/callsign?call=JA1ABC");
  await expect(page.locator(".md-cls-page")).toBeVisible();
  await revealAll(page);

  const online = page.locator(".md-cls-online");
  await expect(online.locator(".md-cls-kv")).toHaveCount(5);
  await expect(online).toContainText("Tokyo");
  await expect(online).toContainText("Taro");

  // 换成另一个呼号：旧在线资料不得继续挂在新区块下，应退回「点在线查询」空态。
  await page.getByLabel("呼号解析与查询").fill("BG4XYZ");
  await expect(online.locator(".md-cls-kv")).toHaveCount(0);
  await expect(online).not.toContainText("Tokyo");
  await expect(online).not.toContainText("Taro");
  await expect(online.locator(".md-cls-online-idle")).toBeVisible();
});

test("现代风呼号知识：03 DX 判读在有本台网格 / 太阳黑子 / NEC 设计时给出读数，换呼号清空结果", async ({
  page,
}) => {
  const book = JSON.stringify({
    designs: [
      {
        id: 1,
        name: "东西向偶极子",
        saved_at: "2026-11-01",
        model: {
          wires: [{ a: [-5, 0, 10], b: [5, 0, 10], radius: 0.001, segments: 21 }],
          feeds: [{ wire: 0, at: 0.5, volts: 1 }],
          loads: [],
          freq_hz: 14200000,
          ground: { kind: "perfect" },
          conductivity: null,
          lines: [],
        },
      },
    ],
  });
  await routeKnowledge(page);
  await stubApi(page, { "/api/solar": SOLAR, "/api/callsign": DXCC_ONLY });
  await page.addInitScript((saved) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
    localStorage.setItem(
      "station-info",
      JSON.stringify({ callsign: "BG4XYZ", operator: "", gridsquare: "OM89", rig: "", antenna: "" }),
    );
    localStorage.setItem("nec-designs", saved);
  }, book);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/callsign?call=JA1ABC");
  await expect(page.locator(".md-cls-page")).toBeVisible();
  await revealAll(page);
  const dx = page.getByTestId("dx-facts");
  await expect(dx.locator("[data-testid='dxf-bearing']")).toContainText(/方位 \d+° · \d+ km/);
  await expect(dx.locator("[data-testid='dxf-reliability']")).toContainText("SSN 100");
  await expect(dx.locator("[data-testid='dxf-reliability'] [data-band]")).toHaveCount(10);
  await expect(dx.locator("[data-testid='dxf-terminator'] [data-along]")).toBeVisible();
  const compute = dx.getByRole("button", { name: "算该方位的增益" });
  await compute.click();
  await expect(dx.locator("[data-testid='dxf-nec-result']")).toContainText("东西向偶极子（14.200 MHz）朝");
  await page.getByLabel("呼号解析与查询").fill("BG4XYZ");
  await expect(dx.locator("[data-testid='dxf-nec-result']")).toHaveCount(0);
});

for (const locale of LOCALES) {
  test(`现代风呼号知识：${locale} 译文`, async ({ page }) => {
    await openCallsign(page, { locale });
    await revealAll(page);
    await waitCoreText(page, locale);
    await expectCopy(page, locale);
    if (locale !== "zh") {
      const text = (await page.locator(".md-cls-page").textContent()) ?? "";
      expect(/\p{Script=Han}/u.test(text), `${locale} 页面残留中文`).toBe(false);
    }
  });

  test(`现代风呼号知识：${locale} 各档版式与溢出`, async ({ page }) => {
    await openCallsign(page, { locale });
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
        const leafSelectors = [
          ".md-cls-scope",
          ".md-cls-head-tag",
          ".md-cls-seg-label",
          ".md-cls-seg-ch",
          ".md-cls-seg-note",
          ".md-cls-parse .md-field-label",
          ".md-cls-kv-label",
          ".md-cls-kv-value",
          ".md-cls-example",
          ".md-cls-decode-head b",
          ".md-cls-online-fields",
          ".md-cls-online-note",
          ".md-cls-dx-label",
          ".md-cls-dx-value",
          ".md-cls-dx-source",
          ".md-cls-band",
          ".md-cls-atlas-chip",
          ".md-cls-atlas-letter",
          ".md-cls-structure-part",
          ".md-cls-structure-rule",
          ".md-cls-structure-ex",
          ".md-cls-station-letters",
          ".md-cls-area-digit",
          ".md-cls-area-regions",
          ".md-cls-area-ex",
          ".md-cls-slash-token",
          ".md-cls-slash-meaning",
          ".md-cls-slash-ex",
          ".md-cls-rule-no",
          ".md-cls-atlas-note",
          ".md-cls-map-entity",
          ".md-cls-map-zones",
          ".md-cls-map-legend span",
          ".md-cls-tip-no",
          ".md-cls-tip-text",
          ".md-cls-tip-tag",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-panel-foot",
        ];
        const leaves = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => el.children.length === 0,
        );
        const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-cls-seg, .md-cls-parse-rows, .md-cls-kv, .md-cls-decode-col, .md-cls-relation, .md-cls-relation-grid, .md-cls-online, .md-cls-dx-row, .md-cls-bands, .md-cls-atlas-block, .md-cls-atlas-row, .md-cls-area-grid, .md-cls-area-cell, .md-cls-structure-row, .md-cls-station-row, .md-cls-slash-row, .md-cls-rules, .md-cls-map-wrap, .md-cls-tip-row",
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
          headRight: rect(".md-page-head").right,
          sideW: rect(".md-cls-head-side").width,
          sideRight: rect(".md-cls-head-side").right,
          actions: rect(".md-page-head-actions"),
          main: rect(".md-cls-head-main"),
          anatomyCols: cols(".md-cls-anatomy-strip"),
          parseCols: cols(".md-cls-parse-rows"),
          decodeCols: cols(".md-cls-decode-grid"),
          relationCols: cols(".md-cls-relation-grid"),
          dxCols: cols(".md-cls-dx-row"),
          dxLabelW: rect(".md-cls-dx-label").width,
          atlasCols: cols(".md-cls-atlas-row"),
          areaCols: cols(".md-cls-area-grid"),
          tipCols: cols(".md-cls-tip-row"),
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
        expect(layout.sideRight, `${tag} 标签靠右`).toBeCloseTo(layout.headRight, 0);
      } else {
        expect(layout.sideW, `${tag} 标签铺满整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.actions.top, `${tag} 标签在范围说明下方`).toBeGreaterThan(layout.main.bottom);
      }
      expect(layout.anatomyCols, `${tag} 解剖条列数`).toBe(width >= 1024 ? 5 : width >= 720 ? 3 : 2);
      expect(layout.parseCols, `${tag} 解析列数`).toBe(width >= 1024 ? 5 : width >= 720 ? 3 : 2);
      expect(layout.decodeCols, `${tag} 解码台列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.relationCols, `${tag} 关系带列数`).toBe(width >= 720 ? 3 : 1);
      expect(layout.dxCols, `${tag} DX 行列数`).toBe(width >= 480 ? 2 : 1);
      if (width >= 720) expect(layout.dxLabelW, `${tag} DX 标签列`).toBeCloseTo(132, 0);
      expect(layout.atlasCols, `${tag} 台账列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.areaCols, `${tag} 分区格列数`).toBe(width >= 720 ? 5 : 2);
      expect(layout.tipCols, `${tag} 用法列数`).toBe(width >= 720 ? 3 : 2);
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风呼号知识：原地切换语言时页头、面板与原文同步更新", async ({ page }) => {
  await openCallsign(page, { locale: "zh", width: 390, height: 844 });
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expect(page.locator(".md-article-title")).toHaveText(ui(locale, "tools.callsign-knowledge"));
    await expect(page.locator(".md-cls-head-tag")).toHaveText(HEAD_TAGS(locale));
    await expect(page.locator(".md-cls-scope")).toHaveText(ui(locale, "knowledge.cls-scope"));
    await expect(page.locator(".md-cls-seg-label")).toHaveText(SEG_LABELS(locale));
    await expect(page.locator(".md-cls-decode-head .md-label")).toHaveText([
      ui(locale, "knowledge.cls-group-identity"),
      ui(locale, "knowledge.cls-group-anatomy"),
      ui(locale, "knowledge.cls-group-relation"),
    ]);
    await expect(page.locator(".md-readout-band .md-readout-band-label")).toHaveText(READOUT_LABELS(locale));
    await expect(page.locator("#cls-dx .md-panel-head-title")).toHaveText(ui(locale, "knowledge.cls-dx-title"));
    await expect(page.locator(".md-cls-structure-rule").first()).toHaveText(coreText(locale, CORE.structureRule));
    await expect(page.locator(".md-cls-rule-row p").first()).toHaveText(coreText(locale, CORE.ruleFirst));
    await expect(page.locator(".md-cls-tip-text").first()).toContainText(coreText(locale, CORE.tipFirst));
    await expect(page.locator(".md-cls-map-legend span")).toHaveText([
      ui(locale, "knowledge.cls-map-legend-highlight"),
      ui(locale, "knowledge.cls-map-legend-land"),
      ui(locale, "knowledge.cls-map-legend-line"),
    ]);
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

test("现代风呼号知识：首帧挂页头与 01 / 02，03–06 分批挂载且占位不高于实高", async ({ page }) => {
  await routeKnowledge(page);
  await stubApi(page, { "/api/solar": SOLAR, "/api/callsign": DXCC_ONLY });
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
        ".md-cls-page .md-page-head",
        ".md-cls-anatomy .md-cls-seg",
        ".md-cls-decode .md-cls-query",
        "[data-testid='dx-facts'] .md-cls-dx-rows",
        "#cls-atlas",
        "#cls-map",
        "#cls-tips",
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
              root.querySelectorAll<HTMLElement>(".md-cls-page > [aria-hidden='true']"),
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
        const timer = setTimeout(finish, 20_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/callsign?call=JA1ABC";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02 与 03–06 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 解剖条应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 解码台应与页头同帧`).toBe(batches[0]);
    for (const index of [3, 4, 5, 6]) {
      expect(batches[index], `${locale}：第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
    }
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await waitCoreText(page, locale);
    await expect(page.locator("#cls-tips")).toHaveCount(1, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        [".md-cls-dx-panel", "#cls-atlas", "#cls-map", "#cls-tips"].map((selector) =>
          Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
        ),
      );
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(heights[index], `${locale} @ ${width} 第 ${index + 3} 块不应低于占位`).toBeGreaterThanOrEqual(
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
  test(`现代风呼号知识：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await openCallsign(page, { locale, theme, width, height: 1000 });
    await revealAll(page);
    await waitCoreText(page, locale);
    await waitSettled(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations.map((v) => `${v.id}(${v.nodes.length}): ${v.help}`).join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风呼号知识：保留旧版页头与卡片", async ({ page }) => {
  await stubApi(page, { "/api/solar": SOLAR, "/api/callsign": DXCC_ONLY });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "zh");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/callsign?call=BG4XYZ");
  await expect(page.getByRole("heading", { name: "呼号知识" })).toBeVisible();
  await expect(page.locator(".md-cls-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("呼号解析");
  expect(mainText).toContain("呼号解析与查询");
  expect(mainText).toContain("呼号结构");
  expect(mainText).toContain("呼号规则");
  expect(mainText).toContain("怎么用");
});
