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
 * 现代风国内业余卫星与 409 MHz 对讲机（`/china-ham`，S9 星地双题台 ORBIT & GROUND）。
 *
 * 覆盖：页头（4 组派生计数 / 副标题 / 范围说明 / 320px 频段归属梯）→ 01 核心概念
 * （A 太空段 / B 地面段）→ 02 六星转发器台（制式条 + 3 个范围 + 6 行读数卡 + 信标 −15 kHz）→
 * 03 双身份证（20 格信道尺 + 业余段内嵌条）+ 6 维对读（设备限制行「不得越界」）→ 04 要点；
 * 三语原地切换；三语 × 多档宽度零溢出；Deferred 分批挂载与占位；深浅色 axe 扫描；像素风冒烟。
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

/** 西语读数的小数点换逗号（与译文正文一致）；CSS 用的百分比不换。 */
function num(locale: Locale, text: string): string {
  return locale === "es" ? text.replace(/\./g, ",") : text;
}

function range(locale: Locale, start: string, end: string): string {
  return `${num(locale, start)}–${num(locale, end)}`;
}

/** 与 core `CHINA_HAM_CONCEPTS` / `CHM_CONCEPT_META` 同序的 4 条概念。 */
const CONCEPTS = [
  {
    term: "希望二号（XW-2）",
    text: "中国业余卫星系列（CAS-3），共 6 颗，均搭载 U/V 模式 20 kHz 带宽线性转发器；多颗已再入，可用状态以 AMSAT 现状为准。",
    tone: "blue",
    glyph: "orbit",
    segment: "space",
  },
  {
    term: "线性转发器",
    text: "把上行通带里的整段信号搬到下行通带，SSB/CW 可同时通联；XW-2 为反相（上行向高、下行向低）。",
    tone: "blue",
    glyph: "transponder",
    segment: "space",
  },
  {
    term: "公众对讲机",
    text: "工作于 409 MHz 频段、免执照的低功率对讲机，只用于短距离日常通信，不能进业余频段。",
    tone: "green",
    glyph: "pmr",
    segment: "ground",
  },
  {
    term: "业余手台",
    text: "工作在业余频段的收发信机，操作者须持操作证书、设备须办执照，功率与用途都受业余电台规则约束。",
    tone: "gold",
    glyph: "ham",
    segment: "ground",
  },
] as const;

/** 与 core `XW2_TRANSPONDERS` 同序的 6 颗卫星（名称 / 下行 / 上行 / CW 信标）。 */
const XW2 = [
  ["XW-2A（CAS-3A）", "145.675", "435.040", "145.660"],
  ["XW-2B（CAS-3B）", "145.740", "435.100", "145.725"],
  ["XW-2C（CAS-3C）", "145.805", "435.160", "145.790"],
  ["XW-2D（CAS-3D）", "145.870", "435.220", "145.855"],
  ["XW-2E（CAS-3E）", "145.925", "435.280", "145.910"],
  ["XW-2F（CAS-3F）", "145.990", "435.340", "145.975"],
] as const;

/** 与 core `PMR_VS_HAM` 同序的 6 维对比。 */
const PMR = [
  ["使用频段", "409.7500–409.9875 MHz（12.5 kHz 间隔 20 个信道）", "430–440 MHz 业余 UHF 段（次要业务）"],
  ["执照", "免执照、免频率使用许可", "需《业余无线电台操作证书》+ 电台执照"],
  ["发射功率", "低功率（约 0.5 W e.r.p.，以附件 3 为准）", "按执照类别，可较大功率"],
  ["干扰保护", "不得要求免受有害干扰", "按业余业务规则，次要业务需避让主要业务"],
  ["设备限制", "不得具备使用业余电台频段的能力", "不得按公众对讲机免执照使用"],
  ["典型用途", "短距离日常通信（家庭、户外）", "业余无线电通信与实验"],
] as const;

const TIPS = [
  "XW-2 转发器频率是发射时的设计值；卫星会随寿命关停，操作前务必查 AMSAT 卫星状态页确认还在不在。",
  "公众对讲机「免执照」只适用于 409 MHz 低功率那一类：拿业余手台当公众对讲机用、或把公众对讲机改到业余频段，都违反各自的规则。",
  "公众对讲机与业余手台的频段、功率、执照要求完全不同，两者不能互相替代。",
  "409 MHz 公众对讲机不享有干扰保护，遇到干扰自行换信道即可。",
] as const;

const TIP_TAG_KEYS = [
  "knowledge.lor-tip-tag-currency",
  "knowledge.chm-tag-cross",
  "knowledge.chm-tag-swap",
  "knowledge.anz-tag-noise",
] as const;

const MODE_CHIP_KEYS = [
  "knowledge.chm-mode-uv",
  "radio.linear-inverting",
  "knowledge.chm-mode-bandwidth",
  "knowledge.chm-mode-ssb-cw",
  "knowledge.china-ham-beacon",
] as const;

const DOWN = ["145.675", "145.990"] as const;
const UP = ["435.040", "435.340"] as const;
const BEACON = ["145.660", "145.975"] as const;
const PMR_BAND = ["409.7500", "409.9875"] as const;
const HAM_BAND = ["430", "440"] as const;
const CHANNELS = 20;
const GUARD_ROW = 4;

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自表内读数",
  "表内读数",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "页尾位置",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-chm-",
];

/** 页头 4 组派生计数。 */
function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.mdm-concept-count", CONCEPTS.length),
    uiCount(locale, "knowledge.chm-count-transponders", XW2.length),
    uiCount(locale, "knowledge.chm-count-aspects", PMR.length),
    uiCount(locale, "knowledge.lc-tip-count", TIPS.length),
  ].join(" · ");
}

/** Deferred 占位（`24.5rem` / `31rem` / `13.5rem`，root 16px 下的高度，见 performance.md §2）。 */
const PLACEHOLDERS = [392, 496, 216];

/** 卫星名拆成「主名」+「括号副名」（与页面排版同口径）。 */
function splitName(localized: string): [string, string] {
  const fullWidth = localized.indexOf("（");
  const pos = fullWidth >= 0 ? fullWidth : localized.indexOf("(");
  if (pos < 0) return [localized, ""];
  const main = localized.slice(0, pos).trimEnd();
  return [main, localized.slice(main.length)];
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

async function openChinaHam(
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
  await page.goto("/china-ham");
  await expect(page.locator(".md-chm-page")).toBeVisible();
  await expect(page.locator(".md-chm-page .md-page-head")).toBeVisible();
  await expect(page.locator(".md-chm-tips-panel")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-chm-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#md-chm-concepts",
    "#md-chm-xw2",
    "#md-chm-pair",
    ".md-chm-tips-panel",
  ]) {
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

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.china-ham") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.chm-kicker"));
  await expect(page.locator(".md-chm-title-en")).toHaveText(ui(locale, "knowledge.chm-title-en"));
  await expect(page.locator(".md-chm-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.china-ham-subtitle"));
  await expect(page.locator(".md-chm-scope")).toHaveText(uiCount(locale, "knowledge.chm-scope", XW2.length));
}

async function expectBand(page: Page, locale: Locale) {
  const band = page.locator(".md-chm-band");
  await expect(band).toHaveAttribute("role", "img");
  const aria = fill(ui(locale, "knowledge.chm-band-aria"), [
    num(locale, DOWN[0]),
    num(locale, DOWN[1]),
    num(locale, PMR_BAND[0]),
    num(locale, PMR_BAND[1]),
    num(locale, HAM_BAND[0]),
    num(locale, HAM_BAND[1]),
    num(locale, UP[0]),
    num(locale, UP[1]),
  ]);
  await expect(band).toHaveAttribute("aria-label", aria);
  await expect(band.locator(".md-chm-band-head span")).toHaveText([
    ui(locale, "knowledge.chm-band-title"),
    ui(locale, "knowledge.chm-band-scale"),
  ]);

  const rows = band.locator(".md-chm-band-row");
  await expect(rows).toHaveCount(3);
  const expected = [
    ["blue", range(locale, DOWN[0], DOWN[1]), "knowledge.chm-band-down-role", uiCount(locale, "knowledge.chm-band-down-tag", XW2.length)],
    ["green", range(locale, PMR_BAND[0], PMR_BAND[1]), "knowledge.chm-band-pmr-role", uiCount(locale, "knowledge.chm-band-pmr-tag", CHANNELS)],
    ["gold", range(locale, HAM_BAND[0], HAM_BAND[1]), "knowledge.chm-band-ham-role", ui(locale, "knowledge.lor-band-license-licensed")],
  ] as const;
  for (const [index, [tone, rangeText, roleKey, tag]] of expected.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tone", tone);
    await expect(row.locator(".md-chm-band-range")).toContainText(rangeText);
    await expect(row.locator(".md-chm-band-range i")).toHaveText("MHz");
    await expect(row.locator(".md-chm-band-role")).toContainText(ui(locale, roleKey));
    await expect(row.locator(".md-chm-band-tag")).toHaveText(tag);
  }
  await expect(rows.nth(2).locator(".md-chm-band-role i")).toHaveText(
    fill(ui(locale, "knowledge.chm-band-ham-meta"), [range(locale, UP[0], UP[1])]),
  );
  await expect(band.locator(".md-chm-band-note")).toHaveText(ui(locale, "knowledge.chm-band-note"));
}

async function expectConcepts(page: Page, locale: Locale) {
  const panel = page.locator("#md-chm-concepts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.chm-concepts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "knowledge.chm-concepts-meta"), [String(CONCEPTS.length), "2", "2"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const segments = panel.locator(".md-chm-segment");
  await expect(segments).toHaveCount(2);
  const rails = [
    ["blue", "A", "knowledge.chm-seg-space", "knowledge.chm-seg-space-en"],
    ["green", "B", "knowledge.chm-seg-ground", "knowledge.chm-seg-ground-en"],
  ] as const;
  for (const [index, [tone, no, nameKey, enKey]] of rails.entries()) {
    const segment = segments.nth(index);
    await expect(segment).toHaveAttribute("data-tone", tone);
    await expect(segment.locator(".md-chm-segment-no")).toHaveText(no);
    await expect(segment.locator(".md-chm-segment-name")).toHaveText(ui(locale, nameKey));
    await expect(segment.locator(".md-chm-segment-en")).toHaveText(ui(locale, enKey));
    await expect(segment.locator(".md-chm-segment-n")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 2),
    );
    await expect(segment.locator(".md-chm-concept")).toHaveCount(2);
  }

  const cards = panel.locator(".md-chm-concept");
  await expect(cards).toHaveCount(CONCEPTS.length);
  for (const [index, concept] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card.locator(".md-chm-concept-no")).toHaveText(
      String(index + 1).padStart(2, "0"),
    );
    await expect(card.locator(".md-chm-concept-term")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-chm-concept-text")).toHaveText(body(locale, concept.text));
    const glyph = card.locator(".md-chm-concept-glyph");
    await expect(glyph).toHaveAttribute("data-glyph", concept.glyph);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    if (concept.glyph === "pmr") {
      await expect(glyph.locator(".md-chm-glyph-pmr-grid i")).toHaveCount(CHANNELS);
    } else {
      const svg = glyph.locator("svg.md-chm-glyph-svg");
      await expect(svg).toHaveCount(1);
      await expect(svg).toHaveAttribute("viewBox", "0 0 68 40");
      await expect(svg).toHaveAttribute("aria-hidden", "true");
    }
  }
}

async function expectXw2(page: Page, locale: Locale) {
  const panel = page.locator("#md-chm-xw2");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.chm-xw2-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.chm-xw2-meta", XW2.length),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.chm-xw2-foot"));

  await expect(panel.locator(".md-chm-modes")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.chm-modes-aria"),
  );
  await expect(panel.locator(".md-chm-mode")).toHaveText(
    MODE_CHIP_KEYS.map((key) => ui(locale, key)),
  );

  const ranges = panel.locator(".md-chm-range");
  await expect(ranges).toHaveCount(3);
  const rangeExpect = [
    ["knowledge.chm-range-down", range(locale, DOWN[0], DOWN[1])],
    ["knowledge.chm-range-up", range(locale, UP[0], UP[1])],
    ["knowledge.chm-range-beacon", range(locale, BEACON[0], BEACON[1])],
  ] as const;
  for (const [index, [key, text]] of rangeExpect.entries()) {
    const node = ranges.nth(index);
    await expect(node.locator("span")).toHaveText(ui(locale, key));
    await expect(node.locator("b")).toHaveText(text);
    await expect(node.locator("i")).toHaveText("MHz");
  }
  await expect(ranges.nth(2)).toHaveAttribute("data-tone", "muted");

  await expect(panel.locator(".md-chm-xw2-head span")).toHaveText([
    "",
    ui(locale, "radio.satellite"),
    ui(locale, "knowledge.china-ham-downlink"),
    ui(locale, "knowledge.china-ham-uplink"),
    ui(locale, "knowledge.china-ham-beacon"),
    ui(locale, "knowledge.chm-delta-head"),
  ]);

  const rows = panel.locator(".md-chm-xw2-row");
  await expect(rows).toHaveCount(XW2.length);
  for (const [index, [name, down, up, beacon]] of XW2.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-chm-xw2-no")).toHaveText(String(index + 1).padStart(2, "0"));
    const [main, sub] = splitName(body(locale, name));
    await expect(row.locator(".md-chm-xw2-sat b")).toHaveText(main);
    await expect(row.locator(".md-chm-xw2-sat i")).toHaveText(sub);

    const cells = row.locator(".md-chm-xw2-cell");
    await expect(cells).toHaveCount(3);
    const cellExpect = [
      ["down", "knowledge.china-ham-downlink", "knowledge.chm-short-down", "↓", num(locale, down)],
      ["up", "knowledge.china-ham-uplink", "knowledge.chm-short-up", "↑", num(locale, up)],
      ["beacon", "knowledge.china-ham-beacon", "knowledge.china-ham-beacon", "•", num(locale, beacon)],
    ] as const;
    for (const [cellIndex, [dir, keyKey, shortKey, glyph, value]] of cellExpect.entries()) {
      const cell = cells.nth(cellIndex);
      await expect(cell).toHaveAttribute("data-dir", dir);
      await expect(cell.locator(".sr-only")).toHaveText(ui(locale, keyKey));
      await expect(cell.locator(".md-chm-xw2-short")).toHaveText(ui(locale, shortKey));
      await expect(cell.locator(".md-chm-xw2-dir")).toHaveText(glyph);
      await expect(cell.locator(".md-chm-xw2-value b")).toHaveText(value);
      await expect(cell.locator(".md-chm-xw2-value i")).toHaveText(" MHz");
    }

    const delta = row.locator(".md-chm-xw2-delta");
    await expect(delta.locator(".sr-only")).toHaveText(
      fill(ui(locale, "knowledge.chm-delta-sr"), ["15"]),
    );
    await expect(delta.locator("span[aria-hidden='true']")).toHaveText("−15 kHz");
  }
}

async function expectPair(page: Page, locale: Locale) {
  const panel = page.locator("#md-chm-pair");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.chm-pair-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.chm-pair-meta", PMR.length),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const cards = panel.locator(".md-chm-id");
  await expect(cards).toHaveCount(2);
  const pmr = cards.nth(0);
  await expect(pmr).toHaveAttribute("data-tone", "green");
  await expect(pmr.locator(".md-chm-id-no")).toHaveText("01");
  await expect(pmr.locator(".md-chm-id-title")).toHaveText(ui(locale, "knowledge.china-ham-pmr"));
  await expect(pmr.locator(".md-chm-id-stamp")).toHaveText(
    ui(locale, "knowledge.lor-band-license-exempt"),
  );
  const ch20 = pmr.locator(".md-chm-ch20");
  await expect(ch20).toHaveAttribute("role", "img");
  await expect(ch20).toHaveAttribute(
    "aria-label",
    fill(ui(locale, "knowledge.chm-ch20-aria"), [
      num(locale, PMR_BAND[0]),
      num(locale, PMR_BAND[1]),
      String(CHANNELS),
    ]),
  );
  await expect(ch20.locator(".md-chm-ch20-head span")).toHaveText([
    num(locale, PMR_BAND[0]),
    uiCount(locale, "knowledge.chm-ch20-mid", CHANNELS),
    num(locale, PMR_BAND[1]),
  ]);
  await expect(ch20.locator(".md-chm-ch20-grid i")).toHaveCount(CHANNELS);
  await expect(ch20.locator(".md-chm-ch20-foot span")).toHaveText([
    "CH 01",
    ui(locale, "knowledge.chm-ch20-foot"),
    "CH 20",
  ]);
  await expect(pmr.locator(".md-chm-id-note")).toHaveText(
    uiCount(locale, "knowledge.chm-pmr-note", CHANNELS),
  );

  const ham = cards.nth(1);
  await expect(ham).toHaveAttribute("data-tone", "gold");
  await expect(ham.locator(".md-chm-id-no")).toHaveText("02");
  await expect(ham.locator(".md-chm-id-title")).toHaveText(ui(locale, "knowledge.china-ham-ham"));
  await expect(ham.locator(".md-chm-id-stamp")).toHaveText(ui(locale, "knowledge.chm-stamp-ham"));
  const band = ham.locator(".md-chm-ham");
  await expect(band).toHaveAttribute("role", "img");
  await expect(band).toHaveAttribute(
    "aria-label",
    fill(ui(locale, "knowledge.chm-ham-aria"), [
      num(locale, HAM_BAND[0]),
      num(locale, HAM_BAND[1]),
      num(locale, UP[0]),
      num(locale, UP[1]),
    ]),
  );
  await expect(band.locator(".md-chm-ham-head span")).toHaveText([
    num(locale, HAM_BAND[0]),
    ui(locale, "knowledge.chm-band-ham-role"),
    `${num(locale, HAM_BAND[1])} MHz`,
  ]);
  const inset = await band.locator(".md-chm-ham-inset").evaluate((el) => ({
    left: (el as HTMLElement).style.left,
    width: (el as HTMLElement).style.width,
  }));
  expect(inset).toEqual({ left: "50.4%", width: "3%" });
  await expect(band.locator(".md-chm-ham-foot span")).toHaveText([
    `${range(locale, UP[0], UP[1])} ↑`,
    ui(locale, "knowledge.chm-ham-foot"),
  ]);
  await expect(ham.locator(".md-chm-id-note")).toHaveText(
    fill(ui(locale, "knowledge.chm-ham-note"), [
      num(locale, HAM_BAND[0]),
      num(locale, HAM_BAND[1]),
    ]),
  );

  await expect(panel.locator(".md-chm-cmp-head span")).toHaveText([
    ui(locale, "knowledge.china-ham-dimension"),
    ui(locale, "knowledge.china-ham-pmr"),
    ui(locale, "knowledge.china-ham-ham"),
  ]);
  const rows = panel.locator(".md-chm-cmp-row");
  await expect(rows).toHaveCount(PMR.length);
  for (const [index, [dim, pmrText, hamText]] of PMR.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-guard", index === GUARD_ROW ? "1" : "");
    await expect(row.locator(".md-chm-cmp-no")).toHaveText(String(index + 1).padStart(2, "0"));
    await expect(row.locator(".md-chm-cmp-name")).toHaveText(body(locale, dim));
    await expect(row.locator(".md-chm-cmp-guard")).toHaveCount(index === GUARD_ROW ? 1 : 0);
    if (index === GUARD_ROW) {
      await expect(row.locator(".md-chm-cmp-guard")).toHaveText(ui(locale, "knowledge.chm-guard"));
    }
    const cells = row.locator(".md-chm-cmp-cell");
    await expect(cells).toHaveCount(2);
    await expect(cells.nth(0)).toHaveAttribute("data-tone", "green");
    await expect(cells.nth(0).locator(".md-chm-cmp-key")).toHaveText(
      ui(locale, "knowledge.china-ham-pmr"),
    );
    await expect(cells.nth(0).locator(".md-chm-cmp-text")).toHaveText(body(locale, pmrText));
    await expect(cells.nth(1)).toHaveAttribute("data-tone", "gold");
    await expect(cells.nth(1).locator(".md-chm-cmp-key")).toHaveText(
      ui(locale, "knowledge.china-ham-ham"),
    );
    await expect(cells.nth(1).locator(".md-chm-cmp-text")).toHaveText(body(locale, hamText));
  }
}

async function expectTips(page: Page, locale: Locale) {
  const panel = page.locator(".md-chm-tips-panel");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.chm-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", TIPS.length),
  );
  const rows = panel.locator(".md-chm-tip");
  await expect(rows).toHaveCount(TIPS.length);
  for (const [index, tip] of TIPS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tip", String(index + 1));
    await expect(row.locator(".md-chm-tip-no")).toHaveText(String(index + 1).padStart(2, "0"));
    await expect(row.locator(".md-chm-tip-tag")).toHaveText(ui(locale, TIP_TAG_KEYS[index]));
    await expect(row.locator(".md-chm-tip-text")).toHaveText(body(locale, tip));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectBand(page, locale);
  await expectConcepts(page, locale);
  await expectXw2(page, locale);
  await expectPair(page, locale);
  await expectTips(page, locale);

  // 全部核心原文逐字上页（译文经知识库词典）。
  const pageText = await page.locator(".md-chm-page").innerText();
  const allCopy: string[] = [
    ...CONCEPTS.flatMap((c) => [body(locale, c.term), body(locale, c.text)]),
    ...XW2.map((row) => body(locale, row[0])),
    ...PMR.flatMap((row) => [body(locale, row[0]), body(locale, row[1]), body(locale, row[2])]),
    ...TIPS.map((tip) => body(locale, tip)),
  ];
  expect(allCopy).toHaveLength(36);
  for (const text of allCopy) {
    expect(pageText, `缺少 ${locale} 原文：${text}`).toContain(text);
  }
  for (const phrase of LEAK_PHRASES) {
    expect(pageText, `残留设计期说明「${phrase}」`).not.toContain(phrase);
  }

  // 只读速查：没有按钮 / 输入控件 / 链接，也没有设计板类名或多余脚注。
  await expect(
    page.locator(".md-chm-page button, .md-chm-page input, .md-chm-page select, .md-chm-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-chm-page a")).toHaveCount(0);
  await expect(page.locator(".md-chm-page .md-panel-foot")).toHaveCount(1);
  await expect(page.locator(".md-chm-page [class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-chm-page [class*='s9-chm']")).toHaveCount(0);

  // 面板标题自带 01–04，不叠加阅读签名的章节自动编号。
  const counters = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-chm-page .md-panel-head-title"),
      (el) => getComputedStyle(el, "::before").content,
    ),
  );
  expect(counters).toEqual(["none", "none", "none", "none"]);
}

const WIDTHS = [1440, 1280, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

test("现代风国内卫星专题：页头频段梯、4 块面板与原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openChinaHam(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
});

test("现代风国内卫星专题：各档宽度版式与双身份证重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openChinaHam(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const firstTrack = (sel: string) => cs(sel).gridTemplateColumns.split(" ")[0];
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const glyph = document.querySelector<SVGSVGElement>(".md-chm-glyph-svg")!;
      const glyphBox = glyph.getBoundingClientRect();
      const ctm = glyph.getScreenCTM();
      const leafSelectors = [
        ".md-chm-scope",
        ".md-chm-count span",
        ".md-chm-band-head span",
        ".md-chm-band-range",
        ".md-chm-band-role",
        ".md-chm-band-role i",
        ".md-chm-band-tag",
        ".md-chm-band-note",
        ".md-chm-segment-no",
        ".md-chm-segment-name",
        ".md-chm-segment-en",
        ".md-chm-segment-n",
        ".md-chm-concept-term",
        ".md-chm-concept-text",
        ".md-chm-mode",
        ".md-chm-range span",
        ".md-chm-range b",
        ".md-chm-xw2-head span",
        ".md-chm-xw2-sat",
        ".md-chm-xw2-sat i",
        ".md-chm-xw2-short",
        ".md-chm-xw2-value b",
        ".md-chm-xw2-value i",
        ".md-chm-xw2-delta span",
        ".md-chm-id-title",
        ".md-chm-id-stamp",
        ".md-chm-ch20-head span",
        ".md-chm-ch20-foot span",
        ".md-chm-ham-head span",
        ".md-chm-ham-foot span",
        ".md-chm-id-note",
        ".md-chm-cmp-head span",
        ".md-chm-cmp-name",
        ".md-chm-cmp-guard",
        ".md-chm-cmp-key",
        ".md-chm-cmp-text",
        ".md-chm-tip-tag",
        ".md-chm-tip-text",
        ".md-panel-head-title",
        ".md-panel-head-meta",
      ];
      const leaves = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-chm-band, .md-chm-band-row, .md-chm-segment, .md-chm-concept, .md-chm-xw2-row, .md-chm-id, .md-chm-ch20, .md-chm-ham, .md-chm-cmp-row, .md-chm-tip, .md-panel-head",
        ),
        (el) => ({
          cls: (el as HTMLElement).className,
          overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        }),
      );
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        titleEnSize: cs(".md-chm-title-en").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        sideW: rect(".md-chm-head-side").width,
        headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-chm-head-main").bottom),
        bandRadius: cs(".md-chm-band").borderRadius,
        segmentCols: cols(".md-chm-segment"),
        segmentFirst: firstTrack(".md-chm-segment"),
        segmentCardCols: cols(".md-chm-segment-cards"),
        glyphW: glyphBox.width,
        glyphH: glyphBox.height,
        glyphSx: ctm ? Math.abs(ctm.a) : 0,
        glyphSy: ctm ? Math.abs(ctm.d) : 0,
        xw2RowCols: cols(".md-chm-xw2-row"),
        xw2HeadDisplay: cs(".md-chm-xw2-head").display,
        rangesDisplay: cs(".md-chm-ranges").display,
        shortDisplay: cs(".md-chm-xw2-short").display,
        dirDisplay: cs(".md-chm-xw2-dir").display,
        idsCols: cols(".md-chm-ids"),
        cmpHeadDisplay: cs(".md-chm-cmp-head").display,
        cmpRowCols: cols(".md-chm-cmp-row"),
        cmpKeyPosition: cs(".md-chm-cmp-key").position,
        cmpKeySize: cs(".md-chm-cmp-key").fontSize,
        bodyPad: ["#md-chm-concepts", "#md-chm-xw2", "#md-chm-pair", ".md-chm-tips-panel"].map(
          (sel) => cs(`${sel} .md-panel-body`).padding,
        ),
        metaBasis: cs(".md-chm-page .md-panel-head-meta").flexBasis,
        hanCount: han.length,
        minHan: han.length
          ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
          : null,
      };
    });
    const tag = `@ ${width}`;
    expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
    expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
    expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("11px");
    expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideW, `${tag} 频段梯 320px`).toBeCloseTo(320, 0);
    } else {
      expect(layout.sideW, `${tag} 频段梯铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.headGap, `${tag} 页头栏距`).toBe(16);
    }
    expect(layout.bandRadius, `${tag} 频段梯圆角`).toBe("6px");
    expect(layout.segmentCols, `${tag} 概念段列数`).toBe(width < 720 ? 1 : 2);
    if (width >= 720) {
      expect(layout.segmentFirst, `${tag} 段轨宽`).toBe(width >= 900 ? "96px" : "84px");
    }
    expect(layout.segmentCardCols, `${tag} 概念卡列数`).toBe(width < 640 ? 1 : 2);
    expect(layout.glyphW, `${tag} 图示盒宽`).toBeCloseTo(58, 0);
    expect(layout.glyphH, `${tag} 图示盒高`).toBeCloseTo(34, 0);
    expect(Math.abs(layout.glyphSx - layout.glyphSy), `${tag} 图示等比`).toBeLessThan(0.02);
    expect(layout.xw2RowCols, `${tag} 转发器行列数`).toBe(
      width >= 1024 ? 6 : width >= 720 ? 4 : 3,
    );
    expect(layout.xw2HeadDisplay, `${tag} 转发器表头`).toBe(width >= 1024 ? "grid" : "none");
    expect(layout.rangesDisplay, `${tag} 范围读数`).toBe(width >= 1024 ? "flex" : "none");
    expect(layout.shortDisplay, `${tag} 短标签`).toBe(width >= 1024 ? "none" : "block");
    expect(layout.dirDisplay, `${tag} 方向符`).toBe(width >= 1024 ? "block" : "none");
    expect(layout.idsCols, `${tag} 身份证卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.cmpHeadDisplay, `${tag} 对照列头`).toBe(width >= 720 ? "grid" : "none");
    expect(layout.cmpRowCols, `${tag} 对照行列数`).toBe(width >= 720 ? 3 : 1);
    expect(layout.cmpKeyPosition, `${tag} 每格小标题`).toBe(width >= 720 ? "absolute" : "static");
    if (width < 720) {
      expect(layout.cmpKeySize, `${tag} 小标题字号`).toBe("12px");
    } else {
      expect(parseFloat(layout.cmpKeySize), `${tag} 隐藏小标题字号`).toBeGreaterThanOrEqual(12);
    }
    expect(layout.bodyPad, `${tag} 面板正文内距`).toEqual([
      "14px",
      "14px",
      "14px",
      "0px",
    ]);
    expect(layout.metaBasis, `${tag} 面板 meta 折行`).toBe(width < 480 ? "100%" : "auto");
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风国内卫星专题：原地切换语言时频段梯、面板与原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openChinaHam(page);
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

test("现代风国内卫星专题：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({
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
        ".md-chm-page .md-page-head",
        "#md-chm-concepts .md-chm-concept",
        "#md-chm-xw2 .md-chm-xw2-row",
        "#md-chm-pair .md-chm-id",
        ".md-chm-tips-panel .md-chm-tip",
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
              root.querySelectorAll<HTMLElement>(".md-chm-page > [aria-hidden='true']"),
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
        link.href = "/china-ham";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 概念应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 转发器台不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 双身份证不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator(".md-chm-tips-panel")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-chm-xw2", "#md-chm-pair", ".md-chm-tips-panel"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 2} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(placeholder);
      }
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风国内卫星专题：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openChinaHam(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const cs = (sel: string) => getComputedStyle(document.querySelector(sel) as HTMLElement);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-chm-band, .md-chm-band-row, .md-chm-segment, .md-chm-concept, .md-chm-xw2-row, .md-chm-id, .md-chm-ch20, .md-chm-ham, .md-chm-cmp-row, .md-chm-tip, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          segmentCardCols: cols(".md-chm-segment-cards"),
          xw2RowCols: cols(".md-chm-xw2-row"),
          idsCols: cols(".md-chm-ids"),
          cmpRowCols: cols(".md-chm-cmp-row"),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.segmentCardCols, `${tag} 概念卡列数`).toBe(width < 640 ? 1 : 2);
      expect(layout.xw2RowCols, `${tag} 转发器行列数`).toBe(
        width >= 1024 ? 6 : width >= 720 ? 4 : 3,
      );
      expect(layout.idsCols, `${tag} 身份证卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.cmpRowCols, `${tag} 对照行列数`).toBe(width >= 720 ? 3 : 1);
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风国内卫星专题：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openChinaHam(page, { theme, locale });
    await revealPanels(page);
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

test("像素风国内卫星专题：保留旧版 4 概念、2 张表与要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/china-ham");
  await expect(
    page.getByRole("heading", { name: ui("zh", "knowledge.china-ham") }),
  ).toBeVisible();
  await expect(page.locator(".md-chm-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("希望二号（XW-2）转发器频率");
  expect(mainText).toContain("公众对讲机 VS 业余手台");
  expect(mainText).toContain("409.7500–409.9875 MHz（12.5 kHz 间隔 20 个信道）");
  expect(mainText).toContain("409 MHz 公众对讲机不享有干扰保护，遇到干扰自行换信道即可。");
});
