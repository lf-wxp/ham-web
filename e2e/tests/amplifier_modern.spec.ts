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
 * 现代风功率放大器（`/amplifier`，S9 末级功放台 FINAL-STAGE BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 范围说明 / 380px 末级功放台（三站链路 +
 * Q1 比例条 + Q2 压缩曲线与交调柱 + Q3 类别尺）/ 4 项读数 / 01 核心概念（A 放大链 2 +
 * B 线性度与类别 3，C5 宽卡）/ 02 使用要点（四道边界条 + 4 张边界卡）；三语原地切换；
 * 三语 × 13 档宽度零溢出与版式断言；符号锁盒、关系图重绘、类别尺比例、窄屏重排；
 * Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 与 core `PA_CONCEPTS` / `PA_CONCEPT_META` 同序的 5 条核心概念。 */
const CONCEPTS = [
  {
    no: "C1",
    en: "POWER AMPLIFIER",
    tone: "accent",
    group: "chain",
    keyKey: "knowledge.amp-key-pa",
    fig: "chain",
    wide: false,
    term: "功率放大器",
    desc: "PA，把低功率射频信号放大到发射所需功率的末级放大器。",
  },
  {
    no: "C2",
    en: "GAIN",
    tone: "blue",
    group: "chain",
    keyKey: "knowledge.amp-key-gain",
    fig: "gain",
    wide: false,
    term: "增益 Gain",
    desc: "输出与输入功率之比（dB），表示放大能力。",
  },
  {
    no: "C3",
    en: "1 dB COMPRESSION",
    tone: "gold",
    group: "linear",
    keyKey: "knowledge.amp-key-comp",
    fig: "comp",
    wide: false,
    term: "1dB 压缩点",
    desc: "增益比线性值下降 1dB 时的输出功率，标志线性工作上限。",
  },
  {
    no: "C4",
    en: "INTERMODULATION",
    tone: "violet",
    group: "linear",
    keyKey: "knowledge.amp-key-imd",
    fig: "imd",
    wide: false,
    term: "互调失真 IMD",
    desc: "多信号输入产生的交调产物，衡量线性度，IMD3 越小越好。",
  },
  {
    no: "C5",
    en: "OPERATING CLASS",
    tone: "green",
    group: "linear",
    keyKey: "knowledge.amp-key-class",
    fig: "class",
    wide: true,
    term: "工作类别",
    desc: "A 类线性最好效率最低，AB 类折中，C 类高效但仅限 FM / CW。",
  },
] as const;

const FIG_NOTE_KEYS: Record<string, string> = {
  chain: "knowledge.amp-fig-chain-note",
  gain: "knowledge.amp-fig-gain-note",
  comp: "knowledge.amp-fig-comp-note",
  imd: "knowledge.amp-fig-imd-note",
  class: "knowledge.amp-fig-class-note",
};

const GROUPS = [
  {
    key: "chain",
    letter: "A",
    nameKey: "knowledge.amp-group-chain",
    en: "AMPLIFY",
    tone: "accent",
    hintKey: "knowledge.amp-group-chain-hint",
    cardCount: 2,
  },
  {
    key: "linear",
    letter: "B",
    nameKey: "knowledge.amp-group-linear",
    en: "LINEARITY & CLASS",
    tone: "gold",
    hintKey: "knowledge.amp-group-linear-hint",
    cardCount: 3,
  },
] as const;

/** 与 core `PA_TIP_META` / `PA_TIPS` 同序的 4 条使用要点。 */
const TIPS = [
  {
    no: "01",
    tone: "blue",
    guardKey: "knowledge.amp-tip-guard-mode",
    railKey: "knowledge.amp-tip-rail-mode",
    shortKey: "log.mode",
    keyKey: "knowledge.amp-tip-key-mode",
    chipKeys: ["knowledge.amp-chip-ssb", "knowledge.amp-chip-spectrum", "knowledge.rcv-fig-adjacent"],
    text: "SSB / 数字模式要求功放线性好，避免频谱扩展干扰邻道。",
  },
  {
    no: "02",
    tone: "green",
    guardKey: "knowledge.amp-tip-guard-swr",
    railKey: "knowledge.amp-tip-rail-swr",
    shortKey: "knowledge.amp-tip-short-swr",
    keyKey: "knowledge.amp-tip-key-swr",
    chipKeys: ["knowledge.amp-tip-short-swr", "knowledge.amp-chip-swr-protect", "log.antenna"],
    text: "驻波过高会损坏功放，须配驻波保护或先调好天线。",
  },
  {
    no: "03",
    tone: "gold",
    guardKey: "knowledge.amp-tip-guard-drive",
    railKey: "knowledge.amp-tip-rail-drive",
    shortKey: "knowledge.amp-tip-short-drive",
    keyKey: "knowledge.amp-tip-key-drive",
    chipKeys: [
      "knowledge.amp-chip-drive-power",
      "knowledge.amp-chip-overdrive",
      "knowledge.amp-chip-distortion",
      "knowledge.amp-chip-burnout",
    ],
    text: "推动功率不可过大，防止过驱动导致失真与烧毁。",
  },
  {
    no: "04",
    tone: "accent",
    guardKey: "knowledge.amp-tip-guard-heat",
    railKey: "knowledge.amp-tip-rail-heat",
    shortKey: "knowledge.amp-tip-short-heat",
    keyKey: "knowledge.amp-tip-key-heat",
    chipKeys: [
      "knowledge.amp-tip-short-heat",
      "knowledge.pw-node-source",
      "knowledge.amp-chip-long-run",
      "knowledge.pws-check-key-margin",
    ],
    text: "功放散热与电源供电要充足，长时间大功率工作需留余量。",
  },
] as const;

/** 与 core `PA_CHAIN_NODES` 同序的三站链路。 */
const NODES = [
  {
    kind: "input",
    labelKey: "knowledge.amp-node-low",
    subKey: "knowledge.amp-node-low-sub",
    concept: null,
    tone: "",
  },
  {
    kind: "pa",
    labelKey: "knowledge.amp-node-pa",
    subKey: null,
    concept: "C1",
    tone: "accent",
  },
  {
    kind: "antenna",
    labelKey: "log.antenna",
    subKey: "knowledge.vna-solt-load",
    concept: null,
    tone: "green",
  },
] as const;

/** 与 core `PA_CLASS_LEVERS` 同序的 A / AB / C 类别尺。 */
const LEVERS = [
  { name: "A", lin: 100, eff: 30, tagKey: "knowledge.amp-class-a" },
  { name: "AB", lin: 68, eff: 56, tagKey: "knowledge.amp-class-ab" },
  { name: "C", lin: 34, eff: 92, tagKey: "knowledge.amp-class-c" },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [384];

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
  "PA_CONCEPTS",
  "PA_TIPS",
  "PA_CLASSES",
  "PA_CONCEPT_META",
  "PA_TIP_META",
  "PA_CHAIN_NODES",
  "PA_CLASS_LEVERS",
  "原文顺序",
  "顺序不变",
  "设计标注",
  "25%–50%",
  "78.5%",
  "> 80%",
  "> 90%",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.trx-count-concepts", 5),
    uiCount(locale, "knowledge.amp-count-tips", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 14),
  ].join(" · ");
}

function conceptsMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.amp-concepts-meta", 5, ["5", "2", "3"]);
}

function conceptsIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.amp-concepts-intro", 5, ["5"]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    ui(locale, "knowledge.amp-readout-concepts-sub"),
    TIPS.map((tip) => ui(locale, tip.shortKey)).join(" → "),
    uiF(locale, "knowledge.amp-readout-strings-sub", ["5", "4"]),
    uiCountF(locale, "knowledge.flt-readout-shell-sub", 3, ["3", "3"]),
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

async function openAmplifier(page: Page, opts: { locale?: Locale; theme?: "dark" | "light" } = {}) {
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
  await page.goto("/amplifier");
  await expect(page.locator(".md-amp-page")).toBeVisible();
  await expect(page.locator(".md-amp-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-amp-tips")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-amp-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-amp-concepts", "#md-amp-tips"]) {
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

async function expectChain(scope: Locator, locale: Locale, mini: boolean) {
  const chain = scope.locator(".md-amp-chain");
  await expect(chain).toHaveCount(1);
  await expect(chain).toHaveAttribute("role", "list");
  await expect(chain).toHaveAttribute("aria-label", ui(locale, "knowledge.amp-chain-aria"));
  if (mini) {
    await expect(chain).toHaveAttribute("data-mini", "1");
  } else {
    await expect(chain).not.toHaveAttribute("data-mini");
  }
  const nodes = chain.locator(".md-amp-chain-node");
  await expect(nodes).toHaveCount(3);
  await expect(chain.locator(".md-amp-chain-arrow")).toHaveCount(2);
  for (const arrow of await chain.locator(".md-amp-chain-arrow").all()) {
    await expect(arrow).toHaveAttribute("aria-hidden", "true");
    await expect(arrow).toHaveText("");
  }
  for (const [index, node] of NODES.entries()) {
    const item = nodes.nth(index);
    await expect(item).toHaveAttribute("role", "listitem");
    await expect(item).toHaveAttribute("data-tone", node.tone);
    const glyph = item.locator("svg.md-amp-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("focusable", "false");
    await expect(item.locator("em")).toHaveText(ui(locale, node.labelKey));
    if (node.concept) {
      const badge = item.locator("i b");
      await expect(badge).toHaveText(node.concept);
      await expect(badge).toHaveAttribute("aria-hidden", "true");
    } else {
      await expect(item.locator("i b")).toHaveCount(0);
      await expect(item.locator("i")).toHaveText(ui(locale, node.subKey!));
    }
  }
}

async function expectClassLadder(scope: Locator, locale: Locale) {
  const ladder = scope.locator(".md-amp-class");
  await expect(ladder).toHaveCount(1);
  await expect(ladder).toHaveAttribute("role", "list");
  await expect(ladder).toHaveAttribute("aria-label", ui(locale, "knowledge.amp-class-aria"));
  await expect(ladder).toHaveAttribute("data-compact", "1");
  const stops = ladder.locator(".md-amp-class-stop");
  await expect(stops).toHaveCount(3);
  for (const [index, lever] of LEVERS.entries()) {
    const stop = stops.nth(index);
    await expect(stop).toHaveAttribute("role", "listitem");
    await expect(stop.locator(".md-amp-class-name")).toHaveText(lever.name);
    await expect(stop.locator(".md-amp-class-tag")).toHaveText(ui(locale, lever.tagKey));
    const bars = stop.locator(".md-amp-class-bar");
    await expect(bars).toHaveCount(2);
    await expect(bars.nth(0)).toHaveAttribute("data-kind", "lin");
    await expect(bars.nth(1)).toHaveAttribute("data-kind", "eff");
    await expect(bars.locator("i")).toHaveCount(2);
    await expect(bars.nth(0).locator("i")).toHaveAttribute("style", `width:${lever.lin}%`);
    await expect(bars.nth(1).locator("i")).toHaveAttribute("style", `width:${lever.eff}%`);
    const aria = stop.locator(".md-amp-class-bars");
    await expect(aria).toHaveAttribute("aria-hidden", "true");
  }
  const legend = scope.locator(".md-amp-class-legend");
  await expect(legend.locator("span[data-kind]")).toHaveText([
    ui(locale, "knowledge.amp-class-lin"),
    ui(locale, "knowledge.dsp-spec-efficiency"),
  ]);
  await expect(legend.locator(".md-amp-class-direction")).toHaveText(
    ui(locale, "knowledge.amp-class-dir"),
  );
}

async function expectBench(page: Page, locale: Locale) {
  const bench = page.locator(".md-amp-bench");
  await expect(bench).toHaveAttribute("role", "group");
  await expect(bench).toHaveAttribute("aria-label", ui(locale, "knowledge.amp-bench-aria"));
  await expect(bench.locator(".md-amp-bench-head span").first()).toHaveText(
    ui(locale, "knowledge.amp-bench-title"),
  );
  await expect(bench.locator(".md-amp-bench-head .md-mono")).toHaveText(
    ui(locale, "knowledge.dcm-fig-tag"),
  );
  await expectChain(bench, locale, false);

  const questions = bench.locator(".md-amp-bench-q");
  await expect(questions).toHaveCount(3);
  await expect(questions.locator(".md-amp-bench-q-no")).toHaveText(["Q1", "Q2", "Q3"]);
  for (const [index, tone] of ["blue", "gold", "green"].entries()) {
    await expect(questions.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(questions.locator(".md-amp-bench-q-head b")).toHaveText([
    ui(locale, "knowledge.amp-q1-title"),
    ui(locale, "knowledge.amp-q2-title"),
    ui(locale, "knowledge.amp-q3-title"),
  ]);
  await expect(questions.locator(".md-amp-bench-q-en")).toHaveText([
    ui(locale, "knowledge.amp-q1-en"),
    ui(locale, "knowledge.amp-q2-en"),
    ui(locale, "knowledge.amp-q3-en"),
  ]);
  await expect(questions.locator(".md-amp-bench-q-note")).toHaveText([
    ui(locale, "knowledge.amp-q1-note"),
    ui(locale, "knowledge.amp-q2-note"),
    ui(locale, "knowledge.amp-q3-note"),
  ]);

  // Q1 输入 / 输出两条比例条。
  const gain = questions.nth(0).locator(".md-amp-gain");
  await expect(gain).toHaveAttribute("aria-hidden", "true");
  const rows = gain.locator(".md-amp-gain-row");
  await expect(rows).toHaveCount(2);
  await expect(rows.locator("span")).toHaveText([
    ui(locale, "knowledge.mdt-role-input"),
    ui(locale, "knowledge.mdt-role-output"),
  ]);
  await expect(rows.locator("i")).toHaveCount(2);
  await expect(rows.nth(0).locator("i")).toHaveAttribute("data-level", "in");
  await expect(rows.nth(1).locator("i")).toHaveAttribute("data-level", "out");

  // Q2 压缩曲线 + 交调柱。
  const probes = questions.nth(1).locator(".md-amp-probe");
  await expect(probes).toHaveCount(2);
  await expect(probes.locator(".md-amp-probe-label")).toHaveText([
    ui(locale, "knowledge.amp-probe-comp"),
    ui(locale, "tools.intermod-kind-intermod"),
  ]);
  const comp = probes.nth(0).locator(".md-amp-comp");
  await expect(comp).toHaveAttribute("aria-hidden", "true");
  await expect(comp.locator("svg")).toHaveCount(1);
  // 高度封顶 92；宽度超过 200 时 viewBox 随盒子宽度重绘（不小于原稿 200）。
  const compView = /^0 0 (\d+) 92$/.exec((await comp.locator("svg").getAttribute("viewBox")) ?? "");
  expect(compView).not.toBeNull();
  expect(Number(compView![1])).toBeGreaterThanOrEqual(200);
  await expect(comp.locator(".md-amp-comp-axis")).toHaveCount(1);
  await expect(comp.locator(".md-amp-comp-ideal")).toHaveCount(1);
  await expect(comp.locator(".md-amp-comp-actual")).toHaveCount(1);
  await expect(comp.locator(".md-amp-comp-gap")).toHaveCount(1);
  await expect(comp.locator(".md-amp-comp-dot")).toHaveCount(1);
  const imd = probes.nth(1).locator(".md-amp-imd");
  await expect(imd).toHaveAttribute("aria-hidden", "true");
  await expect(imd.locator("svg")).toHaveCount(1);
  const imdView = /^0 0 (\d+) 92$/.exec((await imd.locator("svg").getAttribute("viewBox")) ?? "");
  expect(imdView).not.toBeNull();
  expect(Number(imdView![1])).toBeGreaterThanOrEqual(200);
  await expect(imd.locator(".md-amp-imd-in rect")).toHaveCount(2);
  await expect(imd.locator(".md-amp-imd-out rect")).toHaveCount(2);
  await expect(imd.locator(".md-amp-imd-products rect")).toHaveCount(3);
  await expect(imd.locator(".md-amp-imd-arrow")).toHaveCount(1);
  await expect(imd.locator(".md-amp-imd-arrowhead")).toHaveCount(1);

  // Q3 类别尺。
  await expectClassLadder(questions.nth(2), locale);
  await expect(bench.locator(".md-amp-bench-note")).toHaveText(
    ui(locale, "knowledge.amp-bench-note"),
  );
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.amplifiers") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.amp-kicker"));
  await expect(page.locator(".md-amp-title-en")).toHaveText(ui(locale, "knowledge.amp-title-en"));
  await expect(page.locator(".md-amp-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.power-amplification-linearity-imd"),
  );
  await expect(page.locator(".md-amp-intro")).toHaveText(ui(locale, "knowledge.amp-intro"));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `A${ui(locale, "knowledge.amp-readpath-final")}`,
    `B${ui(locale, "knowledge.amp-readpath-linear")}`,
    `C${ui(locale, "knowledge.amp-readpath-class")}`,
  ]);

  const scope = page.locator(".md-amp-scope");
  await expect(scope.locator(".md-amp-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-amp-scope-text")).toHaveText(ui(locale, "knowledge.amp-scope"));

  await expectBench(page, locale);
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["accent", "green", "gold", "violet"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText(["5", "4", "14", "6"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.trx-readout-concepts"),
    ui(locale, "knowledge.amp-readout-tips"),
    ui(locale, "knowledge.bn-readout-segments"),
    ui(locale, "knowledge.af-readout-after"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectConceptPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-amp-concepts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.amp-concepts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(conceptsMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-amp-intro-p")).toHaveText(conceptsIntro(locale));

  const groups = panel.locator(".md-amp-group");
  await expect(groups).toHaveCount(2);
  for (const [groupIndex, group] of GROUPS.entries()) {
    const node = groups.nth(groupIndex);
    await expect(node).toHaveAttribute("data-tone", group.tone);
    await expect(node).toHaveAttribute("data-group", group.key);
    await expect(node.locator(".md-amp-group-name")).toHaveText(
      `${group.letter} · ${ui(locale, group.nameKey)}`,
    );
    await expect(node.locator(".md-amp-group-en")).toHaveText(group.en);
    await expect(node.locator(".md-amp-group-count")).toHaveText(
      uiCount(locale, "exam.formula-item-count", group.cardCount),
    );
    await expect(node.locator(".md-amp-group-hint")).toHaveText(ui(locale, group.hintKey));
    const cards = node.locator(".md-amp-concept");
    await expect(cards).toHaveCount(group.cardCount);
  }

  const cards = panel.locator(".md-amp-concept");
  await expect(cards).toHaveCount(5);
  for (const [index, concept] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card).toHaveAttribute("data-no", concept.no);
    if (concept.wide) {
      await expect(card).toHaveAttribute("data-wide", "1");
    } else {
      await expect(card).not.toHaveAttribute("data-wide");
    }
    await expect(card.locator(".md-amp-concept-no")).toHaveText(concept.no);
    await expect(card.locator(".md-amp-concept-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-amp-concept-name")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-amp-concept-en")).toHaveText(concept.en);
    await expect(card.locator(".md-amp-concept-desc")).toHaveText(body(locale, concept.desc));
    await expect(card.locator(".md-amp-label")).toHaveText(ui(locale, "knowledge.flt-chip-label"));
    await expect(card.locator(".md-amp-concept-key")).toHaveText(ui(locale, concept.keyKey));
    await expect(card.locator(".md-amp-fig-note")).toHaveText(ui(locale, FIG_NOTE_KEYS[concept.fig]));

    if (concept.fig === "chain") {
      await expectChain(card, locale, true);
    } else if (concept.fig === "gain") {
      await expect(card.locator(".md-amp-gain")).toHaveCount(1);
      await expect(card.locator(".md-amp-gain-row")).toHaveCount(2);
    } else if (concept.fig === "comp") {
      await expect(card.locator(".md-amp-comp svg")).toHaveCount(1);
      await expect(card.locator(".md-amp-comp-gap")).toHaveCount(1);
    } else if (concept.fig === "imd") {
      await expect(card.locator(".md-amp-imd svg")).toHaveCount(1);
      await expect(card.locator(".md-amp-imd-products rect")).toHaveCount(3);
    } else {
      await expectClassLadder(card, locale);
    }
  }
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-amp-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.amp-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-amp-intro-p")).toHaveText(ui(locale, "knowledge.amp-tips-intro"));

  const rail = panel.locator(".md-amp-guardrail");
  await expect(rail).toHaveAttribute("role", "list");
  await expect(rail).toHaveAttribute("aria-label", ui(locale, "knowledge.amp-guardrail-aria"));
  const railItems = rail.locator("[role='listitem']");
  await expect(railItems).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    await expect(railItems.nth(index)).toHaveAttribute("data-tone", tip.tone);
    await expect(railItems.nth(index)).toHaveText(`${tip.no}${ui(locale, tip.railKey)}`);
  }

  const cards = panel.locator(".md-amp-tip");
  await expect(cards).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card).toHaveAttribute("data-no", tip.no);
    await expect(card.locator(".md-amp-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-amp-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-amp-tip-short")).toHaveText(ui(locale, tip.shortKey));
    await expect(card.locator(".md-amp-tip-guard")).toHaveText(ui(locale, tip.guardKey));
    await expect(card.locator(".md-amp-tip-key")).toHaveText(ui(locale, tip.keyKey));
    await expect(card.locator(".md-amp-tip-chips span")).toHaveText(
      tip.chipKeys.map((key) => ui(locale, key)),
    );
    await expect(card.locator(".md-amp-tip-text")).toHaveText(body(locale, tip.text));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectConceptPanel(page, locale);
  await expectTipsPanel(page, locale);
  const pageText = (await page.locator(".md-amp-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风功率放大器：末级功放台、4 项读数、核心概念与使用要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAmplifier(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，两块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-amp-page button")).toHaveCount(0);
  await expect(page.locator(".md-amp-page h2")).toHaveCount(2);
  await expect(page.locator(".md-amp-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-amp-head-side").boundingBox())!.width)).toBe(380);

  const panelStyles = await page.evaluate(() =>
    ["#md-amp-concepts", "#md-amp-tips"].map((selector) => {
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
  expect(new Set(panelStyles).size, "两块面板共用同一套面板样式").toBe(1);
});

test("现代风功率放大器：符号锁盒、压缩曲线与交调柱重绘、类别尺比例与窄屏重排", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAmplifier(page);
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
        return m ? { x: m.a, y: m.d } : null;
      };
      const glyphs = Array.from(document.querySelectorAll<SVGSVGElement>("svg.md-amp-glyph"), (el) => ({
        mini: !!el.closest(".md-amp-chain[data-mini='1']"),
        box: box(el),
        vb: { w: el.viewBox.baseVal.width, h: el.viewBox.baseVal.height },
        scale: svgScale(el),
      }));
      const figures = Array.from(document.querySelectorAll<SVGSVGElement>(".md-amp-comp svg, .md-amp-imd svg"), (el) => ({
        kind: el.closest(".md-amp-comp") ? "comp" : "imd",
        box: box(el),
        vb: { w: el.viewBox.baseVal.width, h: el.viewBox.baseVal.height },
        rectWidths: Array.from(el.querySelectorAll<SVGRectElement>("rect"), (r) => r.getAttribute("width")),
      }));
      const ladder = document.querySelector<HTMLElement>(".md-amp-bench .md-amp-class")!;
      const bars = Array.from(ladder.querySelectorAll<HTMLElement>(".md-amp-class-stop"), (stop) => ({
        lin: (() => {
          const track = stop.querySelector<HTMLElement>(".md-amp-class-bar[data-kind='lin']")!;
          const fill = track.querySelector<HTMLElement>("i")!;
          return fill.getBoundingClientRect().width / track.clientWidth;
        })(),
        eff: (() => {
          const track = stop.querySelector<HTMLElement>(".md-amp-class-bar[data-kind='eff']")!;
          const fill = track.querySelector<HTMLElement>("i")!;
          return fill.getBoundingClientRect().width / track.clientWidth;
        })(),
        barH: stop.querySelector<HTMLElement>(".md-amp-class-bar")!.getBoundingClientRect().height,
      }));
      const chain = document.querySelector<HTMLElement>(".md-amp-bench .md-amp-chain")!;
      const chainNodes = Array.from(chain.querySelectorAll<HTMLElement>(".md-amp-chain-node"), (el) => box(el));
      const arrows = Array.from(chain.querySelectorAll<HTMLElement>(".md-amp-chain-arrow"), (el) => getComputedStyle(el).display);
      const columns = (sel: string) =>
        getComputedStyle(document.querySelector<HTMLElement>(sel)!).gridTemplateColumns.split(" ").length;
      const wideCard = document.querySelector<HTMLElement>(".md-amp-concept[data-wide='1']")!;
      const gain = document.querySelector<HTMLElement>(".md-amp-bench .md-amp-gain")!;
      const gainRows = Array.from(gain.querySelectorAll<HTMLElement>(".md-amp-gain-row"), (row) => {
        const track = row.querySelector<HTMLElement>("i")!;
        const fill = track.querySelector<HTMLElement>("b")!;
        return { ratio: fill.getBoundingClientRect().width / track.clientWidth, trackW: track.clientWidth };
      });
      return {
        glyphs,
        figures,
        bars,
        chainRowTops: chainNodes.map((n) => Math.round(n.top)),
        arrows,
        benchPairCols: columns(".md-amp-bench-pair"),
        gridCols: columns(".md-amp-grid"),
        tipsCols: columns(".md-amp-tips"),
        guardrailCols: columns(".md-amp-guardrail"),
        wideDisplay: getComputedStyle(wideCard).display,
        wideCols: getComputedStyle(wideCard).gridTemplateColumns.split(" ").length,
        gainRows,
      };
    });
    // 三站链路：桌面 + C1 概念卡各一组；符号按 24:20 的 viewBox 比例锁盒。
    expect(layout.glyphs.length, `${width} 三站 × 两组`).toBe(6);
    for (const glyph of layout.glyphs) {
      expect(glyph.vb, `${width} 符号 viewBox 24 × 20`).toEqual({ w: 24, h: 20 });
      expect(glyph.box.w, `${width} 符号宽（台 20 / 概念卡 16）`).toBeCloseTo(
        glyph.mini ? 16 : 20,
        0,
      );
      expect(glyph.box.w / glyph.box.h, `${width} 符号按 viewBox 比例锁盒`).toBeCloseTo(24 / 20, 1);
      expect(Math.abs(glyph.scale!.x - glyph.scale!.y), `${width} 符号等比缩放`).toBeLessThan(0.05);
    }
    // 压缩曲线与交调柱：高度封顶 92，viewBox 宽随盒子宽度重绘。
    expect(layout.figures.length, `${width} 压缩 + 交调 × 两组`).toBe(4);
    for (const figure of layout.figures) {
      expect(figure.vb.h, `${width} 关系图 viewBox 高 92`).toBe(92);
      if (figure.box.w > 201) {
        expect(figure.vb.w, `${width} 宽容器下 viewBox 宽随盒子重绘`).toBeCloseTo(figure.box.w, 0);
        expect(figure.box.h, `${width} 关系图高度封顶 92`).toBeCloseTo(92, 0);
      } else {
        expect(figure.vb.w, `${width} 自然宽度下保持原稿 viewBox`).toBe(200);
        expect(figure.box.h / figure.box.w, `${width} 关系图等比缩放`).toBeCloseTo(92 / 200, 1);
      }
      if (figure.kind === "imd") {
        expect(figure.rectWidths.length, `${width} 交调柱 7 根`).toBe(7);
        expect(new Set(figure.rectWidths), `${width} 柱宽保持原尺寸（6 / 5）`).toEqual(
          new Set(["6", "5"]),
        );
      }
    }
    // 类别尺：A / AB / C 线性递减、效率递增；条形长度是序数，不是百分比读数。
    expect(layout.bars.length, `${width} 类别尺三档`).toBe(3);
    expect(layout.bars[0].lin).toBeGreaterThan(layout.bars[1].lin);
    expect(layout.bars[1].lin).toBeGreaterThan(layout.bars[2].lin);
    expect(layout.bars[0].eff).toBeLessThan(layout.bars[1].eff);
    expect(layout.bars[1].eff).toBeLessThan(layout.bars[2].eff);
    expect(layout.bars[0].lin).toBeCloseTo(1, 1);
    for (const bar of layout.bars) {
      expect(bar.barH, `${width} 紧凑类别尺条高 5px`).toBeCloseTo(5, 0);
    }
    // 三站始终在一行；箭头只在 <480 隐藏。
    expect(layout.chainRowTops.length, `${width} 链路三站`).toBe(3);
    expect(new Set(layout.chainRowTops).size, `${width} 三站始终一行`).toBe(1);
    expect(layout.arrows, `${width} 链路箭头`).toEqual(
      width < 480 ? ["none", "none"] : ["block", "block"],
    );
    // 比例条：输出条明显长于输入条。
    expect(layout.gainRows.length, `${width} 输入 / 输出两条`).toBe(2);
    expect(layout.gainRows[1].ratio, `${width} 输出比例条更长`).toBeGreaterThan(
      layout.gainRows[0].ratio + 0.3,
    );
    expect(layout.benchPairCols, `${width} Q2 两图列数`).toBe(width < 480 ? 1 : 2);
    expect(layout.gridCols, `${width} 概念卡列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.tipsCols, `${width} 边界卡列数`).toBe(width < 720 ? 1 : 2);
    expect(layout.guardrailCols, `${width} 边界条列数`).toBe(
      width >= 720 ? 4 : width >= 480 ? 2 : 1,
    );
    expect(layout.wideDisplay, `${width} C5 宽卡版式`).toBe(width < 900 ? "flex" : "grid");
    if (width >= 900) {
      expect(layout.wideCols, `${width} C5 宽卡两列`).toBe(2);
    }
  }
});

test("现代风功率放大器：原地切换语言时读数、功放台、概念与要点同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAmplifier(page);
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

test("现代风功率放大器：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-amp-page .md-page-head",
      ".md-amp-page .md-readout-band",
      "#md-amp-concepts .md-amp-concept",
      "#md-amp-tips .md-amp-tip",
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
            root.querySelectorAll<HTMLElement>(".md-amp-page > [aria-hidden='true']"),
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
      link.href = "/amplifier";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 核心概念应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[3], "02 使用要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-amp-tips")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(() =>
      Math.round(document.querySelector("#md-amp-tips")!.getBoundingClientRect().height),
    );
    expect(height, `@ ${width} 02 挂载后不应低于占位`).toBeGreaterThanOrEqual(PLACEHOLDERS[0]);
  }
});

for (const locale of LOCALES) {
  test(`现代风功率放大器：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAmplifier(page, { locale });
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
          ".md-amp-intro",
          ".md-amp-count span",
          ".md-readpath [role='listitem']",
          ".md-amp-scope-text",
          ".md-amp-bench-head span",
          ".md-amp-chain-node em",
          ".md-amp-chain-node i",
          ".md-amp-bench-q-head b",
          ".md-amp-bench-q-note",
          ".md-amp-probe-label",
          ".md-amp-gain-row span",
          ".md-amp-class-name",
          ".md-amp-class-tag",
          ".md-amp-class-legend span",
          ".md-amp-bench-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-amp-intro-p",
          ".md-amp-group-name",
          ".md-amp-group-count",
          ".md-amp-group-hint",
          ".md-amp-concept-name",
          ".md-amp-fig-note",
          ".md-amp-concept-desc",
          ".md-amp-label",
          ".md-amp-concept-key",
          ".md-amp-guardrail span",
          ".md-amp-tip-short",
          ".md-amp-tip-guard",
          ".md-amp-tip-key",
          ".md-amp-tip-chips span",
          ".md-amp-tip-text",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-amp-bench, .md-amp-bench-head, .md-amp-bench-body, .md-amp-bench-q, .md-amp-probe, .md-amp-gain, .md-amp-chain, .md-amp-chain-node, .md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-amp-group-head, .md-amp-concept, .md-amp-concept-head, .md-amp-concept-fig, .md-amp-concept-key, .md-amp-guardrail, .md-amp-guardrail span, .md-amp-tip, .md-amp-tip-head, .md-amp-tip-chips",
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
          titleEnSize: cs(".md-amp-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-amp-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-amp-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-amp-count");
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
          gridCols: cols(".md-amp-grid"),
          tipsCols: cols(".md-amp-tips"),
          guardrailCols: cols(".md-amp-guardrail"),
          benchPairCols: cols(".md-amp-bench-pair"),
          bodyPad: ["#md-amp-concepts .md-panel-body", "#md-amp-tips .md-panel-body"].map(
            (sel) => cs(sel).padding,
          ),
          introPad: cs(".md-amp-intro-p").padding,
          groupsPad: cs(".md-amp-groups").padding,
          guardrailPad: cs(".md-amp-guardrail").padding,
          tipsPad: cs(".md-amp-tips").padding,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
          gainLabelLines: Array.from(
            document.querySelectorAll(".md-amp-gain-row span"),
            (el) => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return new Set(
                Array.from(range.getClientRects())
                  .filter((rect) => rect.width > 0)
                  .map((rect) => Math.round(rect.top)),
              ).size;
            },
          ),
          panelTitleBefore: Array.from(
            document.querySelectorAll(".md-amp-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toEqual(["none", "none"]);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      const clipped = layout.boxes.filter((b) => b.overflow > 1);
      expect(clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.gainLabelLines, `${tag} 比例条输入 / 输出标签单行`).toEqual([1, 1, 1, 1]);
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
      expect(layout.count.groups.length, `${tag} 计数组数`).toBe(3);
      for (const group of layout.count.groups) {
        expect(group.whiteSpace, `${tag} 计数组内不断行`).toBe("nowrap");
        expect(group.height, `${tag} 计数组单行`).toBeLessThan(24);
      }
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(width < 480 ? "8px" : "8px 14px");
      expect(layout.gridCols, `${tag} 概念卡列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.tipsCols, `${tag} 边界卡列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.guardrailCols, `${tag} 边界条列数`).toBe(
        width >= 720 ? 4 : width >= 480 ? 2 : 1,
      );
      expect(layout.benchPairCols, `${tag} Q2 两图列数`).toBe(width < 480 ? 1 : 2);
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.groupsPad, `${tag} 分组容器不再自带内距`).toBe("0px");
      expect(layout.guardrailPad, `${tag} 边界条不再自带内距`).toBe("0px");
      expect(layout.tipsPad, `${tag} 边界卡不再自带内距`).toBe("0px");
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
  test(`现代风功率放大器：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAmplifier(page, { theme, locale });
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

test("像素风功率放大器：保留旧版核心概念与使用要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/amplifier");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.amplifiers") })).toBeVisible();
  await expect(page.locator(".md-amp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("PA，把低功率射频信号放大到发射所需功率的末级放大器。");
  expect(mainText).toContain("使用要点");
  expect(mainText).toContain("SSB / 数字模式要求功放线性好，避免频谱扩展干扰邻道。");
});
