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
 * 现代风车载 / 移动电台（`/mobile`，S9 整车安装台 MOBILE INSTALL BAY）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 范围说明 / 380px 整车安装图（按宽重绘、
 * 高度封顶 201px、标记随车平移）/ 4 项读数 / 01 核心概念（4 张落点卡）/ 02 安装要点
 * （4 张工位卡 + 字形）/ 03 操作要点（4 张规则卡）；三语原地切换；三语 × 13 档宽度
 * 零溢出与版式断言；窄屏重排；Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 与 core `MOB_CONCEPT_META` / `MOBILE_CONCEPTS` 同序的 4 条概念。 */
const CONCEPTS = [
  {
    no: "C1",
    tone: "blue",
    en: "MOBILE RIG",
    whereKey: "knowledge.mob-station-in-car",
    atKey: "knowledge.mob-station-main",
    keyKey: "knowledge.mob-key-rig",
    term: "车台",
    desc: "安装在车辆上的 VHF/UHF 收发信机，功率通常 25–50W。",
  },
  {
    no: "C2",
    tone: "gold",
    en: "DIRECT TO BATTERY",
    whereKey: "knowledge.mob-station-front",
    atKey: "knowledge.mob-station-battery",
    keyKey: "knowledge.mob-key-battery",
    term: "直连电瓶",
    desc: "电源线直接接电瓶，避免点烟器限流与共模噪声。",
  },
  {
    no: "C3",
    tone: "accent",
    en: "IGNITION NOISE",
    whereKey: "knowledge.mob-station-front",
    atKey: "knowledge.mob-station-ignition",
    keyKey: "knowledge.mob-key-ignition",
    term: "点火噪声",
    desc: "发动机点火系统产生的脉冲干扰，需滤波与屏蔽抑制。",
  },
  {
    no: "C4",
    tone: "green",
    en: "RF GROUND",
    whereKey: "knowledge.mob-station-antenna-base",
    atKey: "knowledge.mob-station-body",
    keyKey: "knowledge.mob-key-rfground",
    term: "射频接地",
    desc: "天线系统与车身良好搭铁，改善辐射并降低噪声。",
  },
] as const;

/** 与 core `MOB_INSTALL_META` / `MOBILE_INSTALL` 同序的 4 个工位。 */
const BAYS = [
  {
    no: "P1",
    tone: "gold",
    glyph: "battery",
    en: "POWER",
    bayKey: "knowledge.mob-bay-power",
    keyKey: "knowledge.mob-bay-key-power",
    chipKeys: [
      "knowledge.mob-chip-positive-negative",
      "knowledge.mob-chip-fuse",
      "knowledge.mob-chip-wire-gauge",
      "knowledge.mob-chip-voltage-drop",
    ],
    name: "电源",
    text: "正负极均接电瓶，串接合适保险丝，线径足够粗以减小压降。",
  },
  {
    no: "P2",
    tone: "blue",
    glyph: "antenna",
    en: "ANTENNA",
    bayKey: "knowledge.mob-bay-antenna",
    keyKey: "knowledge.mob-bay-key-antenna",
    chipKeys: [
      "knowledge.mob-chip-magnetic",
      "knowledge.mob-chip-lip",
      "knowledge.mob-chip-roof-centre",
      "knowledge.mob-chip-body-ground",
    ],
    name: "天线",
    text: "磁吸或夹边固定，尽量装在车顶中央，用车身作地网。",
  },
  {
    no: "P3",
    tone: "accent",
    glyph: "choke",
    en: "NOISE",
    bayKey: "knowledge.mob-bay-noise",
    keyKey: "knowledge.mob-bay-key-noise",
    chipKeys: [
      "knowledge.mob-chip-ignition-filter",
      "knowledge.mob-chip-toroid",
      "knowledge.mob-chip-shield",
      "knowledge.mob-chip-common-mode",
    ],
    name: "降噪",
    text: "点火系统加滤波，馈线绕磁环抑制屏蔽层共模电流。",
  },
  {
    no: "P4",
    tone: "green",
    glyph: "earth",
    en: "GROUND",
    bayKey: "knowledge.mob-bay-ground",
    keyKey: "knowledge.mob-bay-key-ground",
    chipKeys: [
      "knowledge.mob-station-antenna-base",
      "knowledge.mob-chip-body-metal",
      "knowledge.mob-chip-reliable-bond",
      "knowledge.mob-chip-ground-braid",
    ],
    name: "接地",
    text: "天线座与车身金属可靠连接，必要时加装接地编织带。",
  },
] as const;

/** 与 core `MOB_TIP_META` / `MOBILE_TIPS` 同序的 4 条规则。 */
const TIPS = [
  {
    no: "01",
    tone: "red",
    en: "DRIVING",
    shortKey: "knowledge.mob-tip-short-driving",
    whenKey: "knowledge.mob-scene-driving",
    atKey: "knowledge.mob-scene-local-rules",
    keyKey: "knowledge.mob-tip-key-driving",
    text: "行驶中操作电台须遵守当地法规，优先保证驾驶安全。",
  },
  {
    no: "02",
    tone: "blue",
    en: "MOBILE",
    shortKey: "knowledge.mob-tip-short-flutter",
    whenKey: "knowledge.mob-scene-moving",
    atKey: "knowledge.mob-scene-propagation",
    keyKey: "knowledge.mob-tip-key-flutter",
    text: "移动中信号受多径与遮挡影响出现起伏，属正常现象。",
  },
  {
    no: "03",
    tone: "accent",
    en: "PARKED",
    shortKey: "knowledge.mob-tip-short-off-limits",
    whenKey: "knowledge.mob-scene-parked",
    atKey: "knowledge.mob-scene-hazard",
    keyKey: "knowledge.mob-tip-key-off-limits",
    text: "停车操作时远离加油站等危险区域，避免在易燃环境中发射。",
  },
  {
    no: "04",
    tone: "violet",
    en: "SUFFIX",
    shortKey: "radio.suffix",
    whenKey: "log.callsign",
    atKey: "knowledge.mob-scene-mobile-id",
    keyKey: "knowledge.mob-tip-key-suffix",
    text: "呼号后缀 /M 表示陆地移动操作，/MM 表示海上移动。",
  },
] as const;

/** 安装图 5 枚标记（与 core `MOB_PINS` 同序、同坐标）。 */
const PINS = [
  { p: "P1", c: "C2", tone: "gold", x: 52.3, y: 128.4 },
  { p: "C1", c: null, tone: "blue", x: 263, y: 124.3 },
  { p: "P2", c: null, tone: "blue", x: 206.7, y: 26.4 },
  { p: "P3", c: "C3", tone: "accent", x: 185.6, y: 101.8 },
  { p: "P4", c: "C4", tone: "green", x: 152.3, y: 138.7 },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
/** Deferred 占位高度（px）：02 安装要点 25rem、03 操作要点 24rem。 */
const PLACEHOLDERS = [400, 384];
const MAP_VIEW = { w: 380, h: 210, maxH: 201 };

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
  "MOBILE_CONCEPTS",
  "MOBILE_INSTALL",
  "MOBILE_TIPS",
  "MOB_CONCEPT_META",
  "MOB_INSTALL_META",
  "MOB_TIP_META",
  "MOB_PINS",
  "原文顺序",
  "顺序不变",
  "设计标注",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.trx-count-concepts", 4),
    uiCount(locale, "knowledge.mob-count-install", 4),
    uiCount(locale, "knowledge.atv-op-tip-count", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 20),
  ].join(" · ");
}

function conceptsMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mob-concepts-meta", 4);
}

function installMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mob-install-meta", 4);
}

function tipsMeta(locale: Locale): string {
  return uiCount(locale, "knowledge.mob-tips-meta", 4);
}

function intro(locale: Locale): string {
  const terms = CONCEPTS.map((c) => body(locale, c.term));
  const bays = BAYS.map((b) => body(locale, b.name));
  return uiF(locale, "knowledge.mob-intro", [...terms, ...bays]);
}

function mapAria(locale: Locale): string {
  const bays = BAYS.map((b) => body(locale, b.name));
  const concepts = CONCEPTS.map((c) => body(locale, c.term));
  return uiF(locale, "knowledge.mob-map-aria", [...bays, ...concepts]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    CONCEPTS.map((c) => body(locale, c.term)).join(" / "),
    BAYS.map((b) => body(locale, b.name)).join(" → "),
    TIPS.map((tip) => ui(locale, tip.shortKey)).join(" / "),
    uiF(locale, "knowledge.mob-readout-strings-sub", ["4", "4", "4", "20"]),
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

async function openMobile(page: Page, opts: { locale?: Locale; theme?: "dark" | "light" } = {}) {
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
  await page.goto("/mobile");
  await expect(page.locator(".md-mob-page")).toBeVisible();
  await expect(page.locator(".md-mob-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-mob-tips")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-mob-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-mob-concepts", "#md-mob-install", "#md-mob-tips"]) {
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

async function expectInstallMap(page: Page, locale: Locale) {
  const map = page.locator(".md-mob-map");
  await expect(map).toHaveCount(1);
  await expect(map).toHaveAttribute("role", "group");
  await expect(map).toHaveAttribute("aria-label", mapAria(locale));
  await expect(map.locator(".md-mob-map-head span").first()).toHaveText(
    ui(locale, "knowledge.mob-map-title"),
  );
  await expect(map.locator(".md-mob-map-head .md-mono")).toHaveText("P1–P4 · C1–C4");

  const svg = map.locator("svg.md-mob-car");
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute("aria-hidden", "true");
  await expect(svg).toHaveAttribute("focusable", "false");
  expect(await svg.getAttribute("role")).toBeNull();
  await expect(svg.locator(".md-mob-car-road")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-body")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-floor")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-window")).toHaveCount(2);
  await expect(svg.locator(".md-mob-car-wheel")).toHaveCount(2);
  await expect(svg.locator(".md-mob-car-antenna")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-tip")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-plane")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-rig")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-feed")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-choke")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-battery")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-fuse")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-power")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-ground")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-noise")).toHaveCount(1);
  await expect(svg.locator(".md-mob-car-earth")).toHaveCount(1);

  const pins = map.locator(".md-mob-pin");
  await expect(pins).toHaveCount(PINS.length);
  for (const [index, pin] of PINS.entries()) {
    const node = pins.nth(index);
    await expect(node).toHaveAttribute("aria-hidden", "true");
    await expect(node).toHaveAttribute("data-tone", pin.tone);
    await expect(node.locator("b")).toHaveText(pin.p);
    if (pin.c) {
      await expect(node.locator("i")).toHaveText(pin.c);
    } else {
      await expect(node.locator("i")).toHaveCount(0);
    }
  }

  const legend = map.locator(".md-mob-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.mob-legend-aria"));
  const cells = legend.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, bay] of BAYS.entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", bay.tone);
    await expect(cells.nth(index).locator("b")).toHaveText(bay.no);
    await expect(cells.nth(index)).toHaveText(`${bay.no}${body(locale, bay.name)}`);
  }
  await expect(map.locator(".md-mob-map-note")).toHaveText(
    ui(locale, "knowledge.mob-map-note"),
  );
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.mobile-stations") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.mob-kicker"));
  await expect(page.locator(".md-mob-title-en")).toHaveText(ui(locale, "knowledge.mob-title-en"));
  await expect(page.locator(".md-mob-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "radio.mobile-installation-power-wiring"),
  );
  await expect(page.locator(".md-mob-intro")).toHaveText(intro(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `A${ui(locale, "knowledge.mob-readpath-concepts")}`,
    `B${ui(locale, "knowledge.mob-readpath-install")}`,
    `C${ui(locale, "knowledge.mob-readpath-tips")}`,
  ]);
  for (const [index, tone] of ["blue", "gold", "green"].entries()) {
    await expect(readpath.locator("[role='listitem']").nth(index)).toHaveAttribute(
      "data-tone",
      tone,
    );
  }

  const scope = page.locator(".md-mob-scope");
  await expect(scope.locator(".md-mob-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-mob-scope-text")).toHaveText(ui(locale, "knowledge.mob-scope"));

  await expectInstallMap(page, locale);
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["blue", "gold", "green", "violet"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText(["4", "4", "4", "20"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.trx-readout-concepts"),
    ui(locale, "knowledge.mob-readout-install"),
    ui(locale, "knowledge.mw-readout-tips"),
    ui(locale, "knowledge.bn-readout-segments"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectConceptsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mob-concepts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ms-concepts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(conceptsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mob-intro-p")).toHaveText(
    ui(locale, "knowledge.mob-concepts-intro"),
  );

  const cards = panel.locator(".md-mob-concept");
  await expect(cards).toHaveCount(4);
  for (const [index, concept] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card).toHaveAttribute("data-no", concept.no);
    await expect(card.locator(".md-mob-concept-no")).toHaveText(concept.no);
    await expect(card.locator(".md-mob-concept-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-mob-concept-en")).toHaveText(concept.en);
    await expect(card.locator(".md-mob-concept-name")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-mob-concept-station span")).toHaveText(
      ui(locale, concept.whereKey),
    );
    await expect(card.locator(".md-mob-concept-station")).toContainText(ui(locale, concept.atKey));
    await expect(card.locator(".md-mob-concept-desc")).toHaveText(body(locale, concept.desc));
    await expect(card.locator(".md-mob-concept-key")).toHaveText(ui(locale, concept.keyKey));
  }
}

async function expectInstallPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mob-install");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mob-install-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(installMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mob-intro-p")).toHaveText(
    ui(locale, "knowledge.mob-install-intro"),
  );

  const cards = panel.locator(".md-mob-bay");
  await expect(cards).toHaveCount(4);
  for (const [index, bay] of BAYS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", bay.tone);
    await expect(card).toHaveAttribute("data-no", bay.no);
    await expect(card.locator(".md-mob-bay-no")).toHaveText(bay.no);
    await expect(card.locator(".md-mob-bay-no")).toHaveAttribute("aria-hidden", "true");
    const glyph = card.locator("svg.md-mob-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("focusable", "false");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 24 20");
    await expect(card.locator(".md-mob-bay-en")).toHaveText(bay.en);
    await expect(card.locator(".md-mob-bay-name")).toHaveText(body(locale, bay.name));
    await expect(card.locator(".md-mob-bay-where")).toHaveText(ui(locale, bay.bayKey));
    await expect(card.locator(".md-mob-bay-key")).toHaveText(ui(locale, bay.keyKey));
    await expect(card.locator(".md-mob-bay-chips span")).toHaveText(
      bay.chipKeys.map((key) => ui(locale, key)),
    );
    await expect(card.locator(".md-mob-bay-text")).toHaveText(body(locale, bay.text));
  }
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mob-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ms-ops-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(tipsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mob-intro-p")).toHaveText(
    ui(locale, "knowledge.mob-tips-intro"),
  );

  const cards = panel.locator(".md-mob-tip");
  await expect(cards).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card).toHaveAttribute("data-no", tip.no);
    await expect(card.locator(".md-mob-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-mob-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-mob-tip-short")).toHaveText(ui(locale, tip.shortKey));
    await expect(card.locator(".md-mob-tip-en")).toHaveText(tip.en);
    await expect(card.locator(".md-mob-tip-scene span")).toHaveText(ui(locale, tip.whenKey));
    await expect(card.locator(".md-mob-tip-scene")).toContainText(ui(locale, tip.atKey));
    await expect(card.locator(".md-mob-tip-key")).toHaveText(ui(locale, tip.keyKey));
    await expect(card.locator(".md-mob-tip-text")).toHaveText(body(locale, tip.text));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectConceptsPanel(page, locale);
  await expectInstallPanel(page, locale);
  await expectTipsPanel(page, locale);
  const pageText = (await page.locator(".md-mob-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风车载 / 移动电台：整车安装图、4 项读数、概念落点、四工位与四条规则", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMobile(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，三块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-mob-page button")).toHaveCount(0);
  await expect(page.locator(".md-mob-page h2")).toHaveCount(3);
  await expect(page.locator(".md-mob-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-mob-head-side").boundingBox())!.width)).toBe(380);

  const panelStyles = await page.evaluate(() =>
    ["#md-mob-concepts", "#md-mob-install", "#md-mob-tips"].map((selector) => {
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

  // 四枚工位字形按 24 × 20 viewBox 在 22 × 18 盒内 meet 等比居中（scale 0.9）：
  // 电瓶 rect + path / 天线 3 path / 磁环 path + circle / 接地 2 path。
  const glyphShapes = await page.evaluate(() =>
    Array.from(document.querySelectorAll("#md-mob-install .md-mob-bay"), (card) => {
      const svg = card.querySelector("svg.md-mob-glyph")!;
      return svg.querySelectorAll("rect, path, circle").length;
    }),
  );
  expect(glyphShapes).toEqual([2, 3, 2, 2]);
});

test("现代风车载 / 移动电台：安装图重绘、标记随车平移与窄屏重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMobile(page);
  await revealPanels(page);
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, top: r.top, left: r.left };
      };
      const svgScale = (el: SVGSVGElement) => {
        const m = el.getScreenCTM();
        return m ? { x: Math.abs(m.a), y: Math.abs(m.d) } : null;
      };
      const car = document.querySelector<SVGSVGElement>(".md-mob-car")!;
      const stage = document.querySelector<HTMLElement>(".md-mob-map-stage")!;
      const stageBox = stage.getBoundingClientRect();
      const vb = { w: car.viewBox.baseVal.width, h: car.viewBox.baseVal.height };
      const pins = Array.from(document.querySelectorAll<HTMLElement>(".md-mob-pin"), (pin) => {
        const box = pin.getBoundingClientRect();
        return {
          left: parseFloat(pin.style.left),
          top: parseFloat(pin.style.top),
          cx: box.left + box.width / 2,
          cy: box.top + box.height / 2,
          text: pin.textContent,
        };
      });
      const columns = (sel: string) =>
        getComputedStyle(document.querySelector<HTMLElement>(sel)!).gridTemplateColumns.split(" ").length;
      const head = document.querySelector<HTMLElement>(".md-page-head")!.getBoundingClientRect();
      return {
        car: { box: box(car), vb, scale: svgScale(car) },
        stage: { w: stageBox.width, left: stageBox.left, top: stageBox.top },
        pins,
        legendCols: columns(".md-mob-legend"),
        readoutCols: columns(".md-readout-band"),
        conceptCols: columns(".md-mob-concepts"),
        bayCols: columns(".md-mob-bays"),
        tipCols: columns(".md-mob-tips"),
        headCols: columns(".md-page-head"),
        headW: head.width,
        sideW: box(document.querySelector(".md-mob-head-side")!).w,
        glyphs: Array.from(document.querySelectorAll<SVGSVGElement>("#md-mob-install svg.md-mob-glyph"), (el) => {
          const size = box(el);
          return { w: size.w, h: size.h, scale: svgScale(el) };
        }),
      };
    });

    // 安装图：高度封顶 201px；未超过原稿比例时保持 380 × 210，更宽时 viewBox 横向展开。
    expect(layout.car.vb.h, `${width} 安装图 viewBox 高 210`).toBe(MAP_VIEW.h);
    expect(layout.car.scale, `${width} 安装图横纵缩放一致`).not.toBeNull();
    expect(layout.car.scale!.x, `${width} 安装图不横向拉伸`).toBeCloseTo(layout.car.scale!.y, 2);
    expect(layout.car.box.h, `${width} 安装图高度封顶 201px`).toBeLessThanOrEqual(
      MAP_VIEW.maxH + 0.5,
    );
    if (layout.car.box.w > 364) {
      expect(layout.car.vb.w, `${width} 安装图 viewBox 随宽展开`).toBeGreaterThan(MAP_VIEW.w);
      expect(
        layout.car.vb.w,
        `${width} 安装图 viewBox 宽 = 显示宽 × 210 / 201`,
      ).toBeCloseTo((layout.car.box.w * MAP_VIEW.h) / MAP_VIEW.maxH, 0);
      expect(layout.car.box.h, `${width} 宽容器安装图显示高度 201`).toBeCloseTo(201, 0);
    } else {
      expect(layout.car.vb.w, `${width} 窄容器保持原稿 viewBox`).toBe(MAP_VIEW.w);
      expect(layout.car.box.w / layout.car.box.h, `${width} 安装图等比缩放`).toBeCloseTo(
        380 / 210,
        1,
      );
    }

    // 5 枚标记与车辆同一平移：百分比位置与按 viewBox 换算的期望一致，屏幕中心落在期望位置。
    expect(layout.pins, `${width} 5 枚标记`).toHaveLength(5);
    const dx = (layout.car.vb.w - MAP_VIEW.w) / 2;
    for (const [index, pin] of PINS.entries()) {
      const got = layout.pins[index];
      const expectedLeft = ((pin.x + dx) / layout.car.vb.w) * 100;
      const expectedTop = (pin.y / MAP_VIEW.h) * 100;
      expect(got.text, `${width} 第 ${index + 1} 枚标记`).toBe(`${pin.p}${pin.c ?? ""}`);
      expect(Math.abs(got.left - expectedLeft), `${width} 第 ${index + 1} 枚标记 left`).toBeLessThan(
        0.03,
      );
      expect(Math.abs(got.top - expectedTop), `${width} 第 ${index + 1} 枚标记 top`).toBeLessThan(
        0.03,
      );
      const screenX = layout.stage.left + (expectedLeft / 100) * layout.stage.w;
      expect(Math.abs(got.cx - screenX), `${width} 第 ${index + 1} 枚标记横向对准`).toBeLessThan(
        1.5,
      );
    }

    // 四枚工位字形在 22 × 18 盒内按 24 × 20 viewBox meet 等比居中（scale 0.9）。
    expect(layout.glyphs).toHaveLength(4);
    for (const glyph of layout.glyphs) {
      expect(glyph.w, `${width} 字形宽 22`).toBeCloseTo(22, 0);
      expect(glyph.h, `${width} 字形高 18`).toBeCloseTo(18, 0);
      expect(glyph.scale!.x, `${width} 字形按 24:20 viewBox meet 缩放`).toBeCloseTo(0.9, 2);
      expect(Math.abs(glyph.scale!.x - glyph.scale!.y), `${width} 字形等比缩放`).toBeLessThan(
        0.05,
      );
    }

    expect(layout.legendCols, `${width} 图例列数`).toBe(width < 720 ? 2 : 4);
    expect(layout.readoutCols, `${width} 读数带列数`).toBe(width < 720 ? 2 : 4);
    expect(layout.conceptCols, `${width} 概念卡列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.bayCols, `${width} 工位卡列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.tipCols, `${width} 规则卡列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.headCols, `${width} 页头列数`).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideW, `${width} 安装图 380px`).toBeCloseTo(380, 0);
    } else {
      expect(layout.sideW, `${width} 安装图铺满整宽`).toBeCloseTo(layout.headW, 0);
    }
  }
});

test("现代风车载 / 移动电台：原地切换语言时读数、安装图、概念与要点同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMobile(page);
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

test("现代风车载 / 移动电台：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /mobile 观察首帧。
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
        ".md-mob-page .md-page-head",
        ".md-mob-page .md-readout-band",
        "#md-mob-concepts .md-mob-concept",
        "#md-mob-install .md-mob-bay",
        "#md-mob-tips .md-mob-tip",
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
              root.querySelectorAll<HTMLElement>(".md-mob-page > [aria-hidden='true']"),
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
        link.href = "/mobile";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、读数、01、02 与 03 都应挂载`).not.toContain(0);
    expect(batches.slice(1, 3), `${locale}：读数与 01 核心概念应与页头同步出现`).toEqual([
      batches[0],
      batches[0],
    ]);
    expect(batches[3], `${locale}：02 安装要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：03 操作要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-mob-tips")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-mob-install", "#md-mob-tips"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(
        heights[0],
        `${locale} @ ${width} 02 挂载后不应低于占位`,
      ).toBeGreaterThanOrEqual(PLACEHOLDERS[0]);
      expect(
        heights[1],
        `${locale} @ ${width} 03 挂载后不应低于占位`,
      ).toBeGreaterThanOrEqual(PLACEHOLDERS[1]);
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风车载 / 移动电台：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMobile(page, { locale });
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
          ".md-mob-intro",
          ".md-mob-count span",
          ".md-readpath [role='listitem']",
          ".md-mob-scope-text",
          ".md-mob-map-head span",
          ".md-mob-map-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-mob-intro-p",
          ".md-mob-concept-no",
          ".md-mob-concept-name",
          ".md-mob-concept-station span",
          ".md-mob-concept-station",
          ".md-mob-concept-desc",
          ".md-mob-concept-key",
          ".md-mob-bay-no",
          ".md-mob-bay-name",
          ".md-mob-bay-where",
          ".md-mob-bay-key",
          ".md-mob-bay-chips span",
          ".md-mob-bay-text",
          ".md-mob-tip-no",
          ".md-mob-tip-short",
          ".md-mob-tip-scene span",
          ".md-mob-tip-scene",
          ".md-mob-tip-key",
          ".md-mob-tip-text",
          ".md-mob-legend-cell",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-mob-map, .md-mob-map-head, .md-mob-map-body, .md-mob-map-stage, .md-mob-pin, .md-mob-legend, .md-mob-legend-cell, .md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-mob-concept, .md-mob-concept-head, .md-mob-concept-station, .md-mob-concept-key, .md-mob-bay, .md-mob-bay-head, .md-mob-bay-title, .md-mob-bay-chips, .md-mob-tip, .md-mob-tip-head, .md-mob-tip-scene, .md-mob-scope, .md-mob-map-note",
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
          titleEnSize: cs(".md-mob-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-mob-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-mob-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-mob-count");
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
          legendCols: cols(".md-mob-legend"),
          conceptCols: cols(".md-mob-concepts"),
          bayCols: cols(".md-mob-bays"),
          tipCols: cols(".md-mob-tips"),
          bodyPad: [
            "#md-mob-concepts .md-panel-body",
            "#md-mob-install .md-panel-body",
            "#md-mob-tips .md-panel-body",
          ].map((sel) => cs(sel).padding),
          introPad: cs(".md-mob-intro-p").padding,
          conceptsMargin: cs(".md-mob-concepts").marginTop,
          conceptsPad: cs(".md-mob-concepts").padding,
          baysMargin: cs(".md-mob-bays").marginTop,
          baysPad: cs(".md-mob-bays").padding,
          tipsMargin: cs(".md-mob-tips").marginTop,
          tipsPad: cs(".md-mob-tips").padding,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
          panelTitleBefore: Array.from(
            document.querySelectorAll(".md-mob-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toEqual([
        "none",
        "none",
        "none",
      ]);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      const clipped = layout.boxes.filter((b) => b.overflow > 1);
      expect(clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("11px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(380, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(16);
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
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width < 720 ? 2 : 4);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(
        width < 480 ? "8px" : "8px 14px",
      );
      expect(layout.readoutColRule, `${tag} 读数带列间线`).toBe("1px");
      expect(layout.readoutRowRule, `${tag} 读数带行间线`).toBe("1px");
      expect(layout.readoutCellBorder, `${tag} 第 3 格不再用左边框`).toBe("0px");
      expect(layout.legendCols, `${tag} 图例列数`).toBe(width < 720 ? 2 : 4);
      expect(layout.conceptCols, `${tag} 概念卡列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.bayCols, `${tag} 工位卡列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.tipCols, `${tag} 规则卡列数`).toBe(width < 720 ? 1 : 2);
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.conceptsPad, `${tag} 概念卡网格不再自带内距`).toBe("0px");
      expect(layout.baysPad, `${tag} 工位卡网格不再自带内距`).toBe("0px");
      expect(layout.tipsPad, `${tag} 规则卡网格不再自带内距`).toBe("0px");
      expect(layout.conceptsMargin, `${tag} 概念卡网格上距`).toBe("12px");
      expect(layout.baysMargin, `${tag} 工位卡网格上距`).toBe("12px");
      expect(layout.tipsMargin, `${tag} 规则卡网格上距`).toBe("12px");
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
  test(`现代风车载 / 移动电台：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMobile(page, { theme, locale });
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

test("像素风车载 / 移动电台：保留旧版核心概念、安装要点与操作要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/mobile");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.mobile-stations") }),
  ).toBeVisible();
  await expect(page.locator(".md-mob-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("安装在车辆上的 VHF/UHF 收发信机，功率通常 25–50W。");
  expect(mainText).toContain("安装要点");
  expect(mainText).toContain("正负极均接电瓶，串接合适保险丝，线径足够粗以减小压降。");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("行驶中操作电台须遵守当地法规，优先保证驾驶安全。");
});
