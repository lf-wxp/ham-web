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
 * 现代风 VNA 矢量网络分析仪（`/vna`，S9 扫频台 SWEEP BENCH）。
 *
 * 覆盖：页头派生计数、导语、范围说明与四步读法索引、360px 双端口测试台（按自身宽度重绘、
 * 高度封顶 165px）/ 4 项读数（蓝 → 金 → 绿 → 紫）/ 01 参数屏（扫频屏 + VNA / S11 / S21 卡 +
 * 回波损耗条）/ 02 校准门（校准定义 + 流程 01 + SOLT 四件套 + 三条复校触发）/ 03 测量四法
 * （2×2 卡 + 四张关系小图）/ 04 对象册（5 行 + 通道 chip）；三语 × 13 档宽度零溢出与版式断言、
 * Deferred 分批挂载与占位（22rem / 28rem / 27rem）、深浅色 axe 扫描、像素风旧版冒烟。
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

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadLocale(join(__dirname, "../../data/knowledge-i18n/en")) as Record<string, string>,
  es: loadLocale(join(__dirname, "../../data/knowledge-i18n/es")) as Record<string, string>,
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

/** 知识库正文译文：术语 / 说明 / 名称；未译的纯单位串原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const CONCEPTS = [
  {
    no: "01",
    slot: "instrument",
    tone: "accent",
    en: "VECTOR NETWORK ANALYZER",
    term: "VNA",
    desc: "矢量网络分析仪，测量器件在扫频范围内的复散射参数（S 参数）与复阻抗。",
    shortKey: "knowledge.vna-concept-instrument-key",
  },
  {
    no: "02",
    slot: "s11",
    tone: "blue",
    en: "INPUT REFLECTION",
    term: "S11",
    desc: "输入反射系数，反映端口匹配程度（回波损耗）。",
    shortKey: "knowledge.vna-concept-s11-key",
  },
  {
    no: "03",
    slot: "s21",
    tone: "green",
    en: "FORWARD TRANSMISSION",
    term: "S21",
    desc: "正向传输系数，反映增益 / 插损。",
    shortKey: "knowledge.vna-word-gain-loss",
  },
  {
    no: "04",
    slot: "rl",
    tone: "violet",
    en: "RETURN LOSS",
    term: "回波损耗",
    desc: "RL = -20·lg|Γ|，越大匹配越好。",
    shortKey: "knowledge.vna-concept-rl-key",
  },
  {
    no: "05",
    slot: "cal",
    tone: "gold",
    en: "CALIBRATION",
    term: "校准",
    desc: "SOLT（短路/开路/负载/直通）校准消除系统误差，是准确测量的前提。",
    shortKey: "knowledge.vna-concept-cal-key",
  },
];

const STEPS = [
  {
    no: "01",
    slot: "cal",
    tone: "gold",
    name: "校准",
    en: "CALIBRATE",
    tagKey: "knowledge.vna-step-cal-tag",
    desc: "开机预热后用校准件做 SOLT（或电子校准），每次改变频率范围 / 线缆后重新校准。",
    shortKey: "knowledge.vna-step-cal-short",
  },
  {
    no: "02",
    slot: "antenna",
    tone: "blue",
    name: "测天线",
    en: "ANTENNA",
    tagKey: "knowledge.vna-step-antenna-tag",
    desc: "接 S11 测回波损耗与史密斯圆图，找谐振点（SWR 最低）判断谐振频率与带宽。",
    shortKey: "knowledge.vna-step-antenna-short",
  },
  {
    no: "03",
    slot: "filter",
    tone: "green",
    name: "测滤波器",
    en: "FILTER",
    tagKey: "knowledge.vna-step-filter-tag",
    desc: "接 S21 看通带插损与带外抑制，S11 看带内回波。",
    shortKey: "knowledge.vna-step-filter-short",
  },
  {
    no: "04",
    slot: "feedline",
    tone: "blue",
    name: "测馈线",
    en: "FEEDLINE",
    tagKey: "knowledge.vna-step-feedline-tag",
    desc: "测开路 / 短路 S11 或 TDR 模式，定位断点与故障距离。",
    shortKey: "knowledge.vna-step-feedline-short",
  },
  {
    no: "05",
    slot: "read",
    tone: "violet",
    name: "读数",
    en: "READ OUT",
    tagKey: "knowledge.vna-step-read-tag",
    desc: "史密斯圆图看复阻抗，SWR 圆看驻波，相位看电长度。",
    shortKey: "knowledge.vna-step-read-short",
  },
];

const SOLT = [
  { letter: "S", en: "SHORT", wordKey: "tools.stub-match-short" },
  { letter: "O", en: "OPEN", wordKey: "tools.stub-match-open" },
  { letter: "L", en: "LOAD", wordKey: "knowledge.vna-solt-load" },
  { letter: "T", en: "THRU", wordKey: "knowledge.vna-solt-thru" },
];

const RECAL = [
  {
    no: "01",
    wordKey: "knowledge.vna-recal-warmup",
    actionKey: "knowledge.vna-word-calibrate",
  },
  {
    no: "02",
    wordKey: "knowledge.vna-recal-frequency",
    actionKey: "knowledge.vna-word-recalibrate",
  },
  {
    no: "03",
    wordKey: "knowledge.vna-recal-cable",
    actionKey: "knowledge.vna-word-recalibrate",
  },
];

const USE_WORD_KEYS = [
  "log.antenna",
  "knowledge.vna-step-word-filter",
  "knowledge.fl-chain-feedline",
  "knowledge.vna-step-word-amp",
  "knowledge.fl-chain-balun",
];

const GATE_FLAGS = [
  "knowledge.vna-gate-flag-ecal",
  "knowledge.vna-gate-flag-error",
  "knowledge.vna-gate-flag-premise",
];

const USES = [
  {
    no: "01",
    tone: "blue",
    en: "ANTENNA",
    name: "天线",
    look: "S11 / SWR / 圆图",
    kinds: ["s11", "read", "read"],
    why: "确认谐振频率与带宽，指导修剪",
  },
  {
    no: "02",
    tone: "green",
    en: "FILTER",
    name: "滤波器",
    look: "S21 / S11",
    kinds: ["s21", "s11"],
    why: "验证通带与带外抑制",
  },
  {
    no: "03",
    tone: "blue",
    en: "FEEDLINE",
    name: "馈线",
    look: "S11 / TDR",
    kinds: ["s11", "mode"],
    why: "定位断点、测损耗",
  },
  {
    no: "04",
    tone: "green",
    en: "AMPLIFIER",
    name: "放大器",
    look: "S21 / S11",
    kinds: ["s21", "s11"],
    why: "增益与输入输出匹配",
  },
  {
    no: "05",
    tone: "violet",
    en: "BALUN",
    name: "巴伦",
    look: "S11 / 平衡度",
    kinds: ["s11", "balance"],
    why: "验证阻抗变换与平衡性能",
  },
];

const DUT_KEY = [
  { kind: "s11", key: "knowledge.vna-key-s11" },
  { kind: "s21", key: "knowledge.vna-key-s21" },
  { kind: "read", key: "knowledge.vna-key-read" },
  { kind: "mode", key: "knowledge.vna-key-mode" },
  { kind: "balance", key: "knowledge.vna-key-balance" },
];

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PANELS = ["#md-vna-cal", "#md-vna-proc", "#md-vna-duts"];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.mdm-concept-count", 5),
    uiCount(locale, "knowledge.vna-count-steps", 5),
    uiCount(locale, "knowledge.vna-count-uses", 5),
    uiCount(locale, "knowledge.wspr-segment-count", 35),
  ].join(" · ");
}

function readoutSubs(locale: Locale): string[] {
  return [
    `S11 ${ui(locale, "knowledge.vna-word-reflect")} / S21 ${ui(locale, "knowledge.vna-word-transmit")}`,
    SOLT.map((solt) => ui(locale, solt.wordKey)).join("/"),
    [
      ui(locale, "knowledge.vna-word-calibrate"),
      ui(locale, "log.antenna"),
      ui(locale, "knowledge.vna-step-word-filter"),
      ui(locale, "knowledge.fl-chain-feedline"),
      ui(locale, "knowledge.anz-read-label"),
    ].join(" → "),
    USE_WORD_KEYS.map((key) => ui(locale, key)).join(" / "),
  ];
}

async function openVna(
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
  await page.goto("/vna");
  await expect(page.locator(".md-vna-page")).toBeVisible();
  await expect(page.locator(".md-vna-concept").first()).toBeVisible();
  await expect(page.locator(".md-vna-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator("#md-vna-param .md-vna-concept p").first().textContent(), {
        message: `${locale} 概念说明译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of PANELS) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.vna-vector-network-analyzer") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.vna-kicker"));
  await expect(page.locator(".md-vna-title-en")).toHaveText(ui(locale, "knowledge.vna-title-en"));
  await expect(page.locator(".md-vna-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.calibration-methods-and-antenna"),
  );
  await expect(page.locator(".md-vna-head-main .md-vna-intro")).toHaveText(
    ui(locale, "knowledge.vna-intro"),
  );
  await expect(page.locator(".md-vna-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  const scope = page.locator(".md-vna-scope-text");
  await expect(scope).toHaveText(ui(locale, "knowledge.vna-scope"));
  for (const forbidden of [
    "STATIC",
    "SIG ·",
    "NO INPUT",
    "逐字照录",
    "照录",
    "原文",
    "路由外壳",
    "页尾",
    "版式状态",
    "数据契约",
    "族级参考",
    "TOPIC_TOPS",
    "RELATED",
    "ProvenanceNote",
  ]) {
    await expect(scope).not.toContainText(forbidden);
  }

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    "01" + ui(locale, "knowledge.vna-readpath-params"),
    "02" + ui(locale, "knowledge.anz-tip-cal"),
    "03" + ui(locale, "knowledge.vna-readpath-steps"),
    "04" + ui(locale, "knowledge.vna-readpath-read"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["accent", "gold", "green", "violet"]);

  // 双端口测试台卡片：头行 / 双端口 SVG / 两格读数 / 读图注。
  await expect(page.locator(".md-vna-bench-head span")).toHaveText([
    ui(locale, "knowledge.vna-bench-title"),
    ui(locale, "knowledge.at-sweep-flag"),
  ]);
  const benchSvg = page.locator(".md-vna-bench-svg");
  await expect(benchSvg).toHaveAttribute("role", "img");
  await expect(benchSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.vna-bench-aria"));
  await expect(benchSvg).not.toHaveAttribute("aria-hidden", "true");
  expect(await benchSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  await expect(page.locator(".md-vna-bench-read div")).toHaveCount(2);
  await expect(page.locator(".md-vna-bench-read div > span")).toHaveText(["S11", "S21"]);
  await expect(page.locator(".md-vna-bench-read div > b")).toHaveText([
    ui(locale, "knowledge.vna-word-reflect"),
    ui(locale, "knowledge.vna-word-transmit"),
  ]);
  await expect(page.locator(".md-vna-bench-read div > i")).toHaveText([
    ui(locale, "knowledge.vna-word-port-match"),
    ui(locale, "knowledge.vna-word-gain-loss"),
  ]);
  await expect(page.locator(".md-vna-bench-note")).toHaveText(
    ui(locale, "knowledge.vna-bench-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAccessibleName(ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText(["2", "4", "5", "5"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.vna-readout-params"),
    ui(locale, "knowledge.vna-readout-standards"),
    ui(locale, "knowledge.vna-readout-steps"),
    ui(locale, "knowledge.vna-readout-uses"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(
    await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green", "violet"]);
}

async function expectParamPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-vna-param");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.vna-params-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.vna-params-meta", 4, ["4", "2"]),
  );
  await expect(panel.locator(".md-vna-panel-intro")).toHaveText(
    ui(locale, "knowledge.vna-params-intro"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  // 扫频屏卡片。
  await expect(panel.locator(".md-vna-screen-head span")).toHaveText([
    ui(locale, "knowledge.vna-screen-title"),
    ui(locale, "knowledge.at-sweep-flag"),
  ]);
  const screenSvg = panel.locator(".md-vna-screen-svg");
  await expect(screenSvg).toHaveAttribute("role", "img");
  await expect(screenSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.vna-screen-aria"));
  await expect(screenSvg).not.toHaveAttribute("aria-hidden", "true");
  const screenVb = (await screenSvg.getAttribute("viewBox"))!
    .split(" ")
    .map(Number);
  expect(screenVb[2]).toBeGreaterThanOrEqual(440);
  expect(screenVb[3]).toBe(250);
  expect(await screenSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  const legend = panel.locator(".md-vna-screen-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.vna-screen-legend-aria"),
  );
  await expect(legend.locator("[role='listitem']")).toHaveText([
    ui(locale, "knowledge.vna-screen-legend-s11"),
    ui(locale, "knowledge.vna-screen-legend-s21"),
    ui(locale, "knowledge.vna-screen-legend-min"),
  ]);
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "green", "gold"]);
  await expect(panel.locator(".md-vna-screen .md-vna-figure-note")).toHaveText(
    ui(locale, "knowledge.vna-screen-note"),
  );

  // VNA / S11 / S21 三张概念卡。
  const cards = panel.locator(".md-vna-concept");
  const shown = CONCEPTS.slice(0, 3);
  await expect(cards).toHaveCount(3);
  await expect(panel.locator(".md-vna-concept-no")).toHaveText(shown.map((c) => c.no));
  await expect(panel.locator(".md-vna-concept-en")).toHaveText(shown.map((c) => c.en));
  await expect(panel.locator(".md-vna-concept h3")).toHaveText(
    shown.map((c) => body(locale, c.term)),
  );
  await expect(panel.locator(".md-vna-concept p")).toHaveText(
    shown.map((c) => body(locale, c.desc)),
  );
  await expect(panel.locator(".md-vna-concept-key")).toHaveText(
    shown.map((c) => ui(locale, c.shortKey)),
  );
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-kind"))),
  ).toEqual(["instrument", "s11", "s21"]);
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["accent", "blue", "green"]);

  // 回波损耗条。
  const rl = panel.locator(".md-vna-rl");
  await expect(rl).toHaveAttribute("data-tone", "violet");
  await expect(rl.locator(".md-vna-rl-no")).toHaveText("04");
  await expect(rl.locator(".md-vna-rl-term")).toHaveText(body(locale, "回波损耗"));
  await expect(rl.locator(".md-vna-rl-en")).toHaveText("RETURN LOSS");
  const rlLine = rl.locator(".md-vna-rl-line");
  const rlText = body(locale, "RL = -20·lg|Γ|，越大匹配越好。");
  await expect(rlLine).toHaveText(rlText);
  await expect(rlLine.locator("b")).toContainText("RL = -20·lg|Γ|");
  expect(
    (await rlLine.locator("b").textContent())! + (await rlLine.locator("span").textContent())!,
  ).toBe(rlText);
}

async function expectCalPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-vna-cal");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.vna-cal-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.vna-cal-meta", 2),
  );
  await expect(panel.locator(".md-vna-panel-intro")).toHaveText(
    ui(locale, "knowledge.vna-cal-intro"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  // 左侧：概念 05（校准）与流程 01。
  const card = panel.locator(".md-vna-concept");
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute("data-kind", "cal");
  await expect(card).toHaveAttribute("data-tone", "gold");
  await expect(card.locator(".md-vna-concept-no")).toHaveText("05");
  await expect(card.locator(".md-vna-concept-en")).toHaveText("CALIBRATION");
  await expect(card.locator("h3")).toHaveText(body(locale, CONCEPTS[4].term));
  await expect(card.locator("p")).toHaveText(body(locale, CONCEPTS[4].desc));
  await expect(card.locator(".md-vna-concept-key")).toHaveText(
    ui(locale, CONCEPTS[4].shortKey),
  );
  const step = panel.locator(".md-vna-proc");
  await expect(step).toHaveAttribute("data-tone", "gold");
  await expect(step.locator(".md-vna-proc-no")).toHaveText("STEP 01");
  await expect(step.locator(".md-vna-proc-en")).toHaveText(STEPS[0].en);
  await expect(step.locator("h3")).toHaveText(body(locale, STEPS[0].name));
  await expect(step.locator("p")).toHaveText(body(locale, STEPS[0].desc));
  await expect(step.locator(".md-vna-proc-key")).toHaveText(ui(locale, STEPS[0].shortKey));

  // 右侧：校准门。
  const gate = panel.locator(".md-vna-gate");
  await expect(gate.locator(".md-vna-gate-head span")).toHaveText([
    ui(locale, "knowledge.vna-gate-title"),
    "SHORT · OPEN · LOAD · THRU",
  ]);
  const solt = gate.locator(".md-vna-solt");
  await expect(solt).toHaveAttribute("role", "list");
  await expect(solt).toHaveAttribute("aria-label", ui(locale, "knowledge.vna-solt-aria"));
  await expect(solt.locator(".md-vna-solt-pip")).toHaveCount(4);
  await expect(solt.locator(".md-vna-solt-letter")).toHaveText(SOLT.map((s) => s.letter));
  await expect(solt.locator(".md-vna-solt-pip b")).toHaveText(
    SOLT.map((s) => ui(locale, s.wordKey)),
  );
  await expect(solt.locator(".md-vna-solt-pip i")).toHaveText(SOLT.map((s) => s.en));
  const flags = gate.locator(".md-vna-gate-flag .md-badge");
  await expect(flags).toHaveCount(3);
  await expect(flags).toHaveText(GATE_FLAGS.map((key) => ui(locale, key)));
  await expect(gate.locator(".md-vna-gate-flag .md-badge-warn")).toHaveCount(3);
  await expect(gate.locator(".md-vna-triggers-head")).toHaveText(
    ui(locale, "knowledge.vna-triggers-head"),
  );
  const triggers = gate.locator(".md-vna-trigger");
  await expect(triggers).toHaveCount(3);
  await expect(gate.locator(".md-vna-trigger > span")).toHaveText(RECAL.map((r) => r.no));
  await expect(gate.locator(".md-vna-trigger > b")).toHaveText(
    RECAL.map((r) => ui(locale, r.wordKey)),
  );
  await expect(gate.locator(".md-vna-trigger > i")).toHaveText(
    RECAL.map((r) => ui(locale, r.actionKey)),
  );
}

async function expectProcPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-vna-proc");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.vna-proc-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.vna-proc-meta", 4, ["4", "4"]),
  );
  await expect(panel.locator(".md-vna-panel-intro")).toHaveText(
    ui(locale, "knowledge.vna-proc-intro"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  const cards = panel.locator(".md-vna-step");
  const shown = STEPS.slice(1);
  await expect(cards).toHaveCount(4);
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "green", "blue", "violet"]);
  await expect(panel.locator(".md-vna-step-no")).toHaveText(shown.map((s) => s.no));
  await expect(panel.locator(".md-vna-step-name")).toHaveText(
    shown.map((s) => body(locale, s.name)),
  );
  await expect(panel.locator(".md-vna-step-en")).toHaveText(shown.map((s) => s.en));
  await expect(panel.locator(".md-vna-step-tag")).toHaveText(
    shown.map((s) => ui(locale, s.tagKey)),
  );
  await expect(panel.locator(".md-vna-step-main p")).toHaveText(
    shown.map((s) => body(locale, s.desc)),
  );
  await expect(panel.locator(".md-vna-step-key")).toHaveText(
    shown.map((s) => ui(locale, s.shortKey)),
  );
  const figs = panel.locator(".md-vna-fig-svg");
  await expect(figs).toHaveCount(4);
  await expect(panel.locator(".md-vna-fig-svg[aria-hidden='true']")).toHaveCount(4);
  expect(await figs.evaluateAll((els) => els.map((el) => el.getAttribute("viewBox")))).toEqual([
    "0 0 180 120",
    "0 0 180 120",
    "0 0 180 120",
    "0 0 180 120",
  ]);
}

async function expectDutsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-vna-duts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.vna-duts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.vna-duts-meta", 5, ["5"]),
  );
  await expect(panel.locator(".md-vna-panel-intro")).toHaveText(
    ui(locale, "knowledge.vna-duts-intro"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  const legend = panel.locator(".md-vna-dut-key");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.vna-dut-key-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText(
    DUT_KEY.map((item) => ui(locale, item.key)),
  );
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-kind"))),
  ).toEqual(DUT_KEY.map((item) => item.kind));
  await expect(panel.locator(".md-vna-dut-head span")).toHaveText([
    ui(locale, "knowledge.target"),
    ui(locale, "knowledge.main-indicator"),
    ui(locale, "knowledge.significance"),
  ]);
  const list = panel.locator(".md-vna-duts");
  await expect(list).toHaveAttribute("aria-label", ui(locale, "knowledge.common-measurement-targets"));
  const rows = list.locator(".md-vna-dut");
  await expect(rows).toHaveCount(5);
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(USES.map((useRow) => useRow.tone));
  await expect(list.locator(".md-vna-dut-no")).toHaveText(USES.map((useRow) => useRow.no));
  await expect(list.locator(".md-vna-dut-name span")).toHaveText(
    USES.map((useRow) => body(locale, useRow.name)),
  );
  await expect(list.locator(".md-vna-dut-name i")).toHaveText(USES.map((useRow) => useRow.en));
  await expect(list.locator(".md-vna-dut-why")).toHaveText(
    USES.map((useRow) => body(locale, useRow.why)),
  );
  for (const [index, useRow] of USES.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-vna-ch")).toHaveText(body(locale, useRow.look).split(" / "));
    expect(
      await row
        .locator(".md-vna-ch")
        .evaluateAll((els) => els.map((el) => el.getAttribute("data-kind"))),
    ).toEqual(useRow.kinds);
    await expect(row.locator(".md-vna-glyph-svg")).toHaveCount(1);
    await expect(row.locator(".md-vna-glyph-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-vna-glyph-svg")).toHaveAttribute("viewBox", "0 0 44 40");
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectParamPanel(page, locale);
  await expectCalPanel(page, locale);
  await expectProcPanel(page, locale);
  await expectDutsPanel(page, locale);
}

async function measureBench(page: Page) {
  return page.evaluate(() => {
    const svg = document.querySelector(".md-vna-bench-svg") as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const m = svg.getScreenCTM()!;
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    const rect = svg.querySelector(".md-vna-bench-dut rect") as SVGRectElement;
    const p1 = svg.querySelectorAll(".md-vna-bench-port rect")[0] as SVGRectElement;
    const p2 = svg.querySelectorAll(".md-vna-bench-port rect")[1] as SVGRectElement;
    return {
      width: box.width,
      height: box.height,
      vb,
      scale: [Math.abs(m.a), Math.abs(m.d)],
      dutX: Number(rect.getAttribute("x")),
      p1X: Number(p1.getAttribute("x")),
      p2X: Number(p2.getAttribute("x")),
      headWidth: document.querySelector(".md-vna-head-side")!.getBoundingClientRect().width,
    };
  });
}

test("现代风 VNA：页头双端口台、4 项读数、参数屏、校准门、测量四法与对象册", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openVna(page);
  await expectHeadCopy(page, "zh");
  await expectReadouts(page, "zh");
  expect(Math.round((await page.locator(".md-vna-head-side").boundingBox())!.width)).toBe(360);
  const bench = await measureBench(page);
  expect(bench.vb[3]).toBe(156);
  expect(bench.vb[2]).toBeGreaterThan(320);
  expect(bench.height).toBeLessThanOrEqual(165.5);
  expect(bench.p1X).toBe(8);
  expect(bench.p2X).toBeCloseTo(bench.vb[2] - 66, 1);
  expect(bench.dutX).toBeCloseTo(bench.vb[2] / 2 - 32, 1);

  // 无设计板专用面板、类名、签名徽标与 05 页尾缺席说明。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  const pageText = (await page.locator(".md-vna-page").textContent()) ?? "";
  for (const forbidden of [
    "STATIC ·",
    "SIG ·",
    "NO INPUT",
    "版式状态",
    "数据契约",
    "族级参考",
    "原文照录",
    "呈现派生",
    "未登记",
    "不出现",
    "未挂载",
    "TOPIC_TOPS",
    "RELATED",
    "ProvenanceNote",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator("#md-vna-after")).toHaveCount(0);
  await expect(page.locator(".md-vna-page h4")).toHaveCount(0);

  await expectParamPanel(page, "zh");

  await revealAll(page);
  await expectCalPanel(page, "zh");
  await expectProcPanel(page, "zh");
  await expectDutsPanel(page, "zh");
  // 四块面板共用 ModernPanel 样式：03 / 04 面板类名不与卡 / 列表混用，不能多出内距、左轨或小圆角。
  const panelStyles = await page.evaluate(() =>
    ["#md-vna-param", "#md-vna-cal", "#md-vna-proc", "#md-vna-duts"].map((selector) => {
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
  expect(new Set(panelStyles).size, "四块面板共用同一套面板样式").toBe(1);
  expect(await page.locator("#md-vna-proc").getAttribute("class")).toContain("md-vna-proc-panel");
  expect(await page.locator("#md-vna-duts").getAttribute("class")).toContain("md-vna-duts-panel");
  const slots = await page
    .locator(".md-vna-concept")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")));
  expect(slots).toEqual(["instrument", "s11", "s21", "cal"]);
  expect(await page.locator(".md-vna-page h2").count()).toBe(4);
  expect(await page.locator(".md-vna-page h3").count()).toBe(15);
});

test("现代风 VNA：双端口台按宽度重绘，扫频屏 / 小图 / 字形比例锁定", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openVna(page);
  await revealAll(page);
  const desktop = await measureBench(page);
  expect(desktop.headWidth).toBeCloseTo(360, 0);
  expect(desktop.height).toBeCloseTo(165, 0);
  expect(Math.abs(desktop.vb[2] - (156 * desktop.width) / desktop.height)).toBeLessThan(2);
  expect(Math.abs(desktop.scale[0] - desktop.scale[1])).toBeLessThan(0.02);

  // 1023px：双端口台落到页头下方铺满整宽，viewBox 随宽度变宽、高度仍 165，DUT 居中。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tablet = await measureBench(page);
  expect(tablet.headWidth).toBeGreaterThan(desktop.headWidth + 200);
  expect(tablet.height).toBeLessThanOrEqual(165.5);
  expect(tablet.vb[2]).toBeGreaterThan(800);
  expect(Math.abs(tablet.vb[2] - (156 * tablet.width) / tablet.height)).toBeLessThan(2);
  expect(Math.abs(tablet.scale[0] - tablet.scale[1])).toBeLessThan(0.02);
  expect(tablet.p1X).toBe(8);
  expect(tablet.p2X).toBeCloseTo(tablet.vb[2] - 66, 1);
  expect(tablet.dutX).toBeCloseTo(tablet.vb[2] / 2 - 32, 1);
  const sideWidth = await page
    .locator(".md-vna-head-side")
    .evaluate((el) => el.getBoundingClientRect().width);
  const headWidth = await page
    .locator(".md-page-head")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(sideWidth).toBeCloseTo(headWidth, 0);

  const glyphs = await page.evaluate(() => {
    const info = (selector: string) => {
      const svg = document.querySelector(selector) as SVGSVGElement;
      const box = svg.getBoundingClientRect();
      const m = svg.getScreenCTM()!;
      const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
      return {
        width: box.width,
        height: box.height,
        vb,
        scale: [Math.abs(m.a), Math.abs(m.d)],
        preserve: svg.getAttribute("preserveAspectRatio"),
      };
    };
    return {
      screen: info(".md-vna-screen-svg"),
      fig: info(".md-vna-fig-svg"),
      glyph: info(".md-vna-glyph-svg"),
    };
  });
  // 1023px 单列：扫频屏卡片铺满整栏，屏幕按盒子宽高比重绘（高度封顶 300px），不拉伸。
  expect(glyphs.screen.vb[3]).toBe(250);
  expect(glyphs.screen.vb[2]).toBeGreaterThan(440);
  expect(glyphs.screen.height).toBeLessThanOrEqual(300.5);
  expect(glyphs.screen.preserve).not.toBe("none");
  expect(Math.abs(glyphs.screen.scale[0] - glyphs.screen.scale[1])).toBeLessThan(0.02);
  expect(
    Math.abs(glyphs.screen.vb[2] - (glyphs.screen.vb[3] * glyphs.screen.width) / glyphs.screen.height),
  ).toBeLessThan(2);
  expect(glyphs.fig.vb).toEqual([0, 0, 180, 120]);
  expect(Math.abs(glyphs.fig.scale[0] - glyphs.fig.scale[1])).toBeLessThan(0.02);
  expect(
    Math.abs(glyphs.fig.vb[2] - (glyphs.fig.vb[3] * glyphs.fig.width) / glyphs.fig.height),
  ).toBeLessThan(2);
  expect(Math.abs(glyphs.glyph.scale[0] - glyphs.glyph.scale[1])).toBeLessThan(0.02);
  expect(glyphs.glyph.width).toBeCloseTo(26, 0);
  expect(glyphs.glyph.height).toBeCloseTo(24, 0);

  // 800px：扫频屏卡片铺满参数屏内容宽（不再限宽 560px），屏幕与图例一起铺满、屏幕按宽度重绘。
  await page.setViewportSize({ width: 800, height: 1000 });
  await settleFrames(page);
  const middle = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const svg = q(".md-vna-screen-svg") as unknown as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const m = svg.getScreenCTM()!;
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    return {
      cardW: q(".md-vna-screen").getBoundingClientRect().width,
      bodyW: q(".md-vna-param-body").getBoundingClientRect().width,
      legendW: q(".md-vna-screen-legend").getBoundingClientRect().width,
      svgW: box.width,
      svgH: box.height,
      vb,
      scale: [Math.abs(m.a), Math.abs(m.d)],
    };
  });
  expect(middle.cardW).toBeCloseTo(middle.bodyW, 0);
  expect(middle.svgW).toBeGreaterThan(600);
  expect(middle.svgH).toBeLessThanOrEqual(300.5);
  expect(middle.vb[3]).toBe(250);
  expect(middle.vb[2]).toBeGreaterThan(440);
  expect(Math.abs(middle.vb[2] - (250 * middle.svgW) / middle.svgH)).toBeLessThan(2);
  expect(Math.abs(middle.scale[0] - middle.scale[1])).toBeLessThan(0.02);
  expect(Math.abs(middle.cardW - middle.legendW - 2)).toBeLessThanOrEqual(1);

  // 390px：双端口台回落到原 320 宽坐标系，高度按容器比例缩小；屏幕等比缩小不放大；小图限宽 260px。
  await page.setViewportSize({ width: 390, height: 1000 });
  await settleFrames(page);
  const phone = await measureBench(page);
  expect(phone.vb[2]).toBe(320);
  expect(phone.vb[3]).toBe(156);
  expect(phone.height).toBeLessThan(165);
  expect(Math.abs(phone.scale[0] - phone.scale[1])).toBeLessThan(0.02);
  const phoneScreen = await page.evaluate(() => {
    const svg = document.querySelector(".md-vna-screen-svg") as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    return { w: box.width, h: box.height, vb };
  });
  expect(phoneScreen.vb[3]).toBe(250);
  expect(phoneScreen.vb[2]).toBeCloseTo(440, 0);
  expect(phoneScreen.h).toBeLessThan(300);
  expect(Math.abs(phoneScreen.vb[2] - (250 * phoneScreen.w) / phoneScreen.h)).toBeLessThan(2);
  const figBox = await page
    .locator(".md-vna-step-fig")
    .first()
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(figBox).toBeLessThanOrEqual(260.5);
});

test("现代风 VNA：原地切换语言时读数、面板与读图注同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openVna(page);
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expectHeadCopy(page, locale);
    await expectReadouts(page, locale);
    await expectParamPanel(page, locale);
    await expectCalPanel(page, locale);
    await expectProcPanel(page, locale);
    await expectDutsPanel(page, locale);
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

test("现代风 VNA：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({ page }) => {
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
      ".md-vna-page .md-page-head",
      "#md-vna-param .md-vna-concept",
      "#md-vna-cal .md-vna-concept",
      "#md-vna-proc .md-vna-step",
      "#md-vna-duts .md-vna-dut",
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
            root.querySelectorAll<HTMLElement>(".md-vna-page > [aria-hidden='true']"),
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
      link.href = "/vna";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 参数屏应与页头同步出现").toEqual([batches[0]]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `第 ${index} 个块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([352, 448, 432]);
  // 占位取三语全宽度最低实高下限：22rem ≤ 357px、28rem ≤ 471.6px、27rem ≤ 436.6px。
  await expect(page.locator("#md-vna-duts")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-vna-cal", "#md-vna-proc", "#md-vna-duts"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    expect(heights[0], `@ ${width} 校准门挂载后不应收缩`).toBeGreaterThanOrEqual(352);
    expect(heights[1], `@ ${width} 测量四法挂载后不应收缩`).toBeGreaterThanOrEqual(448);
    expect(heights[2], `@ ${width} 对象册挂载后不应收缩`).toBeGreaterThanOrEqual(432);
  }
});

for (const locale of LOCALES) {
  test(`现代风 VNA：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openVna(page, { locale });
    await revealAll(page);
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
          ".md-vna-scope-text",
          ".md-vna-bench-head span",
          ".md-vna-bench-read span",
          ".md-vna-bench-read b",
          ".md-vna-bench-read i",
          ".md-vna-bench-note",
          ".md-vna-intro",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-readout-band .md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-vna-panel-intro",
          ".md-vna-screen-head span",
          ".md-vna-screen-legend span",
          ".md-vna-figure-note",
          ".md-vna-concept-top span",
          ".md-vna-concept h3",
          ".md-vna-concept p",
          ".md-vna-concept-key",
          ".md-vna-rl-head span",
          ".md-vna-rl-term",
          ".md-vna-rl-line",
          ".md-vna-proc-top span",
          ".md-vna-proc h3",
          ".md-vna-proc p",
          ".md-vna-proc-key",
          ".md-vna-gate-head span",
          ".md-vna-solt-letter",
          ".md-vna-solt-pip b",
          ".md-vna-solt-pip i",
          ".md-vna-gate-flag .md-badge",
          ".md-vna-triggers-head",
          ".md-vna-trigger span",
          ".md-vna-trigger b",
          ".md-vna-trigger i",
          ".md-vna-step-no",
          ".md-vna-step-name",
          ".md-vna-step-en",
          ".md-vna-step-tag",
          ".md-vna-step-main p",
          ".md-vna-step-key",
          ".md-vna-dut-key span",
          ".md-vna-dut-head span",
          ".md-vna-dut-no",
          ".md-vna-dut-name span",
          ".md-vna-dut-name i",
          ".md-vna-ch",
          ".md-vna-dut-why",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band [role='listitem'], .md-vna-bench-head, .md-vna-bench-read div, .md-vna-screen-head, .md-vna-screen-legend span, .md-vna-concept-top, .md-vna-rl-head, .md-vna-proc-top, .md-vna-gate-head, .md-vna-gate-flag, .md-vna-trigger, .md-vna-step-top, .md-vna-dut-key span, .md-vna-dut-head, .md-vna-dut-name, .md-vna-dut-look, .md-panel-head",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            if (box.width === 0 && box.height === 0) {
              return { text: el.textContent, overflow: 0 };
            }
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
        const bench = q(".md-vna-bench-svg") as unknown as SVGSVGElement;
        const benchBox = bench.getBoundingClientRect();
        const benchVb = bench.getAttribute("viewBox")!.split(" ").map(Number);
        const benchCtm = bench.getScreenCTM()!;
        const dutRect = bench.querySelector(".md-vna-bench-dut rect")!;
        const screen = q(".md-vna-screen-svg") as unknown as SVGSVGElement;
        const screenBox = screen.getBoundingClientRect();
        const screenVb = screen.getAttribute("viewBox")!.split(" ").map(Number);
        const screenCtm = screen.getScreenCTM()!;
        const fig = q(".md-vna-fig-svg") as unknown as SVGSVGElement;
        const figBox = fig.getBoundingClientRect();
        const figVb = fig.getAttribute("viewBox")!.split(" ").map(Number);
        const figCtm = fig.getScreenCTM()!;
        const glyph = q(".md-vna-glyph-svg") as unknown as SVGSVGElement;
        const glyphCtm = glyph.getScreenCTM()!;
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-vna-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-vna-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-vna-count");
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
          legendDisplay: cs(".md-vna-screen-legend").display,
          legendCols: cols(".md-vna-screen-legend"),
          legend: (() => {
            const legend = q(".md-vna-screen-legend");
            const box = legend.getBoundingClientRect();
            const style = getComputedStyle(legend);
            const contentWidth =
              box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const items = Array.from(
              legend.querySelectorAll<HTMLElement>("[role='listitem']"),
              (el) => {
                const r = el.getBoundingClientRect();
                return {
                  width: r.width,
                  scrollWidth: el.scrollWidth,
                  clientWidth: el.clientWidth,
                  direction: getComputedStyle(el).flexDirection,
                  align: getComputedStyle(el).alignItems,
                };
              },
            );
            return {
              contentWidth,
              cardWidth: rect(".md-vna-screen").width,
              legendWidth: box.width,
              gap: parseFloat(style.columnGap),
              items: items.length,
              clipped: items.filter((item) => item.scrollWidth > item.clientWidth + 1).length,
              widths: items.map((item) => item.width),
              direction: items[0]?.direction,
              align: items[0]?.align,
            };
          })(),
          paramCols: cols(".md-vna-param-body"),
          screenCardW: rect(".md-vna-screen").width,
          paramBodyW: rect(".md-vna-param-body").width,
          pairCols: cols(".md-vna-pair"),
          calCols: cols(".md-vna-cal-body"),
          soltCols: cols(".md-vna-solt"),
          stepCols: cols(".md-vna-step-grid"),
          stepBodyCols: cols(".md-vna-step-body"),
          stepFigMax: cs(".md-vna-step-fig").maxWidth,
          dutHeadDisplay: cs(".md-vna-dut-head").display,
          dutCols: cols(".md-vna-dut"),
          benchW: benchBox.width,
          benchH: benchBox.height,
          benchVb,
          benchScale: [Math.abs(benchCtm.a), Math.abs(benchCtm.d)],
          dutX: Number(dutRect.getAttribute("x")),
          screenW: screenBox.width,
          screenH: screenBox.height,
          screenVb,
          screenScale: [Math.abs(screenCtm.a), Math.abs(screenCtm.d)],
          figW: figBox.width,
          figH: figBox.height,
          figVb,
          figScale: [Math.abs(figCtm.a), Math.abs(figCtm.d)],
          glyphScale: [Math.abs(glyphCtm.a), Math.abs(glyphCtm.d)],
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
        expect(layout.sideW, tag).toBeCloseTo(360, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(width < 720 ? 14 : 24);
      }
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引 2 列`).toBe(2);
        expect(layout.readpathLabel, `${tag} 读法索引标签`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.count.display, `${tag} 计数词块`).toBe("flex");
      expect(layout.count.flexWrap, `${tag} 计数换行`).toBe("wrap");
      expect(layout.count.groups.length, `${tag} 计数组数`).toBe(4);
      for (const group of layout.count.groups) {
        expect(group.whiteSpace, `${tag} 计数组内不断行`).toBe("nowrap");
        expect(group.height, `${tag} 计数组单行`).toBeLessThan(22);
      }
      expect(layout.readoutCols, `${tag} 读数带`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.legendDisplay, `${tag} 扫频屏图例`).toBe("grid");
      expect(layout.legendCols, `${tag} 扫频屏图例三列`).toBe(3);
      expect(layout.legend.items, `${tag} 扫频屏图例三项`).toBe(3);
      expect(layout.legend.clipped, `${tag} 扫频屏图例不裁切`).toBe(0);
      for (const itemWidth of layout.legend.widths) {
        expect(Math.abs(itemWidth - layout.legend.widths[0]), `${tag} 图例等宽`).toBeLessThan(1);
      }
      expect(
        Math.abs(
          layout.legend.widths.reduce((sum, w) => sum + w, 0) +
            layout.legend.gap * 2 -
            layout.legend.contentWidth,
        ),
        `${tag} 图例三列水平铺满卡片`,
      ).toBeLessThan(2);
      expect(layout.legend.direction, `${tag} 窄屏图例纵向`).toBe(width < 480 ? "column" : "row");
      if (width < 480) {
        expect(layout.legend.align, `${tag} 窄屏图例居中`).toBe("center");
      }
      // 卡片自带左右各 1px 边框：图例行铺满卡片内容宽（卡宽 − 2px 边框）。
      expect(
        Math.abs(layout.legend.cardWidth - layout.legend.legendWidth - 2),
        `${tag} 图例铺满扫频屏卡片内容宽`,
      ).toBeLessThanOrEqual(1);
      expect(layout.paramCols, `${tag} 参数屏分栏`).toBe(width >= 1024 ? 2 : 1);
      if (width < 1024) {
        expect(layout.screenCardW, `${tag} 扫频屏卡片铺满整栏`).toBeCloseTo(layout.paramBodyW, 0);
      }
      expect(layout.pairCols, `${tag} S11 / S21 并排`).toBe(width >= 720 ? 2 : 1);
      expect(layout.calCols, `${tag} 校准门分栏`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.soltCols, `${tag} SOLT 四件套`).toBe(width >= 640 ? 4 : 2);
      expect(layout.stepCols, `${tag} 四法列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.stepBodyCols, `${tag} 四法卡内分栏`).toBe(width >= 720 ? 2 : 1);
      expect(layout.stepFigMax, `${tag} 四法小图限宽`).toBe(width < 720 ? "260px" : "none");
      expect(layout.dutHeadDisplay, `${tag} 对象册列头`).toBe(width >= 900 ? "grid" : "none");
      expect(layout.dutCols, `${tag} 对象册行`).toBe(
        width >= 900 ? 3 : width >= 720 ? 2 : 1,
      );
      // 双端口台：宽度 ≤ 338.5px 时保持原 320 坐标系，超过后按 165px 高度上限展开。
      expect(layout.benchH, `${tag} 双端口台高度上限`).toBeLessThanOrEqual(165.5);
      expect(layout.benchVb[3], tag).toBe(156);
      expect(layout.benchVb[2], `${tag} 双端口台宽度`).toBeGreaterThanOrEqual(320);
      expect(
        Math.abs(layout.benchVb[2] - (156 * layout.benchW) / layout.benchH),
        `${tag} 双端口台 viewBox 比例`,
      ).toBeLessThan(2);
      expect(
        Math.abs(layout.benchScale[0] - layout.benchScale[1]),
        `${tag} 双端口台不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.dutX, `${tag} DUT 居中`).toBeCloseTo(layout.benchVb[2] / 2 - 32, 1);
      // 扫频屏高度封顶 300px、按盒子宽高比重绘 viewBox（宽度 ≥ 440），四张小图按 viewBox 比例缩放，均不横向拉伸。
      expect(layout.screenVb[3], tag).toBe(250);
      expect(layout.screenVb[2], `${tag} 扫频屏 viewBox 宽度`).toBeGreaterThanOrEqual(440);
      expect(layout.screenH, `${tag} 扫频屏高度上限`).toBeLessThanOrEqual(300.5);
      expect(
        Math.abs(layout.screenVb[2] - (layout.screenVb[3] * layout.screenW) / layout.screenH),
        `${tag} 扫频屏 viewBox 比例`,
      ).toBeLessThan(2);
      expect(
        Math.abs(layout.screenScale[0] - layout.screenScale[1]),
        `${tag} 扫频屏不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.figVb, tag).toEqual([0, 0, 180, 120]);
      expect(
        Math.abs(layout.figVb[2] - (layout.figVb[3] * layout.figW) / layout.figH),
        `${tag} 四法小图 viewBox 比例`,
      ).toBeLessThan(2);
      expect(
        Math.abs(layout.figScale[0] - layout.figScale[1]),
        `${tag} 四法小图不拉伸`,
      ).toBeLessThan(0.02);
      expect(
        Math.abs(layout.glyphScale[0] - layout.glyphScale[1]),
        `${tag} 对象字形不拉伸`,
      ).toBeLessThan(0.02);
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
  test(`现代风 VNA：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openVna(page, { theme, locale });
    await revealAll(page);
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

test("像素风 VNA 矢量网络分析仪：保留旧版概念 / 流程 / 对象速查", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/vna");
  await expect(
    page.getByRole("heading", { name: ui("zh", "knowledge.vna-vector-network-analyzer") }),
  ).toBeVisible();
  await expect(page.locator(".md-vna-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("测量流程");
  expect(mainText).toContain("常见测量对象");
  expect(mainText).toContain("回波损耗");
  expect(mainText).toContain("SOLT（短路/开路/负载/直通）校准消除系统误差");
  expect(mainText).toContain("确认谐振频率与带宽，指导修剪");
});
