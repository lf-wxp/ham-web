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
 * 现代风电源供应（`/power-supply`，S9 直流供电台 DC POWER BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三档读法索引 / 范围说明 / 320px 13.8V 母线示意 /
 * 4 项读数（Inline 版式，金 → 行动橙 → 蓝 → 绿）/ 01 电源三型（3 张拓扑卡：符号 /
 * 级联链 / 特点分色）/ 02 直流母线（母线脊 + S1–S4 四站 + 四张示意图形）/
 * 03 选用四查（C1–C4 检查卡）；三语 × 13 档宽度零溢出与版式断言、符号与迹线的
 * 固定比例 / 重绘几何、Deferred 分批挂载与占位、深浅色 axe 扫描、像素风旧版冒烟。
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

function ui(locale: Locale, key: string): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function uiCount(locale: Locale, key: string, count: number): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, [String(count)]);
}

function uiCountF(locale: Locale, key: string, count: number, args: string[]): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, args);
}

/** 知识库正文译文：名称 / 原理 / 特点 / 概念 / 要点；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `SUPPLY_TYPES` 同序的 3 类电源（名称 / 原理 / 特点逐字）。 */
const TYPES = [
  {
    no: "01",
    tone: "gold",
    glyph: "linear",
    name: "线性电源",
    principle: "工频变压器 + 整流 + 线性稳压",
    feature: "纹波小、无高频干扰，但笨重、效率低、发热大。",
    gain: "纹波小、无高频干扰，",
    cost: "但笨重、效率低、发热大。",
  },
  {
    no: "02",
    tone: "blue",
    glyph: "switch",
    name: "开关电源",
    principle: "高频开关 + 变压器",
    feature: "轻便高效，但可能产生高频噪声干扰接收。",
    gain: "轻便高效，",
    cost: "但可能产生高频噪声干扰接收。",
  },
  {
    no: "03",
    tone: "green",
    glyph: "battery",
    name: "电池直供",
    principle: "铅酸 / 磷酸铁锂",
    feature: "无纹波与干扰，便携与应急首选，注意电压范围。",
    gain: "无纹波与干扰，便携与应急首选，",
    cost: "注意电压范围。",
  },
] as const;

/** 与 core `SUPPLY_CONCEPTS` 同序的 4 条概念（术语 / 说明逐字）。 */
const CONCEPTS = [
  {
    no: "S1",
    tone: "accent",
    fig: "voltage",
    name: "13.8V 标准电压",
    text: "多数电台按 13.8V（对应 12V 铅酸浮充）设计，稳压电源应输出 13.8V。",
  },
  {
    no: "S2",
    tone: "blue",
    fig: "ripple",
    name: "纹波 Ripple",
    text: "输出电压中的交流残余，线性电源纹波小，劣质开关电源纹波大会引入「嗡嗡」声。",
  },
  {
    no: "S3",
    tone: "gold",
    fig: "drop",
    name: "压降",
    text: "电流在电源线与接头上产生的电压降，大功率发射时需粗线短距离供电。",
  },
  {
    no: "S4",
    tone: "red",
    fig: "breaker",
    name: "过流保护",
    text: "电源应有限流与短路保护，防止故障时烧毁设备。",
  },
] as const;

/** 与 core `SUPPLY_TIPS` 同序的 4 条要点（原句 + 查项词条键 + 摘词词条键）。 */
const CHECKS = [
  {
    no: "C1",
    tone: "green",
    keyKey: "exam.reference-phrases-col-scene",
    text: "基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。",
    tagKeys: [
      "knowledge.pws-tag-base",
      "knowledge.pws-tag-portable",
      "knowledge.pws-tag-lifepo4",
    ],
  },
  {
    no: "C2",
    tone: "blue",
    keyKey: "knowledge.anz-tag-noise",
    text: "开关电源若用于 HF 接收，需选择电磁兼容好、带屏蔽的产品，必要时加共模扼流圈。",
    tagKeys: ["knowledge.pws-tag-hf-rx", "knowledge.cn-word-shield", "knowledge.pt-chip-choke"],
  },
  {
    no: "C3",
    tone: "gold",
    keyKey: "knowledge.pws-check-key-margin",
    text: "电源额定电流应大于电台最大发射电流，并留约 20% 余量。",
    tagKeys: [
      "knowledge.pws-tag-rated-current",
      "knowledge.pws-tag-max-tx-current",
      "knowledge.pws-tag-headroom",
    ],
  },
  {
    no: "C4",
    tone: "accent",
    keyKey: "knowledge.pws-check-key-wire",
    text: "电源线用足线径并可靠压接，避免接头松动导致压降与发热。",
    tagKeys: ["knowledge.pws-tag-gauge", "knowledge.pws-tag-crimp", "knowledge.pws-tag-drop-heat"],
  },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [544, 336];

/** 设计板专用的说明文字 / 签名徽标 / 面板表头：三语产品页正文都不应出现。 */
const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "版式状态",
  "数据契约",
  "族级参考",
  "原文照录",
  "呈现派生",
  "逐字照录",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "SUPPLY_TYPES",
  "SUPPLY_CONCEPTS",
  "SUPPLY_TIPS",
  "SUPPLY_TYPE_META",
  "SUPPLY_CONCEPT_META",
  "SUPPLY_CHECK_META",
  "原文顺序",
  "顺序不变",
];

/** 拆段 / 分色规则与 `ham_web_core::power_supply` 同口径（在本地化整句上做）。 */
function splitPrinciple(text: string): { parts: string[]; join: string } {
  if (text.includes(" + ")) return { parts: text.split(" + "), join: "+" };
  if (text.includes(" / ")) return { parts: text.split(" / "), join: "/" };
  return { parts: [text], join: "+" };
}

function splitFeature(text: string): [string, string] {
  for (const marker of ["但", "注意", " but ", " pero ", " mind ", " vigile "]) {
    const index = text.indexOf(marker);
    if (index >= 0) {
      const cut = marker.startsWith(" ") ? index + 1 : index;
      return [text.slice(0, cut), text.slice(cut)];
    }
  }
  return [text, ""];
}

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.pws-count-types", 3),
    uiCount(locale, "exam.confusables-concepts-count", 4),
    uiCount(locale, "knowledge.cw-tip-count", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 21),
  ].join(" · ");
}

function introText(locale: Locale): string {
  return uiF(locale, "knowledge.pws-intro", ["3", "4", "4"]);
}

function netAria(locale: Locale): string {
  const bus = ui(locale, "knowledge.pw-bus-reading");
  return uiF(locale, "knowledge.pws-net-aria", [bus, bus]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    ui(locale, "knowledge.pws-readout-types-sub"),
    ui(locale, "knowledge.pw-readout-bus-sub"),
    ui(locale, "knowledge.pws-readout-concepts-sub"),
    ui(locale, "knowledge.pws-readout-checks-sub"),
  ];
}

function stageHint(locale: Locale, principle: string): string {
  const { parts, join } = splitPrinciple(principle);
  const key =
    join === "/" ? "knowledge.exam-comparison-count-systems" : "knowledge.rst-level-count";
  return uiCount(locale, key, parts.length);
}

function typesMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.pws-types-meta", 3, ["3", "3"]);
}

function railMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.pws-rail-meta", 4, ["4"]);
}

async function openPowerSupply(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/power-supply");
  await expect(page.locator(".md-pws-page")).toBeVisible();
  await expect(page.locator("#md-pws-types .md-pws-type").first()).toBeVisible();
  await expect(page.locator(".md-pws-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-pws-rail", "#md-pws-checks"]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.power-supplies") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.pws-kicker"));
  await expect(page.locator(".md-pws-title-en")).toHaveText(
    ui(locale, "knowledge.pws-title-en"),
  );
  await expect(page.locator(".md-pws-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "tools.linear-supplies-switch-mode"),
  );
  await expect(page.locator(".md-pws-intro")).toHaveText(introText(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `01${ui(locale, "knowledge.pws-readpath-topology")}`,
    `02${ui(locale, "knowledge.pws-readpath-bus")}`,
    `03${ui(locale, "knowledge.pws-readpath-wire")}`,
  ]);

  const scope = page.locator(".md-pws-scope");
  await expect(scope.locator(".md-pws-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-pws-scope-text")).toHaveText(ui(locale, "knowledge.pws-scope"));

  // 母线示意：三路输入 → 13.8V 母线 → 电台；role=img 只包图形，注记留在外层。
  const net = page.locator(".md-pws-net");
  await expect(net.locator(".md-pws-net-head span").first()).toHaveText(
    ui(locale, "knowledge.pws-net-title"),
  );
  await expect(net.locator(".md-pws-net-flag")).toHaveText(ui(locale, "knowledge.pws-net-flag"));
  const netBody = net.locator(".md-pws-net-body");
  await expect(netBody).toHaveAttribute("role", "img");
  await expect(netBody).toHaveAttribute("aria-label", netAria(locale));
  await expect(netBody.locator(".md-pws-net-src")).toHaveCount(3);
  for (const [index, type] of TYPES.entries()) {
    const src = netBody.locator(".md-pws-net-src").nth(index);
    await expect(src).toHaveAttribute("data-tone", type.tone);
    await expect(src.locator("svg.md-pws-glyph")).toHaveCount(1);
    await expect(src.locator("b")).toHaveText(body(locale, type.name));
    await expect(src.locator(".md-pws-net-wire")).toHaveCount(1);
  }
  await expect(netBody.locator(".md-pws-net-bus-v")).toHaveText(
    ui(locale, "knowledge.pw-bus-reading"),
  );
  await expect(netBody.locator(".md-pws-net-bus-cap")).toHaveText(
    ui(locale, "knowledge.pws-net-bus-cap"),
  );
  await expect(netBody.locator(".md-pws-net-load b")).toHaveText(
    ui(locale, "knowledge.dvn-hop-radio"),
  );
  await expect(netBody.locator(".md-pws-net-load-en")).toHaveText(
    ui(locale, "knowledge.pws-net-load-en"),
  );
  await expect(net.locator(".md-pws-net-note")).toHaveText(ui(locale, "knowledge.pws-net-note"));
  await expect(page.locator(".md-pws-side-note")).toHaveText(
    ui(locale, "knowledge.pws-side-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["gold", "accent", "blue", "green"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText([
    "3",
    ui(locale, "knowledge.pw-bus-reading"),
    "4",
    "4",
  ]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.pws-readout-types"),
    ui(locale, "knowledge.pws-readout-bus"),
    ui(locale, "knowledge.pws-readout-concepts"),
    ui(locale, "knowledge.pws-readout-checks"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectTypesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pws-types");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pws-types-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(typesMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-pws-intro-p")).toHaveText(
    ui(locale, "knowledge.pws-types-intro"),
  );

  const legend = panel.locator(".md-pws-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.pws-legend-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText([
    ui(locale, "knowledge.pws-legend-gain"),
    ui(locale, "knowledge.pws-legend-cost"),
    ui(locale, "knowledge.pws-legend-stage"),
  ]);
  for (const [index, kind] of ["gain", "cost", "stage"].entries()) {
    await expect(legend.locator("[role='listitem']").nth(index)).toHaveAttribute("data-kind", kind);
  }

  const cards = panel.locator(".md-pws-type");
  await expect(cards).toHaveCount(3);
  for (const [index, type] of TYPES.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", type.tone);
    await expect(card.locator(".md-pws-type-glyph svg.md-pws-glyph")).toHaveCount(1);
    await expect(card.locator(".md-pws-type-glyph svg")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-pws-type-no")).toHaveText(type.no);
    await expect(card.locator(".md-pws-type-name")).toHaveText(body(locale, type.name));

    const principle = body(locale, type.principle);
    const { parts, join } = splitPrinciple(principle);
    await expect(card.locator(".md-pws-type-hint")).toHaveText(stageHint(locale, principle));
    await expect(card.locator(".md-pws-chain-label")).toHaveText(ui(locale, "common.principle"));
    await expect(card.locator(".md-pws-stage")).toHaveText(parts);
    await expect(card.locator(".md-pws-chain-sep")).toHaveText(parts.slice(1).map(() => join));

    const feature = body(locale, type.feature);
    const [gain, cost] = splitFeature(feature);
    await expect(card.locator(".md-pws-feature span[data-kind='gain']")).toHaveText(gain);
    await expect(card.locator(".md-pws-feature span[data-kind='cost']")).toHaveText(cost);
    await expect(card.locator(".md-pws-feature")).toHaveText(feature);
  }
}

async function expectRailPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pws-rail");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pws-rail-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(railMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-pws-intro-p")).toHaveText(ui(locale, "knowledge.pws-rail-intro"));

  const spine = panel.locator(".md-pws-rail-spine");
  await expect(spine).toHaveAttribute("aria-hidden", "true");
  await expect(spine.locator(".md-pws-rail-cap")).toHaveText(
    ui(locale, "knowledge.pw-bus-reading"),
  );
  await expect(spine.locator(".md-pws-rail-foot")).toHaveText(
    ui(locale, "knowledge.pws-rail-foot"),
  );

  const stations = panel.locator(".md-pws-stations > .md-pws-station");
  await expect(stations).toHaveCount(4);
  for (const [index, concept] of CONCEPTS.entries()) {
    const station = stations.nth(index);
    await expect(station).toHaveAttribute("data-tone", concept.tone);
    await expect(station).toHaveAttribute("data-fig", concept.fig);
    await expect(station.locator(".md-pws-station-no")).toHaveText(concept.no);
    await expect(station.locator(".md-pws-station-no")).toHaveAttribute("aria-hidden", "true");
    await expect(station.locator(".md-pws-station-name")).toHaveText(body(locale, concept.name));
    await expect(station.locator(".md-pws-station-text")).toHaveText(body(locale, concept.text));
    const fig = station.locator(".md-pws-station-fig");
    if (concept.fig === "voltage") {
      const cells = fig.locator(".md-pws-plate-cell");
      await expect(cells).toHaveCount(2);
      await expect(cells.nth(0).locator("b")).toHaveText(ui(locale, "knowledge.pws-fig-12v"));
      await expect(cells.nth(0).locator("i")).toHaveText(ui(locale, "knowledge.pws-fig-float"));
      await expect(fig.locator(".md-pws-plate-arrow")).toHaveText("→");
      await expect(fig.locator(".md-pws-plate-arrow")).toHaveAttribute("aria-hidden", "true");
      await expect(cells.nth(1)).toHaveAttribute("data-hi", "1");
      await expect(cells.nth(1).locator("b")).toHaveText(ui(locale, "knowledge.pw-bus-reading"));
      await expect(cells.nth(1).locator("i")).toHaveText(ui(locale, "knowledge.mdt-role-output"));
    } else if (concept.fig === "ripple") {
      const traces = fig.locator(".md-pws-trace");
      await expect(traces).toHaveCount(2);
      await expect(traces.nth(0)).toHaveAttribute("data-kind", "linear");
      await expect(traces.nth(1)).toHaveAttribute("data-kind", "switch");
      await expect(traces.nth(0).locator(".md-pws-trace-lab")).toHaveText(
        body(locale, TYPES[0].name),
      );
      await expect(traces.nth(1).locator(".md-pws-trace-lab")).toHaveText(
        ui(locale, "knowledge.pws-trace-switch"),
      );
      await expect(fig.locator("svg.md-pws-trace-svg")).toHaveCount(2);
      await expect(fig.locator("svg.md-pws-trace-svg").first()).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      await expect(fig.locator(".md-pws-fig-flag")).toHaveText(
        ui(locale, "knowledge.aa-aperture-flag"),
      );
    } else if (concept.fig === "drop") {
      const svg = fig.locator("svg");
      await expect(svg).toHaveCount(1);
      await expect(svg).toHaveAttribute("viewBox", "0 0 148 44");
      await expect(svg).toHaveAttribute("aria-hidden", "true");
      await expect(svg.locator("text")).toHaveText("ΔU");
      await expect(fig.locator(".md-pws-fig-flag")).toHaveText(
        ui(locale, "knowledge.pws-fig-wire"),
      );
    } else {
      const svg = fig.locator("svg");
      await expect(svg).toHaveCount(1);
      await expect(svg).toHaveAttribute("viewBox", "0 0 148 44");
      await expect(svg).toHaveAttribute("aria-hidden", "true");
      await expect(fig.locator(".md-pws-fig-chips span")).toHaveText([
        ui(locale, "knowledge.pws-fig-limit"),
        ui(locale, "tools.stub-match-short"),
      ]);
    }
  }
}

async function expectChecksPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pws-checks");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pws-checks-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-pws-intro-p")).toHaveText(
    ui(locale, "knowledge.pws-checks-intro"),
  );

  const cards = panel.locator(".md-pws-check");
  await expect(cards).toHaveCount(4);
  for (const [index, check] of CHECKS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", check.tone);
    await expect(card.locator(".md-pws-check-box")).toHaveText(check.no);
    await expect(card.locator(".md-pws-check-box")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-pws-check-key")).toHaveText(ui(locale, check.keyKey));
    await expect(card.locator(".md-pws-check-flag")).toHaveText(
      ui(locale, "knowledge.pws-check-flag"),
    );
    await expect(card.locator(".md-pws-check-text")).toHaveText(body(locale, check.text));
    await expect(card.locator(".md-pws-check-tags span")).toHaveText(
      check.tagKeys.map((key) => ui(locale, key)),
    );
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectTypesPanel(page, locale);
  await expectRailPanel(page, locale);
  await expectChecksPanel(page, locale);
  const pageText = (await page.locator(".md-pws-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风电源供应：母线示意、4 项读数、电源三型、直流母线与选用四查", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPowerSupply(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，三块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-pws-page button")).toHaveCount(0);
  await expect(page.locator(".md-pws-page h2")).toHaveCount(3);
  await expect(page.locator(".md-pws-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-pws-head-side").boundingBox())!.width)).toBe(320);

  const panelStyles = await page.evaluate(() =>
    ["#md-pws-types", "#md-pws-rail", "#md-pws-checks"].map((selector) => {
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

test("现代风电源供应：符号锁盒、迹线随盒重绘，图形不拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPowerSupply(page);
  await revealPanels(page);
  for (const width of [1440, 1024, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const figures = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height };
      };
      const svgScale = (el: SVGSVGElement) => {
        const m = el.getScreenCTM();
        return m ? { x: m.a, y: m.d } : null;
      };
      const glyphs = Array.from(
        document.querySelectorAll<SVGSVGElement>(
          ".md-pws-type-glyph svg.md-pws-glyph, .md-pws-net-src svg.md-pws-glyph",
        ),
        (el) => ({ kind: el.closest(".md-pws-net-src") ? "net" : "card", box: box(el) }),
      );
      const traces = Array.from(
        document.querySelectorAll<SVGSVGElement>("svg.md-pws-trace-svg"),
        (el) => {
          const b = box(el);
          const vb = el.viewBox.baseVal;
          return {
            box: b,
            vb: { w: vb.width, h: vb.height },
            par: el.getAttribute("preserveAspectRatio"),
            scale: svgScale(el),
          };
        },
      );
      const drops = Array.from(
        document.querySelectorAll<SVGSVGElement>(".md-pws-fig--drop svg, .md-pws-fig--breaker svg"),
        (el) => ({
          box: box(el),
          vb: { w: el.viewBox.baseVal.width, h: el.viewBox.baseVal.height },
          scale: svgScale(el),
        }),
      );
      return { glyphs, traces, drops };
    });
    expect(figures.glyphs.length, `${width} 符号数（母线 3 + 三型卡 3）`).toBe(6);
    for (const glyph of figures.glyphs) {
      if (glyph.kind === "net") {
        expect(glyph.box.w, `${width} 母线符号宽 30px`).toBeCloseTo(30, 1);
      }
      expect(glyph.box.w / glyph.box.h, `${width} 符号按 viewBox 比例锁盒`).toBeCloseTo(
        56 / 40,
        1,
      );
    }
    expect(figures.traces.length, `${width} 两条纹波迹线`).toBe(2);
    for (const trace of figures.traces) {
      expect(trace.box.h, `${width} 迹线高 26px`).toBeCloseTo(26, 0);
      expect(trace.vb.h).toBe(26);
      expect(trace.vb.w / trace.vb.h, `${width} 迹线 viewBox 跟随盒子宽高比`).toBeCloseTo(
        trace.box.w / trace.box.h,
        1,
      );
      expect(trace.par, `${width} 不写 preserveAspectRatio`).toBeNull();
      expect(Math.abs(trace.scale!.x - trace.scale!.y), `${width} 迹线等比缩放`).toBeLessThan(0.05);
    }
    expect(figures.drops.length, `${width} 压降与断路器两张图`).toBe(2);
    for (const drop of figures.drops) {
      expect(drop.box.w, `${width} 图形限宽 220px`).toBeLessThanOrEqual(220.5);
      expect(drop.box.w / drop.box.h, `${width} 图形保持 148:44`).toBeCloseTo(148 / 44, 1);
      expect(Math.abs(drop.scale!.x - drop.scale!.y), `${width} 图形等比缩放`).toBeLessThan(
        0.05,
      );
    }
  }
});

test("现代风电源供应：原地切换语言时读数、电源三型、母线四站与四查同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPowerSupply(page);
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

test("现代风电源供应：首帧挂页头 / 读数 / 01，02–03 分批挂载且占位不高于实高", async ({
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
      ".md-pws-page .md-page-head",
      ".md-pws-page .md-readout-band",
      "#md-pws-types .md-pws-type",
      "#md-pws-rail .md-pws-station",
      "#md-pws-checks .md-pws-check",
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
            root.querySelectorAll<HTMLElement>(".md-pws-page > [aria-hidden='true']"),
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
      link.href = "/power-supply";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02–03 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 电源三型应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  for (const index of [3, 4]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-pws-checks")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-pws-rail", "#md-pws-checks"].map((selector) =>
        Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
      ),
    );
    for (const [index, height] of heights.entries()) {
      expect(height, `@ ${width} 第 ${index + 2} 块挂载后不应低于占位`).toBeGreaterThanOrEqual(
        PLACEHOLDERS[index],
      );
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风电源供应：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPowerSupply(page, { locale });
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
          ".md-pws-intro",
          ".md-pws-count span",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-pws-scope-text",
          ".md-pws-side-note",
          ".md-pws-net-head span",
          ".md-pws-net-src b",
          ".md-pws-net-bus-v",
          ".md-pws-net-bus-cap",
          ".md-pws-net-load b",
          ".md-pws-net-note",
          ".md-pws-legend span",
          ".md-pws-type-name",
          ".md-pws-type-hint",
          ".md-pws-chain-label",
          ".md-pws-stage",
          ".md-pws-feature span",
          ".md-pws-station-name",
          ".md-pws-station-text",
          ".md-pws-plate-cell i",
          ".md-pws-trace-lab",
          ".md-pws-fig-flag",
          ".md-pws-fig-chips span",
          ".md-pws-check-key",
          ".md-pws-check-text",
          ".md-pws-check-tags span",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-pws-net, .md-pws-net-load, .md-pws-legend, .md-pws-type, .md-pws-type-head, .md-pws-chain-track, .md-pws-station, .md-pws-station-fig, .md-pws-fig--voltage, .md-pws-plate-cell, .md-pws-trace, .md-pws-fig-chips, .md-pws-check, .md-pws-check-head, .md-pws-check-tags",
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
          titleEnSize: cs(".md-pws-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-pws-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-pws-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-pws-count");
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
          typeGridCols: cols(".md-pws-type-grid"),
          typeDisplay: cs(".md-pws-type").display,
          typeCols: cols(".md-pws-type"),
          chainTop: cs(".md-pws-chain").borderTopWidth,
          stationCols: cols(".md-pws-station"),
          stationFirstCol: cs(".md-pws-station").gridTemplateColumns.split(" ")[0],
          stationNoSize: cs(".md-pws-station-no").fontSize,
          stationFigCol: cs(".md-pws-station-fig").gridColumn,
          stationFigBorderLeft: cs(".md-pws-station-fig").borderLeftWidth,
          checkCols: cols(".md-pws-check-grid"),
          traceCols: cs(".md-pws-trace").gridTemplateColumns.split(" ")[0],
          bodyPad: [
            "#md-pws-types .md-panel-body",
            "#md-pws-rail .md-panel-body",
            "#md-pws-checks .md-panel-body",
          ].map((sel) => cs(sel).padding),
          introPad: cs(".md-pws-intro-p").padding,
          legendPad: cs(".md-pws-legend").padding,
          typeGridPad: cs(".md-pws-type-grid").padding,
          railWrapPad: cs(".md-pws-rail-wrap").padding,
          checkGridPad: cs(".md-pws-check-grid").padding,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("10.5px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(320, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(width < 720 ? 14 : 24);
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
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(
        width < 480 ? "8px" : "8px 14px",
      );
      expect(layout.typeGridCols, `${tag} 三型卡列数`).toBe(width >= 1024 ? 3 : 1);
      if (width >= 1024) {
        expect(layout.typeDisplay, `${tag} 桌面三型卡`).toBe("flex");
      } else if (width >= 720) {
        expect(layout.typeDisplay, `${tag} 平板三型横卡`).toBe("grid");
        expect(layout.typeCols, `${tag} 平板横卡两列`).toBe(2);
        expect(layout.chainTop, `${tag} 平板横卡无上边线`).toBe("0px");
      } else {
        expect(layout.typeDisplay, `${tag} 窄屏三型卡`).toBe("flex");
        expect(layout.chainTop, `${tag} 窄屏级联链上边线`).toBe("1px");
      }
      expect(layout.stationCols, `${tag} 站行三列`).toBe(width >= 900 ? 3 : 2);
      expect(layout.stationFirstCol, `${tag} 站号列`).toBe(
        width >= 900 ? "36px" : width >= 480 ? "30px" : "26px",
      );
      expect(layout.stationNoSize, `${tag} 站号字号`).toBe(width < 480 ? "16px" : "18px");
      if (width < 900) {
        expect(layout.stationFigCol, `${tag} 图示下移`).toBe("2");
        expect(layout.stationFigBorderLeft, `${tag} 图示无左线`).toBe("0px");
      } else {
        expect(layout.stationFigBorderLeft, `${tag} 图示左分隔线`).toBe("1px");
      }
      expect(layout.checkCols, `${tag} 四查列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.traceCols, `${tag} 纹波标签列宽`).toBe(width < 480 ? "72px" : "88px");
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.legendPad, `${tag} 图例不再自带内距`).toBe("0px");
      expect(layout.typeGridPad, `${tag} 电源三型不再自带内距`).toBe("0px");
      expect(layout.railWrapPad, `${tag} 直流母线不再自带内距`).toBe("0px");
      expect(layout.checkGridPad, `${tag} 选用四查不再自带内距`).toBe("0px");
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
  test(`现代风电源供应：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPowerSupply(page, { theme, locale });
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

test("像素风电源供应：保留旧版电源类型表、概念网格与选用要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/power-supply");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.power-supplies") })).toBeVisible();
  await expect(page.locator(".md-pws-page")).toHaveCount(0);
  await expect(page.getByRole("table", { name: "电源类型", exact: true })).toBeVisible();
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("电源类型");
  expect(mainText).toContain("线性电源");
  expect(mainText).toContain("工频变压器 + 整流 + 线性稳压");
  expect(mainText).toContain("稳压与供电概念");
  expect(mainText).toContain("13.8V 标准电压");
  expect(mainText).toContain("选用要点");
  expect(mainText).toContain("基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。");
});
