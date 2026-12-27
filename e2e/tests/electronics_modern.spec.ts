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
 * 现代风电子电路基础（`/electronics`，S9 电路实验台 CIRCUIT BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 四档读法索引 / 340px 十枚通用符号墙（按 viewBox 比例锁盒）/
 * 4 项读数 / 01 元件册（3 组 10 卡）/ 02 识别台（题面 + 四选一 + 反馈 + 计数 + 下一题 +
 * 题源 + 口径 + 三态）/ 03 电路册（4 条泳道 8 卡）/ 04 公式台（8 条表达式 + 原文）；
 * 三语 × 13 档宽度零溢出与版式断言、Deferred 分批挂载与占位（36rem / 33rem / 37rem）、深浅色 axe 扫描、
 * 像素风旧版冒烟。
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

/** 知识库正文译文：名称 / 单位 / 说明；未译的纯符号串原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const COMPONENTS = [
  {
    group: "passive",
    tone: "blue",
    symbol: "r",
    name: "电阻",
    unit: "R，单位 Ω",
    desc: "限制电流、分压、限流，阻值用色环或数码表示。",
  },
  {
    group: "passive",
    tone: "blue",
    symbol: "c",
    name: "电容",
    unit: "C，单位 F（常用 μF/nF/pF）",
    desc: "储存电荷、隔直流通交流、滤波、耦合。",
  },
  {
    group: "passive",
    tone: "blue",
    symbol: "l",
    name: "电感",
    unit: "L，单位 H（常用 mH/μH）",
    desc: "储存磁场能量、通直流阻交流、构成谐振回路。",
  },
  {
    group: "semi",
    tone: "accent",
    symbol: "d",
    name: "二极管",
    unit: "D",
    desc: "单向导电，用于整流、检波、稳压、保护。",
  },
  {
    group: "semi",
    tone: "accent",
    symbol: "led",
    name: "发光二极管",
    unit: "LED",
    desc: "正向导通发光，常作指示灯，需串限流电阻。",
  },
  {
    group: "semi",
    tone: "accent",
    symbol: "bjt",
    name: "三极管",
    unit: "Q（BJT）",
    desc: "电流放大器件，基极小电流控制集电极大电流。",
  },
  {
    group: "semi",
    tone: "accent",
    symbol: "fet",
    name: "场效应管",
    unit: "Q（FET）",
    desc: "电压控制器件，输入阻抗高，用于放大与开关。",
  },
  {
    group: "mag",
    tone: "gold",
    symbol: "tr",
    name: "变压器",
    unit: "T",
    desc: "利用互感变换电压、做阻抗匹配与隔离。",
  },
  {
    group: "mag",
    tone: "gold",
    symbol: "xtal",
    name: "晶振",
    unit: "X",
    desc: "压电效应产生稳定频率，用于本振与时钟。",
  },
  {
    group: "mag",
    tone: "gold",
    symbol: "fuse",
    name: "保险丝",
    unit: "F",
    desc: "电流过大时熔断，保护电路与设备。",
  },
];

const GROUPS = [
  {
    key: "passive",
    tone: "blue",
    nameKey: "knowledge.el-group-passive",
    hintKey: "knowledge.el-group-passive-hint",
    en: "PASSIVE · R C L",
    count: 3,
  },
  {
    key: "semi",
    tone: "accent",
    nameKey: "knowledge.el-group-semi",
    hintKey: "knowledge.el-group-semi-hint",
    en: "SEMICONDUCTOR",
    count: 4,
  },
  {
    key: "mag",
    tone: "gold",
    nameKey: "knowledge.el-group-mag",
    hintKey: "knowledge.el-group-mag-hint",
    en: "MAGNETICS & PROTECTION",
    count: 3,
  },
];

const LANES = [
  {
    key: "connect",
    no: "L1",
    tone: "blue",
    nameKey: "knowledge.el-lane-connect",
    hintKey: "knowledge.el-lane-connect-hint",
    en: "CONNECT",
    count: 2,
    words: "串联并联",
  },
  {
    key: "select",
    no: "L2",
    tone: "gold",
    nameKey: "knowledge.el-lane-select",
    hintKey: "knowledge.el-lane-select-hint",
    en: "RESONANCE",
    count: 1,
    words: "LC 谐振回路",
  },
  {
    key: "rect",
    no: "L3",
    tone: "accent",
    nameKey: "knowledge.el-lane-rect",
    hintKey: "knowledge.el-lane-rect-hint",
    en: "RECTIFY",
    count: 3,
    words: "半波整流桥式整流滤波",
  },
  {
    key: "amp",
    no: "L4",
    tone: "green",
    nameKey: "knowledge.el-lane-amp",
    hintKey: "knowledge.el-lane-amp-hint",
    en: "AMPLIFY",
    count: 2,
    words: "共发射极放大振荡器",
  },
];

const CIRCUITS = [
  { lane: "connect", tone: "blue", name: "串联", desc: "电流处处相等，总电阻 R = R1 + R2 + …，总电压等于各分压之和。" },
  { lane: "connect", tone: "blue", name: "并联", desc: "电压相等，总电阻倒数 1/R = 1/R1 + 1/R2 + …，总电流等于各支路电流之和。" },
  { lane: "select", tone: "gold", name: "LC 谐振回路", desc: "电感与电容组成，谐振频率 f = 1/(2π√(LC))，用于选频与滤波。" },
  { lane: "rect", tone: "accent", name: "半波整流", desc: "单只二极管，只通过正半周，输出脉动直流。" },
  { lane: "rect", tone: "accent", name: "桥式整流", desc: "四只二极管组成电桥，正负半周都利用，输出更平滑。" },
  { lane: "rect", tone: "accent", name: "滤波", desc: "电容滤波减小纹波，电感滤波平滑电流。" },
  { lane: "amp", tone: "green", name: "共发射极放大", desc: "最常用放大电路，输入输出反相，增益高。" },
  { lane: "amp", tone: "green", name: "振荡器", desc: "正反馈 + 选频网络，产生连续波，是发射机本振的核心。" },
];

const FORMULAS: {
  key: string;
  tone: string;
  name: string;
  tag: string;
  tagKey?: string;
  lines: [string, string][];
  text: string;
}[] = [
  {
    key: "ohm",
    tone: "blue",
    name: "欧姆定律",
    tag: "直流",
    tagKey: "knowledge.el-ftag-dc",
    lines: [["U = I × R", "knowledge.el-fnote-ohm"]],
    text: "U = I × R（电压 = 电流 × 电阻）。",
  },
  {
    key: "power",
    tone: "accent",
    name: "电功率",
    tag: "W",
    lines: [["P = U × I = I²R = U²/R", "knowledge.el-fnote-power"]],
    text: "P = U × I = I²R = U²/R，单位 W。",
  },
  {
    key: "series",
    tone: "blue",
    name: "串联电阻",
    tag: "R",
    lines: [["R = R1 + R2 + R3 + …", "knowledge.el-fnote-series"]],
    text: "R = R1 + R2 + R3 + …。",
  },
  {
    key: "parallel",
    tone: "blue",
    name: "并联电阻",
    tag: "R",
    lines: [
      ["1/R = 1/R1 + 1/R2 + …", "knowledge.el-fnote-parallel-1"],
      ["R = R1·R2/(R1+R2)", "knowledge.el-fnote-parallel-2"],
    ],
    text: "1/R = 1/R1 + 1/R2 + …（两电阻：R = R1·R2/(R1+R2)）。",
  },
  {
    key: "resonance",
    tone: "gold",
    name: "谐振频率",
    tag: "Hz",
    lines: [["f = 1 / (2π√(LC))", "knowledge.el-fnote-resonance"]],
    text: "f = 1 / (2π√(LC))，f 单位 Hz、L 单位 H、C 单位 F。",
  },
  {
    key: "rc",
    tone: "green",
    name: "RC 时间常数",
    tag: "s",
    lines: [["τ = R × C", "knowledge.el-fnote-rc"]],
    text: "τ = R × C，单位 s，决定充放电快慢。",
  },
  {
    key: "wavelength",
    tone: "gold",
    name: "波长与频率",
    tag: "λ",
    lines: [["λ = c / f", "knowledge.el-fnote-wavelength"]],
    text: "λ = c / f，c = 3×10⁸ m/s。",
  },
  {
    key: "db",
    tone: "accent",
    name: "dB 换算",
    tag: "dB",
    lines: [
      ["dB = 10·lg(P₂/P₁)", "knowledge.el-fnote-db-1"],
      ["dB = 20·lg(U₂/U₁)", "knowledge.el-fnote-db-2"],
    ],
    text: "功率增益 dB = 10·lg(P₂/P₁)；电压增益 dB = 20·lg(U₂/U₁)。",
  },
];

const RULES = [
  { no: "01", titleKey: "knowledge.el-rule-pick-title", bodyKey: "knowledge.el-rule-pick-body" },
  { no: "02", titleKey: "knowledge.el-rule-options-title", bodyKey: "knowledge.el-rule-options-body" },
  { no: "03", titleKey: "knowledge.el-rule-judge-title", bodyKey: "knowledge.el-rule-judge-body" },
  { no: "04", titleKey: "knowledge.el-rule-count-title", bodyKey: "knowledge.el-rule-count-body" },
];

const STATES = [
  {
    no: "01",
    tone: "muted",
    titleKey: "knowledge.el-state-idle-title",
    bodyKey: "knowledge.el-state-idle-body",
  },
  {
    no: "02",
    tone: "green",
    titleKey: "exam.correct-summary",
    bodyKey: "knowledge.el-state-right-body",
  },
  {
    no: "03",
    tone: "red",
    titleKey: "learning.wrong",
    bodyKey: "knowledge.el-state-wrong-body",
  },
];

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PANELS = ["#md-el-quiz", "#md-el-circuits", "#md-el-formulas"];
const PLACEHOLDERS = [576, 528, 592];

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
  "ProvenanceNote",
  "示例抽题",
  "COMPONENTS",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.el-count-parts", 10),
    uiCount(locale, "knowledge.el-count-circuits", 8),
    uiCount(locale, "knowledge.dcm-formula-count", 8),
    uiCount(locale, "knowledge.wspr-segment-count", 62),
  ].join(" · ");
}

function readoutSubs(locale: Locale): string[] {
  return [
    uiCountF(locale, "knowledge.el-readout-parts-sub", 10, ["3", "4", "3"]),
    uiCountF(locale, "knowledge.el-readout-circuits-sub", 4, ["4"]),
    ui(locale, "knowledge.el-readout-formulas-sub"),
    uiCountF(locale, "knowledge.el-readout-quiz-sub", 10, ["10"]),
  ];
}

function ruleBody(locale: Locale, key: string): string {
  if (key === "knowledge.el-rule-pick-body") {
    return uiCountF(locale, key, 10, ["10"]);
  }
  return ui(locale, key);
}

async function openElectronics(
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
  await page.goto("/electronics");
  await expect(page.locator(".md-el-page")).toBeVisible();
  await expect(page.locator("#md-el-parts .md-el-part").first()).toBeVisible();
  await expect(page.locator(".md-el-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator("#md-el-parts .md-el-part-name").first().textContent(), {
        message: `${locale} 元件名译文`,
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.electronics-basics") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.el-kicker"));
  await expect(page.locator(".md-el-title-en")).toHaveText(ui(locale, "knowledge.el-title-en"));
  await expect(page.locator(".md-el-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.common-components-basic-circuits"),
  );
  await expect(page.locator(".md-el-intro")).toHaveText(ui(locale, "knowledge.el-intro"));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    "01" + ui(locale, "knowledge.el-readpath-parts"),
    "02" + ui(locale, "knowledge.el-readpath-symbols"),
    "03" + ui(locale, "knowledge.el-readpath-circuits"),
    "04" + ui(locale, "knowledge.el-readpath-formulas"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "green", "gold"]);

  // 符号墙：4 × 3 格，十枚通用符号 + 一格图例；语义名由元件名与数量派生。
  const wall = page.locator(".md-el-wall");
  await expect(wall).toHaveAttribute("role", "img");
  const wallNames = COMPONENTS.map((c) => body(locale, c.name)).join(
    ui(locale, "knowledge.qcode-alias-sep"),
  );
  await expect(wall).toHaveAttribute(
    "aria-label",
    uiCountF(locale, "knowledge.el-wall-aria", 10, ["10", wallNames]),
  );
  await expect(wall.locator(".md-el-wall-head span")).toHaveText([
    ui(locale, "knowledge.el-wall-title"),
    uiCount(locale, "knowledge.el-wall-symbols", 10),
  ]);
  const grid = wall.locator(".md-el-wall-grid");
  await expect(grid).toHaveAttribute("aria-hidden", "true");
  const cells = grid.locator(".md-el-wall-cell");
  await expect(cells).toHaveCount(10);
  await expect(grid.locator(".md-el-wall-note")).toHaveText(ui(locale, "knowledge.el-wall-note"));
  expect(await grid.locator(".md-el-wall-note").textContent()).toBe(
    ui(locale, "knowledge.el-wall-note"),
  );
  await expect(cells.locator("i")).toHaveText(COMPONENTS.map((c) => body(locale, c.name)));
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    COMPONENTS.map((c) => c.tone),
  );
  const wallSymbols = cells.locator("svg.md-el-sym");
  await expect(wallSymbols).toHaveCount(10);
  await expect(cells.locator("svg.md-el-sym[aria-hidden='true']")).toHaveCount(10);
  expect(
    await wallSymbols.evaluateAll((els) => els.map((el) => el.getAttribute("viewBox"))),
  ).toEqual(Array(10).fill("0 0 64 40"));
  for (const tone of ["blue", "accent", "gold"]) {
    await expect(wall.locator(`.md-el-wall-cell[data-tone='${tone}']`)).toHaveCount(
      COMPONENTS.filter((c) => c.tone === tone).length,
    );
  }
  await expect(page.locator(".md-el-side-note")).toHaveText(ui(locale, "knowledge.el-side-note"));
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAccessibleName(ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText(["10", "8", "8", "1"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.el-readout-parts"),
    ui(locale, "knowledge.el-readout-circuits"),
    ui(locale, "knowledge.el-readout-formulas"),
    ui(locale, "knowledge.el-readout-quiz"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(
    await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "green", "gold", "accent"]);
}

async function expectPartsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-el-parts");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.el-parts-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.el-parts-meta", 10, ["10", "3"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  const groups = panel.locator(".md-el-group");
  await expect(groups).toHaveCount(3);
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    GROUPS.map((g) => g.tone),
  );
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-size")))).toEqual(
    GROUPS.map((g) => String(g.count)),
  );
  await expect(panel.locator(".md-el-group-name")).toHaveText(
    GROUPS.map((g) => ui(locale, g.nameKey)),
  );
  await expect(panel.locator(".md-el-group-en")).toHaveText(GROUPS.map((g) => g.en));
  await expect(panel.locator(".md-el-group-count")).toHaveText(
    GROUPS.map((g) => uiCount(locale, "knowledge.el-group-count", g.count)),
  );
  await expect(panel.locator(".md-el-group-hint")).toHaveText(
    GROUPS.map((g) => ui(locale, g.hintKey)),
  );
  await expect(groups.locator(".md-el-parts li")).toHaveCount(
    COMPONENTS.length,
  );
  for (const [index, group] of GROUPS.entries()) {
    await expect(groups.nth(index).locator(".md-el-part")).toHaveCount(group.count);
  }
  const cards = panel.locator(".md-el-part");
  await expect(cards).toHaveCount(10);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    COMPONENTS.map((c) => c.tone),
  );
  await expect(panel.locator(".md-el-part-no")).toHaveText(
    COMPONENTS.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-el-part-name")).toHaveText(
    COMPONENTS.map((c) => body(locale, c.name)),
  );
  await expect(panel.locator(".md-el-part-unit")).toHaveText(
    COMPONENTS.map((c) => body(locale, c.unit)),
  );
  await expect(panel.locator(".md-el-part-desc")).toHaveText(
    COMPONENTS.map((c) => body(locale, c.desc)),
  );
  const symbols = panel.locator(".md-el-part-sym svg.md-el-sym");
  await expect(symbols).toHaveCount(10);
  await expect(panel.locator(".md-el-part-sym svg[aria-hidden='true']")).toHaveCount(10);
  expect(await symbols.evaluateAll((els) => els.map((el) => el.getAttribute("viewBox")))).toEqual(
    Array(10).fill("0 0 64 40"),
  );
}

async function expectQuizPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-el-quiz");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.el-quiz-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(ui(locale, "knowledge.el-quiz-meta"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const card = panel.locator(".md-el-quiz");
  await expect(card.locator(".md-el-quiz-kicker")).toHaveText(ui(locale, "knowledge.el-quiz-kicker"));
  await expect(card.locator(".md-el-prompt-label")).toHaveText(
    ui(locale, "knowledge.which-component-matches-this"),
  );
  const promptText = (await card.locator(".md-el-prompt-text").textContent())!.trim();
  expect(
    COMPONENTS.findIndex((c) => body(locale, c.unit) === promptText),
    `题面应取自某条元件的符号 / 单位串：${promptText}`,
  ).toBeGreaterThanOrEqual(0);
  const nameByOption = COMPONENTS.map((c) => body(locale, c.name));

  const options = card.locator(".md-el-opts .md-quiz-opt");
  await expect(options).toHaveCount(4);
  expect(await options.evaluateAll((els) => els.map((el) => el.getAttribute("data-state")))).toEqual(
    ["idle", "idle", "idle", "idle"],
  );
  const optionTexts = (await options.allTextContents()).map((text) => text.trim());
  expect(new Set(optionTexts).size, "四个选项互不相同").toBe(4);
  for (const text of optionTexts) expect(nameByOption).toContain(text);
  // 无 A–D 字母键（题干里的 C 是电容符号，字母键会与元件符号混淆）。
  await expect(card.locator(".md-quiz-key")).toHaveCount(0);

  const feedback = card.locator(".md-drill-feedback");
  await expect(feedback).toHaveAttribute("role", "status");
  await expect(feedback).toHaveText(ui(locale, "knowledge.el-quiz-feedback-idle"));
  await expect(card.locator(".md-el-counts b")).toHaveText(["0", "0"]);
  await expect(
    card.getByRole("button", { name: ui(locale, "exam.next"), exact: true }),
  ).toBeEnabled();

  // 右栏口径与三态。
  const rules = panel.locator(".md-el-rules");
  await expect(rules.locator(".md-el-side-head span")).toHaveText([
    ui(locale, "knowledge.el-rules-head"),
    uiCount(locale, "knowledge.el-quiz-sources", 10),
  ]);
  await expect(rules.locator(".md-el-rule")).toHaveCount(4);
  await expect(rules.locator(".md-el-rule-key")).toHaveText(RULES.map((r) => r.no));
  await expect(rules.locator(".md-el-rule b")).toHaveText(RULES.map((r) => ui(locale, r.titleKey)));
  await expect(rules.locator(".md-el-rule p")).toHaveText(
    RULES.map((r) => ruleBody(locale, r.bodyKey)),
  );

  const states = panel.locator(".md-el-states");
  await expect(states.locator(".md-el-side-head span")).toHaveText([
    ui(locale, "knowledge.el-states-head"),
    ui(locale, "knowledge.el-states-key"),
  ]);
  await expect(states.locator(".md-el-state")).toHaveCount(3);
  expect(
    await states.locator(".md-el-state").evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-tone")),
    ),
  ).toEqual(STATES.map((s) => s.tone));
  await expect(states.locator(".md-el-state-no")).toHaveText(STATES.map((s) => s.no));
  await expect(states.locator(".md-el-state-main b")).toHaveText(
    STATES.map((s) => ui(locale, s.titleKey)),
  );
  await expect(states.locator(".md-el-state-main p")).toHaveText(
    STATES.map((s) => ui(locale, s.bodyKey)),
  );

  // 题源：十枚真实元件名，按组着色。
  const pool = card.locator(".md-el-pool");
  await expect(pool.locator(".md-el-pool-head span")).toHaveText([
    ui(locale, "knowledge.el-pool-title"),
    uiCount(locale, "knowledge.el-pool-count", 10),
  ]);
  const chips = pool.locator(".md-el-pool-chips span");
  await expect(chips).toHaveCount(10);
  await expect(chips).toHaveText(COMPONENTS.map((c) => body(locale, c.name)));
  expect(await chips.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    COMPONENTS.map((c) => c.tone),
  );
  await expect(pool.locator(".md-el-pool-note")).toHaveText(
    uiCountF(locale, "knowledge.el-pool-note", 10, ["10"]),
  );
}

async function expectCircuitsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-el-circuits");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.el-circuits-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.el-circuits-meta", 8, ["8", "4"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  const lanes = panel.locator(".md-el-lane");
  await expect(lanes).toHaveCount(4);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    LANES.map((lane) => lane.tone),
  );
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-size")))).toEqual(
    LANES.map((lane) => String(lane.count)),
  );
  await expect(panel.locator(".md-el-lane-no")).toHaveText(LANES.map((lane) => lane.no));
  await expect(panel.locator(".md-el-lane-name")).toHaveText(
    LANES.map((lane) => ui(locale, lane.nameKey)),
  );
  await expect(panel.locator(".md-el-lane-en")).toHaveText(LANES.map((lane) => lane.en));
  await expect(panel.locator(".md-el-lane-count")).toHaveText(
    LANES.map((lane) => uiCount(locale, "knowledge.el-lane-count", lane.count)),
  );
  await expect(panel.locator(".md-el-lane-hint")).toHaveText(
    LANES.map((lane) => ui(locale, lane.hintKey)),
  );
  for (const [index, lane] of LANES.entries()) {
    await expect(lanes.nth(index).locator(".md-el-circuit")).toHaveCount(lane.count);
  }
  const cards = panel.locator(".md-el-circuit");
  await expect(cards).toHaveCount(8);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    CIRCUITS.map((c) => c.tone),
  );
  await expect(panel.locator(".md-el-circuit-no")).toHaveText(
    CIRCUITS.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-el-circuit-name")).toHaveText(
    CIRCUITS.map((c) => body(locale, c.name)),
  );
  await expect(panel.locator(".md-el-circuit p")).toHaveText(
    CIRCUITS.map((c) => body(locale, c.desc)),
  );
}

async function expectFormulasPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-el-formulas");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.el-formulas-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.el-formulas-meta", 8, ["8"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  const cards = panel.locator(".md-el-formula");
  await expect(cards).toHaveCount(8);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FORMULAS.map((f) => f.tone),
  );
  await expect(panel.locator(".md-el-formula-no")).toHaveText(
    FORMULAS.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-el-formula-name")).toHaveText(
    FORMULAS.map((f) => body(locale, f.name)),
  );
  await expect(panel.locator(".md-el-formula-tag")).toHaveText(
    FORMULAS.map((f) => (f.tagKey ? ui(locale, f.tagKey) : f.tag)),
  );
  await expect(panel.locator(".md-el-expr-text")).toHaveText(
    FORMULAS.flatMap((f) => f.lines.map(([expr]) => expr)),
  );
  await expect(panel.locator(".md-el-expr-note")).toHaveText(
    FORMULAS.flatMap((f) => f.lines.map(([, key]) => ui(locale, key))),
  );
  await expect(panel.locator(".md-el-origin .md-mono")).toHaveText(
    Array(8).fill(ui(locale, "knowledge.el-origin-label")),
  );
  for (const [index, formula] of FORMULAS.entries()) {
    await expect(panel.locator(".md-el-origin").nth(index)).toContainText(body(locale, formula.text));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectPartsPanel(page, locale);
  await expectQuizPanel(page, locale);
  await expectCircuitsPanel(page, locale);
  await expectFormulasPanel(page, locale);
  const pageText = (await page.locator(".md-el-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风电子电路基础：页头符号墙、4 项读数、元件册、识别台、电路册与公式台", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openElectronics(page);
  await revealAll(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标与页尾说明。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator("#md-el-after")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-el-head-side").boundingBox())!.width)).toBe(340);

  // 四块面板共用 ModernPanel 样式：面板类名不与卡片 / 列表混用。
  const panelStyles = await page.evaluate(() =>
    ["#md-el-parts", "#md-el-quiz", "#md-el-circuits", "#md-el-formulas"].map((selector) => {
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
  expect(await page.locator("#md-el-quiz").getAttribute("class")).toContain("md-el-quiz-panel");
  expect(await page.locator("#md-el-circuits").getAttribute("class")).toContain(
    "md-el-circuits-panel",
  );
  expect(await page.locator("#md-el-formulas").getAttribute("class")).toContain(
    "md-el-formulas-panel",
  );
  expect(await page.locator("#md-el-quiz .md-el-quiz").getAttribute("class")).toBe("md-el-quiz");
  expect(await page.locator(".md-el-page h2").count()).toBe(4);
});

test("现代风电子电路基础：识别台四选一作答、判分、计数与下一题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openElectronics(page);
  await revealAll(page);
  const card = page.locator("#md-el-quiz .md-el-quiz");
  const options = card.locator(".md-el-opts .md-quiz-opt");
  const feedback = card.locator(".md-drill-feedback");
  const counts = card.locator(".md-el-counts b");
  const next = card.getByRole("button", { name: ui("zh", "exam.next"), exact: true });
  const names = COMPONENTS.map((c) => c.name);
  const answerOf = async () => {
    const prompt = (await card.locator(".md-el-prompt-text").textContent())!.trim();
    const index = COMPONENTS.findIndex((c) => c.unit === prompt);
    expect(index, `题面：${prompt}`).toBeGreaterThanOrEqual(0);
    return COMPONENTS[index].name;
  };

  // 答对：选中项转绿 + 显示「正确」，正确计数 +1，选项锁定，焦点移到下一题。
  let answer = await answerOf();
  let texts = (await options.allTextContents()).map((text) => text.trim());
  let rightIndex = texts.indexOf(answer);
  expect(rightIndex).toBeGreaterThanOrEqual(0);
  await options.nth(rightIndex).click();
  await expect(options.nth(rightIndex)).toHaveAttribute("data-state", "right");
  await expect(options.nth(rightIndex).locator(".md-drill-verdict")).toHaveText(
    ui("zh", "exam.correct-label"),
  );
  for (const index of [0, 1, 2, 3].filter((i) => i !== rightIndex)) {
    await expect(options.nth(index)).toHaveAttribute("data-state", "idle");
  }
  await expect(feedback).toHaveAttribute("data-state", "right");
  await expect(feedback).toContainText(ui("zh", "learning.correct"));
  await expect(feedback).toContainText(answer);
  for (const index of [0, 1, 2, 3]) await expect(options.nth(index)).toBeDisabled();
  await expect(counts).toHaveText(["1", "0"]);
  await expect(next).toBeFocused();

  // 下一题：回到未作答态，计数保留。
  await next.click();
  await expect(options).toHaveCount(4);
  expect(await options.evaluateAll((els) => els.map((el) => el.getAttribute("data-state")))).toEqual(
    ["idle", "idle", "idle", "idle"],
  );
  await expect(feedback).not.toHaveAttribute("data-state", "right");
  await expect(feedback).toHaveText(ui("zh", "knowledge.el-quiz-feedback-idle"));
  await expect(counts).toHaveText(["1", "0"]);
  for (const index of [0, 1, 2, 3]) await expect(options.nth(index)).toBeEnabled();

  // 答错：选中项转红，反馈行标出正确答案，错误计数 +1。
  answer = await answerOf();
  texts = (await options.allTextContents()).map((text) => text.trim());
  const wrongIndex = texts.findIndex((text) => text !== answer);
  expect(wrongIndex).toBeGreaterThanOrEqual(0);
  await options.nth(wrongIndex).click();
  await expect(options.nth(wrongIndex)).toHaveAttribute("data-state", "wrong");
  await expect(feedback).toHaveAttribute("data-state", "wrong");
  await expect(feedback).toHaveText(`${ui("zh", "exam.correct-answer-prefix")}${answer}`);
  await expect(counts).toHaveText(["1", "1"]);
  await expect(card.locator(".md-drill-verdict")).toHaveCount(0);
  for (const index of [0, 1, 2, 3]) await expect(options.nth(index)).toBeDisabled();
  // 选项都是真实元件名（无干扰项混入）。
  for (const text of texts) expect(names).toContain(text);
});

test("现代风电子电路基础：通用符号按 viewBox 比例锁盒居中，不横向拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openElectronics(page);
  await revealAll(page);
  const measure = () =>
    page.evaluate(() => {
      const info = (selector: string, scope?: string) => {
        const root = scope ? document.querySelector(scope)! : document;
        const svgs = Array.from(root.querySelectorAll(selector)) as SVGSVGElement[];
        return svgs.map((svg) => {
          const box = svg.getBoundingClientRect();
          const m = svg.getScreenCTM()!;
          const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
          return {
            w: box.width,
            h: box.height,
            vb,
            scale: [Math.abs(m.a), Math.abs(m.d)],
            preserve: svg.getAttribute("preserveAspectRatio"),
          };
        });
      };
      return { wall: info(".md-el-wall-cell .md-el-sym"), part: info(".md-el-part-sym .md-el-sym") };
    });
  for (const width of [1440, 1024, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const { wall, part } = await measure();
    expect(wall.length, `${width} 符号墙十枚`).toBe(10);
    expect(part.length, `${width} 元件册十枚`).toBe(10);
    for (const item of [...wall, ...part]) {
      expect(item.vb, `${width} viewBox`).toEqual([0, 0, 64, 40]);
      expect(item.preserve, `${width} 不强制拉伸`).not.toBe("none");
      expect(Math.abs(item.scale[0] - item.scale[1]), `${width} 横纵缩放一致`).toBeLessThan(0.02);
      expect(Math.abs(item.vb[2] - (item.vb[3] * item.w) / item.h), `${width} viewBox 比例`).toBeLessThan(
        0.6,
      );
    }
    for (const item of wall) {
      expect(item.w, `${width} 墙内符号宽度上限`).toBeLessThanOrEqual(44.8 + 0.5);
    }
    for (const item of part) {
      expect(item.w, `${width} 部件符号宽度上限`).toBeLessThanOrEqual(57.6 + 0.5);
    }
    for (const item of wall) {
      expect(item.h, `${width} 墙内符号高度`).toBeLessThanOrEqual(28.5);
      expect(item.h, `${width} 墙内符号高度下限`).toBeGreaterThan(20);
    }
    for (const item of part) {
      expect(item.h, `${width} 部件符号高度`).toBeLessThanOrEqual(36.5);
      expect(item.h, `${width} 部件符号高度下限`).toBeGreaterThan(26);
    }
    if (width >= 1024) {
      expect(wall[0].h, `${width} 墙内符号 28px`).toBeCloseTo(28, 0);
      expect(part[0].h, `${width} 部件符号 36px`).toBeCloseTo(36, 0);
    }
  }
});

test("现代风电子电路基础：原地切换语言时读数、面板与识别台同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openElectronics(page);
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expectHeadCopy(page, locale);
    await expectReadouts(page, locale);
    await expectPartsPanel(page, locale);
    await expectCircuitsPanel(page, locale);
    await expectFormulasPanel(page, locale);
    const panel = page.locator("#md-el-quiz");
    await expect(panel.locator(".md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.el-quiz-title"),
    );
    await expect(panel.locator(".md-el-prompt-label")).toHaveText(
      ui(locale, "knowledge.which-component-matches-this"),
    );
    await expect(panel.locator(".md-el-rules .md-el-rule b")).toHaveText(
      RULES.map((r) => ui(locale, r.titleKey)),
    );
    await expect(panel.locator(".md-el-pool-chips span")).toHaveText(
      COMPONENTS.map((c) => body(locale, c.name)),
    );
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

test("现代风电子电路基础：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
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
      ".md-el-page .md-page-head",
      "#md-el-parts .md-el-part",
      "#md-el-quiz .md-el-quiz",
      "#md-el-circuits .md-el-lane",
      "#md-el-formulas .md-el-formula",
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
            root.querySelectorAll<HTMLElement>(".md-el-page > [aria-hidden='true']"),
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
      link.href = "/electronics";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 元件册应与页头同步出现").toEqual([batches[0]]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `第 ${index} 个块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-el-formulas")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-el-quiz", "#md-el-circuits", "#md-el-formulas"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    heights.forEach((height, index) => {
      expect(
        height,
        `@ ${width} 第 ${index + 2} 块挂载后不应收缩`,
      ).toBeGreaterThanOrEqual(PLACEHOLDERS[index]);
    });
  }
});

/**
 * 受控随机序列：识别台一次抽题固定读 7 个随机数（正确项下标 1 + 3 个干扰项 + `shuffle_in_place` 3）。
 * 第 `answerIndex` 个元件作正确项，干扰项取其后连续 3 个；用于确定性地把十种题面都抽一遍。
 */
function scriptedDraw(answerIndex: number): number[] {
  const size = COMPONENTS.length;
  const at = (index: number) => (index + 0.5) / size;
  return [
    at(answerIndex),
    at((answerIndex + 1) % size),
    at((answerIndex + 2) % size),
    at((answerIndex + 3) % size),
    0,
    0,
    0,
  ];
}

for (const locale of LOCALES) {
  test(`现代风电子电路基础：${locale} 识别台 320px 十种题面与判定态选项不溢出`, async ({ page }) => {
    await page.addInitScript(() => {
      const holder = window as unknown as { __elRandomQueue?: number[] | null };
      const native = Math.random;
      Math.random = () =>
        holder.__elRandomQueue && holder.__elRandomQueue.length
          ? holder.__elRandomQueue.shift()!
          : native();
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openElectronics(page, { locale });
    await revealAll(page);
    await page.setViewportSize({ width: 320, height: 1000 });
    await settleFrames(page);

    const card = page.locator("#md-el-quiz .md-el-quiz");
    const options = card.locator(".md-el-opts .md-quiz-opt");
    const feedback = card.locator(".md-drill-feedback");
    const next = card.getByRole("button", { name: ui(locale, "exam.next"), exact: true });
    const optionOverflow = async () =>
      (
        await options.evaluateAll((els) =>
          els.map((el) => ({ text: el.textContent ?? "", over: el.scrollWidth - el.clientWidth })),
        )
      ).filter((item) => item.over > 1);

    const seen = new Set<number>();
    const checkCurrent = async () => {
      const prompt = (await card.locator(".md-el-prompt-text").textContent())!.trim();
      const index = COMPONENTS.findIndex((c) => body(locale, c.unit) === prompt);
      expect(index, `题面：${prompt}`).toBeGreaterThanOrEqual(0);
      seen.add(index);
      expect(await optionOverflow(), `${locale} 未作答选项溢出：${prompt}`).toEqual([]);

      const answer = body(locale, COMPONENTS[index].name);
      const texts = (await options.allTextContents()).map((text) => text.trim());
      const position = texts.indexOf(answer);
      expect(position, `选项里没有正确答案：${answer}`).toBeGreaterThanOrEqual(0);
      const option = options.nth(position);
      await option.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await settleFrames(page);
      await option.click();
      await expect(option).toHaveAttribute("data-state", "right");
      await expect(card.locator(".md-drill-verdict")).toHaveText(ui(locale, "exam.correct-label"));
      await expect(feedback).toHaveAttribute("data-state", "right");
      expect(await optionOverflow(), `${locale} 判定态选项溢出：${prompt}`).toEqual([]);
      await expect(next).toBeFocused();
    };

    // 初始题随机抽，随后九次用受控序列把其余元件逐一抽成正确项。
    await checkCurrent();
    for (let index = 0; index < COMPONENTS.length; index++) {
      await page.evaluate((queue) => {
        (window as unknown as { __elRandomQueue?: number[] | null }).__elRandomQueue = queue;
      }, scriptedDraw(index));
      await page.keyboard.press("Enter");
      await expect
        .poll(async () => (await card.locator(".md-el-prompt-text").textContent())?.trim())
        .toBe(body(locale, COMPONENTS[index].unit));
      await page.evaluate(() => {
        (window as unknown as { __elRandomQueue?: number[] | null }).__elRandomQueue = null;
      });
      await checkCurrent();
    }
    expect(seen.size, `${locale} 覆盖全部元件题面`).toBe(COMPONENTS.length);
  });
}

for (const locale of LOCALES) {
  test(`现代风电子电路基础：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openElectronics(page, { locale });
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
          ".md-el-intro",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-readout-band .md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-el-wall-head span",
          ".md-el-wall-cell i",
          ".md-el-wall-note",
          ".md-el-side-note",
          ".md-el-group-name",
          ".md-el-group-en",
          ".md-el-group-count",
          ".md-el-group-hint",
          ".md-el-part-no",
          ".md-el-part-name",
          ".md-el-part-unit",
          ".md-el-part-desc",
          ".md-el-quiz-kicker",
          ".md-el-prompt-label",
          ".md-el-prompt-text",
          ".md-el-opts .md-quiz-opt",
          ".md-drill-feedback",
          ".md-el-counts span",
          ".md-el-pool-head span",
          ".md-el-pool-chips span",
          ".md-el-pool-note",
          ".md-el-side-head span",
          ".md-el-rule-key",
          ".md-el-rule b",
          ".md-el-rule p",
          ".md-el-state-no",
          ".md-el-state-main b",
          ".md-el-state-main p",
          ".md-el-lane-no",
          ".md-el-lane-name",
          ".md-el-lane-en",
          ".md-el-lane-count",
          ".md-el-lane-hint",
          ".md-el-circuit-no",
          ".md-el-circuit-name",
          ".md-el-circuit p",
          ".md-el-formula-no",
          ".md-el-formula-name",
          ".md-el-formula-tag",
          ".md-el-expr-text",
          ".md-el-expr-note",
          ".md-el-origin",
          ".md-el-origin .md-mono",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band [role='listitem'], .md-el-wall-head, .md-el-wall-cell, .md-el-group-head, .md-el-part-top, .md-el-quiz-head, .md-el-prompt, .md-el-opts .md-quiz-opt, .md-el-quiz-foot, .md-el-counts, .md-el-pool-head, .md-el-side-head, .md-el-rule, .md-el-state, .md-el-lane-head, .md-el-circuit-top, .md-el-formula-top, .md-el-expr-line, .md-el-origin, .md-panel-head",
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
        const syms = Array.from(document.querySelectorAll(".md-el-sym")) as SVGSVGElement[];
        const symInfo = syms.map((svg) => {
          const box = svg.getBoundingClientRect();
          const m = svg.getScreenCTM()!;
          return {
            w: box.width,
            h: box.height,
            vb: svg.getAttribute("viewBox")!.split(" ").map(Number),
            scale: [Math.abs(m.a), Math.abs(m.d)],
          };
        });
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-el-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-el-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-el-count");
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
          wallCols: cols(".md-el-wall-grid"),
          partsSmallCols: cols(".md-el-group[data-size='3'] .md-el-parts"),
          partsLargeCols: cols(".md-el-group[data-size='4'] .md-el-parts"),
          quizCols: cols(".md-el-quiz-grid"),
          sideDisplay: cs(".md-el-side").display,
          sideCols: cs(".md-el-side").gridTemplateColumns.split(" ").length,
          optsCols: cols(".md-el-opts"),
          lanesDisplay: cs(".md-el-lanes").display,
          lanesCols: cs(".md-el-lanes").gridTemplateColumns.split(" ").length,
          lane3Cols: cols(".md-el-lane[data-size='3'] .md-el-lane-cards"),
          lane2Cols: cols(".md-el-lane[data-size='2'] .md-el-lane-cards"),
          lane1Cols: cols(".md-el-lane[data-size='1'] .md-el-lane-cards"),
          formulasCols: cols(".md-el-formulas"),
          symbols: symInfo,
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
        expect(layout.sideW, tag).toBeCloseTo(340, 0);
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
      expect(layout.wallCols, `${tag} 符号墙四列`).toBe(4);
      expect(layout.partsSmallCols, `${tag} 三件组列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.partsLargeCols, `${tag} 四件组列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 2 : 1,
      );
      expect(layout.quizCols, `${tag} 识别台分栏`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.sideDisplay, `${tag} 口径与三态`).toBe(width >= 1024 ? "flex" : "grid");
      if (width < 1024) {
        expect(layout.sideCols, `${tag} 口径与三态列数`).toBe(width >= 900 ? 2 : 1);
      }
      expect(layout.optsCols, `${tag} 选项列数`).toBe(width >= 640 ? 2 : 1);
      expect(layout.lanesDisplay, `${tag} 电路泳道`).toBe(width >= 1024 ? "flex" : "grid");
      if (width < 1024) {
        expect(layout.lanesCols, `${tag} 电路泳道列数`).toBe(width >= 720 ? 2 : 1);
      }
      expect(layout.lane3Cols, `${tag} 三单元泳道卡列数`).toBe(width >= 1024 ? 3 : 1);
      expect(layout.lane2Cols, `${tag} 两单元泳道卡列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.lane1Cols, `${tag} 单元泳道卡列数`).toBe(1);
      expect(layout.formulasCols, `${tag} 公式列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.symbols.length, `${tag} 符号总数`).toBe(20);
      for (const symbol of layout.symbols) {
        expect(symbol.vb, `${tag} 符号 viewBox`).toEqual([0, 0, 64, 40]);
        expect(Math.abs(symbol.scale[0] - symbol.scale[1]), `${tag} 符号不拉伸`).toBeLessThan(
          0.02,
        );
        expect(
          Math.abs(symbol.vb[2] - (symbol.vb[3] * symbol.w) / symbol.h),
          `${tag} 符号比例锁定`,
        ).toBeLessThan(0.6);
      }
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
  test(`现代风电子电路基础：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openElectronics(page, { theme, locale });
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

test("像素风电子电路基础：保留旧版元件表、识别与电路公式速查", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/electronics");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.electronics-basics") }),
  ).toBeVisible();
  await expect(page.locator(".md-el-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常见电子元件");
  expect(mainText).toContain("元件识别");
  expect(mainText).toContain("基本电路单元");
  expect(mainText).toContain("关键公式");
  expect(mainText).toContain("电阻");
  expect(mainText).toContain("限制电流、分压、限流，阻值用色环或数码表示。");
  expect(mainText).toContain("共发射极放大");
  expect(mainText).toContain("f = 1 / (2π√(LC))");
});
