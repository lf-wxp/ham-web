import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风微波通信（`/microwave`，S9 微波链路台 MICROWAVE LINK BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 范围说明 / 360px 点对点链路台（按宽重绘、
 * 高度封顶 159px）/ 4 项读数 / 01 波段梯（共用 8–52 GHz 频率尺 + 3 行）/ 02 抛物面链
 * （链路剖面 + 3 条概念卡）/ 03 开台三则（3 张要点卡）；三语原地切换；三语 × 13 档
 * 宽度零溢出与版式断言；频率尺落位、剖面比例锁盒、窄屏重排；Deferred 分批挂载与占位；
 * 深浅色 axe 扫描；像素风旧版冒烟。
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `MW_BAND_META` / `MICROWAVE_BANDS` 同序的 3 段频段。 */
const BANDS = [
  {
    no: "01",
    tone: "accent",
    wave: "3cm",
    waveEn: "3 CM",
    name: "3cm 波段",
    freq: "10.0–10.5 GHz",
    desc: "最活跃的业余微波段，抛物面天线为主。",
    chipKeys: ["knowledge.mw-chip-most-active", "knowledge.mw-chip-dish-main"],
    pinPct: 5.11,
  },
  {
    no: "02",
    tone: "blue",
    wave: "1.2cm",
    waveEn: "1.2 CM",
    name: "1.2cm 波段",
    freq: "24.0–24.25 GHz",
    desc: "窄波束，适合点对点与比赛。",
    chipKeys: ["knowledge.mw-chip-narrow-beam", "knowledge.mw-chip-point-to-point", "knowledge.ft8-plate-key-contest"],
    pinPct: 36.65,
  },
  {
    no: "03",
    tone: "violet",
    wave: "6mm",
    waveEn: "6 MM",
    name: "6mm 波段",
    freq: "47.0–47.2 GHz",
    desc: "毫米波，带宽大，距离受限。",
    chipKeys: ["knowledge.mw-chip-mmwave", "knowledge.mw-chip-wide-band", "knowledge.mw-chip-range-limited"],
    pinPct: 88.86,
  },
] as const;

/** 与 core `MW_CONCEPT_META` / `MICROWAVE_CONCEPTS` 同序的 3 条概念。 */
const CONCEPTS = [
  {
    no: "01",
    tone: "accent",
    en: "PARABOLIC DISH",
    keyKey: "knowledge.mw-key-dish",
    term: "抛物面天线",
    desc: "用抛物面反射器聚焦电波，增益高、波束窄，微波通信核心。",
  },
  {
    no: "02",
    tone: "gold",
    en: "WAVEGUIDE",
    keyKey: "knowledge.mw-key-waveguide",
    term: "波导",
    desc: "微波段馈线损耗大，常用波导代替同轴电缆。",
  },
  {
    no: "03",
    tone: "blue",
    en: "AIMING",
    keyKey: "knowledge.mw-key-aim",
    term: "对准",
    desc: "波束极窄，需精确对准对方方向，通常配合信标与功率计。",
  },
] as const;

/** 与 core `MW_TIP_META` / `MICROWAVE_TIPS` 同序的 3 条要点。 */
const TIPS = [
  {
    no: "01",
    tone: "green",
    glyph: "aim",
    titleKey: "knowledge.mw-tip-title-aim",
    en: "AIM FIRST",
    keyKeys: ["knowledge.mw-chip-beacon", "knowledge.mw-chip-field-strength", "knowledge.mw-tip-title-aim"],
    text: "先对准再发射，用对方信标或场强仪辅助对准。",
  },
  {
    no: "02",
    tone: "blue",
    glyph: "aperture",
    titleKey: "knowledge.mw-tip-title-aperture",
    en: "APERTURE",
    keyKeys: ["knowledge.mw-chip-tens-km", "knowledge.mw-chip-small-dish", "knowledge.mw-chip-larger-aperture"],
    text: "短距离（数十 km）用小型抛物面即可，长距离需更大口径。",
  },
  {
    no: "03",
    tone: "gold",
    glyph: "safety",
    titleKey: "knowledge.mw-tip-title-safety",
    en: "LOCAL & SAFETY",
    keyKeys: ["knowledge.mw-chip-local-contest", "knowledge.mw-chip-power-safety"],
    text: "微波多用于本地竞赛与实验，注意功率与安全。",
  },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
/** Deferred 占位高度（px）：02 抛物面链 34rem、03 开台三则 14rem。 */
const PLACEHOLDERS = [544, 224];

/** 设计板专用的说明文字 / 签名徽标 / 面板表头：三语产品页正文都不应出现。 */
const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "NO INPUT",
  "版式状态",
  "数据契约",
  "族级参考",
  "原文照录",
  "呈现派生",
  "逐字照录",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "MICROWAVE_BANDS",
  "MICROWAVE_CONCEPTS",
  "MICROWAVE_TIPS",
  "MW_BAND_META",
  "MW_CONCEPT_META",
  "MW_TIP_META",
  "MW_AXIS_TICKS",
  "原文顺序",
  "顺序不变",
  "设计标注",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.rt-band-count", 3),
    uiCount(locale, "knowledge.trx-count-concepts", 3),
    uiCount(locale, "knowledge.atv-op-tip-count", 3),
    uiCount(locale, "knowledge.wspr-segment-count", 18),
  ].join(" · ");
}

function bandsMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mw-bands-meta", 3);
}

function chainMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mw-chain-meta", 3);
}

function tipsMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mw-tips-meta", 3);
}

function intro(locale: Locale): string {
  return uiF(locale, "knowledge.mw-intro", ["3cm", "1.2cm", "6mm"]);
}

function bandsIntro(locale: Locale): string {
  return uiF(locale, "knowledge.mw-bands-intro", ["3cm", "6mm", "10", "24", "47"]);
}

function axisRange(locale: Locale): string {
  return uiF(locale, "knowledge.mw-axis-range", ["8", "52"]);
}

function axisAria(locale: Locale): string {
  return uiF(locale, "knowledge.mw-axis-aria", ["3cm", "10", "1.2cm", "24", "6mm", "47"]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    "3cm / 1.2cm / 6mm",
    ui(locale, "knowledge.mw-readout-concepts-sub"),
    ui(locale, "knowledge.mw-readout-tips-sub"),
    uiF(locale, "knowledge.mw-readout-strings-sub", ["9", "6", "3", "18"]),
  ];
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

async function openMicrowave(page: Page, opts: { locale?: Locale; theme?: "dark" | "light" } = {}) {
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
  await page.goto("/microwave");
  await expect(page.locator(".md-mw-page")).toBeVisible();
  await expect(page.locator(".md-mw-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-mw-tips")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-mw-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-mw-bands", "#md-mw-chain", "#md-mw-tips"]) {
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

async function expectLinkBench(page: Page, locale: Locale) {
  const link = page.locator(".md-mw-link");
  await expect(link).toHaveCount(1);
  await expect(link.locator(".md-mw-link-head span").first()).toHaveText(
    ui(locale, "knowledge.mw-link-title"),
  );
  await expect(link.locator(".md-mw-link-head .md-mono")).toHaveText(
    ui(locale, "knowledge.dcm-fig-tag"),
  );
  const svg = link.locator("svg.md-mw-link-svg");
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute("role", "img");
  await expect(svg).toHaveAttribute("aria-label", ui(locale, "knowledge.mw-link-aria"));
  await expect(svg.locator(".md-mw-link-station")).toHaveCount(2);
  await expect(svg.locator(".md-mw-link-dish")).toHaveCount(2);
  await expect(svg.locator(".md-mw-link-beam")).toHaveCount(1);
  await expect(svg.locator(".md-mw-link-axis")).toHaveCount(1);
  await expect(svg.locator(".md-mw-link-aim circle")).toHaveCount(1);
  const svgText = await svg.textContent();
  for (const label of ["A", "B", "AIM", "BEAM"]) {
    expect(svgText, `链路台微标 ${label}`).toContain(label);
  }

  const read = link.locator(".md-mw-link-read");
  await expect(read).toHaveAttribute("role", "list");
  await expect(read).toHaveAttribute("aria-label", ui(locale, "knowledge.mw-link-read-aria"));
  const cells = read.locator("[role='listitem']");
  await expect(cells).toHaveCount(3);
  const expected = [
    ["3cm", ui(locale, "radio.band"), "10.0–10.5 GHz"],
    [
      ui(locale, "knowledge.mw-link-beam-code"),
      ui(locale, "knowledge.mw-chip-narrow-beam"),
      ui(locale, "knowledge.mw-link-beam-sub"),
    ],
    [
      ui(locale, "knowledge.mw-link-aim-code"),
      ui(locale, "knowledge.mw-link-aim-title"),
      ui(locale, "knowledge.mw-link-aim-sub"),
    ],
  ] as const;
  for (const [index, [code, title, sub]] of expected.entries()) {
    const cell = cells.nth(index);
    await expect(cell.locator("span")).toHaveText(code);
    await expect(cell.locator("b")).toHaveText(title);
    await expect(cell.locator("i")).toHaveText(sub);
  }
  await expect(link.locator(".md-mw-link-note")).toHaveText(ui(locale, "knowledge.mw-link-note"));
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.microwave") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.mw-kicker"));
  await expect(page.locator(".md-mw-title-en")).toHaveText(ui(locale, "knowledge.mw-title-en"));
  await expect(page.locator(".md-mw-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.10-ghz-parabolic-dishes"),
  );
  await expect(page.locator(".md-mw-intro")).toHaveText(intro(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `01${ui(locale, "knowledge.mw-readpath-band")}`,
    `02${ui(locale, "knowledge.trx-readpath-chain")}`,
    `03${ui(locale, "knowledge.mw-tip-title-aim")}`,
  ]);
  for (const [index, tone] of ["accent", "gold", "green"].entries()) {
    await expect(readpath.locator("[role='listitem']").nth(index)).toHaveAttribute("data-tone", tone);
  }

  const scope = page.locator(".md-mw-scope");
  await expect(scope.locator(".md-mw-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-mw-scope-text")).toHaveText(ui(locale, "knowledge.mw-scope"));

  await expectLinkBench(page, locale);
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["accent", "gold", "green", "violet"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText(["3", "3", "3", "18"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.bc-stat-bands"),
    ui(locale, "knowledge.trx-readout-concepts"),
    ui(locale, "knowledge.mw-readout-tips"),
    ui(locale, "knowledge.bn-readout-segments"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectBandsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mw-bands");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mw-bands-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(bandsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mw-intro-p")).toHaveText(bandsIntro(locale));

  const axis = panel.locator(".md-mw-axis");
  await expect(axis).toHaveCount(1);
  await expect(axis.locator(".md-mw-axis-head span").first()).toHaveText(
    ui(locale, "knowledge.mw-axis-title"),
  );
  await expect(axis.locator(".md-mw-axis-head .md-mono")).toHaveText(axisRange(locale));
  const track = axis.locator(".md-mw-axis-track");
  await expect(track).toHaveAttribute("role", "img");
  await expect(track).toHaveAttribute("aria-label", axisAria(locale));
  const ticks = track.locator(".md-mw-axis-tick");
  await expect(ticks).toHaveCount(5);
  await expect(ticks.locator("span")).toHaveText(["10", "20", "30", "40", "50"]);
  await expect(ticks).toHaveCount(5);
  for (const [index, edge] of ["start", "mid", "mid", "mid", "end"].entries()) {
    await expect(ticks.nth(index)).toHaveAttribute("data-edge", edge);
  }
  const pins = track.locator(".md-mw-axis-pin");
  await expect(pins).toHaveCount(3);
  await expect(pins.locator("b")).toHaveText(BANDS.map((band) => band.wave));
  for (const [index, band] of BANDS.entries()) {
    await expect(pins.nth(index)).toHaveAttribute("data-tone", band.tone);
  }
  await expect(pins.nth(0)).toHaveAttribute("data-edge", "start");
  await expect(pins.nth(1)).toHaveAttribute("data-edge", "mid");
  await expect(pins.nth(2)).toHaveAttribute("data-edge", "end");
  await expect(axis.locator(".md-mw-axis-note")).toHaveText(
    ui(locale, "knowledge.mw-axis-note"),
  );

  const rows = panel.locator(".md-mw-band");
  await expect(rows).toHaveCount(3);
  for (const [index, band] of BANDS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tone", band.tone);
    await expect(row).toHaveAttribute("data-no", band.no);
    await expect(row.locator(".md-mw-band-no")).toHaveText(band.no);
    await expect(row.locator(".md-mw-band-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mw-band-wave-name")).toHaveText(band.wave);
    await expect(row.locator(".md-mw-band-wave-en")).toHaveText(band.waveEn);
    await expect(row.locator(".md-mw-band-wave-en")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mw-band-name")).toHaveText(body(locale, band.name));
    await expect(row.locator(".md-mw-band-freq")).toHaveText(band.freq);
    await expect(row.locator(".md-mw-band-desc")).toHaveText(body(locale, band.desc));
    await expect(row.locator(".md-mw-band-keys .md-mw-ch")).toHaveText(
      band.chipKeys.map((key) => ui(locale, key)),
    );
  }
}

async function expectChainPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mw-chain");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mw-chain-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(chainMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mw-intro-p")).toHaveText(
    ui(locale, "knowledge.mw-chain-intro"),
  );

  const screen = panel.locator(".md-mw-screen");
  await expect(screen.locator(".md-mw-screen-head span").first()).toHaveText(
    ui(locale, "knowledge.mw-screen-title"),
  );
  await expect(screen.locator(".md-mw-screen-head .md-mono")).toHaveText(
    ui(locale, "knowledge.dcm-fig-tag"),
  );
  const dish = screen.locator("svg.md-mw-dish-svg");
  await expect(dish).toHaveCount(1);
  await expect(dish).toHaveAttribute("role", "img");
  await expect(dish).toHaveAttribute("aria-label", ui(locale, "knowledge.mw-dish-aria"));
  const dishViewBox = (await dish.getAttribute("viewBox"))!.split(/\s+/).map(Number);
  expect(dishViewBox[2], "剖面 viewBox 宽度不小于原稿 420").toBeGreaterThanOrEqual(420);
  expect(dishViewBox[3], "剖面 viewBox 高度保持 300").toBe(300);
  const dishText = await dish.textContent();
  for (const label of ["DISH", "WAVEGUIDE", "AIM", "NARROW BEAM"]) {
    expect(dishText, `剖面微标 ${label}`).toContain(label);
  }
  const legend = screen.locator(".md-mw-screen-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.mw-legend-aria"));
  const legendItems = legend.locator("[role='listitem']");
  await expect(legendItems).toHaveCount(3);
  for (const [index, [tone, key]] of [
    ["accent", "knowledge.mw-legend-dish"],
    ["gold", "knowledge.mw-legend-waveguide"],
    ["blue", "knowledge.mw-legend-aim"],
  ].entries()) {
    await expect(legendItems.nth(index)).toHaveAttribute("data-tone", tone);
    await expect(legendItems.nth(index)).toHaveText(ui(locale, key));
  }
  await expect(screen.locator(".md-mw-figure-note")).toHaveText(
    ui(locale, "knowledge.mw-figure-note"),
  );

  const cards = panel.locator(".md-mw-concept");
  await expect(cards).toHaveCount(3);
  for (const [index, concept] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card).toHaveAttribute("data-no", concept.no);
    await expect(card.locator(".md-mw-concept-no")).toHaveText(concept.no);
    await expect(card.locator(".md-mw-concept-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-mw-concept-en")).toHaveText(concept.en);
    await expect(card.locator(".md-mw-concept-name")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-mw-concept-desc")).toHaveText(body(locale, concept.desc));
    await expect(card.locator(".md-mw-concept-key")).toHaveText(ui(locale, concept.keyKey));
  }
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mw-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mw-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(tipsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mw-intro-p")).toHaveText(
    ui(locale, "knowledge.mw-tips-intro"),
  );

  const cards = panel.locator(".md-mw-tip");
  await expect(cards).toHaveCount(3);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card).toHaveAttribute("data-no", tip.no);
    await expect(card.locator(".md-mw-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-mw-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-mw-tip-en")).toHaveText(tip.en);
    const glyph = card.locator("svg.md-mw-tip-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("focusable", "false");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 44 40");
    await expect(card.locator(".md-mw-tip-title")).toHaveText(ui(locale, tip.titleKey));
    await expect(card.locator(".md-mw-tip-desc")).toHaveText(body(locale, tip.text));
    await expect(card.locator(".md-mw-tip-keys .md-mw-ch")).toHaveText(
      tip.keyKeys.map((key) => ui(locale, key)),
    );
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectBandsPanel(page, locale);
  await expectChainPanel(page, locale);
  await expectTipsPanel(page, locale);
  const pageText = (await page.locator(".md-mw-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风微波通信：链路台、4 项读数、波段梯、抛物面链与开台三则", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMicrowave(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，三块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-mw-page button")).toHaveCount(0);
  await expect(page.locator(".md-mw-page h2")).toHaveCount(3);
  await expect(page.locator(".md-mw-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-mw-head-side").boundingBox())!.width)).toBe(360);

  const panelStyles = await page.evaluate(() =>
    ["#md-mw-bands", "#md-mw-chain", "#md-mw-tips"].map((selector) => {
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

test("现代风微波通信：链路台重绘、频率尺落位、剖面锁盒与窄屏重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMicrowave(page);
  await revealPanels(page);
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, top: r.top };
      };
      const svgScale = (el: SVGSVGElement) => {
        const m = el.getScreenCTM();
        return m ? { x: Math.abs(m.a), y: Math.abs(m.d) } : null;
      };
      const svgInfo = (el: SVGSVGElement) => ({
        box: box(el),
        vb: { w: el.viewBox.baseVal.width, h: el.viewBox.baseVal.height },
        scale: svgScale(el),
      });
      const link = document.querySelector<SVGSVGElement>(".md-mw-link-svg")!;
      const dish = document.querySelector<SVGSVGElement>(".md-mw-dish-svg")!;
      const pins = Array.from(document.querySelectorAll<HTMLElement>(".md-mw-axis-pin"), (pin) => {
        const track = pin.parentElement!;
        const trackBox = track.getBoundingClientRect();
        const pinBox = pin.getBoundingClientRect();
        return ((pinBox.left - trackBox.left) / trackBox.width) * 100;
      });
      const ticks = Array.from(document.querySelectorAll<HTMLElement>(".md-mw-axis-tick"), (tick) => {
        const track = tick.parentElement!;
        const trackBox = track.getBoundingClientRect();
        const tickBox = tick.getBoundingClientRect();
        return ((tickBox.left - trackBox.left) / trackBox.width) * 100;
      });
      const columns = (sel: string) =>
        getComputedStyle(document.querySelector<HTMLElement>(sel)!).gridTemplateColumns.split(" ").length;
      const head = document.querySelector<HTMLElement>(".md-page-head")!.getBoundingClientRect();
      return {
        link: svgInfo(link),
        dish: svgInfo(dish),
        pins,
        ticks,
        linkReadCols: columns(".md-mw-link-read"),
        legendCols: columns(".md-mw-screen-legend"),
        legend: (() => {
          const legend = document.querySelector<HTMLElement>(".md-mw-screen-legend")!;
          const style = getComputedStyle(legend);
          const inner = legend.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          const items = Array.from(legend.querySelectorAll<HTMLElement>("span"), (el) => {
            const r = el.getBoundingClientRect();
            return { w: r.width, left: r.left, right: r.right };
          });
          const firstLeft = Math.min(...items.map((i) => i.left));
          const lastRight = Math.max(...items.map((i) => i.right));
          return { inner, used: lastRight - firstLeft, widths: items.map((i) => i.w) };
        })(),
        readoutCols: columns(".md-readout-band"),
        bandCols: columns(".md-mw-band"),
        chainCols: columns(".md-mw-chain-body"),
        tipCols: columns(".md-mw-tip-grid"),
        headCols: columns(".md-page-head"),
        headW: head.width,
        sideW: box(document.querySelector(".md-mw-head-side")!).w,
        chainW: box(document.querySelector(".md-mw-chain-body")!).w,
        screenW: box(document.querySelector(".md-mw-screen")!).w,
        glyphs: Array.from(document.querySelectorAll<SVGSVGElement>("svg.md-mw-tip-glyph"), (el) => {
          const size = box(el);
          return { w: size.w, h: size.h, scale: svgScale(el) };
        }),
      };
    });
    // 链路台：高度封顶 159px；未超过原稿比例时保持 320 × 150，更宽时 viewBox 横向展开。
    expect(layout.link.vb.h, `${width} 链路台 viewBox 高 150`).toBe(150);
    expect(layout.link.scale, `${width} 链路台横纵缩放一致`).not.toBeNull();
    expect(layout.link.scale!.x, `${width} 链路台不横向拉伸`).toBeCloseTo(layout.link.scale!.y, 2);
    expect(layout.link.box.h, `${width} 链路台高度封顶 159px`).toBeLessThanOrEqual(159.5);
    if (layout.link.box.w > 340) {
      expect(layout.link.vb.w, `${width} 链路台 viewBox 随宽展开`).toBeGreaterThan(320);
      expect(layout.link.box.h, `${width} 链路台宽容器显示高度 159`).toBeCloseTo(159, 0);
    } else {
      expect(layout.link.vb.w, `${width} 窄容器保持原稿 viewBox`).toBe(320);
    }
    // 剖面：按自身宽度重绘，高度封顶 300px；宽容器横向展开（波导 / 波束 / 对准随右端），窄容器保持 420 × 300 等比缩小。
    expect(layout.dish.vb.h, `${width} 剖面 viewBox 高 300`).toBe(300);
    expect(layout.dish.scale!.x, `${width} 剖面横纵缩放一致`).toBeCloseTo(layout.dish.scale!.y, 2);
    expect(layout.dish.box.h, `${width} 剖面高度封顶 300px`).toBeLessThanOrEqual(300.5);
    if (layout.dish.box.w > 421) {
      expect(layout.dish.vb.w, `${width} 剖面 viewBox 随宽展开`).toBeGreaterThan(420);
      expect(layout.dish.vb.w, `${width} 剖面 viewBox 宽随显示宽`).toBeCloseTo(layout.dish.box.w, 0);
      expect(layout.dish.box.h, `${width} 宽容器剖面显示高度 300`).toBeCloseTo(300, 0);
    } else {
      expect(layout.dish.vb.w, `${width} 窄容器保持原稿 viewBox`).toBe(420);
      expect(layout.dish.box.w / layout.dish.box.h, `${width} 剖面等比缩放`).toBeCloseTo(1.4, 1);
    }

    // 频率尺：三枚位置针按中心频率落位，刻度线性等距。
    expect(layout.pins, `${width} 三枚位置针`).toHaveLength(3);
    for (const [index, band] of BANDS.entries()) {
      expect(layout.pins[index], `${width} 第 ${index + 1} 枚位置针`).toBeCloseTo(band.pinPct, 0);
      expect(Math.abs(layout.pins[index] - band.pinPct), `${width} 第 ${index + 1} 枚落位误差`).toBeLessThan(0.06);
    }
    expect(layout.pins[0], `${width} 位置针按频率升序`).toBeLessThan(layout.pins[1]);
    expect(layout.pins[1]).toBeLessThan(layout.pins[2]);
    expect(layout.ticks).toHaveLength(5);
    for (let i = 1; i < layout.ticks.length; i++) {
      expect(
        layout.ticks[i] - layout.ticks[i - 1],
        `${width} 刻度等距`,
      ).toBeCloseTo(layout.ticks[1] - layout.ticks[0], 0);
    }

    // 三枚要点字形在 40 × 36 盒内按 44 × 40 viewBox 等比居中（meet），不拉伸变形。
    expect(layout.glyphs, `${width} 三张要点卡各一枚字形`).toHaveLength(3);
    for (const glyph of layout.glyphs) {
      expect(glyph.w, `${width} 字形宽 40`).toBeCloseTo(40, 0);
      expect(glyph.h, `${width} 字形高 36`).toBeCloseTo(36, 0);
      expect(glyph.scale!.x, `${width} 字形按 44:40 viewBox meet 缩放`).toBeCloseTo(0.9, 2);
      expect(Math.abs(glyph.scale!.x - glyph.scale!.y), `${width} 字形等比缩放`).toBeLessThan(0.05);
    }

    expect(layout.linkReadCols, `${width} 链路读数格`).toBe(width < 480 ? 1 : 3);
    expect(layout.legendCols, `${width} 剖面图例列数`).toBe(width < 480 ? 1 : 3);
    expect(layout.legend.used, `${width} 剖面图例铺满卡片宽度`).toBeGreaterThanOrEqual(
      layout.legend.inner - 1,
    );
    expect(layout.readoutCols, `${width} 读数带列数`).toBe(width < 720 ? 2 : 4);
    expect(layout.bandCols, `${width} 波段行列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.chainCols, `${width} 剖面链列数`).toBe(width < 1024 ? 1 : 2);
    expect(layout.tipCols, `${width} 要点卡列数`).toBe(width < 900 ? 1 : 3);
    expect(layout.headCols, `${width} 页头列数`).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideW, `${width} 链路台 360px`).toBeCloseTo(360, 0);
    } else {
      expect(layout.sideW, `${width} 链路台铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.screenW, `${width} 剖面屏铺满面板内容宽`).toBeCloseTo(layout.chainW, 0);
      expect(
        layout.legend.inner,
        `${width} 剖面图例铺满面板内容宽（不保留 560px 限宽）`,
      ).toBeGreaterThan(layout.chainW - 30);
    }
  }
});

test("现代风微波通信：原地切换语言时读数、链路台、波段与要点同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMicrowave(page);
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

test("现代风微波通信：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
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
      ".md-mw-page .md-page-head",
      ".md-mw-page .md-readout-band",
      "#md-mw-bands .md-mw-band",
      "#md-mw-chain .md-mw-concept",
      "#md-mw-tips .md-mw-tip",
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
            root.querySelectorAll<HTMLElement>(".md-mw-page > [aria-hidden='true']"),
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
      link.href = "/microwave";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01、02 与 03 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 波段梯应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[3], "02 抛物面链不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[4], "03 开台三则不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-mw-tips")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-mw-chain", "#md-mw-tips"].map((sel) =>
        Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
      ),
    );
    expect(heights[0], `@ ${width} 02 挂载后不应低于占位`).toBeGreaterThanOrEqual(PLACEHOLDERS[0]);
    expect(heights[1], `@ ${width} 03 挂载后不应低于占位`).toBeGreaterThanOrEqual(PLACEHOLDERS[1]);
  }
});

for (const locale of LOCALES) {
  test(`现代风微波通信：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMicrowave(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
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
        const leafSelectors = [
          ".md-mw-intro",
          ".md-mw-count span",
          ".md-readpath [role='listitem']",
          ".md-mw-scope-text",
          ".md-mw-link-head span",
          ".md-mw-link-read b",
          ".md-mw-link-read i",
          ".md-mw-link-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-mw-intro-p",
          ".md-mw-axis-head span",
          ".md-mw-axis-note",
          ".md-mw-band-name",
          ".md-mw-band-freq",
          ".md-mw-band-desc",
          ".md-mw-ch",
          ".md-mw-screen-head span",
          ".md-mw-screen-legend span",
          ".md-mw-figure-note",
          ".md-mw-concept-name",
          ".md-mw-concept-desc",
          ".md-mw-concept-key",
          ".md-mw-tip-title",
          ".md-mw-tip-desc",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-mw-link, .md-mw-link-head, .md-mw-link-body, .md-mw-link-read, .md-mw-link-read div, .md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-mw-axis, .md-mw-axis-head, .md-mw-band, .md-mw-band-wave, .md-mw-band-main, .md-mw-band-top, .md-mw-ch, .md-mw-screen, .md-mw-screen-head, .md-mw-screen-legend, .md-mw-concept, .md-mw-concept-top, .md-mw-concept-key, .md-mw-tip, .md-mw-tip-top, .md-mw-tip-keys",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(
              el.scrollWidth - el.clientWidth,
              el.scrollHeight - el.clientHeight,
            ),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          titleEnSize: cs(".md-mw-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-mw-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-mw-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-mw-count");
            const style = getComputedStyle(count);
            return {
              display: style.display,
              flexWrap: style.flexWrap,
              groups: Array.from(count.querySelectorAll(":scope > span"), (el) => ({
                whiteSpace: getComputedStyle(el).whiteSpace,
                height: el.getBoundingClientRect().height,
              })),
            };
          })(),
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          readoutPad: cs(".md-readout-band > div").padding,
          readoutColRule: cs(".md-readout-band").columnRuleWidth,
          readoutRowRule: cs(".md-readout-band").rowRuleWidth,
          readoutCellBorder: cs(".md-readout-band > div:nth-child(3)").borderLeftWidth,
          linkReadCols: cols(".md-mw-link-read"),
          axisPad: cs(".md-mw-axis").padding,
          axisMargin: cs(".md-mw-axis").marginTop,
          bandCols: cols(".md-mw-band"),
          bandWaveDir: cs(".md-mw-band-wave").flexDirection,
          chainCols: cols(".md-mw-chain-body"),
          tipCols: cols(".md-mw-tip-grid"),
          bodyPad: ["#md-mw-bands .md-panel-body", "#md-mw-chain .md-panel-body", "#md-mw-tips .md-panel-body"].map(
            (sel) => cs(sel).padding,
          ),
          introPad: cs(".md-mw-intro-p").padding,
          bandListPad: cs(".md-mw-band-list").padding,
          bandListMargin: cs(".md-mw-band-list").marginTop,
          chainBodyPad: cs(".md-mw-chain-body").padding,
          tipGridPad: cs(".md-mw-tip-grid").padding,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
          panelTitleBefore: Array.from(
            document.querySelectorAll(".md-mw-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toEqual(["none", "none", "none"]);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      const clipped = layout.boxes.filter((b) => b.overflow > 1);
      expect(clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("11px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(360, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(24);
      }
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引 3 列`).toBe(3);
        expect(layout.readpathLabel, `${tag} 读法索引标签`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.count.display, `${tag} 计数词块`).toBe("flex");
      expect(layout.count.flexWrap, `${tag} 计数换行`).toBe("wrap");
      expect(layout.count.groups.length, `${tag} 计数组数`).toBe(4);
      for (const group of layout.count.groups) {
        expect(group.whiteSpace, `${tag} 计数组内不断行`).toBe("nowrap");
        expect(group.height, `${tag} 计数组单行`).toBeLessThan(24);
      }
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(width < 480 ? "8px" : "8px 14px");
      expect(layout.readoutColRule, `${tag} 读数带列间线`).toBe("1px");
      expect(layout.readoutRowRule, `${tag} 读数带行间线`).toBe("1px");
      expect(layout.readoutCellBorder, `${tag} 第 3 格不再用左边框`).toBe("0px");
      expect(layout.linkReadCols, `${tag} 链路读数格列数`).toBe(width < 480 ? 1 : 3);
      expect(layout.axisPad, `${tag} 频率尺内距`).toBe(width < 640 ? "8px 8px 4px" : "8px 12px 4px");
      expect(layout.axisMargin, `${tag} 频率尺上距`).toBe(width < 640 ? "8px" : "12px");
      expect(layout.bandCols, `${tag} 波段行列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.bandWaveDir, `${tag} 波长块方向`).toBe(width < 720 ? "row" : "column");
      expect(layout.chainCols, `${tag} 剖面链列数`).toBe(width < 1024 ? 1 : 2);
      expect(layout.tipCols, `${tag} 要点卡列数`).toBe(width < 900 ? 1 : 3);
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.bandListPad, `${tag} 波段列表不再自带内距`).toBe("0px");
      expect(layout.chainBodyPad, `${tag} 剖面链不再自带内距`).toBe("0px");
      expect(layout.tipGridPad, `${tag} 要点卡不再自带内距`).toBe("0px");
      expect(layout.bandListMargin, `${tag} 波段列表上距`).toBe(width < 640 ? "8px" : "8px");
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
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
  test(`现代风微波通信：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMicrowave(page, { theme, locale });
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

test("像素风微波通信：保留旧版微波频段表、核心概念与操作要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/microwave");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.microwave") })).toBeVisible();
  await expect(page.locator(".md-mw-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("微波频段");
  expect(mainText).toContain("最活跃的业余微波段，抛物面天线为主。");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("用抛物面反射器聚焦电波，增益高、波束窄，微波通信核心。");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("先对准再发射，用对方信标或场强仪辅助对准。");
});
