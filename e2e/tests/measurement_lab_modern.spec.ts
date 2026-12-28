import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风测量实验室（`/measurement-lab`，S9 误差实验台 ERROR BENCH）。
 *
 * 覆盖：页头实验台 / 三步读法 / 范围说明、4 项读数、01 馈线台（损耗滑块 + 读句 +
 * 三档刻度注记 + 掩盖曲线 + 方向性下限尺）、02 校准台（S-O-L-T 轨道 + 标准件卡 +
 * 分步说明 + 下一步）、03 陷阱手册 5 行；实验台与掩盖曲线按容器重绘、损耗联动、
 * SOLT 步进与焦点保持；三语 × 多宽度版式与零溢出、Deferred 分批挂载与占位
 * （20rem / 28rem）、深浅色 axe、像素风旧版冒烟。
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

/** 计数词条里量词所在的半段（与 `BandReading::counted` 的 `count_unit` 同口径）。 */
function unit(locale: Locale, key: string, count: number): string {
  return uiCount(locale, key, count).replace(String(count), "").trim();
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 数字按语言的小数分隔符（西语用逗号；输入是带点的数字串）。 */
function dec(locale: Locale, text: string): string {
  return locale === "es" ? text.replace(".", ",") : text;
}

/** 驻波读数文案：`3.6 : 1`。 */
function swr(locale: Locale, text: string): string {
  return `${dec(locale, text)} : 1`;
}

const STEPS = [
  {
    letter: "S",
    en: "SHORT",
    title: "短路 Short",
    glyphKey: "knowledge.mlab-step-key-short",
    keyZh: "定标反射系数 -1 的参考点",
    desc: "标准短路件：定标反射系数 -1 的参考点，与开路件一起解出源匹配与反射跟踪误差。",
  },
  {
    letter: "O",
    en: "OPEN",
    title: "开路 Open",
    glyphKey: "knowledge.mlab-step-key-open",
    keyZh: "定标 +1 的参考点",
    desc: "标准开路件：定标 +1 的参考点，配合短路件解出源匹配与反射跟踪误差。",
  },
  {
    letter: "L",
    en: "LOAD",
    title: "负载 Load",
    glyphKey: "knowledge.mlab-step-key-load",
    keyZh: "定标 0 反射的参考点",
    desc: "标准匹配负载：定标 0 反射的参考点，直接测出方向性误差（泄漏进反射通道的那部分正向信号）。",
  },
  {
    letter: "T",
    en: "THRU",
    title: "直通 Thru",
    glyphKey: "knowledge.mlab-step-key-thru",
    keyZh: "S21 增益 / 插损读数的基准",
    desc: "两个端口直连：修正传输跟踪与负载匹配，是 S21 增益 / 插损读数的基准。",
  },
];

const PITFALLS = [
  {
    tag: "匹配",
    tagKey: "morse.match-label",
    tone: "violet",
    title: "驻波 1:1 ≠ 好天线",
    desc: "假负载的驻波也是 1:1，但它几乎不辐射：驻波衡量的是**匹配**，不是效率与方向性。",
  },
  {
    tag: "馈线",
    tagKey: "knowledge.fl-chain-feedline",
    tone: "blue",
    title: "长馈线让表头读数「更好看」",
    desc: "馈线损耗同时衰减反射波，台站端读到的驻波比天线端真实值低；馈线越差，掩盖越多。",
  },
  {
    tag: "方向性",
    tagKey: "knowledge.mlab-tag-directivity",
    tone: "red",
    title: "方向性不足，小驻波读不出",
    desc: "普通驻波表方向性约 20 dB，约 1.2:1 以下的读数落在方向性下限里，不可信。",
  },
  {
    tag: "功率",
    tagKey: "contest.power",
    tone: "gold",
    title: "SSB 的功率读数随话音跳",
    desc: "表针显示的是平均功率；SSB 的平均功率只有峰值包络（PEP）的几分之一，且随话音内容起伏。",
  },
  {
    tag: "场强",
    tagKey: "knowledge.mlab-tag-field",
    tone: "accent",
    title: "天线分析仪怕本地强信号",
    desc: "广播等强场信号进入仪表会叠加到测量信号上，使读数跳动；远离强发射台，必要时用仪表的抗干扰模式。",
  },
];

const WIDTHS = [1440, 1280, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [320, 448];

const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "NO STORAGE",
  "INTERACTIVE ·",
  "版式状态",
  "数据契约",
  "族级参考",
  "原文照录",
  "逐字照录",
  "呈现派生",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "ProvenanceNote",
  "SOLT_STEPS",
  "SWR_PITFALLS",
  "swr_at_antenna",
  "未登记",
  "不落盘",
  "core::search",
  "topic_quiz",
  "04 页尾",
];

async function openMlab(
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
  await page.goto("/measurement-lab");
  await expect(page.locator(".md-mlab-page")).toBeVisible();
  await expect(page.locator("#md-mlab-mask .md-mlab-ctl")).toBeVisible();
  await revealDeferred(page, locale);
}

async function revealDeferred(page: Page, locale: Locale) {
  const guide = page.locator("#md-mlab-guide");
  await expect(guide).toHaveCount(1, { timeout: 10_000 });
  // 等知识库译文到位（en / es 的正文走运行时词典）：第一条陷阱说明与译文一致。
  const firstDesc = body(locale, PITFALLS[0].desc).replaceAll("**", "");
  await expect(page.locator(".md-mlab-trap-desc").first()).toHaveText(firstDesc);
  await guide.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(guide).toBeInViewport();
  await settleReveal(page);
  await expect(guide).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectReadouts(page, locale);
  await expectMask(page, locale);
  await expectSolt(page, locale);
  await expectGuide(page, locale);
  const pageText = (await page.locator(".md-mlab-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
  // `**匹配**` 的强调标记不得按字面出现在页面正文里。
  expect(pageText).not.toContain("**");
}

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "measurement.lab-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.mlab-kicker"),
  );
  await expect(page.locator(".md-mlab-title-en")).toHaveText(
    ui(locale, "knowledge.mlab-title-en"),
  );
  const counts = page.locator(".md-mlab-count > span");
  await expect(counts).toHaveCount(4);
  const countTexts = [
    uiCount(locale, "knowledge.mlab-count-demos", 2),
    uiCount(locale, "knowledge.mlab-count-standards", 4),
    uiCount(locale, "knowledge.mlab-count-pitfalls", 5),
    uiCount(locale, "knowledge.wspr-segment-count", 18),
  ];
  // `ModernCountSpans` 把分隔点 `·` 渲染在前三组 span 内部（aria-hidden）；末组不带分隔点。
  await expect(counts).toHaveText(countTexts.map((text, i) => (i < 3 ? `${text} ·` : text)));
  await expect(page.locator(".md-page-head .md-lede")).toHaveText(
    ui(locale, "measurement.lab-subtitle"),
  );
  await expect(page.locator(".md-mlab-intro")).toHaveText(ui(locale, "knowledge.mlab-intro"));
  const readpath = page.locator(".md-mlab-head-main .md-readpath [role='listitem']");
  await expect(readpath).toHaveCount(3);
  await expect(readpath).toHaveText([
    `01${ui(locale, "knowledge.mlab-readpath-loss")}`,
    `02${ui(locale, "knowledge.mlab-readpath-cal")}`,
    `03${ui(locale, "knowledge.mlab-readpath-traps")}`,
  ]);
  await expect(page.locator(".md-mlab-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(page.locator(".md-mlab-scope-text")).toHaveText(ui(locale, "knowledge.mlab-scope"));

  // 实验台
  const bench = page.locator(".md-mlab-bench");
  await expect(bench.locator(".md-mlab-bench-head span").first()).toHaveText(
    ui(locale, "knowledge.mlab-bench-title"),
  );
  await expect(bench.locator(".md-mlab-bench-head span").last()).toHaveText(
    ui(locale, "knowledge.at-sweep-flag"),
  );
  const benchSvg = bench.locator("svg.md-mlab-bench-svg");
  await expect(benchSvg).toHaveAttribute("role", "img");
  await expect(benchSvg).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.mlab-bench-aria", [dec(locale, "3.0"), dec(locale, "3.6")]),
  );
  // 图内读数据 core 常量并按语言切小数分隔符（西语逗号；固定符号 SWR / L / dB 不译）。
  await expect(benchSvg).toContainText(`SWR ${dec(locale, "3.0")}`);
  await expect(benchSvg).toContainText(`L ${dec(locale, "0.5")} dB`);
  const legend = bench.locator(".md-mlab-bench-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.mlab-bench-legend-aria"),
  );
  const legendItems = legend.locator("[role='listitem']");
  await expect(legendItems).toHaveText([
    ui(locale, "knowledge.mlab-bench-fwd"),
    ui(locale, "knowledge.mlab-bench-ref"),
  ]);
  expect(
    await legendItems.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold"]);

  const reads = bench.locator(".md-mlab-bench-read > div");
  await expect(reads).toHaveCount(2);
  expect(
    await reads.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold"]);
  await expect(reads.nth(0).locator("span")).toHaveText(
    ui(locale, "knowledge.mlab-bench-meter"),
  );
  await expect(reads.nth(0).locator("b")).toHaveText(swr(locale, "3.0"));
  await expect(reads.nth(0).locator("i")).toHaveText(
    ui(locale, "knowledge.mlab-bench-meter-sub"),
  );
  await expect(reads.nth(1).locator("span")).toHaveText(
    ui(locale, "knowledge.mlab-bench-antenna"),
  );
  await expect(reads.nth(1).locator("b")).toHaveText(swr(locale, "3.6"));
  await expect(reads.nth(1).locator("i")).toHaveText(
    ui(locale, "knowledge.mlab-bench-antenna-sub"),
  );
  await expect(bench.locator(".md-mlab-bench-note")).toHaveText(
    uiF(locale, "knowledge.mlab-bench-note", [dec(locale, "0.5")]),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-mlab-page .md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const items = band.locator("[role='listitem']");
  await expect(items).toHaveCount(4);
  expect(
    await items.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "accent", "violet"]);
  await expect(band.locator(".md-readout-band-value b")).toHaveText(["2", "4", "5", "18"]);
  await expect(band.locator(".md-readout-band-value span")).toHaveText([
    unit(locale, "knowledge.mlab-unit-demos", 2),
    unit(locale, "knowledge.el-group-count", 4),
    unit(locale, "exam.formula-item-count", 5),
    unit(locale, "knowledge.wspr-segment-count", 18),
  ]);
  await expect(band.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.mlab-readout-demos"),
    ui(locale, "knowledge.mlab-readout-standards"),
    ui(locale, "knowledge.mlab-readout-pitfalls"),
    ui(locale, "knowledge.mlab-readout-strings"),
  ]);
  await expect(items.nth(0).locator("i")).toHaveText(
    ui(locale, "knowledge.mlab-readout-demos-sub"),
  );
  await expect(items.nth(1).locator("i")).toHaveText(
    [
      ui(locale, "tools.stub-match-short"),
      ui(locale, "tools.stub-match-open"),
      ui(locale, "knowledge.vna-solt-load"),
      ui(locale, "knowledge.vna-solt-thru"),
    ].join(" / "),
  );
  await expect(items.nth(2).locator("i")).toHaveText(
    ui(locale, "knowledge.mlab-readout-pitfalls-sub"),
  );
  await expect(items.nth(3).locator("i")).toHaveText(
    uiF(locale, "knowledge.mlab-readout-strings-sub", ["4", "5"]),
  );
}

async function expectMask(page: Page, locale: Locale) {
  const panel = page.locator("#md-mlab-mask");
  await expect(panel.locator("h2")).toHaveText(ui(locale, "knowledge.mlab-mask-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.mlab-mask-meta", [dec(locale, "3.0"), dec(locale, "0.2"), dec(locale, "3.0")]),
  );
  await expect(panel.locator(".md-mlab-panel-intro")).toHaveText(
    ui(locale, "measurement.swr-demo-hint"),
  );

  // 左控制台
  const ctl = panel.locator(".md-mlab-ctl");
  const lossLabel = ctl.locator(".md-mlab-ctl-head label");
  await expect(lossLabel).toHaveText(ui(locale, "measurement.line-loss-name"));
  await expect(lossLabel).toHaveAttribute("for", "md-mlab-loss-slider");
  await expect(ctl.locator(".md-mlab-ctl-head span").last()).toHaveText(
    ui(locale, "knowledge.mlab-loss-en"),
  );
  await expect(ctl.locator(".md-mlab-loss b")).toHaveText(dec(locale, "0.5"));
  await expect(ctl.locator(".md-mlab-loss span")).toHaveText("dB");
  await expect(ctl.locator(".md-mlab-loss i")).toHaveText(ui(locale, "knowledge.mlab-default-tag"));
  const slider = ctl.getByRole("slider", { name: ui(locale, "measurement.line-loss-name") });
  await expect(slider).toHaveAttribute("id", "md-mlab-loss-slider");
  await expect(slider).toHaveValue("0.5");
  await expect(slider).toHaveAttribute("aria-valuemin", "0.2");
  await expect(slider).toHaveAttribute("aria-valuemax", "3");
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    uiF(locale, "measurement.line-loss", [dec(locale, "0.5")]),
  );
  await expect(ctl.locator(".md-slider-ticks span")).toHaveText(
    ["0.2", "1.0", "2.0", "3.0"].map((value) => dec(locale, value)),
  );
  await expect(ctl.locator(".md-mlab-slider-hint")).toHaveText(
    uiF(locale, "knowledge.mlab-slider-hint", [dec(locale, "0.2"), dec(locale, "3.0"), dec(locale, "0.1")]),
  );
  await expect(ctl.locator(".md-mlab-readline")).toHaveText(
    uiF(locale, "knowledge.mlab-readline", [swr(locale, "3.0"), swr(locale, "3.6")]),
  );
  await expect(ctl.locator(".md-mlab-readline b")).toHaveText([
    swr(locale, "3.0"),
    swr(locale, "3.6"),
  ]);
  const notches = ctl.locator(".md-mlab-notches");
  await expect(notches).toHaveAttribute("role", "list");
  await expect(notches).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.mlab-notches-aria"),
  );
  await expect(notches.locator("[role='listitem'] i")).toHaveText([
    `${dec(locale, "0.5")} dB`,
    `${dec(locale, "1.0")} dB`,
    `${dec(locale, "2.0")} dB`,
  ]);
  await expect(notches.locator("[role='listitem'] b")).toHaveText([
    swr(locale, "3.6"),
    swr(locale, "4.4"),
    swr(locale, "8.6"),
  ]);
  await expect(ctl.locator(".md-mlab-notch-note")).toHaveText(
    uiF(locale, "knowledge.mlab-notch-note", [dec(locale, "3.0")]),
  );

  // 右掩盖曲线屏
  const screen = panel.locator(".md-mlab-screen");
  await expect(screen.locator(".md-mlab-screen-head span").first()).toHaveText(
    ui(locale, "knowledge.mlab-screen-title"),
  );
  await expect(screen.locator(".md-mlab-screen-head span").last()).toHaveText(
    ui(locale, "knowledge.at-sweep-flag"),
  );
  const chart = screen.locator("svg.md-mlab-chart-svg");
  await expect(chart).toHaveAttribute("role", "img");
  await expect(chart).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.mlab-chart-aria", [dec(locale, "0.5"), dec(locale, "3.0"), dec(locale, "3.6")]),
  );
  const legend = screen.locator(".md-mlab-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.mlab-legend-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText([
    ui(locale, "knowledge.mlab-legend-lossless"),
    uiF(locale, "knowledge.mlab-legend-loss", [dec(locale, "0.5")]),
    `${dec(locale, "3.0")} → ${dec(locale, "3.6")}`,
  ]);
  await expect(screen.locator(".md-mlab-figure-note")).toHaveText(
    uiF(locale, "knowledge.mlab-chart-note", ["12"]),
  );

  // 方向性下限尺
  const floor = panel.locator(".md-mlab-floor");
  await expect(floor.locator(".md-mlab-floor-head span").first()).toHaveText(
    ui(locale, "knowledge.mlab-floor-head"),
  );
  await expect(floor.locator(".md-mlab-floor-head span").last()).toHaveText("20 dB");
  const scale = floor.locator(".md-mlab-floor-scale");
  await expect(scale).toHaveAttribute("role", "img");
  await expect(scale).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.mlab-floor-aria", [
      "20",
      dec(locale, "1.2"),
      dec(locale, "1.0"),
      dec(locale, "3.0"),
    ]),
  );
  await expect(floor.locator(".md-mlab-floor-ticks span")).toHaveText([
    dec(locale, "1.0"),
    dec(locale, "1.2"),
    dec(locale, "1.5"),
    dec(locale, "3.0"),
  ]);
  await expect(floor.locator(".md-mlab-floor-flag")).toHaveText(
    uiF(locale, "knowledge.mlab-floor-flag", [dec(locale, "1.2")]),
  );
  await expect(floor.locator(".md-mlab-floor-copy")).toHaveText(
    ui(locale, "measurement.directivity-note"),
  );
}

async function expectSolt(page: Page, locale: Locale) {
  const panel = page.locator("#md-mlab-solt");
  await expect(panel.locator("h2")).toHaveText(ui(locale, "knowledge.mlab-solt-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.mlab-solt-meta", ["4", "01", "04"]),
  );
  await expect(panel.locator(".md-mlab-panel-intro")).toHaveText(
    ui(locale, "measurement.solt-hint"),
  );
  const rail = panel.locator(".md-mlab-solt-rail");
  await expect(rail).toHaveAttribute("role", "radiogroup");
  await expect(rail).toHaveAttribute("aria-label", ui(locale, "knowledge.mlab-solt-rail-aria"));
  const chips = rail.locator(".md-chip");
  await expect(chips).toHaveCount(4);
  for (const [index, step] of STEPS.entries()) {
    await expect(chips.nth(index)).toContainText(step.letter);
    await expect(chips.nth(index)).toContainText(body(locale, step.title));
    await expect(chips.nth(index)).toHaveAttribute("aria-checked", index === 0 ? "true" : "false");
  }

  const standard = panel.locator(".md-mlab-standard");
  await expect(standard.locator(".md-mlab-standard-step")).toHaveText("STEP 01 / 04");
  const glyph = standard.locator(".md-mlab-standard-glyph svg");
  await expect(glyph).toHaveAttribute("aria-hidden", "true");
  await expect(glyph).toHaveAttribute("viewBox", "0 0 52 52");
  await expect(standard.locator(".md-mlab-standard-letter")).toHaveText("S");
  await expect(standard.locator(".md-mlab-standard-name")).toHaveText(body(locale, STEPS[0].title));
  await expect(standard.locator("i")).toHaveText(STEPS[0].en);

  const main = panel.locator(".md-mlab-standard-main");
  await expect(main.locator(".md-mlab-standard-desc")).toHaveText(body(locale, STEPS[0].desc));
  await expect(main.locator(".md-mlab-standard-key")).toHaveText(ui(locale, STEPS[0].glyphKey));
  const dots = main.locator(".md-mlab-dots i");
  await expect(dots).toHaveCount(4);
  expect(await dots.evaluateAll((els) => els.map((el) => el.getAttribute("data-on")))).toEqual([
    "1",
    null,
    null,
    null,
  ]);
  await expect(main.locator(".md-mlab-standard-hint")).toHaveText(
    uiF(locale, "knowledge.mlab-solt-loop", ["S → O → L → T"]),
  );
  await expect(main.getByRole("button", { name: ui(locale, "measurement.solt-next") })).toBeVisible();
}

async function expectGuide(page: Page, locale: Locale) {
  const panel = page.locator("#md-mlab-guide");
  await expect(panel.locator("h2")).toHaveText(ui(locale, "knowledge.mlab-guide-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 5),
  );
  await expect(panel.locator(".md-mlab-panel-intro")).toHaveText(
    ui(locale, "knowledge.mlab-guide-intro"),
  );
  await expect(panel.locator(".md-mlab-guide-head span")).toHaveText([
    ui(locale, "knowledge.mlab-guide-no"),
    ui(locale, "knowledge.mlab-guide-symptom"),
    ui(locale, "knowledge.mlab-guide-why"),
  ]);
  const traps = panel.locator(".md-mlab-traps");
  await expect(traps).toHaveRole("list");
  await expect(traps).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.mlab-traps-aria", ["5"]),
  );
  const rows = traps.locator(".md-mlab-trap");
  await expect(rows).toHaveCount(5);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    PITFALLS.map((p) => p.tone),
  );
  await expect(rows.locator(".md-mlab-trap-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(rows.locator(".md-mlab-trap-tag")).toHaveText(
    PITFALLS.map((p) => ui(locale, p.tagKey)),
  );
  await expect(rows.locator(".md-mlab-trap-title")).toHaveText(
    PITFALLS.map((p) => body(locale, p.title)),
  );
  await expect(rows.locator(".md-mlab-trap-desc")).toHaveText(
    PITFALLS.map((p) => body(locale, p.desc).replaceAll("**", "")),
  );
  // 原文里的 `**匹配**` 在中文界面渲染为粗体，页面不出现字面星号。
  const strong = rows.nth(0).locator(".md-mlab-trap-desc strong");
  if (locale === "zh") {
    await expect(strong).toHaveText("匹配");
  } else {
    // 译文里没有 `**` 强调标记时整段为普通文本，不出现空的粗体片段。
    await expect(rows.nth(0).locator(".md-mlab-trap-desc strong")).toHaveCount(0);
  }
}

test("现代风测量实验室：页头实验台、4 项读数、01 馈线台、02 校准台与 03 陷阱手册", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMlab(page);
  await expectCopy(page, "zh");

  // 无设计板类名、签名徽标与 04 页尾；三块面板共用 ModernPanel 样式；页内 5 个按钮（4 枚 Chip + 下一步）。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator("#md-mlab-after")).toHaveCount(0);
  await expect(page.locator(".md-mlab-page button")).toHaveCount(5);
  await expect(page.locator(".md-mlab-page h2")).toHaveCount(3);
  expect(Math.round((await page.locator(".md-mlab-head-side").boundingBox())!.width)).toBe(380);
  const panelStyles = await page.evaluate(() =>
    ["#md-mlab-mask", "#md-mlab-solt", "#md-mlab-guide"].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return [style.display, style.padding, style.borderLeftWidth, style.borderRadius, style.backgroundColor].join(
        "|",
      );
    }),
  );
  expect(new Set(panelStyles).size, "三块面板共用同一套面板样式").toBe(1);
});

test("现代风测量实验室：实验台与掩盖曲线按容器重绘，不拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMlab(page);
  const measure = () =>
    page.evaluate(() => {
      const read = (sel: string) => {
        const svg = document.querySelector(sel) as SVGSVGElement;
        const box = svg.getBoundingClientRect();
        const matrix = svg.getScreenCTM()!;
        const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        const body = svg.parentElement!.getBoundingClientRect();
        return {
          w: box.width,
          h: box.height,
          vb,
          scale: [Math.abs(matrix.a), Math.abs(matrix.d)],
          preserve: svg.getAttribute("preserveAspectRatio"),
          bodyW: body.width,
        };
      };
      return {
        bench: read("svg.md-mlab-bench-svg"),
        chart: read("svg.md-mlab-chart-svg"),
        headW: document.querySelector(".md-page-head")!.getBoundingClientRect().width,
        sideW: document.querySelector(".md-mlab-head-side")!.getBoundingClientRect().width,
      };
    });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const m = await measure();
    const tag = `@ ${width}`;
    // 页头实验台：高度封顶 187px，viewBox 高度 188、宽度随容器展宽，不拉伸。
    expect(m.bench.preserve, `${tag} 实验台不强制拉伸`).not.toBe("none");
    expect(m.bench.vb.slice(0, 2), `${tag} 实验台 viewBox 原点`).toEqual([0, 0]);
    expect(m.bench.vb[3], `${tag} 实验台 viewBox 高 188`).toBe(188);
    expect(m.bench.vb[2], `${tag} 实验台 viewBox 宽不小于原稿`).toBeGreaterThanOrEqual(359.9);
    expect(m.bench.h, `${tag} 实验台高度上限 187px`).toBeLessThanOrEqual(187.6);
    expect(Math.abs(m.bench.scale[0] - m.bench.scale[1]), `${tag} 实验台横纵缩放一致`).toBeLessThan(
      0.02,
    );
    expect(
      Math.abs(m.bench.vb[2] - (188 * m.bench.w) / m.bench.h),
      `${tag} 实验台 viewBox 比例跟随盒子`,
    ).toBeLessThan(0.8);
    if (m.bench.w * 188 / 360 > 187) {
      expect(m.bench.vb[2], `${tag} 宽屏实验台展宽 viewBox`).toBeGreaterThan(360);
    } else {
      expect(Math.abs(m.bench.vb[2] - 360), `${tag} 窄屏保持原 viewBox 宽`).toBeLessThan(0.5);
    }
    if (width >= 1024) {
      expect(Math.round(m.sideW), `${tag} 实验台右栏 380px`).toBe(380);
    } else {
      expect(m.sideW, `${tag} 窄屏实验台整宽`).toBeCloseTo(m.headW, 0);
    }

    // 掩盖曲线：viewBox 560×312，比例跟随盒子，不拉伸。
    expect(m.chart.preserve, `${tag} 曲线不强制拉伸`).toBeNull();
    expect(m.chart.vb.slice(0, 2), `${tag} 曲线 viewBox 原点`).toEqual([0, 0]);
    expect(m.chart.vb[3], `${tag} 曲线 viewBox 高 312`).toBe(312);
    expect(m.chart.vb[2], `${tag} 曲线 viewBox 宽 560`).toBeGreaterThan(559.9);
    expect(m.chart.vb[2], `${tag} 曲线 viewBox 宽 560`).toBeLessThan(561);
    expect(Math.abs(m.chart.scale[0] - m.chart.scale[1]), `${tag} 曲线横纵缩放一致`).toBeLessThan(
      0.02,
    );
    expect(
      Math.abs(m.chart.vb[2] - (m.chart.vb[3] * m.chart.w) / m.chart.h),
      `${tag} 曲线比例跟随盒子`,
    ).toBeLessThan(0.8);
    expect(m.chart.w, `${tag} 曲线铺满屏体`).toBeGreaterThan(m.chart.bodyW - 17);
  }
});

test("现代风测量实验室：损耗滑块与 SOLT 步进联动", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMlab(page);
  const mask = page.locator("#md-mlab-mask");
  const slider = mask.getByRole("slider", { name: "馈线单程损耗" });
  await slider.focus();
  // 默认 0.5 dB + 5 × 0.1 = 1.0 dB → 天线端约 4.4 : 1。
  for (let i = 0; i < 5; i += 1) await page.keyboard.press("ArrowRight");
  await expect(mask.locator(".md-mlab-loss b")).toHaveText("1.0");
  await expect(mask.locator(".md-mlab-loss i")).toHaveCount(0);
  await expect(mask.locator(".md-mlab-readline b")).toHaveText(["3.0 : 1", "4.4 : 1"]);
  await expect(mask.locator(".md-mlab-legend [role='listitem']").nth(1)).toHaveText("1.0 dB 损耗");
  await expect(mask.locator("svg.md-mlab-chart-svg")).toHaveAttribute(
    "aria-label",
    /1\.0 dB.*3\.0.*4\.4/,
  );
  await expect(mask.locator("svg.md-mlab-chart-svg")).toContainText("TRUE 4.4");
  await expect(slider).toHaveAttribute("aria-valuetext", "馈线单程损耗 1.0 dB");

  // 下限 0.2 dB → 3.2 : 1；上限 3.0 dB → 843.3 : 1，曲线截断在 12:1。
  await slider.press("Home");
  await expect(mask.locator(".md-mlab-readline b")).toHaveText(["3.0 : 1", "3.2 : 1"]);
  await slider.press("End");
  await expect(mask.locator(".md-mlab-readline b")).toHaveText(["3.0 : 1", "843.3 : 1"]);
  await expect(mask.locator(".md-mlab-loss b")).toHaveText("3.0");
  await expect(mask.locator("svg.md-mlab-chart-svg")).toContainText("CLAMP 12:1");
  await expect(mask.locator("svg.md-mlab-chart-svg")).toHaveAttribute("aria-label", /843\.3/);
  // 回到默认 0.5 dB：默认标重新出现。
  await slider.press("Home");
  for (let i = 0; i < 3; i += 1) await page.keyboard.press("ArrowRight");
  await expect(mask.locator(".md-mlab-loss b")).toHaveText("0.5");
  await expect(mask.locator(".md-mlab-loss i")).toHaveText("默认");
  await expect(mask.locator(".md-mlab-readline b")).toHaveText(["3.0 : 1", "3.6 : 1"]);

  // SOLT：下一步循环 S → O → L → T → S，焦点留在按钮上；点 Chip 直接切步。
  const solt = page.locator("#md-mlab-solt");
  const next = solt.getByRole("button", { name: "下一步" });
  await next.scrollIntoViewIfNeeded();
  await next.click();
  await expect(solt.locator(".md-mlab-standard-step")).toHaveText("STEP 02 / 04");
  await expect(solt.locator(".md-mlab-standard-name")).toHaveText("开路 Open");
  await expect(solt.locator(".md-mlab-standard-letter")).toHaveText("O");
  await expect(solt.locator(".md-mlab-standard-desc")).toHaveText(
    "标准开路件：定标 +1 的参考点，配合短路件解出源匹配与反射跟踪误差。",
  );
  await expect(solt.locator(".md-mlab-standard-key")).toHaveText("定标 +1 的参考点");
  await expect(solt.locator(".md-panel-head-meta")).toHaveText(
    "交互演示 B · 4 件套 · 当前 02 / 04",
  );
  await expect(solt.locator(".md-mlab-solt-rail .md-chip").nth(1)).toHaveAttribute(
    "aria-checked",
    "true",
  );
  expect(
    await solt.locator(".md-mlab-dots i").evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual([null, "1", null, null]);
  await expect(next).toBeFocused();

  // 直接选 L（第 3 步）与 T（第 4 步），再从 04 点下一步回到 01。
  await solt.locator(".md-mlab-solt-rail .md-chip").nth(2).click();
  await expect(solt.locator(".md-mlab-standard-step")).toHaveText("STEP 03 / 04");
  await expect(solt.locator(".md-mlab-standard-name")).toHaveText("负载 Load");
  await solt.locator(".md-mlab-solt-rail .md-chip").nth(3).click();
  await expect(solt.locator(".md-mlab-standard-step")).toHaveText("STEP 04 / 04");
  await expect(solt.locator(".md-mlab-standard-desc")).toContainText("S21 增益 / 插损读数的基准");
  await next.click();
  await expect(solt.locator(".md-mlab-standard-step")).toHaveText("STEP 01 / 04");
  await expect(solt.locator(".md-mlab-standard-name")).toHaveText("短路 Short");
  await expect(solt.locator(".md-panel-head-meta")).toHaveText(
    "交互演示 B · 4 件套 · 当前 01 / 04",
  );
  await expect(solt.locator(".md-mlab-solt-rail .md-chip").nth(0)).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("现代风测量实验室：原地切换语言时读数、面板与陷阱手册同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMlab(page);
  await expectCopy(page, "zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    await expectCopy(page, locale);
  }
});

test("现代风测量实验室：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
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
      ".md-mlab-page .md-page-head",
      ".md-mlab-page .md-readout-band",
      "#md-mlab-mask .md-mlab-ctl",
      "#md-mlab-solt .md-mlab-standard",
      "#md-mlab-guide .md-mlab-trap",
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
            root.querySelectorAll<HTMLElement>(".md-mlab-page > [aria-hidden='true']"),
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
      link.href = "/measurement-lab";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01、02 与 03 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 馈线台应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[3], "02 校准台不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[4], "03 陷阱手册不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-mlab-guide .md-mlab-trap")).toHaveCount(5, { timeout: 10_000 });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() => [
      document.querySelector("#md-mlab-solt")!.getBoundingClientRect().height,
      document.querySelector("#md-mlab-guide")!.getBoundingClientRect().height,
    ]);
    expect(heights[0], `@ ${width} 02 校准台挂载后不应低于占位`).toBeGreaterThanOrEqual(
      PLACEHOLDERS[0],
    );
    expect(heights[1], `@ ${width} 03 陷阱手册挂载后不应低于占位`).toBeGreaterThanOrEqual(
      PLACEHOLDERS[1],
    );
  }
});

for (const locale of LOCALES) {
  test(`现代风测量实验室：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMlab(page, { locale });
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
          ".md-mlab-intro",
          ".md-mlab-scope-label",
          ".md-mlab-scope-text",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-mlab-count > span",
          ".md-mlab-bench-head span",
          ".md-mlab-bench-legend span",
          ".md-mlab-bench-read span",
          ".md-mlab-bench-read b",
          ".md-mlab-bench-read i",
          ".md-mlab-bench-note",
          ".md-readout-band-value span",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-mlab-panel-intro",
          ".md-mlab-ctl-head label",
          ".md-mlab-ctl-head span",
          ".md-mlab-loss b",
          ".md-mlab-loss span",
          ".md-mlab-loss i",
          ".md-mlab-slider-hint",
          ".md-mlab-readline",
          ".md-mlab-readline b",
          ".md-mlab-notches i",
          ".md-mlab-notches b",
          ".md-mlab-notch-note",
          ".md-mlab-screen-head span",
          ".md-mlab-legend span",
          ".md-mlab-figure-note",
          ".md-mlab-floor-head span",
          ".md-mlab-floor-ticks span",
          ".md-mlab-floor-flag",
          ".md-mlab-floor-copy",
          ".md-mlab-solt-rail .md-chip",
          ".md-mlab-standard-step",
          ".md-mlab-standard-name",
          ".md-mlab-standard-main i",
          ".md-mlab-standard-desc",
          ".md-mlab-standard-key",
          ".md-mlab-standard-hint",
          ".md-mlab-standard-controls .md-btn",
          ".md-mlab-guide-head span",
          ".md-mlab-trap-no",
          ".md-mlab-trap-tag",
          ".md-mlab-trap-title",
          ".md-mlab-trap-desc",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-mlab-count > span, .md-readout-band > div, .md-mlab-bench-read > div, .md-mlab-bench-legend span, .md-mlab-ctl, .md-mlab-ctl-head, .md-mlab-loss, .md-mlab-readline, .md-mlab-notches span, .md-mlab-legend span, .md-mlab-floor-head, .md-mlab-floor-ticks span, .md-mlab-standard, .md-mlab-standard-controls, .md-mlab-solt-rail .md-chip, .md-mlab-trap-id, .md-mlab-trap-desc, .md-panel-head",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            if (box.width === 0 && box.height === 0) return { text: el.textContent, overflow: 0 };
            return {
              text: el.textContent,
              overflow: Math.max(
                parent.left - box.left,
                box.right - parent.right,
                el.scrollWidth - el.clientWidth,
                el.scrollHeight - el.clientHeight,
              ),
            };
          },
        );
        const benchSvg = document.querySelector("svg.md-mlab-bench-svg") as SVGSVGElement;
        const benchBox = benchSvg.getBoundingClientRect();
        const chartSvg = document.querySelector("svg.md-mlab-chart-svg") as SVGSVGElement;
        const chartBox = chartSvg.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headW: rect(".md-page-head").width,
          sideW: rect(".md-mlab-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-mlab-head-main").bottom),
          count: (() => {
            const count = q(".md-mlab-count");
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
          readoutSize: cs(".md-readout-band-value b").fontSize,
          maskCols: cols(".md-mlab-mask-body"),
          maskBodyW: rect(".md-mlab-mask-body").width,
          screenW: rect(".md-mlab-screen").width,
          floorCols: cols(".md-mlab-floor-body"),
          soltCols: cols(".md-mlab-solt-body"),
          standardDir: cs(".md-mlab-standard").flexDirection,
          railDisplay: cs(".md-mlab-solt-rail").display,
          railCols: cols(".md-mlab-solt-rail"),
          benchLegendCols: cols(".md-mlab-bench-legend"),
          legendCols: cols(".md-mlab-legend"),
          guideHeadDisplay: cs(".md-mlab-guide-head").display,
          trapCols: cols(".md-mlab-trap"),
          bench: {
            w: benchBox.width,
            h: benchBox.height,
            vb: benchSvg.getAttribute("viewBox")!.split(" ").map(Number),
          },
          chart: {
            w: chartBox.width,
            h: chartBox.height,
            vb: chartSvg.getAttribute("viewBox")!.split(" ").map(Number),
          },
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或脚注裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(380, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(24);
      }
      expect(layout.count.display, `${tag} 计数词块`).toBe("flex");
      expect(layout.count.groups.length, `${tag} 计数组数`).toBe(4);
      for (const group of layout.count.groups) {
        expect(group.whiteSpace, `${tag} 计数组内不断行`).toBe("nowrap");
        expect(group.height, `${tag} 计数组单行`).toBeLessThan(24);
      }
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.maskCols, `${tag} 01 馈线台列数`).toBe(width >= 1024 ? 2 : 1);
      if (width < 1024) {
        expect(layout.screenW, `${tag} 曲线屏铺满面板内容宽`).toBeGreaterThanOrEqual(
          layout.maskBodyW - 3,
        );
      } else {
        expect(layout.screenW, `${tag} 桌面曲线屏占满右栏`).toBeGreaterThan(0);
      }
      expect(layout.floorCols, `${tag} 方向性尺列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.soltCols, `${tag} 02 校准台列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.standardDir, `${tag} 标准件卡方向`).toBe(width >= 1024 ? "column" : "row");
      expect(layout.railDisplay, `${tag} SOLT 轨道排法`).toBe(width < 720 ? "grid" : "flex");
      if (width < 720) expect(layout.railCols, `${tag} SOLT 轨道 2 列`).toBe(2);
      expect(layout.benchLegendCols, `${tag} 实验台图例列数`).toBe(width < 480 ? 1 : 2);
      expect(layout.legendCols, `${tag} 曲线图例列数`).toBe(width >= 640 ? 3 : 1);
      expect(layout.guideHeadDisplay, `${tag} 陷阱列头`).toBe(width >= 900 ? "grid" : "none");
      expect(layout.trapCols, `${tag} 陷阱行格数`).toBe(width >= 900 ? 3 : 2);
      // SVG 几何（不拉伸；实验台高度封顶 187px）
      expect(layout.bench.vb[3], `${tag} 实验台 viewBox 高`).toBe(188);
      expect(layout.bench.h, `${tag} 实验台高度上限`).toBeLessThanOrEqual(187.6);
      expect(
        Math.abs(layout.bench.vb[2] - (188 * layout.bench.w) / layout.bench.h),
        `${tag} 实验台比例跟随盒子`,
      ).toBeLessThan(0.8);
      expect(Math.abs(layout.chart.vb[2] - 560), `${tag} 曲线原宽 560`).toBeLessThan(0.5);
      expect(layout.chart.vb[3], `${tag} 曲线 viewBox 高`).toBe(312);
      expect(
        Math.abs(layout.chart.vb[2] - (312 * layout.chart.w) / layout.chart.h),
        `${tag} 曲线比例跟随盒子`,
      ).toBeLessThan(0.8);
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
  test(`现代风测量实验室：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMlab(page, { theme, locale });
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

test("像素风测量实验室：保留旧版馈线掩盖、SOLT 分步与陷阱速查三张卡", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/measurement-lab");
  await expect(page.getByRole("heading", { level: 1, name: "测量实验室" })).toBeVisible();
  await expect(page.locator(".md-mlab-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("馈线会替你「吃掉」驻波");
  expect(mainText).toContain("VNA 校准（SOLT）分步演示");
  expect(mainText).toContain("读数陷阱速查");
});
