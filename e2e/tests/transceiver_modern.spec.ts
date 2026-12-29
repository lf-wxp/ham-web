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
 * 现代风收发信机（`/transceiver`，S9 收发双链台 DUAL-CHAIN RIG）。
 *
 * 覆盖：页头派生计数 / 导语 / 三档读法索引 / 范围说明 / 380px 双链仪 / 4 项读数 /
 * 01 接收指标（6 张行卡 + 动态范围与 IP3 两张关系图）/ 02 概念落点（C1–C4）/
 * 03 选购（4 张决策卡）；三语 × 13 档宽度零溢出与版式断言、符号与关系图几何、
 * Deferred 分批挂载与占位、深浅色 axe 扫描、像素风旧版冒烟。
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

/** 知识库正文译文：指标名 / 含义 / 影响 / 概念 / 要点；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `RECEIVER_METRICS` 同序的 6 项接收指标（名称 / 含义 / 影响逐字）。 */
const METRICS = [
  {
    no: "01",
    en: "SENSITIVITY",
    figure: null,
    name: "灵敏度",
    meaning: "能接收的最弱信号电平（dBm / μV）",
    effect: "由噪声系数与带宽共同决定，数值越小越灵敏。",
  },
  {
    no: "02",
    en: "SELECTIVITY",
    figure: null,
    name: "选择性",
    meaning: "区分相邻频率信号的能力",
    effect: "取决于中频滤波器带宽与矩形系数。",
  },
  {
    no: "03",
    en: "DYNAMIC RANGE",
    figure: "range",
    name: "动态范围",
    meaning: "同时处理强信号与弱信号的能力",
    effect:
      "下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。",
  },
  {
    no: "04",
    en: "THIRD-ORDER INTERCEPT",
    figure: "slope",
    name: "三阶截点 IP3",
    meaning: "衡量互调失真抑制能力",
    effect:
      "IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。",
  },
  {
    no: "05",
    en: "BLOCKING",
    figure: null,
    name: "阻塞",
    meaning: "强邻道信号压制弱信号的现象",
    effect: "取决于前端滤波与 AGC 性能。",
  },
  {
    no: "06",
    en: "IMAGE REJECTION",
    figure: null,
    name: "镜像抑制",
    meaning: "抑制镜像频率假响应的能力",
    effect: "超外差指标，二次变频可明显改善。",
  },
] as const;

/** 与 core `TRANSCEIVER_CONCEPTS` 同序的 4 条概念（术语 / 说明逐字）。 */
const CONCEPTS = [
  {
    no: "C1",
    en: "SUPERHETERODYNE",
    tone: "blue",
    lane: "RX",
    stationKey: "knowledge.trx-station-super",
    keyKey: "knowledge.trx-key-super",
    term: "超外差",
    desc: "把接收信号与本振混频，变频到固定中频（IF）再处理，选择性高。",
  },
  {
    no: "C2",
    en: "IMAGE FREQUENCY",
    tone: "violet",
    lane: "RX",
    stationKey: "knowledge.trx-station-mirror",
    keyKey: "knowledge.trx-key-mirror",
    term: "镜像频率",
    desc: "与本振相差一个中频的对称频率，抑制不足会产生假响应。",
  },
  {
    no: "C3",
    en: "FINAL AMPLIFIER",
    tone: "accent",
    lane: "TX",
    stationKey: "knowledge.trx-station-pa",
    keyKey: "knowledge.trx-key-pa",
    term: "末级功放",
    desc: "发射机的功率放大级，决定输出功率，需良好匹配天线。",
  },
  {
    no: "C4",
    en: "SWR PROTECTION",
    tone: "green",
    lane: "TX",
    stationKey: "knowledge.trx-station-swr",
    keyKey: "knowledge.trx-key-swr",
    term: "驻波保护",
    desc: "天线失配时自动降低功率，保护功放不被反射功率损坏。",
  },
] as const;

/** 与 core `BUYING_TIPS` 同序的 4 条选购要点（原句逐字）。 */
const TIPS = [
  {
    no: "01",
    tone: "blue",
    shortKey: "common.uses",
    keyKey: "knowledge.trx-buy-key-use",
    chipKeys: [
      "knowledge.trx-chip-local",
      "diy.band-vhf-uhf",
      "knowledge.nvis-trade-far",
      "knowledge.trx-chip-hf",
    ],
    text: "按用途选择：本地通联选手台/车台（VHF/UHF），远距离 DX 选短波电台（HF）。",
  },
  {
    no: "02",
    tone: "gold",
    shortKey: "knowledge.metrics",
    keyKey: "knowledge.trx-buy-key-specs",
    chipKeys: [
      "knowledge.trx-chip-sensitivity",
      "knowledge.trx-chip-selectivity",
      "knowledge.trx-chip-dynamic-range",
      "home.prop-power",
    ],
    text: "关注接收指标：灵敏度、选择性、动态范围比发射功率更重要。",
  },
  {
    no: "03",
    tone: "violet",
    shortKey: "knowledge.trx-short-expand",
    keyKey: "knowledge.trx-buy-key-expand",
    chipKeys: [
      "knowledge.trx-chip-atu",
      "knowledge.trx-chip-cat-usb",
      "knowledge.trx-chip-sdr",
    ],
    text: "考虑扩展：内置天调、数字模式接口（CAT/USB）、SDR 频谱显示。",
  },
  {
    no: "04",
    tone: "green",
    shortKey: "knowledge.trx-short-budget",
    keyKey: "knowledge.trx-buy-key-budget",
    chipKeys: ["log.antenna", "knowledge.fl-chain-feedline", "knowledge.trx-chip-budget"],
    text: "预算内优先保证天线与馈线质量，天线系统往往比电台本身更关键。",
  },
] as const;

/** 与 core `TRX_RX_NODES` / `TRX_TX_NODES` 同序的双链仪站点。 */
const RX_NODES = [
  { kind: "demod", labelKey: "knowledge.trx-node-demod", concept: null, dashed: false },
  { kind: "if", labelKey: "knowledge.trx-node-if", concept: null, dashed: false },
  { kind: "mixer", labelKey: "knowledge.trx-node-mixer", concept: "C1", dashed: false },
  { kind: "image", labelKey: "knowledge.trx-node-image", concept: "C2", dashed: true },
  { kind: "frontend", labelKey: "knowledge.trx-node-frontend", concept: null, dashed: false },
] as const;

const TX_NODES = [
  { kind: "mic", labelKey: "knowledge.trx-node-mic", concept: null, dashed: false },
  { kind: "driver", labelKey: "knowledge.trx-node-driver", concept: null, dashed: false },
  { kind: "pa", labelKey: "knowledge.trx-node-pa", concept: "C3", dashed: false },
  { kind: "swr", labelKey: "knowledge.trx-node-swr", concept: "C4", dashed: false },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [392, 368];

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
  "RECEIVER_METRICS",
  "TRANSCEIVER_CONCEPTS",
  "BUYING_TIPS",
  "TRX_METRIC_META",
  "TRX_CONCEPT_META",
  "TRX_TIP_META",
  "原文顺序",
  "顺序不变",
  "设计标注",
  "原文",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.trx-count-metrics", 6),
    uiCount(locale, "knowledge.trx-count-concepts", 4),
    uiCount(locale, "knowledge.trx-count-tips", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 30),
  ].join(" · ");
}

function introText(locale: Locale): string {
  return uiF(locale, "knowledge.trx-intro", ["6", "4", "4"]);
}

function rigAria(locale: Locale): string {
  return uiF(locale, "knowledge.trx-rig-aria", ["5", "4"]);
}

function rigCount(locale: Locale): string {
  return uiF(locale, "knowledge.trx-rig-count", ["5", "4"]);
}

function specMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.trx-spec-meta", 6, ["6"]);
}

function conceptsMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.trx-concepts-meta", 4, ["4"]);
}

function specIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.trx-spec-intro", 6, ["6"]);
}

function conceptsIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.trx-concepts-intro", 4, ["4"]);
}

function buyIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.trx-buy-intro", 4, ["4"]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    ui(locale, "knowledge.trx-readout-metrics-sub"),
    ui(locale, "knowledge.trx-readout-concepts-sub"),
    [
      ui(locale, "common.uses"),
      ui(locale, "knowledge.metrics"),
      ui(locale, "knowledge.trx-short-expand"),
      ui(locale, "knowledge.trx-short-budget"),
    ].join(" → "),
    uiF(locale, "knowledge.trx-readout-strings-sub", ["6", "4", "4"]),
  ];
}

async function openTransceiver(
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
  await page.goto("/transceiver");
  await expect(page.locator(".md-trx-page")).toBeVisible();
  await expect(page.locator("#md-trx-spec .md-trx-spec-row").first()).toBeVisible();
  await expect(page.locator(".md-trx-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-trx-concepts", "#md-trx-buy"]) {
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

async function expectLaneNodes(page: Page, lane: "rx" | "tx", locale: Locale) {
  const nodes = page.locator(`.md-trx-rig-lane[data-lane='${lane}'] .md-trx-node`);
  const expected = lane === "rx" ? RX_NODES : TX_NODES;
  await expect(nodes).toHaveCount(expected.length);
  for (const [index, node] of expected.entries()) {
    const item = nodes.nth(index);
    await expect(item).toHaveAttribute("data-kind", node.kind);
    if (node.concept) {
      await expect(item).toHaveAttribute("data-concept", node.concept);
      await expect(item.locator("b.md-mono")).toHaveText(node.concept);
      await expect(item.locator("b.md-mono")).toHaveAttribute("aria-hidden", "true");
    } else {
      await expect(item).not.toHaveAttribute("data-concept");
      await expect(item.locator("b")).toHaveCount(0);
    }
    if (node.dashed) {
      await expect(item).toHaveAttribute("data-dashed", "1");
    } else {
      await expect(item).not.toHaveAttribute("data-dashed");
    }
    const glyph = item.locator("svg.md-trx-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("focusable", "false");
    await expect(item.locator("em")).toHaveText(ui(locale, node.labelKey));
  }
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.transceivers") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.trx-kicker"));
  await expect(page.locator(".md-trx-title-en")).toHaveText(ui(locale, "knowledge.trx-title-en"));
  await expect(page.locator(".md-trx-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.receiver-specs-superheterodyne-architecture"),
  );
  await expect(page.locator(".md-trx-intro")).toHaveText(introText(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `01${ui(locale, "knowledge.trx-readpath-spec")}`,
    `02${ui(locale, "knowledge.trx-readpath-chain")}`,
    `03${ui(locale, "knowledge.trx-readpath-pick")}`,
  ]);

  const scope = page.locator(".md-trx-scope");
  await expect(scope.locator(".md-trx-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-trx-scope-text")).toHaveText(ui(locale, "knowledge.trx-scope"));

  // 双链仪：收端 5 站 + 发端 4 站 + 共用天线；role=group 的语义名由三语词条派生。
  const rig = page.locator(".md-trx-rig");
  await expect(rig).toHaveAttribute("role", "group");
  await expect(rig).toHaveAttribute("aria-label", rigAria(locale));
  await expect(rig.locator(".md-trx-rig-head span").first()).toHaveText(
    ui(locale, "knowledge.trx-rig-title"),
  );
  await expect(rig.locator(".md-trx-rig-head .md-mono")).toHaveText(rigCount(locale));
  await expect(rig.locator(".md-trx-rig-lane")).toHaveCount(2);
  await expect(rig.locator(".md-trx-rig-lane[data-lane='rx'] .md-trx-rig-tag")).toHaveText(
    `RX${ui(locale, "knowledge.dcm-chain-rx")}`,
  );
  await expect(rig.locator(".md-trx-rig-lane[data-lane='tx'] .md-trx-rig-tag")).toHaveText(
    `TX${ui(locale, "knowledge.dcm-chain-tx")}`,
  );
  await expectLaneNodes(page, "rx", locale);
  await expectLaneNodes(page, "tx", locale);
  const antenna = rig.locator(".md-trx-rig-antenna");
  await expect(antenna.locator("svg.md-trx-glyph")).toHaveCount(1);
  await expect(antenna.locator("em")).toHaveText(ui(locale, "log.antenna"));
  await expect(antenna.locator("i")).toHaveText(ui(locale, "knowledge.trx-rig-shared"));
  await expect(rig.locator(".md-trx-rig-note")).toHaveText(ui(locale, "knowledge.trx-rig-note"));
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["blue", "accent", "green", "violet"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText(["6", "4", "4", "30"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.trx-readout-metrics"),
    ui(locale, "knowledge.trx-readout-concepts"),
    ui(locale, "knowledge.trx-readout-tips"),
    ui(locale, "knowledge.bn-readout-segments"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectSpecPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-trx-spec");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.trx-spec-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(specMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-trx-intro-p")).toHaveText(specIntro(locale));

  const rows = panel.locator(".md-trx-spec-row");
  await expect(rows).toHaveCount(6);
  for (const [index, metric] of METRICS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tone", "blue");
    await expect(row.locator(".md-trx-spec-no")).toHaveText(metric.no);
    await expect(row.locator(".md-trx-spec-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-trx-spec-en")).toHaveText(metric.en);
    await expect(row.locator(".md-trx-spec-name")).toHaveText(body(locale, metric.name));
    await expect(row.locator(".md-trx-label")).toHaveText([
      ui(locale, "knowledge.meaning"),
      ui(locale, "common.impact"),
    ]);
    await expect(row.locator(".md-trx-spec-cell p")).toHaveText([
      body(locale, metric.meaning),
      body(locale, metric.effect),
    ]);

    const figure = row.locator(".md-trx-spec-figure");
    if (metric.figure === null) {
      await expect(figure).toHaveCount(0);
    } else if (metric.figure === "range") {
      await expect(figure).toHaveCount(1);
      const range = figure.locator(".md-trx-range");
      await expect(range).toHaveAttribute("aria-hidden", "true");
      await expect(range.locator(".md-trx-range-end b")).toHaveText([
        ui(locale, "knowledge.trx-fig-range-low"),
        ui(locale, "knowledge.trx-fig-range-high"),
      ]);
      await expect(range.locator(".md-trx-range-end em")).toHaveText([
        ui(locale, "knowledge.trx-fig-range-low-text"),
        ui(locale, "knowledge.trx-fig-range-high-text"),
      ]);
      await expect(range.locator(".md-trx-range-bar")).toHaveCount(1);
      await expect(figure.locator(".md-trx-figure-note")).toHaveText(
        ui(locale, "knowledge.trx-fig-range-note"),
      );
    } else {
      await expect(figure).toHaveCount(1);
      const slope = figure.locator(".md-trx-slope");
      await expect(slope).toHaveAttribute("aria-hidden", "true");
      const slopeRows = slope.locator(".md-trx-slope-row");
      await expect(slopeRows).toHaveCount(2);
      await expect(slopeRows.locator("span")).toHaveText([
        ui(locale, "knowledge.mdt-role-input"),
        ui(locale, "knowledge.trx-fig-slope-product"),
      ]);
      await expect(slopeRows.locator(".md-trx-slope-bar")).toHaveCount(2);
      expect(
        await slopeRows
          .locator(".md-trx-slope-bar")
          .evaluateAll((els) => els.map((el) => el.getAttribute("data-steps"))),
      ).toEqual(["1", "3"]);
      await expect(slopeRows.locator(".md-trx-slope-bar b")).toHaveCount(4);
      await expect(slopeRows.nth(0).locator(".md-trx-slope-bar b")).toHaveCount(1);
      await expect(slopeRows.nth(1).locator(".md-trx-slope-bar b")).toHaveCount(3);
      await expect(slopeRows.locator("em")).toHaveText([
        ui(locale, "knowledge.trx-fig-slope-input-db"),
        ui(locale, "knowledge.trx-fig-slope-product-db"),
      ]);
      await expect(figure.locator(".md-trx-figure-note")).toHaveText(
        ui(locale, "knowledge.trx-fig-slope-note"),
      );
    }
  }
}

async function expectConceptPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-trx-concepts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.trx-concepts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(conceptsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-trx-intro-p")).toHaveText(conceptsIntro(locale));

  const cards = panel.locator(".md-trx-concept");
  await expect(cards).toHaveCount(4);
  for (const [index, concept] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card.locator(".md-trx-concept-no")).toHaveText(concept.no);
    await expect(card.locator(".md-trx-concept-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-trx-concept-name")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-trx-concept-en")).toHaveText(concept.en);
    await expect(card.locator(".md-trx-concept-station span")).toHaveText(concept.lane);
    await expect(card.locator(".md-trx-concept-station")).toHaveText(
      `${concept.lane}${ui(locale, concept.stationKey)}`,
    );
    await expect(card.locator(".md-trx-concept-desc")).toHaveText(body(locale, concept.desc));
    await expect(card.locator(".md-trx-concept-key")).toHaveText(ui(locale, concept.keyKey));
  }
}

async function expectBuyPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-trx-buy");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.trx-buy-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-trx-intro-p")).toHaveText(buyIntro(locale));

  const cards = panel.locator(".md-trx-buy-card");
  await expect(cards).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-trx-buy-no")).toHaveText(tip.no);
    await expect(card.locator(".md-trx-buy-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-trx-buy-short")).toHaveText(ui(locale, tip.shortKey));
    await expect(card.locator(".md-trx-buy-key")).toHaveText(ui(locale, tip.keyKey));
    await expect(card.locator(".md-trx-buy-chips span")).toHaveText(
      tip.chipKeys.map((key) => ui(locale, key)),
    );
    await expect(card.locator(".md-trx-buy-text")).toHaveText(body(locale, tip.text));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectSpecPanel(page, locale);
  await expectConceptPanel(page, locale);
  await expectBuyPanel(page, locale);
  const pageText = (await page.locator(".md-trx-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风收发信机：双链仪、4 项读数、接收指标、概念落点与选购决策", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTransceiver(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，三块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-trx-page button")).toHaveCount(0);
  await expect(page.locator(".md-trx-page h2")).toHaveCount(3);
  await expect(page.locator(".md-trx-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-trx-head-side").boundingBox())!.width)).toBe(380);

  const panelStyles = await page.evaluate(() =>
    ["#md-trx-spec", "#md-trx-concepts", "#md-trx-buy"].map((selector) => {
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

test("现代风收发信机：双链仪符号锁盒、关系图不拉伸、窄屏重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTransceiver(page);
  await revealPanels(page);
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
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
        document.querySelectorAll<SVGSVGElement>("svg.md-trx-glyph"),
        (el) => ({
          kind: el.closest(".md-trx-rig-antenna")
            ? "antenna"
            : el.closest(".md-trx-node")
              ? "node"
              : "other",
          box: box(el),
          vb: {
            w: el.viewBox.baseVal.width,
            h: el.viewBox.baseVal.height,
          },
          scale: svgScale(el),
        }),
      );
      const rangeBar = document.querySelector<HTMLElement>(".md-trx-range-bar")!;
      const range = document.querySelector<HTMLElement>(".md-trx-range")!;
      const slopeRows = Array.from(
        document.querySelectorAll<HTMLElement>(".md-trx-slope-row"),
        (row) => ({
          bars: Array.from(
            row.querySelectorAll<HTMLElement>(".md-trx-slope-bar b"),
            (bar) => box(bar),
          ),
          track: box(row.querySelector<HTMLElement>(".md-trx-slope-bar")!),
        }),
      );
      return {
        glyphs,
        rangeDir: getComputedStyle(range).flexDirection,
        rangeBar: box(rangeBar),
        slopeRows,
      };
    });
    expect(figures.glyphs.length, `${width} 双链仪 9 站 + 天线`).toBe(10);
    for (const glyph of figures.glyphs) {
      expect(glyph.vb, `${width} 符号 viewBox 24 × 20`).toEqual({ w: 24, h: 20 });
      expect(glyph.box.w / glyph.box.h, `${width} 符号按 viewBox 比例锁盒`).toBeCloseTo(
        24 / 20,
        1,
      );
      expect(glyph.box.w, `${width} 符号宽不随容器拉伸`).toBeCloseTo(
        glyph.kind === "antenna" ? 22 : 20,
        0,
      );
      expect(Math.abs(glyph.scale!.x - glyph.scale!.y), `${width} 符号等比缩放`).toBeLessThan(
        0.05,
      );
    }
    expect(figures.rangeDir, `${width} 动态范围两端方向`).toBe(width < 480 ? "column" : "row");
    if (width < 480) {
      expect(figures.rangeBar.w, `${width} 窄屏横条铺满`).toBeGreaterThan(150);
    } else {
      expect(figures.rangeBar.w, `${width} 桌面横条限宽`).toBeLessThanOrEqual(150.5);
    }
    expect(figures.rangeBar.h, `${width} 横条高 12px`).toBeCloseTo(12, 0);
    expect(figures.slopeRows.length, `${width} 两行斜率条`).toBe(2);
    expect(figures.slopeRows[0].bars.length).toBe(1);
    expect(figures.slopeRows[1].bars.length).toBe(3);
    for (const bar of figures.slopeRows[1].bars) {
      expect(bar.h, `${width} 斜率条高 10px`).toBeCloseTo(10, 0);
    }
    expect(
      figures.slopeRows[1].bars[0].w / figures.slopeRows[0].bars[0].w,
      `${width} 1 : 3 关系：三格条宽是输入条的三分之一`,
    ).toBeCloseTo(1, 1);
  }
});

test("现代风收发信机：原地切换语言时读数、双链仪、指标、概念与决策同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTransceiver(page);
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

test("现代风收发信机：首帧挂页头 / 读数 / 01，02–03 分批挂载且占位不高于实高", async ({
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
      ".md-trx-page .md-page-head",
      ".md-trx-page .md-readout-band",
      "#md-trx-spec .md-trx-spec-row",
      "#md-trx-concepts .md-trx-concept",
      "#md-trx-buy .md-trx-buy-card",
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
            root.querySelectorAll<HTMLElement>(".md-trx-page > [aria-hidden='true']"),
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
      link.href = "/transceiver";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02–03 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 接收指标应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  for (const index of [3, 4]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-trx-buy")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-trx-concepts", "#md-trx-buy"].map((selector) =>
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
  test(`现代风收发信机：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTransceiver(page, { locale });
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
          ".md-trx-intro",
          ".md-trx-count span",
          ".md-readpath [role='listitem']",
          ".md-trx-scope-text",
          ".md-trx-rig-head span",
          ".md-trx-rig-tag",
          ".md-trx-node em",
          ".md-trx-rig-antenna em",
          ".md-trx-rig-antenna i",
          ".md-trx-rig-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-trx-intro-p",
          ".md-trx-spec-name",
          ".md-trx-label",
          ".md-trx-spec-cell p",
          ".md-trx-range-end b",
          ".md-trx-range-end em",
          ".md-trx-slope-row span",
          ".md-trx-figure-note",
          ".md-trx-concept-name",
          ".md-trx-concept-station",
          ".md-trx-concept-desc",
          ".md-trx-concept-key",
          ".md-trx-buy-short",
          ".md-trx-buy-key",
          ".md-trx-buy-chips span",
          ".md-trx-buy-text",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-trx-rig, .md-trx-rig-head, .md-trx-rig-body, .md-trx-rig-lane, .md-trx-rig-nodes, .md-trx-node, .md-trx-rig-antenna, .md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-trx-spec-row, .md-trx-spec-cell, .md-trx-spec-figure, .md-trx-figure, .md-trx-range, .md-trx-range-end, .md-trx-slope-row, .md-trx-concept, .md-trx-concept-head, .md-trx-concept-key, .md-trx-buy-card, .md-trx-buy-head, .md-trx-buy-chips",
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
          titleEnSize: cs(".md-trx-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-trx-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-trx-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-trx-count");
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
          rigBodyCols: cols(".md-trx-rig-body"),
          antennaDir: cs(".md-trx-rig-antenna").flexDirection,
          antennaBorderLeft: cs(".md-trx-rig-antenna").borderLeftWidth,
          antennaBorderTop: cs(".md-trx-rig-antenna").borderTopWidth,
          specCols: cols(".md-trx-spec-row"),
          specIdDir: cs(".md-trx-spec-id").flexDirection,
          specFigCol: cs(".md-trx-spec-figure").gridColumnStart,
          conceptCols: cols(".md-trx-concepts"),
          buyCols: cols(".md-trx-buy-grid"),
          bodyPad: [
            "#md-trx-spec .md-panel-body",
            "#md-trx-concepts .md-panel-body",
            "#md-trx-buy .md-panel-body",
          ].map((sel) => cs(sel).padding),
          introPad: cs(".md-trx-intro-p").padding,
          specPad: cs(".md-trx-spec-list").padding,
          conceptsPad: cs(".md-trx-concepts").padding,
          buyPad: cs(".md-trx-buy-grid").padding,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
          panelTitleBefore: Array.from(
            document.querySelectorAll(".md-trx-page .md-panel-head-title"),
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
      // C 角标按设计外探 3px（`right: -3px`），节点与双链仪轨道因此有 ≤3px 的有意溢出。
      const clipped = layout.boxes.filter((b) => {
        const badgeOverhang =
          b.cls.includes("md-trx-node") ||
          b.cls.includes("md-trx-rig-lane") ||
          b.cls.includes("md-trx-rig-nodes");
        return b.overflow > (badgeOverhang ? 3 : 1);
      });
      expect(clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("11px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(380, 0);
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
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(width < 480 ? "8px" : "8px 14px");
      expect(layout.rigBodyCols, `${tag} 双链仪列数`).toBe(width < 480 ? 1 : 2);
      expect(layout.antennaDir, `${tag} 天线栏方向`).toBe(width < 480 ? "row" : "column");
      expect(layout.antennaBorderLeft, `${tag} 天线栏左线`).toBe(width < 480 ? "0px" : "1px");
      expect(layout.antennaBorderTop, `${tag} 天线栏上线`).toBe(width < 480 ? "1px" : "0px");
      expect(layout.specCols, `${tag} 指标行三档列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 2 : 1,
      );
      expect(layout.specIdDir, `${tag} 行首编号方向`).toBe(width < 720 ? "row" : "column");
      expect(layout.specFigCol, `${tag} 关系图所在列`).toBe(
        width >= 1024 ? "3" : width >= 720 ? "2" : "1",
      );
      expect(layout.conceptCols, `${tag} 概念卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.buyCols, `${tag} 决策卡列数`).toBe(width >= 720 ? 2 : 1);
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.specPad, `${tag} 指标列表不再自带内距`).toBe("0px");
      expect(layout.conceptsPad, `${tag} 概念卡不再自带内距`).toBe("0px");
      expect(layout.buyPad, `${tag} 决策卡不再自带内距`).toBe("0px");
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
  test(`现代风收发信机：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openTransceiver(page, { theme, locale });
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

test("像素风收发信机：保留旧版接收机指标表、核心概念与选购要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/transceiver");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.transceivers") })).toBeVisible();
  await expect(page.locator(".md-trx-page")).toHaveCount(0);
  await expect(page.getByRole("table", { name: "接收机关键指标", exact: true })).toBeVisible();
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("接收机关键指标");
  expect(mainText).toContain("灵敏度");
  expect(mainText).toContain("能接收的最弱信号电平（dBm / μV）");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("超外差");
  expect(mainText).toContain("选购要点");
  expect(mainText).toContain(
    "按用途选择：本地通联选手台/车台（VHF/UHF），远距离 DX 选短波电台（HF）。",
  );
});
