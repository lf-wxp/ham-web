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
 * 现代风卫星通联操作（`/sat-operation`，S9 过境通联台 PASS QSO DECK）。
 *
 * 覆盖：页头（5 组派生计数 / 导语 / 四拍读法 / 范围说明 / 360px 过境窗：AOS→TCA→LOS
 * 弧线 + 4 段相位条）/ 航前条（唯一外链 `/satellites`）/ 5 项读数 / 01 六拍（相位条 +
 * 6 张步骤卡）/ 02 倒置镜像台（镜像条 + 2 模式卡 + 3 规则卡）/ 03 多普勒方向屏 +
 * 4 张要点卡 / 04 通联礼仪 2 × 2；三语原地切换；三语 × 多档宽度零溢出、图示按尺寸重绘；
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

function entryText(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return value;
  return count === 1 ? (value.one ?? value.other) : value.other;
}

function uiCount(locale: Locale, key: string, count: number): string {
  return fill(entryText(locale, key, count), [String(count)]);
}

function countUnit(locale: Locale, key: string, count: number): string {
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

/** 摘词：含汉字的走三语词条，纯代码 / 数字按原样显示。 */
type Chip = { zh: string; key?: string };

function chipText(locale: Locale, chip: Chip): string {
  return chip.key ? ui(locale, chip.key) : chip.zh;
}

const PHASES = [
  { range: "01", key: "knowledge.so-phase-pre", short: "PRE", en: "PRE-FLIGHT", tone: "time" },
  { range: "02–03", key: "knowledge.so-phase-aos", short: "AOS", en: "AOS", tone: "rx" },
  { range: "04–05", key: "contest.analysis-qsos", short: "TCA", en: "TCA", tone: "tx" },
  { range: "06", key: "knowledge.cw-phase-close-title", short: "LOS", en: "LOS", tone: "ok" },
] as const;

/** 与 core `SAT_STEP_META` / `FM_STEPS` 同序的 6 拍步骤。 */
const STEPS = [
  {
    no: "01",
    phase: 0,
    stepShort: "PRE",
    title: "1. 查过境",
    desc: "先在「业余卫星」页查下次过境时间与最大仰角，提前 5 分钟到场准备。",
    chips: [
      { zh: "过境时间", key: "knowledge.so-k-pass-time" },
      { zh: "最大仰角", key: "radio.max-elevation" },
      { zh: "提前 5 分钟", key: "knowledge.so-k-early" },
    ] as Chip[],
  },
  {
    no: "02",
    phase: 1,
    stepShort: "AOS",
    title: "2. 守听下行",
    desc: "把电台调在下行频率守听，确认卫星已过境、转发器有人使用。",
    chips: [
      { zh: "下行频率", key: "knowledge.so-k-downlink-freq" },
      { zh: "守听", key: "knowledge.so-k-listen" },
      { zh: "确认有人使用", key: "knowledge.so-k-in-use" },
    ] as Chip[],
  },
  {
    no: "03",
    phase: 1,
    stepShort: "AOS",
    title: "3. 设上行亚音",
    desc: "FM 卫星上行需亚音：多数 67.0 Hz；SO-50 需先发 74.4 Hz 激活、再转 67.0 Hz。",
    chips: [{ zh: "67.0 Hz" }, { zh: "SO-50" }, { zh: "74.4 Hz" }] as Chip[],
  },
  {
    no: "04",
    phase: 2,
    stepShort: "PASS",
    title: "4. 报呼号",
    desc: "趁空隙只报自己的呼号（如「BG1ABC」），等待别人点你。",
    chips: [
      { zh: "只报呼号", key: "knowledge.so-k-callsign-only" },
      { zh: "BG1ABC" },
      { zh: "等别人点你", key: "knowledge.so-k-wait" },
    ] as Chip[],
  },
  {
    no: "05",
    phase: 2,
    stepShort: "PASS",
    title: "5. 交换报告",
    desc: "报信号报告（59）与 Maidenhead 网格坐标，确认对方收到。",
    chips: [
      { zh: "59" },
      { zh: "Maidenhead" },
      { zh: "确认收到", key: "knowledge.so-k-confirm" },
    ] as Chip[],
  },
  {
    no: "06",
    phase: 3,
    stepShort: "LOS",
    title: "6. 结束让台",
    desc: "通联务必简短，结束报 73 并让出信道给其他人。",
    chips: [
      { zh: "简短", key: "knowledge.so-k-brief" },
      { zh: "73" },
      { zh: "让出信道", key: "knowledge.so-k-yield" },
    ] as Chip[],
  },
] as const;

/** 与 core `SAT_INVERT_META` / `INVERT_RULES` 同序的 5 条倒置规则（2 模式 + 3 规则）。 */
const MODES = [
  {
    tag: "V/u",
    up: "VHF",
    down: "UHF",
    term: "模式 V/u",
    desc: "上行 VHF、下行 UHF（如 FO-29）：上行 USB、下行 LSB。",
    chips: [
      { zh: "VHF · 上行", key: "knowledge.so-k-vhf-up" },
      { zh: "UHF · 下行", key: "knowledge.so-k-uhf-down" },
      { zh: "FO-29" },
    ] as Chip[],
  },
  {
    tag: "U/v",
    up: "UHF",
    down: "VHF",
    term: "模式 U/v",
    desc: "上行 UHF、下行 VHF（如 AO-73）：上行 USB、下行 LSB。",
    chips: [
      { zh: "UHF · 上行", key: "knowledge.so-k-uhf-up" },
      { zh: "VHF · 下行", key: "knowledge.so-k-vhf-down" },
      { zh: "AO-73" },
    ] as Chip[],
  },
] as const;

const RULES = [
  {
    no: "03",
    glyph: "sideband",
    term: "边带倒置",
    desc: "线性转发器固定「上行 USB → 下行 LSB」，收发边带相反；记不住就用 CW 最省心。",
    chips: [
      { zh: "USB → LSB" },
      { zh: "收发边带相反", key: "knowledge.so-k-opposite-sideband" },
      { zh: "CW 最省心", key: "knowledge.so-k-cw" },
    ] as Chip[],
  },
  {
    no: "04",
    glyph: "frequency",
    term: "频率倒置",
    desc: "倒置转发器：上行频率高的一端对应下行频率低的一端，调谐方向相反。",
    chips: [
      { zh: "高 ↔ 低", key: "knowledge.so-k-high-low" },
      { zh: "调谐方向相反", key: "knowledge.so-k-tuning-reverse" },
    ] as Chip[],
  },
  {
    no: "05",
    glyph: "loop",
    term: "透明管道",
    desc: "线性转发器是透明转发，你的上行会立刻从下行转发出来，能听到自己。",
    chips: [
      { zh: "透明转发", key: "knowledge.so-k-transparent" },
      { zh: "听到自己", key: "knowledge.so-k-hear-self" },
    ] as Chip[],
  },
] as const;

/** 与 core `SAT_DOPPLER_META` / `DOPPLER_TIPS` 同序的 4 条多普勒要点。 */
const DOPPLER = [
  {
    no: "01",
    station: "AOS",
    dir: "↑",
    tone: "tx",
    titleKey: "knowledge.so-dop-1-title",
    desc: "过境接近（AOS）时卫星靠近，接收到的下行频率偏高，需把接收频率向上微调（约 +3～5 kHz）。",
    chips: [
      { zh: "下行偏高", key: "knowledge.so-k-high" },
      { zh: "向上微调", key: "knowledge.so-k-tune-up" },
      { zh: "+3～5 kHz" },
    ] as Chip[],
  },
  {
    no: "02",
    station: "TCA",
    dir: "0",
    tone: "time",
    titleKey: "knowledge.so-dop-2-title",
    desc: "过境最高点（TCA）多普勒归零，使用标称频率。",
    chips: [
      { zh: "归零", key: "knowledge.so-k-zero" },
      { zh: "标称频率", key: "knowledge.so-k-nominal" },
    ] as Chip[],
  },
  {
    no: "03",
    station: "LOS",
    dir: "↓",
    tone: "rx",
    titleKey: "knowledge.so-dop-3-title",
    desc: "过境远离（LOS）时卫星远离，接收到的下行频率偏低，需把接收频率向下微调。",
    chips: [
      { zh: "下行偏低", key: "knowledge.so-k-low" },
      { zh: "向下微调", key: "knowledge.so-k-tune-down" },
    ] as Chip[],
  },
  {
    no: "04",
    station: "BOTH",
    dir: "⇄",
    tone: "mirror",
    titleKey: "knowledge.so-dop-4-title",
    desc: "补偿方向对上行与下行相反：跟踪下行时按上述方向调整，若固定下行于标称（调上行）则方向相反；FM 卫星只需 ±3～5 kHz，线性转发器需全程跟踪上下行。",
    chips: [
      { zh: "FM ±3～5 kHz" },
      { zh: "线性全程跟踪", key: "knowledge.so-k-linear-track" },
      { zh: "方向相反", key: "knowledge.so-k-opposite-dir" },
    ] as Chip[],
  },
] as const;

/** 与 core `SAT_ETIQUETTE_META` / `SAT_ETIQUETTE` 同序的 4 条通联纪律。 */
const ETIQUETTE = [
  {
    no: "01",
    tone: "accent",
    glyph: "three",
    en: "THREE ITEMS",
    titleKey: "knowledge.so-eti-1-title",
    desc: "只报呼号、信号报告（59 / 599）与网格坐标，不做长篇闲聊。",
    chips: [
      { zh: "呼号", key: "log.callsign" },
      { zh: "59 / 599" },
      { zh: "网格坐标", key: "knowledge.so-k-grid" },
    ] as Chip[],
  },
  {
    no: "02",
    tone: "blue",
    glyph: "priority",
    en: "PRIORITY",
    titleKey: "knowledge.so-eti-2-title",
    desc: "多人抢用同一转发器时，让信号弱、仰角低（即将出窗）的台优先。",
    chips: [
      { zh: "信号弱", key: "knowledge.so-k-weak" },
      { zh: "仰角低", key: "knowledge.so-k-low-elev" },
      { zh: "即将出窗", key: "knowledge.so-k-leaving" },
    ] as Chip[],
  },
  {
    no: "03",
    tone: "green",
    glyph: "duplex",
    en: "FULL DUPLEX",
    titleKey: "knowledge.so-eti-3-title",
    desc: "尽量用能同时收发的电台（全双工），否则边发边收会漏听。",
    chips: [
      { zh: "同时收发", key: "knowledge.so-k-full-duplex" },
      { zh: "避免漏听", key: "knowledge.so-k-avoid-miss" },
    ] as Chip[],
  },
  {
    no: "04",
    tone: "gold",
    glyph: "yagi",
    en: "AIM & POLARITY",
    titleKey: "knowledge.so-eti-4-title",
    desc: "手持八木天线指向卫星，线性卫星需旋转天线匹配极化方向。",
    chips: [
      { zh: "八木指向", key: "knowledge.so-k-yagi" },
      { zh: "旋转天线", key: "knowledge.so-k-rotate" },
      { zh: "匹配极化", key: "knowledge.so-k-match-pol" },
    ] as Chip[],
  },
] as const;

const READOUT = [
  {
    value: 6,
    unitKey: "knowledge.dcm-step-count",
    unitCount: 6,
    labelKey: "knowledge.so-readout-steps",
    noteKey: "knowledge.so-readout-steps-sub",
    tone: "accent",
  },
  {
    value: 5,
    unitKey: "exam.formula-item-count",
    unitCount: 5,
    labelKey: "knowledge.so-readout-invert",
    noteKey: "knowledge.so-readout-invert-sub",
    tone: "violet",
  },
  {
    value: 4,
    unitKey: "exam.formula-item-count",
    unitCount: 4,
    labelKey: "knowledge.so-readout-doppler",
    noteKey: "knowledge.so-readout-doppler-sub",
    tone: "gold",
  },
  {
    value: 4,
    unitKey: "exam.formula-item-count",
    unitCount: 4,
    labelKey: "knowledge.so-readout-etiquette",
    noteKey: "knowledge.so-readout-etiquette-sub",
    tone: "green",
  },
  {
    value: 30,
    unitKey: "knowledge.wspr-segment-count",
    unitCount: 30,
    labelKey: "knowledge.so-readout-strings",
    noteKey: "",
    tone: "blue",
  },
] as const;

/** 30 段正文（6×2 + 5×2 + 4 + 4）：按页面实际呈现的文本（步骤名去掉序号前缀）。 */
const ALL_DISPLAY: Array<(locale: Locale) => string> = [
  ...STEPS.flatMap((s) => [
    (locale: Locale) => bodyText(locale, s.title),
    (locale: Locale) => body(locale, s.desc),
  ]),
  ...MODES.flatMap((m) => [
    (locale: Locale) => body(locale, m.term),
    (locale: Locale) => body(locale, m.desc),
  ]),
  ...RULES.flatMap((r) => [
    (locale: Locale) => body(locale, r.term),
    (locale: Locale) => body(locale, r.desc),
  ]),
  ...DOPPLER.map((d) => (locale: Locale) => body(locale, d.desc)),
  ...ETIQUETTE.map((e) => (locale: Locale) => body(locale, e.desc)),
];

function bodyText(locale: Locale, title: string): string {
  return body(locale, title).replace(/^\d+\.\s*/, "");
}

/** Deferred 占位（`44.5rem` / `36.5rem` / `22rem`，root 16px 下的高度，见 performance.md §2）。 */
const PLACEHOLDERS = [712, 584, 352];

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "LINK · /satellites",
  "译键",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-so-",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.dcm-step-count", 6),
    uiCount(locale, "exam.formula-item-count", 5),
    uiCount(locale, "exam.formula-item-count", 4),
    uiCount(locale, "exam.formula-item-count", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 30),
  ].join(" · ");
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

async function openSatOperation(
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
  await page.goto("/sat-operation");
  await expect(page.locator(".md-so-page")).toBeVisible();
  await expect(page.locator(".md-so-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-so-eti")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-so-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#md-so-steps",
    "#md-so-invert",
    "#md-so-doppler",
    "#md-so-eti",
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
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.satellite-operating") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.so-kicker"));
  await expect(page.locator(".md-so-title-en")).toHaveText(ui(locale, "knowledge.so-title-en"));
  await expect(page.locator(".md-so-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.the-complete-qso-procedure"),
  );
  await expect(page.locator(".md-so-intro")).toHaveText(ui(locale, "knowledge.so-intro"));
  await expect(page.locator(".md-so-bound-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(page.locator(".md-so-bound-text")).toHaveText(ui(locale, "knowledge.so-scope"));

  // 四拍读法索引：进场 → 捕获 → 通联 → 让台。
  const readpath = page.locator(".md-so-head-main .md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  const items = readpath.locator("[role='listitem']");
  await expect(items).toHaveCount(4);
  const expects = [
    ["01", "knowledge.so-phase-pre"],
    ["02", "knowledge.so-phase-aos"],
    ["03", "contest.analysis-qsos"],
    ["04", "knowledge.so-readpath-final"],
  ] as const;
  for (const [index, [no, key]] of expects.entries()) {
    await expect(items.nth(index).locator("b")).toHaveText(no);
    await expect(items.nth(index)).toContainText(ui(locale, key));
  }

  // 过境窗：AOS → TCA → LOS 弧线 + 4 段相位条。
  const pass = page.locator(".md-so-pass");
  await expect(pass.locator(".md-so-pass-head span")).toHaveText([
    ui(locale, "knowledge.so-pass-title"),
    ui(locale, "knowledge.dcm-fig-tag"),
  ]);
  const passSvg = pass.locator("svg.md-so-pass-svg");
  await expect(passSvg).toHaveCount(1);
  await expect(passSvg).toHaveAttribute("role", "img");
  await expect(passSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.so-pass-aria"));
  await expect(passSvg.locator("text")).toHaveCount(4);
  const phaseCells = pass.locator(".md-so-pass-phases [role='listitem']");
  await expect(phaseCells).toHaveCount(PHASES.length);
  await expect(pass.locator(".md-so-pass-phases")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.so-pass-phases-aria"),
  );
  for (const [index, phase] of PHASES.entries()) {
    const cell = phaseCells.nth(index);
    await expect(cell).toHaveAttribute("data-tone", phase.tone);
    await expect(cell.locator("b")).toHaveText(phase.range);
    await expect(cell.locator("i")).toHaveText(ui(locale, phase.key));
    await expect(cell.locator("em")).toHaveText(phase.short);
  }
  await expect(pass.locator(".md-so-pass-note")).toHaveText(ui(locale, "knowledge.so-pass-note"));

  // 航前条：唯一外链 `/satellites`。
  const preflight = page.locator(".md-so-preflight");
  await expect(preflight.locator(".md-so-preflight-label")).toHaveText("PRE-FLIGHT");
  const link = preflight.locator("a.md-so-preflight-link");
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/satellites");
  await expect(link).toHaveText(ui(locale, "knowledge.amateur-satellites"));
  await expect(preflight.locator(".md-so-preflight-text")).toContainText(
    ui(locale, "knowledge.first-go-to"),
  );
  await expect(preflight.locator(".md-so-preflight-text")).toContainText(
    ui(locale, "knowledge.to-look-up-pass"),
  );
  await expect(preflight.locator(".md-so-preflight-route")).toHaveText("/satellites →");
}

async function expectReadout(page: Page, locale: Locale) {
  const band = page.locator(".md-so-readout");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator(".md-so-readout-cell");
  await expect(cells).toHaveCount(READOUT.length);
  for (const [index, cell] of READOUT.entries()) {
    const node = cells.nth(index);
    await expect(node).toHaveAttribute("data-tone", cell.tone);
    await expect(node.locator(".md-so-readout-value b")).toHaveText(String(cell.value));
    await expect(node.locator(".md-so-readout-value span")).toHaveText(
      countUnit(locale, cell.unitKey, cell.unitCount),
    );
    await expect(node.locator(".md-so-readout-label")).toHaveText(ui(locale, cell.labelKey));
    if (cell.noteKey) {
      await expect(node.locator("i")).toHaveText(ui(locale, cell.noteKey));
    } else {
      await expect(node.locator("i")).toHaveText("12 + 10 + 4 + 4 = 30");
    }
  }
}

async function expectStepsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-so-steps");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.so-steps-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.so-steps-meta", 6),
  );
  await expect(panel.locator(".md-so-lead")).toHaveText(ui(locale, "knowledge.so-steps-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const bar = panel.locator(".md-so-phasebar");
  await expect(bar).toHaveAttribute("aria-label", ui(locale, "knowledge.so-phasebar-aria"));
  const barCells = bar.locator("[role='listitem']");
  await expect(barCells).toHaveCount(PHASES.length);
  for (const [index, phase] of PHASES.entries()) {
    const cell = barCells.nth(index);
    await expect(cell.locator("b")).toHaveText(phase.range);
    await expect(cell.locator("i")).toHaveText(ui(locale, phase.key));
    await expect(cell.locator("em")).toHaveText(phase.en);
  }

  const rail = panel.locator(".md-so-step-rail");
  await expect(rail).toHaveAttribute("role", "list");
  await expect(rail).toHaveAttribute("aria-label", ui(locale, "knowledge.so-steps-aria"));
  const cards = rail.locator(".md-so-step");
  await expect(cards).toHaveCount(STEPS.length);
  for (const [index, step] of STEPS.entries()) {
    const card = cards.nth(index);
    const phase = PHASES[step.phase];
    await expect(card).toHaveAttribute("data-tone", phase.tone);
    await expect(card).toHaveAttribute("data-no", step.no);
    await expect(card.locator(".md-so-step-ord")).toHaveText(step.no);
    await expect(card.locator(".md-so-step-phase")).toHaveText(
      `${ui(locale, phase.key)} · ${step.stepShort}`,
    );
    await expect(card.locator(".md-so-card-name")).toHaveText(bodyText(locale, step.title));
    await expect(card.locator("p")).toHaveText(body(locale, step.desc));
    await expect(card.locator(".md-so-ch")).toHaveText(
      step.chips.map((chip) => chipText(locale, chip)),
    );
  }
}

async function expectInvertPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-so-invert");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.so-invert-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.so-invert-meta", 5),
  );
  await expect(panel.locator(".md-so-lead")).toHaveText(ui(locale, "knowledge.so-invert-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const mirror = panel.locator(".md-so-mirror");
  await expect(mirror.locator(".md-so-mirror-head span")).toHaveText([
    ui(locale, "knowledge.so-mirror-title"),
    ui(locale, "knowledge.so-mirror-route"),
  ]);
  const mirrorSvg = mirror.locator("svg.md-so-mirror-svg");
  await expect(mirrorSvg).toHaveCount(1);
  await expect(mirrorSvg).toHaveAttribute("role", "img");
  await expect(mirrorSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.so-mirror-aria"));
  await expect(mirrorSvg.locator("text")).toHaveCount(8);
  await expect(mirror.locator(".md-so-mirror-legend")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.so-mirror-legend-aria"),
  );
  const legend = mirror.locator(".md-so-mirror-legend [role='listitem']");
  await expect(legend).toHaveText([
    ui(locale, "knowledge.so-mirror-legend-tx"),
    ui(locale, "knowledge.so-mirror-legend-mirror"),
    ui(locale, "knowledge.so-mirror-legend-rx"),
  ]);
  await expect(mirror.locator(".md-so-figure-note")).toHaveText(
    ui(locale, "knowledge.so-mirror-note"),
  );

  const modes = panel.locator(".md-so-mode");
  await expect(modes).toHaveCount(MODES.length);
  for (const [index, mode] of MODES.entries()) {
    const card = modes.nth(index);
    await expect(card).toHaveAttribute("data-tone", "tx");
    await expect(card.locator(".md-so-mode-tag")).toHaveText(mode.tag);
    await expect(card.locator(".md-so-no")).toHaveText(String(index + 1).padStart(2, "0"));
    await expect(card.locator(".md-so-card-name")).toHaveText(body(locale, mode.term));
    await expect(card.locator("p")).toHaveText(body(locale, mode.desc));
    const bands = card.locator(".md-so-band");
    await expect(bands).toHaveCount(2);
    await expect(bands.nth(0).locator("b")).toHaveText(mode.up);
    await expect(bands.nth(0).locator("i")).toHaveText(ui(locale, "radio.uplink"));
    await expect(bands.nth(0).locator("em")).toHaveText("USB");
    await expect(bands.nth(1).locator("b")).toHaveText(mode.down);
    await expect(bands.nth(1).locator("i")).toHaveText(ui(locale, "radio.downlink"));
    await expect(bands.nth(1).locator("em")).toHaveText("LSB");
    await expect(card.locator(".md-so-ch")).toHaveText(
      mode.chips.map((chip) => chipText(locale, chip)),
    );
  }

  const rules = panel.locator(".md-so-rule");
  await expect(rules).toHaveCount(RULES.length);
  for (const [index, rule] of RULES.entries()) {
    const card = rules.nth(index);
    await expect(card).toHaveAttribute("data-tone", "mirror");
    await expect(card.locator(".md-so-rule-no")).toHaveText(rule.no);
    const glyph = card.locator("svg.md-so-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 44 40");
    await expect(card.locator(".md-so-card-name")).toHaveText(body(locale, rule.term));
    await expect(card.locator("p")).toHaveText(body(locale, rule.desc));
    await expect(card.locator(".md-so-ch")).toHaveText(
      rule.chips.map((chip) => chipText(locale, chip)),
    );
  }
}

async function expectDopplerPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-so-doppler");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.so-doppler-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.so-doppler-meta", 4),
  );
  await expect(panel.locator(".md-so-lead")).toHaveText(ui(locale, "knowledge.so-doppler-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const scope = panel.locator(".md-so-scope");
  await expect(scope.locator(".md-so-scope-head span")).toHaveText([
    ui(locale, "knowledge.so-scope-title"),
    ui(locale, "knowledge.so-scope-tag"),
  ]);
  const svg = scope.locator("svg.md-so-dop-svg");
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute("role", "img");
  await expect(svg).toHaveAttribute("aria-label", ui(locale, "knowledge.so-doppler-aria"));
  await expect(svg.locator("text")).toHaveCount(6);
  await expect(scope.locator(".md-so-dop-notes")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.so-doppler-notes-aria"),
  );
  await expect(scope.locator(".md-so-dop-notes [role='listitem']")).toHaveText([
    ui(locale, "knowledge.so-dop-note-aos"),
    ui(locale, "knowledge.so-dop-note-tca"),
    ui(locale, "knowledge.so-dop-note-los"),
  ]);
  await expect(scope.locator(".md-so-figure-note")).toHaveText(
    ui(locale, "knowledge.so-doppler-note"),
  );

  const list = panel.locator(".md-so-dop-list");
  await expect(list).toHaveAttribute("role", "list");
  await expect(list).toHaveAttribute("aria-label", ui(locale, "knowledge.doppler-compensation"));
  const cards = list.locator(".md-so-dop");
  await expect(cards).toHaveCount(DOPPLER.length);
  for (const [index, tip] of DOPPLER.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-so-dop-station-tag")).toHaveText(tip.station);
    await expect(card.locator(".md-so-dop-dir")).toHaveText(tip.dir);
    await expect(card.locator(".md-so-no")).toHaveText(tip.no);
    await expect(card.locator(".md-so-card-name")).toHaveText(ui(locale, tip.titleKey));
    await expect(card.locator("p")).toHaveText(body(locale, tip.desc));
    await expect(card.locator(".md-so-ch")).toHaveText(
      tip.chips.map((chip) => chipText(locale, chip)),
    );
  }
}

async function expectEtiquettePanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-so-eti");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.so-etiquette-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.so-etiquette-meta", 4),
  );
  await expect(panel.locator(".md-so-lead")).toHaveText(ui(locale, "knowledge.so-etiquette-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const grid = panel.locator(".md-so-eti-grid");
  await expect(grid).toHaveAttribute("role", "list");
  await expect(grid).toHaveAttribute("aria-label", ui(locale, "knowledge.qso-format-and-etiquette"));
  const cards = grid.locator(".md-so-eti");
  await expect(cards).toHaveCount(ETIQUETTE.length);
  for (const [index, rule] of ETIQUETTE.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", rule.tone);
    await expect(card.locator(".md-so-eti-no")).toHaveText(rule.no);
    await expect(card.locator(".md-so-eti-en")).toHaveText(rule.en);
    const glyph = card.locator("svg.md-so-glyph");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 44 40");
    await expect(card.locator(".md-so-card-name")).toHaveText(ui(locale, rule.titleKey));
    await expect(card.locator("p")).toHaveText(body(locale, rule.desc));
    await expect(card.locator(".md-so-ch")).toHaveText(
      rule.chips.map((chip) => chipText(locale, chip)),
    );
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectReadout(page, locale);
  await expectStepsPanel(page, locale);
  await expectInvertPanel(page, locale);
  await expectDopplerPanel(page, locale);
  await expectEtiquettePanel(page, locale);

  // 30 段正文逐字上页（译文经知识库词典）。
  expect(ALL_DISPLAY).toHaveLength(30);
  const pageText = await page.locator(".md-so-page").innerText();
  for (const display of ALL_DISPLAY) {
    const expected = display(locale);
    expect(pageText, `缺少 ${locale} 原文：${expected}`).toContain(expected);
  }
  for (const phrase of LEAK_PHRASES) {
    expect(pageText, `残留设计期说明「${phrase}」`).not.toContain(phrase);
  }

  // 页面只读速查：除航前条外链外没有按钮 / 输入控件，也没有设计板类名或脚注。
  await expect(
    page.locator(".md-so-page button, .md-so-page input, .md-so-page select, .md-so-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-so-page a")).toHaveCount(1);
  await expect(page.locator(".md-so-page .md-panel-foot")).toHaveCount(0);
  await expect(page.locator(".md-so-page [class*='s9-']")).toHaveCount(0);

  // 面板标题自带 01–04，不叠加阅读签名的章节自动编号。
  const counters = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-so-page .md-panel-head-title"),
      (el) => getComputedStyle(el, "::before").content,
    ),
  );
  expect(counters).toEqual(["none", "none", "none", "none"]);
}

const WIDTHS = [1440, 1280, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

test("现代风卫星通联操作：页头过境窗、4 块面板与 30 段原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSatOperation(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
});

test("现代风卫星通联操作：各档宽度版式、镜像条与方向屏重绘", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSatOperation(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const svgInfo = (sel: string) => {
        const svg = document.querySelector<SVGSVGElement>(sel)!;
        const box = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM();
        const hiddenTexts = Array.from(svg.querySelectorAll("text")).filter(
          (t) => getComputedStyle(t).display === "none",
        ).length;
        return {
          vbW: svg.viewBox.baseVal.width,
          vbH: svg.viewBox.baseVal.height,
          w: box.width,
          h: box.height,
          sx: ctm ? Math.abs(ctm.a) : 0,
          sy: ctm ? Math.abs(ctm.d) : 0,
          texts: svg.querySelectorAll("text").length,
          hiddenTexts,
        };
      };
      const leafSelectors = [
        ".md-so-intro",
        ".md-so-bound-text",
        ".md-so-count span",
        ".md-so-pass-head span",
        ".md-so-pass-phases i",
        ".md-so-pass-note",
        ".md-so-preflight-text",
        ".md-so-preflight-route",
        ".md-so-readout-value span",
        ".md-so-readout-label",
        ".md-so-readout-cell i",
        ".md-so-lead",
        ".md-so-step-phase",
        ".md-so-card-name",
        ".md-so-step p",
        ".md-so-ch",
        ".md-so-mirror-head span",
        ".md-so-mirror-legend span",
        ".md-so-figure-note",
        ".md-so-band i",
        ".md-so-dop-notes span",
        ".md-so-dop-station-tag",
        ".md-so-dop p",
        ".md-so-eti-en",
        ".md-so-eti p",
        ".md-panel-head-title",
        ".md-panel-head-meta",
      ];
      const leaves = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-so-pass, .md-so-pass-phases, .md-so-preflight, .md-so-readout, .md-so-readout-cell, .md-so-step, .md-so-mirror, .md-so-mode, .md-so-rule, .md-so-scope, .md-so-dop, .md-so-eti, .md-so-dop-notes, .md-panel-head",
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
        titleEnSize: cs(".md-so-title-en").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        sideW: rect(".md-so-head-side").width,
        headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-so-head-main").bottom),
        readoutCols: cols(".md-so-readout"),
        readoutBorders: Array.from(
          document.querySelectorAll(".md-so-readout-cell"),
          (el) => getComputedStyle(el).borderLeftWidth,
        ),
        passRadius: cs(".md-so-pass").borderRadius,
        preflightRadius: cs(".md-so-preflight").borderRadius,
        phasebarDisplay: cs(".md-so-phasebar").display,
        stepPhaseDisplay: cs(".md-so-step-phase").display,
        stepCols: cols(".md-so-step-rail"),
        modeCols: cols(".md-so-mode-grid"),
        ruleCols: cols(".md-so-rule-grid"),
        dopBodyCols: cols(".md-so-dop-body"),
        dopListCols: cols(".md-so-dop-list"),
        dopLastW: rect(".md-so-dop-list > :nth-child(4)").width,
        dopListW: rect(".md-so-dop-list").width,
        etiCols: cols(".md-so-eti-grid"),
        pass: svgInfo(".md-so-pass-svg"),
        mirror: svgInfo(".md-so-mirror-svg"),
        doper: svgInfo(".md-so-dop-svg"),
        bodyPad: ["#md-so-steps", "#md-so-invert", "#md-so-doppler", "#md-so-eti"].map(
          (sel) => cs(`${sel} .md-panel-body`).padding,
        ),
        leadPad: cs(".md-so-lead").padding,
        stepMargin: cs(".md-so-step-rail").marginTop,
        mirrorPad: cs(".md-so-mirror").marginTop,
        dopBodyMargin: cs(".md-so-dop-body").marginTop,
        etiMargin: cs(".md-so-eti-grid").marginTop,
        metaBasis: cs(".md-so-page .md-panel-head-meta").flexBasis,
        hanCount: han.length,
        minHan: han.length
          ? Math.min(
              ...han.map((el) => {
                const size = parseFloat(getComputedStyle(el).fontSize);
                if (el.tagName.toLowerCase() === "text") {
                  const ctm = (el as SVGTextElement).getScreenCTM();
                  return size * (ctm ? Math.abs(ctm.a) : 1);
                }
                return size;
              }),
            )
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
      expect(layout.sideW, `${tag} 过境窗 360px`).toBeCloseTo(360, 0);
    } else {
      expect(layout.sideW, `${tag} 过境窗铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.headGap, `${tag} 页头栏距`).toBe(16);
    }
    expect(layout.readoutCols, `${tag} 读数格列数`).toBe(
      width >= 1024 ? 5 : width >= 720 ? 3 : 2,
    );
    // 读数格竖分隔线：3 列时第 4 格是行首（无左边线），2 列时它回到第 2 列（需补回左边线）。
    expect(layout.readoutBorders, `${tag} 读数格竖分隔线`).toEqual(
      width >= 1024
        ? ["0px", "1px", "1px", "1px", "1px"]
        : width >= 720
          ? ["0px", "1px", "1px", "0px", "1px"]
          : ["0px", "1px", "0px", "1px", "0px"],
    );
    expect(layout.passRadius, `${tag} 过境窗圆角`).toBe("6px");
    expect(layout.preflightRadius, `${tag} 航前条圆角`).toBe("6px");
    if (width >= 1024) {
      expect(layout.phasebarDisplay, `${tag} 相位条`).toBe("grid");
      expect(layout.stepPhaseDisplay, `${tag} 步骤卡相位隐藏`).toBe("none");
      expect(layout.stepCols, `${tag} 六列步骤卡`).toBe(6);
    } else {
      expect(layout.phasebarDisplay, `${tag} 相位条隐藏`).toBe("none");
      expect(layout.stepPhaseDisplay, `${tag} 步骤卡显示相位`).toBe("block");
      expect(layout.stepCols, `${tag} 步骤卡列数`).toBe(width >= 720 ? 3 : 1);
    }
    expect(layout.modeCols, `${tag} 模式卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.ruleCols, `${tag} 规则卡列数`).toBe(width >= 720 ? 3 : 1);
    expect(layout.dopBodyCols, `${tag} 多普勒正文列数`).toBe(width >= 1024 ? 2 : 1);
    expect(layout.dopListCols, `${tag} 多普勒要点列数`).toBe(
      width >= 1024 ? 1 : width >= 720 ? 2 : 1,
    );
    expect(layout.dopLastW, `${tag} 第 4 条通栏`).toBeCloseTo(layout.dopListW, 0);
    expect(layout.etiCols, `${tag} 礼仪卡列数`).toBe(width >= 720 ? 2 : 1);

    // 过境窗：viewBox 高 164、宽 ≥ 320，高度封顶 176px，横纵等比。
    expect(layout.pass.vbH, tag).toBe(164);
    expect(layout.pass.vbW, `${tag} 过境窗 viewBox 宽`).toBeGreaterThanOrEqual(320);
    expect(layout.pass.h, `${tag} 过境窗高度上限`).toBeLessThanOrEqual(176.5);
    const expectedPassVw = Math.max(
      320,
      (164 * layout.pass.w) / Math.min(176, (164 * layout.pass.w) / 320),
    );
    expect(layout.pass.vbW, `${tag} 过境窗 viewBox 宽随宽度重绘`).toBeCloseTo(
      expectedPassVw,
      0,
    );
    expect(layout.pass.w / layout.pass.h, `${tag} 过境窗比例`).toBeCloseTo(
      layout.pass.vbW / layout.pass.vbH,
      2,
    );
    expect(Math.abs(layout.pass.sx - layout.pass.sy), `${tag} 过境窗等比`).toBeLessThan(0.02);

    // 镜像条：CSS 高度按断点锁定、viewBox 高 210、宽按盒子比例重绘；<480 隐藏图内文字。
    const mirrorH = width >= 1024 ? 210 : width >= 720 ? 190 : width >= 480 ? 170 : 140;
    expect(layout.mirror.vbH, tag).toBe(210);
    expect(layout.mirror.h, `${tag} 镜像条高度`).toBeCloseTo(mirrorH, 0);
    expect(layout.mirror.vbW, `${tag} 镜像条 viewBox 宽`).toBeCloseTo(
      (210 * layout.mirror.w) / layout.mirror.h,
      0,
    );
    expect(layout.mirror.w / layout.mirror.h, `${tag} 镜像条比例`).toBeCloseTo(
      layout.mirror.vbW / layout.mirror.vbH,
      2,
    );
    expect(Math.abs(layout.mirror.sx - layout.mirror.sy), `${tag} 镜像条等比`).toBeLessThan(
      0.02,
    );
    expect(layout.mirror.texts, `${tag} 镜像条文字数`).toBe(8);
    expect(layout.mirror.hiddenTexts, `${tag} 镜像条文字隐藏`).toBe(width < 480 ? 8 : 0);

    // 方向屏：CSS 高度按断点锁定、viewBox 高 228、宽按盒子比例重绘。
    const doperH = width >= 720 ? 220 : width >= 480 ? 200 : 190;
    expect(layout.doper.vbH, tag).toBe(228);
    expect(layout.doper.h, `${tag} 方向屏高度`).toBeCloseTo(doperH, 0);
    expect(layout.doper.vbW, `${tag} 方向屏 viewBox 宽`).toBeCloseTo(
      (228 * layout.doper.w) / layout.doper.h,
      0,
    );
    expect(layout.doper.w / layout.doper.h, `${tag} 方向屏比例`).toBeCloseTo(
      layout.doper.vbW / layout.doper.vbH,
      2,
    );
    expect(Math.abs(layout.doper.sx - layout.doper.sy), `${tag} 方向屏等比`).toBeLessThan(
      0.02,
    );
    expect(layout.doper.texts, `${tag} 方向屏文字数`).toBe(6);

    for (const pad of layout.bodyPad) {
      expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
    }
    expect(layout.leadPad, `${tag} 面板说明不再自带内距`).toBe("0px");
    expect(layout.stepMargin, `${tag} 步骤卡上距`).toBe(width >= 1024 ? "8px" : "0px");
    expect(layout.mirrorPad, `${tag} 镜像条上距`).toBe("12px");
    expect(layout.dopBodyMargin, `${tag} 多普勒正文上距`).toBe("12px");
    expect(layout.etiMargin, `${tag} 礼仪网格上距`).toBe("12px");
    expect(layout.metaBasis, `${tag} 面板 meta 折行`).toBe(width < 480 ? "100%" : "auto");
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风卫星通联操作：原地切换语言时过境窗、面板与 30 段原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSatOperation(page);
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

test("现代风卫星通联操作：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({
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
        ".md-so-page .md-page-head",
        "#md-so-steps .md-so-step",
        "#md-so-invert .md-so-mode",
        "#md-so-doppler .md-so-dop",
        "#md-so-eti .md-so-eti",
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
              root.querySelectorAll<HTMLElement>(".md-so-page > [aria-hidden='true']"),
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
        link.href = "/sat-operation";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 六拍应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 镜像台不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 方向屏不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 通联礼仪不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-so-eti")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-so-invert", "#md-so-doppler", "#md-so-eti"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(heights[index], `${locale} @ ${width} 第 ${index + 2} 块挂载后不应低于占位`).toBeGreaterThanOrEqual(placeholder);
      }
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风卫星通联操作：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openSatOperation(page, { locale });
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
            ".md-so-pass, .md-so-pass-phases, .md-so-preflight, .md-so-readout, .md-so-readout-cell, .md-so-step, .md-so-mirror, .md-so-mode, .md-so-rule, .md-so-scope, .md-so-dop, .md-so-eti, .md-so-dop-notes, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          readoutCols: cols(".md-so-readout"),
          stepCols: cols(".md-so-step-rail"),
          modeCols: cols(".md-so-mode-grid"),
          ruleCols: cols(".md-so-rule-grid"),
          dopListCols: cols(".md-so-dop-list"),
          etiCols: cols(".md-so-eti-grid"),
          bodyPad: Array.from(
            document.querySelectorAll(".md-so-page .md-panel-body"),
            (el) => getComputedStyle(el).padding,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.readoutCols, `${tag} 读数格列数`).toBe(
        width >= 1024 ? 5 : width >= 720 ? 3 : 2,
      );
      expect(layout.stepCols, `${tag} 步骤卡列数`).toBe(
        width >= 1024 ? 6 : width >= 720 ? 3 : 1,
      );
      expect(layout.modeCols, `${tag} 模式卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.ruleCols, `${tag} 规则卡列数`).toBe(width >= 720 ? 3 : 1);
      expect(layout.dopListCols, `${tag} 多普勒要点列数`).toBe(
        width >= 1024 ? 1 : width >= 720 ? 2 : 1,
      );
      expect(layout.etiCols, `${tag} 礼仪卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.bodyPad, `${tag} 四块面板默认正文内距`).toEqual([
        "14px",
        "14px",
        "14px",
        "14px",
      ]);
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
  test(`现代风卫星通联操作：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openSatOperation(page, { theme, locale });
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

test("像素风卫星通联操作：保留旧版说明卡与四组清单", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/sat-operation");
  await expect(
    page.getByRole("heading", { name: ui("zh", "knowledge.satellite-operating") }),
  ).toBeVisible();
  await expect(page.locator(".md-so-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("FM 卫星通联步骤");
  expect(mainText).toContain("线性转发器 · 边带倒置");
  expect(mainText).toContain("多普勒补偿");
  expect(mainText).toContain("通联格式与礼仪");
  await expect(page.locator("main a[href='/satellites']")).toHaveCount(1);
});
