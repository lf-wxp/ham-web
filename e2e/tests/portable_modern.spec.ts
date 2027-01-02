import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  seedLog,
  settleFrames,
  settleReveal,
  stubApi,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风户外便携操作（`/portable`，S9 野外设台台面 FIELD STATION）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法 / 范围说明 / 380px 野外设台图（按宽重绘、高度封顶
 * 229px、四枚标记随锚点移动）/ 4 项读数 / 01 三张项目卡 / 02 编号查询（查询台、命中卡、
 * 失败卡、字段表与本地激活次数）/ 03 四张要点卡 + 装包带；三语原地切换；三语 × 多档宽度
 * 零溢出与版式；Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `PORTABLE_PROGRAM_META` / `PORTABLE_PROGRAMS` 同序的 3 条项目。 */
const PROGRAMS = [
  {
    key: "sota",
    no: "A1",
    code: "SOTA",
    en: "SUMMITS ON THE AIR",
    tone: "blue",
    field: "山峰",
    fieldKey: "knowledge.por-field-summit",
    playKey: "knowledge.por-play-sota",
    keyKey: "knowledge.por-program-key-sota",
    full: "Summits On The Air，山峰通联",
    desc: "在指定山峰登顶设台，激活者与追逐者均可积分。",
  },
  {
    key: "pota",
    no: "A2",
    code: "POTA",
    en: "PARKS ON THE AIR",
    tone: "green",
    field: "公园",
    fieldKey: "knowledge.por-field-park",
    playKey: "knowledge.por-play-pota",
    keyKey: "knowledge.por-program-key-pota",
    full: "Parks On The Air，公园通联",
    desc: "在指定公园内设台，与 SOTA 类似但更易参与。",
  },
  {
    key: "wwff",
    no: "A3",
    code: "WWFF",
    en: "WORLD WIDE FLORA & FAUNA",
    tone: "gold",
    field: "保护区",
    fieldKey: "knowledge.por-field-reserve",
    playKey: "knowledge.por-play-wwff",
    keyKey: "knowledge.por-program-key-wwff",
    full: "World Wide Flora & Fauna，全球动植物保护区",
    desc: "在保护区设台，国际版 POTA。",
  },
] as const;

/** 与 core `PORTABLE_TIP_META` / `PORTABLE_TIPS` 同序的 4 条要点。 */
const TIPS = [
  {
    key: "light",
    no: "B1",
    tone: "gold",
    en: "LIGHT PACK",
    shortKey: "knowledge.por-tip-short-light",
    whenKey: "knowledge.wlk-tag-gear",
    atKey: "knowledge.por-scene-weight",
    keyKey: "knowledge.por-tip-key-light",
    chipKeys: [
      "knowledge.por-pack-radio",
      "knowledge.por-pack-antenna",
      "knowledge.por-chip-battery-life",
    ],
    text: "装备轻量化：便携电台 + 便携天线 + 电池（磷酸铁锂）。",
  },
  {
    key: "bands",
    no: "B2",
    tone: "blue",
    en: "BANDS",
    shortKey: "knowledge.band",
    whenKey: "contest.freq",
    atKey: "log.mode",
    keyKey: "knowledge.por-tip-key-bands",
    chipKeys: [
      "knowledge.por-chip-20m",
      "knowledge.por-chip-40m",
      "knowledge.por-chip-ssb",
      "knowledge.bp-legend-cw",
      "knowledge.por-chip-ft8-ft4",
    ],
    text: "常用频段：20m/40m SSB 或 CW，配合 FT8/FT4 快速积累通联。",
  },
  {
    key: "spot",
    no: "B3",
    tone: "accent",
    en: "SPOT",
    shortKey: "knowledge.por-tip-short-spot",
    whenKey: "knowledge.por-scene-plan",
    atKey: "knowledge.por-scene-chaser",
    keyKey: "knowledge.por-tip-key-spot",
    chipKeys: [
      "knowledge.por-chip-announce",
      "knowledge.por-chip-sotawatch",
      "knowledge.por-chip-wait",
    ],
    text: "提前发布激活计划（SOTAwatch 等），让追逐者守候。",
  },
  {
    key: "safety",
    no: "B4",
    tone: "red",
    en: "SAFETY",
    shortKey: "rpg.station-safety",
    whenKey: "knowledge.por-scene-outdoor",
    atKey: "knowledge.dsp-role-risk",
    keyKey: "knowledge.por-tip-key-safety",
    chipKeys: [
      "knowledge.por-chip-lightning",
      "knowledge.por-pack-rain",
      "knowledge.por-pack-power",
      "knowledge.por-pack-water",
    ],
    text: "户外注意安全：防雷、防雨、携带充足电源与饮水。",
  },
] as const;

/** 与 core `PORTABLE_PACK` 同序的 6 件装包物件。 */
const PACK = [
  { name: "便携电台", key: "knowledge.por-pack-radio", tone: "gold" },
  { name: "便携天线", key: "knowledge.por-pack-antenna", tone: "blue" },
  { name: "电池", key: "knowledge.por-pack-battery", tone: "gold" },
  { name: "充足电源", key: "knowledge.por-pack-power", tone: "gold" },
  { name: "防雨", key: "knowledge.por-pack-rain", tone: "blue" },
  { name: "饮水", key: "knowledge.por-pack-water", tone: "green" },
] as const;

/** 与 core `PORTABLE_LOOKUP_FIELDS` 同序的 7 行字段表。 */
const FIELDS = [
  { label: "编号", labelKey: "radio.reference-label", sota: "reference", pota: "reference", shownKey: "knowledge.por-shown-ref" },
  { label: "名称", labelKey: "exam.name", sota: "name", pota: "name", shownKey: "knowledge.por-shown-title" },
  { label: "地区 / 实体", labelKey: "knowledge.por-field-region", sota: "region", pota: "entity", shownKey: "knowledge.por-shown-secondary" },
  { label: "海拔 / 网格", labelKey: "knowledge.por-field-altitude-grid", sota: "altitude_m", pota: "grid", shownKey: "knowledge.por-shown-readout" },
  { label: "积分", labelKey: "knowledge.por-field-points", sota: "points", pota: "—", shownKey: "knowledge.por-shown-points" },
  { label: "坐标", labelKey: "knowledge.por-field-coord", sota: "latitude · longitude", pota: "latitude · longitude", shownKey: "knowledge.por-shown-coord" },
  { label: "本地激活", labelKey: "knowledge.por-field-local", sota: "logbook · my_sota_ref", pota: "logbook · my_pota_ref", shownKey: "knowledge.por-shown-local" },
] as const;

const PINS = [
  { p: "A1", tone: "blue" },
  { p: "A2", tone: "green" },
  { p: "A3", tone: "gold" },
  { p: "L", tone: "accent" },
] as const;

/** Deferred 占位高度：02 编号查询 37rem、03 便携要点 38rem。 */
const PLACEHOLDERS = [592, 608];
const MAP_VIEW = { w: 380, h: 240, maxH: 229 };

/** 设计板专用的说明文字 / 签名徽标 / 面板表头：产品页正文都不应出现。 */
const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "API · SOTA",
  "版式状态",
  "数据契约",
  "族级参考",
  "原文照录",
  "呈现派生",
  "逐字照录",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "PORTABLE_PROGRAMS",
  "PORTABLE_TIPS",
  "PORTABLE_PROGRAM_META",
  "PORTABLE_TIP_META",
  "PORTABLE_LOOKUP_FIELDS",
  "PORTABLE_PACK",
  "原文顺序",
  "顺序不变",
  "设计标注",
];

const WIDTHS = [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.por-count-programs", 3),
    uiCount(locale, "knowledge.cw-tip-count", 4),
    uiCount(locale, "knowledge.por-count-modes", 2),
    uiCount(locale, "knowledge.por-count-segments", 13),
  ].join(" · ");
}

function unitLabel(locale: Locale, key: string, count: number): string {
  return uiCount(locale, key, count).replace(/^[0-9]+\s*/, "").trim();
}

function mapAria(locale: Locale): string {
  return uiF(locale, "knowledge.por-map-aria", [
    ui(locale, "knowledge.por-field-summit"),
    ui(locale, "knowledge.por-field-park"),
    ui(locale, "knowledge.por-field-reserve"),
  ]);
}

function lookupFoot(locale: Locale): string {
  return uiF(locale, "knowledge.por-lookup-foot", [
    uiF(locale, "knowledge.rg-index-fields", ["7"]),
    uiF(locale, "knowledge.rg-index-fields", ["6"]),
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

async function openPortable(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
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
  await page.goto("/portable");
  await expect(page.locator(".md-por-page")).toBeVisible();
  await expect(page.locator(".md-por-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-por-tips")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-por-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-por-programs", "#md-por-lookup", "#md-por-tips"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(panel).toBeInViewport();
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.portable-operation") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.por-kicker"));
  await expect(page.locator(".md-por-title-en")).toHaveText(ui(locale, "knowledge.por-title-en"));
  await expect(page.locator(".md-por-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "radio.sota-summits-pota-parks"),
  );
  await expect(page.locator(".md-por-intro")).toHaveText(ui(locale, "knowledge.por-intro"));

  const path = page.locator(".md-por-head-main .md-readpath");
  await expect(path).toHaveAttribute("role", "list");
  await expect(path.locator("[role='listitem']")).toHaveText([
    `A${ui(locale, "knowledge.por-read-1")}`,
    `B${ui(locale, "knowledge.por-read-2")}`,
    `C${ui(locale, "knowledge.por-read-3")}`,
  ]);
  await expect(page.locator(".md-por-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(page.locator(".md-por-scope-text")).toHaveText(ui(locale, "knowledge.por-scope"));

  // 标题后缀与计数的字体 / 字号 / 颜色按设计板（等宽、12px、accent-ink / muted）。
  const headStyles = await page.evaluate(() => {
    const titleEn = getComputedStyle(document.querySelector(".md-por-title-en")!);
    const count = getComputedStyle(document.querySelector(".md-por-count")!);
    const probe = document.createElement("span");
    probe.style.color = "var(--md-accent-ink)";
    probe.style.color = "var(--md-fg-muted)";
    document.body.append(probe);
    const muted = getComputedStyle(probe).color;
    probe.style.color = "var(--md-accent-ink)";
    const accent = getComputedStyle(probe).color;
    probe.remove();
    return {
      titleSize: titleEn.fontSize,
      titleColor: titleEn.color,
      titleMono: titleEn.fontFamily,
      countSize: count.fontSize,
      countColor: count.color,
      countMono: count.fontFamily,
      accent,
      muted,
    };
  });
  expect(headStyles.titleSize).toBe("12px");
  expect(headStyles.titleColor).toBe(headStyles.accent);
  expect(headStyles.countSize).toBe("12px");
  expect(headStyles.countColor).toBe(headStyles.muted);
  expect(headStyles.titleMono).toBe(headStyles.countMono);
}

async function expectMapCopy(page: Page, locale: Locale) {
  const map = page.locator(".md-por-map");
  await expect(map).toHaveCount(1);
  await expect(map).toHaveAttribute("role", "group");
  await expect(map).toHaveAttribute("aria-label", mapAria(locale));
  await expect(map.locator(".md-por-map-head span").first()).toHaveText(
    ui(locale, "knowledge.por-map-title"),
  );
  await expect(map.locator(".md-por-map-head .md-mono")).toHaveText("A1–A3 · L");

  const svg = map.locator("svg.md-por-scene");
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute("aria-hidden", "true");
  await expect(svg).toHaveAttribute("focusable", "false");
  expect(await svg.getAttribute("role")).toBeNull();
  await expect(svg.locator(".md-por-scene-sun")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-ridge-back")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-ridge")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-ground")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-trail")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-tree")).toHaveCount(3);
  await expect(svg.locator(".md-por-scene-reserve")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-flower")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-tent")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-radio")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-mast")).toHaveCount(1);
  await expect(svg.locator(".md-por-scene-battery")).toHaveCount(1);

  const pins = map.locator(".md-por-pin");
  await expect(pins).toHaveCount(PINS.length);
  for (const [index, pin] of PINS.entries()) {
    const node = pins.nth(index);
    await expect(node).toHaveAttribute("aria-hidden", "true");
    await expect(node).toHaveAttribute("data-tone", pin.tone);
    await expect(node.locator("b")).toHaveText(pin.p);
  }

  const legend = map.locator(".md-por-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.por-map-legend-aria"));
  const cells = legend.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, program] of PROGRAMS.entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", program.tone);
    await expect(cells.nth(index).locator("b")).toHaveText(program.no);
    await expect(cells.nth(index)).toHaveText(`${program.no}${program.code}`);
  }
  await expect(cells.nth(3)).toHaveAttribute("data-tone", "accent");
  await expect(cells.nth(3).locator("b")).toHaveText("L");
  await expect(cells.nth(3)).toHaveText(`L${ui(locale, "knowledge.por-legend-lookup")}`);
  await expect(map.locator(".md-por-map-note")).toHaveText(ui(locale, "knowledge.por-map-note"));
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-por-page .md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText(["3", "4", "2", "13"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    unitLabel(locale, "knowledge.por-count-programs", 3),
    unitLabel(locale, "knowledge.cw-tip-count", 4),
    unitLabel(locale, "knowledge.por-count-modes", 2),
    unitLabel(locale, "knowledge.por-count-segments", 13),
  ]);
  await expect(cells.locator("i")).toHaveText([
    "SOTA / POTA / WWFF",
    [
      ui(locale, "knowledge.por-tip-short-light"),
      ui(locale, "knowledge.band"),
      ui(locale, "knowledge.por-tip-short-spot"),
      ui(locale, "rpg.station-safety"),
    ].join(" / "),
    fill(ui(locale, "common.pair"), [
      [ui(locale, "radio.sota-summits"), ui(locale, "radio.pota-parks")].join(" / "),
      ui(locale, "knowledge.por-needs-backend"),
    ]),
    "3 × 3 + 4",
  ]);
}

async function expectProgramsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-por-programs");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.por-programs-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    `${uiCount(locale, "learning.exam-schedule-count-checks", 3)} · A1–A3`,
  );
  await expect(panel.locator(".md-por-intro-p")).toHaveText(
    ui(locale, "knowledge.por-programs-intro"),
  );
  const cards = panel.locator(".md-por-program");
  await expect(cards).toHaveCount(PROGRAMS.length);
  for (const [index, program] of PROGRAMS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-key", program.key);
    await expect(card).toHaveAttribute("data-tone", program.tone);
    await expect(card.locator(".md-por-program-no")).toHaveText(program.no);
    await expect(card.locator(".md-por-program-en")).toHaveText(program.en);
    await expect(card.locator(".md-por-program-title h4")).toHaveText(program.code);
    await expect(card.locator(".md-por-program-field")).toHaveText(ui(locale, program.fieldKey));
    await expect(card.locator(".md-por-program-full")).toHaveText(body(locale, program.full));
    await expect(card.locator(".md-por-program-desc")).toHaveText(body(locale, program.desc));
    await expect(card.locator(".md-por-program-key")).toHaveText(ui(locale, program.keyKey));
    await expect(card.locator(".md-por-program-play")).toHaveText(ui(locale, program.playKey));
    const glyph = card.locator("svg.md-por-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
  }
  const glyphPaths = await cards.evaluateAll((nodes) =>
    nodes.map((node) => node.querySelectorAll("svg.md-por-glyph path").length),
  );
  expect(glyphPaths).toEqual([3, 4, 4]);
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.por-programs-foot"),
  );
}

async function expectLookupPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-por-lookup");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.por-lookup-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    `${uiCount(locale, "knowledge.por-count-modes", 2)} · ${ui(locale, "knowledge.por-needs-backend")}`,
  );
  await expect(panel.locator(".md-por-intro-p")).toHaveText(ui(locale, "knowledge.por-lookup-intro"));
  await expect(panel.locator(".md-por-console-brief")).toHaveText(
    ui(locale, "radio.enter-a-sota-summit"),
  );
  await expect(panel.locator(".md-por-console-title")).toHaveText(
    ui(locale, "knowledge.por-console-title"),
  );

  const radios = panel.locator(".md-por-modes [role='radio']");
  await expect(radios).toHaveCount(2);
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "false");
  await expect(radios.nth(0)).toHaveText("SOTA" + ui(locale, "knowledge.por-field-summit"));
  await expect(radios.nth(1)).toHaveText("POTA" + ui(locale, "knowledge.por-field-park"));

  const input = page.getByLabel(ui(locale, "radio.reference-label"), { exact: true });
  await expect(input).toHaveCount(1);
  await expect(input).toHaveAttribute("placeholder", ui(locale, "radio.e-g-g-sp"));
  await expect(panel.locator(".md-por-field-hint")).toHaveText(ui(locale, "radio.e-g-g-sp"));
  await expect(panel.getByRole("button", { name: ui(locale, "log.look-up"), exact: true })).toBeVisible();
  await expect(panel.locator(".md-por-console-foot")).toHaveText(
    ui(locale, "knowledge.por-console-rule"),
  );
  await expect(panel.locator(".md-por-source")).toHaveText(ui(locale, "radio.data-from-sota-pota"));
  await expect(panel.locator(".md-por-results")).toHaveCount(1);
  expect((await panel.locator(".md-por-results").innerText()).trim()).toBe("");

  const table = panel.getByRole("table", { name: ui(locale, "knowledge.por-field-table-aria") });
  await expect(table).toBeVisible();
  await expect(table.locator("thead th")).toHaveText([
    ui(locale, "knowledge.radiogram-field"),
    ui(locale, "radio.sota-summits"),
    ui(locale, "radio.pota-parks"),
    ui(locale, "knowledge.por-fields-shown-head"),
  ]);
  const rows = table.locator("tbody tr");
  await expect(rows).toHaveCount(FIELDS.length);
  for (const [index, field] of FIELDS.entries()) {
    const row = rows.nth(index);
    const cells = row.locator("th, td");
    await expect(cells.nth(0)).toHaveText(ui(locale, field.labelKey));
    await expect(cells.nth(1)).toHaveText(field.sota);
    await expect(cells.nth(2)).toHaveText(field.pota);
    await expect(cells.nth(3)).toHaveText(ui(locale, field.shownKey));
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(lookupFoot(locale));
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-por-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.por-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    `${uiCount(locale, "knowledge.cw-tip-count", 4)} · B1–B4`,
  );
  await expect(panel.locator(".md-por-intro-p")).toHaveText(ui(locale, "knowledge.por-tips-intro"));
  const cards = panel.locator(".md-por-tip");
  await expect(cards).toHaveCount(TIPS.length);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-key", tip.key);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-por-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-por-tip-short")).toHaveText(ui(locale, tip.shortKey));
    await expect(card.locator(".md-por-tip-en")).toHaveText(tip.en);
    await expect(card.locator(".md-por-tip-scene span")).toHaveText(ui(locale, tip.whenKey));
    await expect(card.locator(".md-por-tip-scene")).toHaveText(
      `${ui(locale, tip.whenKey)}${ui(locale, tip.atKey)}`,
    );
    await expect(card.locator(".md-por-tip-key")).toHaveText(ui(locale, tip.keyKey));
    await expect(card.locator(".md-por-tip-chips span")).toHaveText(
      tip.chipKeys.map((key) => ui(locale, key)),
    );
    await expect(card.locator(".md-por-tip-text")).toHaveText(body(locale, tip.text));
  }

  const strip = panel.locator(".md-por-pack-wrap");
  await expect(strip.locator(".md-por-pack-head span").first()).toHaveText(
    ui(locale, "knowledge.por-pack-head"),
  );
  await expect(strip.locator(".md-por-pack-head .md-mono")).toHaveText("B1 + B4");
  const pack = strip.locator(".md-por-pack");
  await expect(pack).toHaveAttribute("role", "list");
  await expect(pack).toHaveAttribute("aria-label", ui(locale, "knowledge.por-pack-aria"));
  const items = pack.locator(".md-por-pack-item");
  await expect(items).toHaveCount(PACK.length);
  for (const [index, item] of PACK.entries()) {
    await expect(items.nth(index)).toHaveAttribute("data-tone", item.tone);
    await expect(items.nth(index)).toHaveText(ui(locale, item.key));
    await expect(items.nth(index).locator("svg.md-por-pack-glyph")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  }
  await expect(strip.locator(".md-por-pack-note")).toHaveText(ui(locale, "knowledge.por-pack-note"));
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.por-tips-foot"));
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectMapCopy(page, locale);
  await expectReadouts(page, locale);
  await expectProgramsPanel(page, locale);
  await expectLookupPanel(page, locale);
  await expectTipsPanel(page, locale);
  const pageText = (await page.locator(".md-por-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风户外便携操作：页头设台图、4 项读数、项目卡、查询台与要点卡", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPortable(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 设计板专用面板 / 类名 / 签名徽标不进产品页；页内只有一个主操作按钮（查询）。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-por-page h2")).toHaveCount(3);
  await expect(page.locator(".md-por-page .md-por-submit")).toHaveCount(1);
  await expect(page.locator(".md-por-modes [role='radio']")).toHaveCount(2);
  await expect(page.locator(".md-por-page .md-panel-foot")).toHaveCount(3);
  await expect(page.locator(".md-por-page .md-por-after")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-por-head-side").boundingBox())!.width)).toBe(380);

  // 02 字段表是面板主表：滚动容器按 `.md-table-edge` 贴到面板左右内沿（首 / 末列保留 14px 内距）。
  const tableEdge = await page.evaluate(() => {
    const panel = document.querySelector("#md-por-lookup")!.getBoundingClientRect();
    const wrap = document.querySelector("#md-por-lookup .md-table-edge")!.getBoundingClientRect();
    const first = document.querySelector("#md-por-lookup .md-table-edge thead th")!;
    return {
      panelLeft: panel.left,
      panelRight: panel.right,
      wrapLeft: wrap.left,
      wrapRight: wrap.right,
      firstPadLeft: getComputedStyle(first).paddingLeft,
    };
  });
  expect(Math.abs(tableEdge.wrapLeft - (tableEdge.panelLeft + 1))).toBeLessThan(0.5);
  expect(Math.abs(tableEdge.wrapRight - (tableEdge.panelRight - 1))).toBeLessThan(0.5);
  expect(tableEdge.firstPadLeft).toBe("14px");

  const panelStyles = await page.evaluate(() =>
    ["#md-por-programs", "#md-por-lookup", "#md-por-tips"].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return [
        style.display,
        style.padding,
        style.borderLeftWidth,
        style.borderRadius,
        style.backgroundColor,
      ].join("|");
    }),
  );
  expect(new Set(panelStyles).size, "三块面板共用同一套面板样式").toBe(1);
});

test("现代风户外便携操作：编号查询命中、切换模式与本地激活次数", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  await seedLog(page, [
    { callsign: "A1", my_sota_ref: "g/sp-001" },
    { callsign: "A2", my_sota_ref: "G/SP-001" },
    { callsign: "A3", my_pota_ref: "K-0001" },
  ]);
  await stubApi(page, {
    "/api/sota": (url: URL) =>
      url.searchParams.get("ref") === "G/SP-001"
        ? {
            reference: "G/SP-001",
            name: "Test Summit",
            region: "G · Test",
            altitude_m: 518,
            points: 5,
            latitude: 53.1234,
            longitude: -1.9876,
          }
        : {},
    "/api/pota": {
      reference: "K-0001",
      name: "Test Park",
      entity: "US · Test",
      grid: "AA00aa",
      latitude: 40.1234,
      longitude: -105.9876,
    },
  });
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/portable");
  await expect(page.locator("#md-por-tips")).toHaveCount(1, { timeout: 15_000 });
  const panel = page.locator("#md-por-lookup");
  await panel.scrollIntoViewIfNeeded();
  await settleReveal(page);

  const input = page.getByLabel("编号", { exact: true });
  await input.fill("g/sp-001");
  await input.press("Enter");
  const result = panel.locator(".md-por-result");
  await expect(result).toHaveCount(1);
  await expect(result).toHaveAttribute("data-tone", "blue");
  await expect(result.locator(".md-por-result-tag")).toHaveText("SOTA");
  await expect(result.locator(".md-por-result-kind")).toHaveText("SUMMIT");
  await expect(result.locator(".md-por-result-ref")).toHaveText("G/SP-001");
  await expect(result.locator(".md-por-result-title")).toHaveText("Test Summit");
  await expect(result.locator(".md-por-result-region")).toHaveText("G · Test");
  await expect(result.locator(".md-por-result-readout [role='listitem']")).toHaveText([
    "海拔518 m",
    "积分5",
    "坐标53.1234, -1.9876",
  ]);
  await expect(result.locator(".md-por-result-local")).toHaveText(
    "本地日志已激活2次my_sota_ref",
  );
  await expect(result.locator(".md-por-result-local b")).toHaveText("2");

  // 切到 POTA：占位符改变，命中卡换成 POTA 的 6 字段与本地 1 次。
  const radios = panel.locator(".md-por-modes [role='radio']");
  await radios.nth(1).click();
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "false");
  await expect(input).toHaveAttribute("placeholder", "如 K-0001");
  await input.fill("k-0001");
  await panel.getByRole("button", { name: "查询", exact: true }).click();
  await expect(result).toHaveCount(1);
  await expect(result).toHaveAttribute("data-tone", "green");
  await expect(result.locator(".md-por-result-tag")).toHaveText("POTA");
  await expect(result.locator(".md-por-result-kind")).toHaveText("PARK");
  await expect(result.locator(".md-por-result-ref")).toHaveText("K-0001");
  await expect(result.locator(".md-por-result-title")).toHaveText("Test Park");
  await expect(result.locator(".md-por-result-region")).toHaveText("US · Test");
  await expect(result.locator(".md-por-result-readout [role='listitem']")).toHaveText([
    "网格AA00aa",
    "坐标40.1234, -105.9876",
  ]);
  await expect(result.locator(".md-por-result-local")).toHaveText(
    "本地日志已激活1次my_pota_ref",
  );
});

test("现代风户外便携操作：查询过短、查询中与失败只影响结果区", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  let release: (() => void) | undefined;
  let calls = 0;
  await page.route("**/api/**", async (route) => {
    calls += 1;
    await new Promise<void>((resolve) => {
      release = resolve;
    });
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        reference: "G/SP-001",
        name: "Test Summit",
        region: "G · Test",
        altitude_m: 518,
        points: 5,
        latitude: 53.1234,
        longitude: -1.9876,
      }),
    });
  });
  await page.goto("/portable");
  await expect(page.locator("#md-por-tips")).toHaveCount(1, { timeout: 15_000 });
  const panel = page.locator("#md-por-lookup");
  await panel.scrollIntoViewIfNeeded();
  await settleReveal(page);

  // 过短：只弹提示、不发请求、结果区保持为空。
  const input = page.getByLabel("编号", { exact: true });
  await input.fill("ab");
  await panel.getByRole("button", { name: "查询", exact: true }).click();
  await expect(
    page.locator('[data-slot="toast-text"]').filter({ hasText: "请输入编号，如 G/SP-001 或 K-0001" }),
  ).toBeVisible();
  expect(calls).toBe(0);
  expect((await panel.locator(".md-por-results").innerText()).trim()).toBe("");

  // 查询中：按钮锁定并显示「查询中…」，旧结果清空。
  await input.fill("G/SP-001");
  await panel.getByRole("button", { name: "查询", exact: true }).click();
  const busy = panel.getByRole("button", { name: "查询中…", exact: true });
  await expect(busy).toBeVisible();
  await expect(busy).toBeDisabled();
  await expect(panel.locator(".md-por-result")).toHaveCount(0);
  // 查询中按回车不得再发第二个请求（按钮锁定之外，回车路径也要拦住）。
  await input.press("Enter");
  await expect.poll(() => calls).toBe(1);
  await page.waitForTimeout(200);
  expect(calls).toBe(1);
  release?.();
  await expect(panel.locator(".md-por-result")).toHaveCount(1);
  await expect(panel.getByRole("button", { name: "查询", exact: true })).toBeEnabled();
});

test("现代风户外便携操作：失败只报一句，页面其余内容保持可用", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  await stubApi(page, {});
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/portable");
  await expect(page.locator("#md-por-tips")).toHaveCount(1, { timeout: 15_000 });
  const panel = page.locator("#md-por-lookup");
  await panel.scrollIntoViewIfNeeded();
  await settleReveal(page);
  await page.getByLabel("编号", { exact: true }).fill("K-0001");
  await panel.getByRole("button", { name: "查询", exact: true }).click();
  const failed = panel.locator(".md-por-result--failed");
  await expect(failed).toHaveCount(1);
  await expect(failed.locator(".md-por-result-tag")).toHaveText("查询失败");
  await expect(failed.locator(".md-por-result-fail")).toHaveText(
    "查询失败：编号不存在，或请确认已通过后端（dev-full / serve）访问。",
  );
  await expect(panel.locator(".md-por-result")).toHaveCount(1);
  await expect(page.locator("#md-por-programs .md-por-program")).toHaveCount(3);
  await expect(page.locator("#md-por-tips .md-por-tip")).toHaveCount(4);
});

test("现代风户外便携操作：设台图按宽重绘、高度封顶与各档版式", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPortable(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cols = (sel: string) => getComputedStyle(q(sel)).gridTemplateColumns.split(" ").length;
      const svg = document.querySelector<SVGSVGElement>(".md-por-scene")!;
      const stage = q(".md-por-map-stage");
      const stageBox = stage.getBoundingClientRect();
      const svgBox = svg.getBoundingClientRect();
      const vb = { w: svg.viewBox.baseVal.width, h: svg.viewBox.baseVal.height };
      const ctm = svg.getScreenCTM();
      const pins = Array.from(document.querySelectorAll<HTMLElement>(".md-por-pin"), (pin) => {
        const r = pin.getBoundingClientRect();
        return {
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          left: stageBox.left,
          right: stageBox.right,
          top: stageBox.top,
          bottom: stageBox.bottom,
        };
      });
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        svg: {
          w: svgBox.width,
          h: svgBox.height,
          vb,
          scaleX: ctm ? Math.abs(ctm.a) : 0,
          scaleY: ctm ? Math.abs(ctm.d) : 0,
        },
        stage: { w: stageBox.width, h: stageBox.height },
        side: q(".md-por-head-side").getBoundingClientRect().width,
        main: q(".md-por-head-main").getBoundingClientRect().width,
        pins,
        readoutCols: cols(".md-por-page .md-readout-band"),
        programCols: cols(".md-por-programs"),
        tipsCols: cols(".md-por-tips"),
        packCols: cols(".md-por-pack"),
        legendCols: cols(".md-por-legend"),
        consoleCols: cols(".md-por-console-body"),
      };
    });
    expect(layout.overflow, `${width} 横向溢出`).toBeLessThanOrEqual(0);
    expect(layout.svg.vb.h, `${width} viewBox 高`).toBe(240);
    expect(layout.svg.vb.w, `${width} viewBox 宽`).toBeGreaterThanOrEqual(380);
    expect(layout.svg.h, `${width} 设台图高度`).toBeLessThanOrEqual(MAP_VIEW.maxH + 0.5);
    expect(Math.abs(layout.svg.scaleX - layout.svg.scaleY), `${width} 不应拉伸`).toBeLessThan(0.02);
    expect(Math.abs(layout.svg.vb.w / layout.svg.vb.h - layout.svg.w / layout.svg.h)).toBeLessThan(0.03);
    if (width === 1440) {
      expect(Math.round(layout.side)).toBe(380);
      expect(layout.svg.vb.w).toBe(MAP_VIEW.w);
      expect(layout.consoleCols).toBe(3);
    }
    if (width < 1024) {
      expect(Math.abs(layout.side - layout.main), `${width} 右栏铺满`).toBeLessThan(1);
    }
    if (width >= 720) {
      expect(layout.readoutCols).toBe(4);
      expect(layout.legendCols).toBe(4);
      expect(layout.tipsCols).toBe(2);
      expect(layout.packCols).toBe(6);
    } else {
      expect(layout.readoutCols).toBe(2);
      expect(layout.legendCols).toBe(2);
      expect(layout.tipsCols).toBe(1);
      expect(layout.packCols).toBe(3);
      expect(layout.consoleCols).toBe(1);
    }
    expect(layout.programCols).toBe(width >= 900 ? 3 : 1);
    for (const pin of layout.pins) {
      expect(pin.cx).toBeGreaterThanOrEqual(pin.left);
      expect(pin.cx).toBeLessThanOrEqual(pin.right);
      expect(pin.cy).toBeGreaterThanOrEqual(pin.top);
      expect(pin.cy).toBeLessThanOrEqual(pin.bottom);
    }
  }
});

test("现代风户外便携操作：原地切换语言时读数、设台图与三块面板同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPortable(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(page, locale);
  }
});

test("现代风户外便携操作：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    await page.goto("/countdown");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-por-page .md-page-head",
        ".md-por-page .md-readout-band",
        "#md-por-programs .md-por-program",
        "#md-por-lookup .md-por-console",
        "#md-por-tips .md-por-tip",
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
              root.querySelectorAll<HTMLElement>(".md-por-page > [aria-hidden='true']"),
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
        link.href = "/portable";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、读数、01、02 与 03 都应挂载`).not.toContain(0);
    expect(batches.slice(1, 3), `${locale}：读数与 01 应与页头同步出现`).toEqual([
      batches[0],
      batches[0],
    ]);
    expect(batches[3], `${locale}：02 编号查询不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：03 便携要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-por-tips")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-por-lookup", "#md-por-tips"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights[0], `${locale} @ ${width} 02 挂载后不应低于占位`).toBeGreaterThanOrEqual(
        PLACEHOLDERS[0],
      );
      expect(heights[1], `${locale} @ ${width} 03 挂载后不应低于占位`).toBeGreaterThanOrEqual(
        PLACEHOLDERS[1],
      );
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风户外便携操作：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPortable(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${locale} @ ${width} 横向溢出`).toBeLessThanOrEqual(0);
    }
  });
}

for (const theme of ["dark", "light"] as const) {
  test(`现代风户外便携操作：${theme} 1440 / 390 三语 axe 零违规`, async ({ page }) => {
    for (const locale of LOCALES) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await openPortable(page, { locale, theme });
      await revealPanels(page);
      await waitSettled(page);
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        await settleFrames(page);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .disableRules(AXE_DISABLED_RULES)
          .analyze();
        const summary = results.violations
          .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
          .join(" | ");
        expect(summary, `${theme} ${locale} ${width}`).toBe("");
      }
    }
  });
}

test("像素风户外便携操作：旧版三块卡片与查询冒烟", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  await stubApi(page, {});
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("locale", "zh");
  });
  await page.goto("/portable");
  await expect(page.getByRole("heading", { level: 1, name: "户外便携操作" })).toBeVisible();
  await expect(page.getByRole("table", { name: "主要项目" })).toBeVisible();
  await expect(page.locator("main input")).toHaveCount(1);
  await page.locator("main input").fill("G/SP-001");
  await page.getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator("main").getByText(/查询失败：编号不存在/)).toBeVisible();

  // 像素风不经过 `KnowledgePage`，词典也要挂上：英文界面下 7 段 core 正文不得停在中文
  // （旧 bug：`use_knowledge_i18n` 只挂在现代分支，像素风在 en / es 直接打开会漏出中文）。
  await page.addInitScript(() => localStorage.setItem("locale", "en"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Portable Operation" })).toBeVisible();
  const table = page.getByRole("table", { name: "Main programmes" });
  await expect(table).toContainText(body("en", "Summits On The Air，山峰通联"));
  await expect(table).toContainText(body("en", "在指定公园内设台，与 SOTA 类似但更易参与。"));
  await expect(page.locator("main")).toContainText(
    body("en", "户外注意安全：防雷、防雨、携带充足电源与饮水。"),
  );
  await expect(page.locator("main")).not.toContainText("装备轻量化");
});
