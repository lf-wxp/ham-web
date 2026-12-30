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
 * 现代风通联实务（`/operating`，S9 通联工序台 QSO RUN SHEET）。
 *
 * 覆盖：页头派生计数 / 导语 / 范围说明 / 348px 工序单 / 01 四拍流程（第 1 条发信屏）/
 * 02 日志张（第 7 项跨列）/ 03 QSL 卡面（2 × 2 → 1 列）/ 04 中继台（固定比例上下行示意 +
 * 4 条要点）/ 05 接地检查线（雷电红条）；三语原地切换；三语 × 多档宽度零溢出与版式断言；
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `OP_STEP_META` / `CONTACT_STEPS` 同序的 4 拍流程。 */
const STEPS = [
  {
    no: "01",
    en: "CALL",
    tone: "blue",
    tx: true,
    name: "发起呼叫",
    text: "CQ CQ CQ, this is BG4XXX calling CQ and standing by.",
  },
  {
    no: "02",
    en: "REPLY",
    tone: "blue",
    tx: false,
    name: "应答确认",
    text: "对方回应后，报双方呼号并给出信号报告（如 59）。",
  },
  {
    no: "03",
    en: "EXCHANGE",
    tone: "blue",
    tx: false,
    name: "交换信息",
    text: "简短交换姓名、QTH 位置、设备等信息。",
  },
  {
    no: "04",
    en: "CLOSE",
    tone: "accent",
    tx: false,
    name: "通联结束",
    text: "致 73，再次报双方呼号，结束并转入守听。",
  },
] as const;

/** 与 core `LOG_FIELDS` 同序的 7 个日志字段。 */
const LOG = [
  { name: "日期", text: "通联日期（建议用 UTC）" },
  { name: "时间", text: "通联开始时间（UTC）" },
  { name: "频率", text: "本次通联所用频率" },
  { name: "模式", text: "CW / SSB / FM / FT8 等" },
  { name: "对方呼号", text: "通联对象呼号" },
  { name: "信号报告", text: "RST 或 RS 报告" },
  { name: "备注", text: "对方 QTH、设备、姓名等" },
] as const;

/** 与 core `OP_QSL_META` / `QSL_FIELDS` 同序的 4 个 QSL 区块。 */
const QSL = [
  { mark: "A", name: "双方呼号", text: "本台呼号与对方呼号" },
  { mark: "B", name: "确认内容", text: "日期、时间、频率、模式、信号报告" },
  { mark: "C", name: "双方信息", text: "操作员姓名、QTH、设备" },
  { mark: "D", name: "签名", text: "操作员签名确认" },
] as const;

/** 与 core `OP_REPEATER_META` / `REPEATER_TIPS` 同序的 4 条要点。 */
const REPEATER = [
  {
    no: "01",
    tone: "accent",
    shortKey: "knowledge.op-rpt-short-offset",
    shot: "异频",
    text: "中继台上下行异频：上行是你的发射频率，下行是收听频率，二者之差为频差。",
  },
  {
    no: "02",
    tone: "blue",
    shortKey: "radio.ctcss",
    shot: "亚音",
    text: "多数中继台发射时需加亚音（CTCSS），否则无法打开中继。",
  },
  {
    no: "03",
    tone: "green",
    shortKey: "knowledge.op-rpt-short-callsign",
    shot: "先报呼号",
    text: "上台先报呼号，通联简短，留出间隔让其他台插入。",
  },
  {
    no: "04",
    tone: "gold",
    shortKey: "radio.offset",
    shot: "频差",
    text: "VHF 频差通常 0.6 MHz，UHF 通常 5 MHz。",
  },
] as const;

/** 与 core `OP_GROUND_META` / `GROUNDING_TIPS` 同序的 4 条检查线。 */
const GROUND = [
  {
    no: "01",
    tone: "green",
    nameKey: "knowledge.op-gnd-name-ground",
    name: "接地",
    tag: "GROUND",
    text: "电台、馈线与天线的良好接地是防雷与安全的基础。",
  },
  {
    no: "02",
    tone: "blue",
    nameKey: "knowledge.op-gnd-name-arrester",
    name: "避雷器",
    tag: "ARRESTER",
    text: "馈线进入室内前应加装避雷器并就近接地。",
  },
  {
    no: "03",
    tone: "red",
    nameKey: "knowledge.op-gnd-name-storm",
    name: "雷电",
    tag: "STORM",
    text: "雷电天气应断开天线与电源，切勿操作电台。",
  },
  {
    no: "04",
    tone: "gold",
    nameKey: "knowledge.op-gnd-name-power-line",
    name: "电力线",
    tag: "POWER LINE",
    text: "天线应远离架空电力线，防止触电与感应雷击。",
  },
] as const;

/** 与 core `OP_RUN_META` 同序的 5 行工序与规模。 */
const RUN = [
  { no: "01", en: "SEQUENCE", nameKey: "knowledge.op-run-sequence", count: 4, countKey: "knowledge.op-run-count-beats" },
  { no: "02", en: "LOGBOOK", nameKey: "shell.logbook", count: 7, countKey: "knowledge.op-run-count-log" },
  { no: "03", en: "QSL CARD", nameKey: "shell.qsl-card", count: 4, countKey: "knowledge.op-run-count-qsl" },
  { no: "04", en: "REPEATER", nameKey: "knowledge.flt-scene-repeater", count: 4, countKey: "exam.formula-item-count" },
  { no: "05", en: "GROUNDING", nameKey: "knowledge.op-run-ground", count: 4, countKey: "exam.formula-item-count" },
] as const;

/** 23 个条目 = 4 + 7 + 4 + 4 + 4；38 段 = 4×2 + 7×2 + 4×2 + 4 + 4。 */
const ALL_STRINGS: string[] = [
  ...STEPS.flatMap((s) => [s.name, s.text]),
  ...LOG.flatMap((f) => [f.name, f.text]),
  ...QSL.flatMap((f) => [f.name, f.text]),
  ...REPEATER.map((t) => t.text),
  ...GROUND.map((g) => g.text),
];

/** Deferred 占位（`25rem` / `30.5rem`，root 16px 下的实测高度，见 performance.md §2）。 */
const PLACEHOLDERS = [400, 488];

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "NO INPUT",
  "译键",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-op-",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "exam.formula-item-count", 23),
    uiCount(locale, "knowledge.wspr-segment-count", 38),
    uiCount(locale, "knowledge.op-count-processes", 5),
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

async function openOperating(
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
  await page.goto("/operating");
  await expect(page.locator(".md-op-page")).toBeVisible();
  await expect(page.locator(".md-op-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-op-gnd")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-op-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#md-op-seq",
    "#md-op-log",
    "#md-op-qsl",
    "#md-op-rpt",
    "#md-op-gnd",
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

async function expectHeadAndRunSheet(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.operating-practice") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.op-kicker"));
  await expect(page.locator(".md-op-title-en")).toHaveText(ui(locale, "knowledge.op-title-en"));
  await expect(page.locator(".md-op-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.contact-procedure-log-qsl"),
  );
  await expect(page.locator(".md-op-intro")).toHaveText(ui(locale, "knowledge.op-intro"));
  await expect(page.locator(".md-op-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(page.locator(".md-op-scope-text")).toHaveText(ui(locale, "knowledge.op-scope"));

  const run = page.locator(".md-op-run");
  await expect(run).toHaveCount(1);
  await expect(run).toHaveAttribute("role", "group");
  await expect(run).toHaveAttribute("aria-label", uiF(locale, "knowledge.op-run-aria", ["5"]));
  const headSpans = run.locator(".md-op-run-head span");
  await expect(headSpans).toHaveText([
    uiCount(locale, "knowledge.op-run-title", 5),
    uiCount(locale, "knowledge.wspr-segment-count", 38),
  ]);

  const rows = run.locator(".md-op-run-row");
  await expect(rows).toHaveCount(RUN.length);
  for (const [index, row] of RUN.entries()) {
    const node = rows.nth(index);
    await expect(node.locator(".md-op-run-no")).toHaveText(row.no);
    await expect(node.locator(".md-op-run-no")).toHaveAttribute("aria-hidden", "true");
    await expect(node.locator(".md-op-run-name")).toHaveText(ui(locale, row.nameKey));
    await expect(node.locator(".md-op-run-en")).toHaveText(row.en);
    await expect(node.locator(".md-op-run-count")).toHaveText(
      uiCount(locale, row.countKey, row.count),
    );
  }

  const foot = run.locator(".md-op-run-foot span");
  await expect(foot).toHaveText([
    uiCount(locale, "knowledge.op-run-quiz-count", 3),
    uiCount(locale, "knowledge.ai-related-count", 3),
  ]);
}

async function expectSequencePanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-op-seq");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.op-seq-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.op-seq-meta", 4),
  );
  await expect(panel.locator(".md-op-lead")).toHaveText(ui(locale, "knowledge.op-seq-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const steps = panel.locator(".md-op-step");
  await expect(steps).toHaveCount(STEPS.length);
  for (const [index, step] of STEPS.entries()) {
    const card = steps.nth(index);
    await expect(card).toHaveAttribute("data-tone", step.tone);
    await expect(card).toHaveAttribute("data-no", step.no);
    await expect(card.locator(".md-op-step-no")).toHaveText(step.no);
    await expect(card.locator(".md-op-step-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-op-step-en")).toHaveText(step.en);
    await expect(card.locator(".md-op-step-name")).toHaveText(body(locale, step.name));
    if (step.tx) {
      await expect(card.locator(".md-op-tx")).toHaveCount(1);
      await expect(card.locator(".md-op-tx-label")).toHaveText("TX");
      await expect(card.locator(".md-op-tx-text")).toHaveText(body(locale, step.text));
      await expect(card.locator(".md-op-step-text")).toHaveCount(0);
    } else {
      await expect(card.locator(".md-op-tx")).toHaveCount(0);
      await expect(card.locator(".md-op-step-text")).toHaveText(body(locale, step.text));
    }
  }
}

async function expectLogPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-op-log");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.op-log-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.rg-index-fields", 7),
  );
  await expect(panel.locator(".md-op-lead")).toHaveText(ui(locale, "knowledge.op-log-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-op-sheet-head span")).toHaveText([
    ui(locale, "knowledge.op-log-sheet-title"),
    uiF(locale, "knowledge.rg-ics-sheet-count", ["7"]),
  ]);

  const rows = panel.locator(".md-op-log-row");
  await expect(rows).toHaveCount(LOG.length);
  for (const [index, field] of LOG.entries()) {
    const row = rows.nth(index);
    const no = String(index + 1).padStart(2, "0");
    await expect(row.locator(".md-op-log-no")).toHaveText(no);
    await expect(row.locator(".md-op-log-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-op-log-name")).toHaveText(body(locale, field.name));
    await expect(row.locator(".md-op-log-text")).toHaveText(body(locale, field.text));
  }
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectQslPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-op-qsl");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.op-qsl-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.op-qsl-meta", 4),
  );
  await expect(panel.locator(".md-op-lead")).toHaveText(ui(locale, "knowledge.op-qsl-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const card = panel.locator(".md-op-qslcard");
  await expect(card.locator(".md-op-qslcard-kicker")).toHaveText(
    ui(locale, "knowledge.op-qsl-kicker"),
  );
  const stamp = card.locator(".md-op-qslcard-stamp");
  await expect(stamp).toHaveAttribute("aria-hidden", "true");
  await expect(stamp.locator("b")).toHaveText("QSL");
  await expect(stamp.locator("i")).toHaveCount(1);
  await expect(card.locator(".md-op-qslcard-foot .md-mono")).toHaveText(
    uiF(locale, "knowledge.gnu-canvas-blocks", ["4"]),
  );

  const cells = card.locator(".md-op-qslcell");
  await expect(cells).toHaveCount(QSL.length);
  for (const [index, cell] of QSL.entries()) {
    const node = cells.nth(index);
    await expect(node.locator(".md-op-qslcell-mark")).toHaveText(cell.mark);
    await expect(node.locator(".md-op-qslcell-mark")).toHaveAttribute("aria-hidden", "true");
    await expect(node.locator(".md-op-qslcell-name")).toHaveText(body(locale, cell.name));
    await expect(node.locator(".md-op-qslcell-text")).toHaveText(body(locale, cell.text));
  }
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectRepeaterPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-op-rpt");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.op-rpt-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.op-rpt-meta", 4),
  );
  await expect(panel.locator(".md-op-lead")).toHaveText(ui(locale, "knowledge.op-rpt-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const svg = panel.locator("svg.md-op-svg");
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute("role", "img");
  await expect(svg).toHaveAttribute("aria-label", ui(locale, "knowledge.op-duplex-aria"));
  const viewBox = (await svg.getAttribute("viewBox")) ?? "";
  const [, , vbW, vbH] = viewBox.split(" ").map(Number);
  expect(vbH, "上下行示意 viewBox 高度保持 190").toBe(190);
  expect(vbW, "上下行示意 viewBox 宽度 ≥ 320").toBeGreaterThanOrEqual(320);
  const texts = svg.locator("text");
  await expect(texts).toHaveCount(6);
  await expect(texts.nth(0)).toHaveText(ui(locale, "knowledge.op-duplex-rig"));
  await expect(texts.nth(1)).toHaveText(ui(locale, "knowledge.flt-scene-repeater"));
  await expect(texts.nth(2)).toHaveText(ui(locale, "knowledge.op-duplex-up"));
  await expect(texts.nth(3)).toHaveText(ui(locale, "knowledge.op-duplex-down"));
  await expect(texts.nth(4)).toHaveText(ui(locale, "radio.offset"));
  await expect(texts.nth(5)).toHaveText(ui(locale, "knowledge.op-duplex-tone"));
  await expect(svg.locator(".md-op-svg-up")).toHaveCount(1);
  await expect(svg.locator(".md-op-svg-down")).toHaveCount(1);
  await expect(svg.locator(".md-op-svg-offset")).toHaveCount(1);
  await expect(panel.locator(".md-op-duplex-cap")).toHaveText(
    ui(locale, "knowledge.op-duplex-cap"),
  );

  // 图内文字不得溢出所在图形：方框名在各自方框内，上下行标签落在两框中段，亚音标签在胶囊内
  // （西语 "Subtono (CTCSS)" 比中文 / 英文长，胶囊按最长译文定宽）。
  const fitIssues = await svg.evaluate((node) => {
    const s = node as SVGSVGElement;
    const issues: string[] = [];
    const [left, right] = Array.from(s.querySelectorAll(".md-op-svg-box"), (el) =>
      el.getBBox(),
    );
    const [rigName, repeaterName] = Array.from(
      s.querySelectorAll(".md-op-svg-name"),
      (el) => el.getBBox(),
    );
    const [upLabel, downLabel] = Array.from(s.querySelectorAll(".md-op-svg-label"), (el) =>
      el.getBBox(),
    );
    const pill = s.querySelector(".md-op-svg-tone")!.getBBox();
    const toneText = s.querySelector(".md-op-svg-tone-text")!.getBBox();
    const within = (inner: DOMRect, outer: DOMRect) =>
      inner.x >= outer.x - 0.5 &&
      inner.x + inner.width <= outer.x + outer.width + 0.5;
    if (!within(rigName, left)) issues.push("电台名称超出左侧方框");
    if (!within(repeaterName, right)) issues.push("中继台名称超出右侧方框");
    for (const [label, name] of [
      [upLabel, "上行标签"],
      [downLabel, "下行标签"],
    ] as const) {
      if (label.x < left.x + left.width - 0.5 || label.x + label.width > right.x + 0.5) {
        issues.push(`${name}压到方框`);
      }
    }
    if (!within(toneText, pill)) issues.push("亚音标签超出胶囊");
    return issues;
  });
  expect(fitIssues, `${locale}：上下行示意文字溢出方框 / 标签带 / 胶囊`).toEqual([]);

  const items = panel.locator(".md-op-rpt-item");
  await expect(items).toHaveCount(REPEATER.length);
  for (const [index, tip] of REPEATER.entries()) {
    const item = items.nth(index);
    await expect(item).toHaveAttribute("data-tone", tip.tone);
    await expect(item.locator(".md-op-rpt-no")).toHaveText(tip.no);
    await expect(item.locator(".md-op-rpt-no")).toHaveAttribute("aria-hidden", "true");
    await expect(item.locator(".md-op-rpt-tag")).toHaveText(ui(locale, tip.shortKey));
    await expect(item.locator(".md-op-rpt-text")).toHaveText(body(locale, tip.text));
  }
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectGroundingPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-op-gnd");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.op-gnd-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.op-gnd-meta", 4),
  );
  await expect(panel.locator(".md-op-lead")).toHaveText(ui(locale, "knowledge.op-gnd-intro"));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const items = panel.locator(".md-op-gnd-item");
  await expect(items).toHaveCount(GROUND.length);
  for (const [index, item] of GROUND.entries()) {
    const node = items.nth(index);
    await expect(node).toHaveAttribute("data-tone", item.tone);
    await expect(node.locator(".md-op-gnd-no")).toHaveText(item.no);
    await expect(node.locator(".md-op-gnd-no")).toHaveAttribute("aria-hidden", "true");
    await expect(node.locator(".md-op-gnd-name")).toHaveText(ui(locale, item.nameKey));
    await expect(node.locator(".md-op-gnd-tag")).toHaveText(item.tag);
    await expect(node.locator(".md-op-gnd-text")).toHaveText(body(locale, item.text));
  }
  // 阅读清单不是可交互 checklist：没有勾选框、开关或按钮。
  await expect(panel.locator("input, select, textarea, button, [role='checkbox'], [role='switch']")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadAndRunSheet(page, locale);
  await expectSequencePanel(page, locale);
  await expectLogPanel(page, locale);
  await expectQslPanel(page, locale);
  await expectRepeaterPanel(page, locale);
  await expectGroundingPanel(page, locale);

  // 23 个条目与 38 段原文逐字上页（译文经知识库词典）。
  await expect(page.locator(".md-op-step")).toHaveCount(4);
  await expect(page.locator(".md-op-log-row")).toHaveCount(7);
  await expect(page.locator(".md-op-qslcell")).toHaveCount(4);
  await expect(page.locator(".md-op-rpt-item")).toHaveCount(4);
  await expect(page.locator(".md-op-gnd-item")).toHaveCount(4);
  expect(ALL_STRINGS).toHaveLength(38);
  const pageText = await page.locator(".md-op-page").innerText();
  for (const zh of ALL_STRINGS) {
    expect(pageText, `缺少 ${locale} 原文：${zh}`).toContain(body(locale, zh));
  }
  for (const phrase of LEAK_PHRASES) {
    expect(pageText, `残留设计期说明「${phrase}」`).not.toContain(phrase);
  }

  // 页面只读速查：页内没有按钮、输入控件、链接，也没有设计板的 s9-* 类名或脚注。
  await expect(
    page.locator(".md-op-page button, .md-op-page input, .md-op-page select, .md-op-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-op-page a")).toHaveCount(0);
  await expect(page.locator(".md-op-page .md-panel-foot")).toHaveCount(0);
  await expect(page.locator(".md-op-page [class*='s9-']")).toHaveCount(0);
}

const WIDTHS = [1440, 1280, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

test("现代风通联实务：页头工序单、五道工序与 23 个条目 / 38 段原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openOperating(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  const before = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-op-page .md-panel-head-title"),
      (el) => getComputedStyle(el, "::before").content,
    ),
  );
  expect(before).toEqual(["none", "none", "none", "none", "none"]);
});

test("现代风通联实务：各档宽度版式、7fr + 5fr 双栏与 QSL 四格重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openOperating(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const svg = document.querySelector<SVGSVGElement>(".md-op-svg")!;
      const svgBox = svg.getBoundingClientRect();
      const ctm = svg.getScreenCTM();
      const cardBody = rect("#md-op-qsl .md-panel-body");
      const rptBody = rect("#md-op-rpt .md-panel-body");
      const leafSelectors = [
        ".md-op-intro",
        ".md-op-scope-text",
        ".md-op-count span",
        ".md-op-run-head span",
        ".md-op-run-name",
        ".md-op-run-count",
        ".md-op-run-foot span",
        ".md-op-lead",
        ".md-op-step-no",
        ".md-op-step-name",
        ".md-op-step-text",
        ".md-op-tx-text",
        ".md-op-sheet-head span",
        ".md-op-log-no",
        ".md-op-log-name",
        ".md-op-log-text",
        ".md-op-qslcard-kicker",
        ".md-op-qslcell-mark",
        ".md-op-qslcell-name",
        ".md-op-qslcell-text",
        ".md-op-qslcard-foot .md-mono",
        ".md-op-duplex-cap",
        ".md-op-rpt-no",
        ".md-op-rpt-tag",
        ".md-op-rpt-text",
        ".md-op-gnd-no",
        ".md-op-gnd-name",
        ".md-op-gnd-tag",
        ".md-op-gnd-text",
        ".md-op-svg text",
        ".md-panel-head-title",
        ".md-panel-head-meta",
      ];
      const leaves = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-op-run, .md-op-run-head, .md-op-run-row, .md-op-run-foot, .md-op-head-main, .md-op-scope, .md-op-step, .md-op-tx, .md-op-sheet, .md-op-sheet-head, .md-op-log-row, .md-op-qslcard, .md-op-qslcard-head, .md-op-qslcell, .md-op-qslcard-foot, .md-op-duplex, .md-op-rpt-item, .md-op-gnd-item, .md-panel-head",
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
        titleEnSize: cs(".md-op-title-en").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        sideW: rect(".md-op-head-side").width,
        headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-op-head-main").bottom),
        seqCols: cols(".md-op-seq-list"),
        pairCols: cols(".md-op-pair"),
        logCols: cols(".md-op-log-list"),
        qslCols: cols(".md-op-qslcard-grid"),
        rptCols: cols(".md-op-rpt-list"),
        duplexW: rect(".md-op-duplex").width,
        svg: {
          vbW: svg.viewBox.baseVal.width,
          vbH: svg.viewBox.baseVal.height,
          w: svgBox.width,
          h: svgBox.height,
          sx: ctm ? Math.abs(ctm.a) : 0,
          sy: ctm ? Math.abs(ctm.d) : 0,
        },
        cardW: rect(".md-op-qslcard").width,
        qslBodyW: cardBody.width,
        rptBodyW: rptBody.width,
        bodyPad: [
          "#md-op-seq .md-panel-body",
          "#md-op-log .md-panel-body",
          "#md-op-qsl .md-panel-body",
          "#md-op-rpt .md-panel-body",
          "#md-op-gnd .md-panel-body",
        ].map((sel) => cs(sel).padding),
        leadPad: cs(".md-op-lead").padding,
        seqMargin: cs(".md-op-seq-list").marginTop,
        seqPad: cs(".md-op-seq-list").padding,
        sheetMargin: cs(".md-op-sheet").marginTop,
        qslMargin: cs(".md-op-qslcard").marginTop,
        rptBodyMargin: cs(".md-op-rpt-body").marginTop,
        rptListMargin: cs(".md-op-rpt-list").marginTop,
        gndMargin: cs(".md-op-gnd-list").marginTop,
        metaBasis: cs(".md-op-page .md-panel-head-meta").flexBasis,
        hanCount: han.length,
        minHan: han.length
          ? Math.min(
              ...han.map((el) => {
                const size = parseFloat(getComputedStyle(el).fontSize);
                // SVG 文本按 viewBox 等比缩放：计算样式的 font-size 是用户单位（恒 16px），
                // 实际渲染字号要乘 screen CTM 的横向缩放系数。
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
      expect(layout.sideW, `${tag} 工序单 348px`).toBeCloseTo(348, 0);
    } else {
      expect(layout.sideW, `${tag} 工序单铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.headGap, `${tag} 页头栏距`).toBe(16);
    }
    expect(layout.seqCols, `${tag} 四拍列数`).toBe(
      width >= 1024 ? 4 : width >= 720 ? 2 : 1,
    );
    expect(layout.pairCols, `${tag} 双栏列数`).toBe(width >= 1024 ? 2 : 1);
    expect(layout.logCols, `${tag} 日志列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.qslCols, `${tag} QSL 卡面列数`).toBe(width >= 480 ? 2 : 1);
    expect(layout.rptCols, `${tag} 中继要点列数`).toBe(width >= 720 ? 2 : 1);

    // QSL 卡面与上下行示意都铺满面板正文宽度（14px 内距各减 28px）。
    expect(layout.qslBodyW, `${tag} QSL 面板正文宽度`).toBeGreaterThan(0);
    expect(layout.cardW, `${tag} QSL 卡面铺满面板正文`).toBeCloseTo(layout.qslBodyW - 28, 0);
    expect(layout.duplexW, `${tag} 上下行示意铺满面板正文`).toBeCloseTo(layout.rptBodyW - 28, 0);

    // 上下行示意按自身宽度横向重绘：viewBox 高度保持 190、宽度按 203px 高度上限换算，
    // 横纵等比缩放、图形不拉伸，高度不超过 203px 上限。
    expect(layout.svg.vbH, tag).toBe(190);
    expect(layout.svg.vbW, tag).toBeGreaterThanOrEqual(320);
    const expectedVw = Math.max(
      320,
      (190 * layout.svg.w) / Math.min(203, (190 * layout.svg.w) / 320),
    );
    expect(layout.svg.vbW, `${tag} 上下行示意 viewBox 宽随宽度重绘`).toBeCloseTo(expectedVw, 0);
    expect(layout.svg.sx, `${tag} 示意横纵缩放一致`).toBeGreaterThan(0);
    expect(Math.abs(layout.svg.sx - layout.svg.sy), `${tag} 示意等比缩放`).toBeLessThan(0.02);
    expect(layout.svg.w / layout.svg.h, `${tag} 示意宽高比跟随 viewBox`).toBeCloseTo(
      layout.svg.vbW / layout.svg.vbH,
      2,
    );
    expect(layout.svg.h, `${tag} 示意图高度上限`).toBeLessThanOrEqual(210);
    if (width >= 1024) {
      expect(layout.svg.vbW, `${tag} 宽屏示意横向重绘`).toBeGreaterThan(320);
    }

    for (const pad of layout.bodyPad) {
      expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
    }
    expect(layout.leadPad, `${tag} 面板说明不再自带内距`).toBe("0px");
    expect(layout.seqMargin, `${tag} 四拍上距`).toBe("12px");
    expect(layout.seqPad, `${tag} 四拍网格不再自带内距`).toBe("0px");
    expect(layout.sheetMargin, `${tag} 日志张上距`).toBe("12px");
    expect(layout.qslMargin, `${tag} 卡面上距`).toBe("12px");
    expect(layout.rptBodyMargin, `${tag} 中继正文上距`).toBe("12px");
    expect(layout.rptListMargin, `${tag} 中继要点上距`).toBe("8px");
    expect(layout.gndMargin, `${tag} 接地列表上距`).toBe("12px");
    expect(layout.metaBasis, `${tag} 面板 meta 折行`).toBe(width < 480 ? "100%" : "auto");
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    // 汉字叶子渲染字号 ≥ 12px；320px 视口下上下行示意 viewBox 以 320 保底、显示缩放 0.70，
    // 图内文字约 11.2px（设计板手机预览最低只验到 360，已登记为 320 例外，见重设计文档 §5.2 / §12.1）。
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(
      width < 360 ? 11 : 12,
    );
  }
});

test("现代风通联实务：原地切换语言时工序单、五道工序与 38 段原文同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openOperating(page);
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

test("现代风通联实务：首帧挂页头与 01，02/03 与 04/05 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /operating 观察首帧。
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
        ".md-op-page .md-page-head",
        "#md-op-seq .md-op-step",
        "#md-op-log .md-op-log-row",
        "#md-op-qsl .md-op-qslcell",
        "#md-op-rpt .md-op-rpt-item",
        "#md-op-gnd .md-op-gnd-item",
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
              root.querySelectorAll<HTMLElement>(".md-op-page > [aria-hidden='true']"),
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
        link.href = "/operating";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03、04 与 05 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 通联流程应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 通联日志不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 QSL 卡片不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 中继台不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[5], `${locale}：05 接地与防雷不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-op-gnd")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".md-op-pair"), (pair) =>
          Math.round(pair.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 两组双栏`).toHaveLength(2);
      expect(heights[0], `${locale} @ ${width} 02/03 挂载后不应低于占位`).toBeGreaterThanOrEqual(
        PLACEHOLDERS[0],
      );
      expect(heights[1], `${locale} @ ${width} 04/05 挂载后不应低于占位`).toBeGreaterThanOrEqual(
        PLACEHOLDERS[1],
      );
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风通联实务：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openOperating(page, { locale });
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
            ".md-op-run, .md-op-run-row, .md-op-step, .md-op-tx, .md-op-sheet, .md-op-log-row, .md-op-qslcard, .md-op-qslcell, .md-op-duplex, .md-op-rpt-item, .md-op-gnd-item, .md-panel-head, .md-op-scope",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          seqCols: cols(".md-op-seq-list"),
          pairCols: cols(".md-op-pair"),
          logCols: cols(".md-op-log-list"),
          qslCols: cols(".md-op-qslcard-grid"),
          rptCols: cols(".md-op-rpt-list"),
          bodyPad: Array.from(
            document.querySelectorAll(".md-op-page .md-panel-body"),
            (el) => getComputedStyle(el).padding,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.seqCols, `${tag} 四拍列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 2 : 1,
      );
      expect(layout.pairCols, `${tag} 双栏列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.logCols, `${tag} 日志列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.qslCols, `${tag} QSL 卡面列数`).toBe(width >= 480 ? 2 : 1);
      expect(layout.rptCols, `${tag} 中继要点列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.bodyPad, `${tag} 五块面板默认正文内距`).toEqual([
        "14px",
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
  test(`现代风通联实务：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openOperating(page, { theme, locale });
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

test("像素风通联实务：保留旧版五个卡片（三张字段表 + 两组圆点要点）", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/operating");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.operating-practice") })).toBeVisible();
  await expect(page.locator(".md-op-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("标准通联流程");
  expect(mainText).toContain("CQ CQ CQ, this is BG4XXX calling CQ and standing by.");
  expect(mainText).toContain("通联日志字段");
  expect(mainText).toContain("QSL 卡片信息");
  expect(mainText).toContain("中继台使用要点");
  expect(mainText).toContain("接地与防雷");
});
