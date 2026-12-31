import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  pickOption,
  seedLog,
  type SeedQso,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风竞赛 Cabrillo 日志（`/cabrillo`，S9 提交台 SUBMISSION DESK）。
 *
 * 覆盖：页头（眉标 / 后缀 / 派生计数 / 范围说明 / 样例 QSO 行）→ 5 项吸顶索引 →
 * 生成器（4 个输入 + 竞赛参数 chip + 来源计数 + 未生成骨架 / 已生成读数与带行号文本 +
 * 生成 / 下载 / 换竞赛清空）→ 文件剖面（4 概念 / 16 行头信息 / 11 列 QSO 行 / 记分带）→
 * 提交动线 4 步；索引与概念卡跳转（焦点移交、2s 高亮、不写 URL）；三语原地切换；
 * 三语 × 各档宽度零溢出与版式断言；Deferred 分批挂载与占位；深浅色 axe 扫描；
 * 像素风旧版冒烟。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];
const WIDTHS = [1440, 1024, 1023, 900, 720, 719, 640, 480, 479, 390, 360, 320];

type Entry = string | { one?: string; other: string };

function loadI18n(dir: string): Record<string, Entry> {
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
  zh: loadI18n(join(__dirname, "../../data/i18n/zh")),
  en: loadI18n(join(__dirname, "../../data/i18n/en")),
  es: loadI18n(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadBody(join(__dirname, "../../data/knowledge-i18n/en")),
  es: loadBody(join(__dirname, "../../data/knowledge-i18n/es")),
};

const ZH_REVERSE: Record<string, string> = {};
for (const [key, value] of Object.entries(UI.zh)) {
  if (typeof value === "string" && ZH_REVERSE[value] === undefined) ZH_REVERSE[value] = key;
}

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

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function uiCount(locale: Locale, key: string, count: number, args?: string[]): string {
  return fill(entryText(locale, key, count), args ?? [String(count)]);
}

/** core 中文原文的译文：界面词典反向索引优先，其次知识库词典（与 `core_text_tracked` 同口径）。 */
function coreText(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const key = ZH_REVERSE[zh];
  if (key !== undefined) return ui(locale, key);
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少译文：${zh}`);
  return zh;
}

/** 与 core `cabrillo::CABRILLO_CONCEPTS` 同序的 4 条概念。 */
const CONCEPTS: [string, string][] = [
  ["Cabrillo", "业余无线电竞赛提交日志的标准纯文本格式。"],
  ["头信息", "以 START-OF-LOG / END-OF-LOG 包裹，含台站与比赛信息。"],
  ["QSO 行", "每条记录：频率、模式、日期、时间、对方呼号、交换信息。"],
  ["记分", "按规则统计通联数、系数（分区 / 前缀 / 州）与总分。"],
];
const CONCEPT_TARGETS = ["cb-anatomy", "cb-header", "cb-qso", "cb-score"];
const CONCEPT_TONES = ["accent", "blue", "gold", "green"];

/** 与 core `cabrillo::CABRILLO_TIPS` 同序的 4 条提交要点。 */
const TIPS = [
  "用日志软件（N1MM、DXLog 等）自动导出 Cabrillo，避免手工出错。",
  "提交前核对呼号、交换信息与时间，格式错误会被拒收。",
  "在比赛官网指定截止时间前提交日志。",
  "保留原始日志，便于申诉或核对通联有效性。",
];

/** 与 core `contest::CONTESTS` 同序的 15 个竞赛。 */
const CONTESTS = [
  { id: "CQ-WW-CW", name: "CQ WW DX CW", mode: "CW", sent: "CQ 分区", rcvd: "CQ 分区", scoring: "knowledge.cb-scoring-cqww" },
  { id: "CQ-WW-SSB", name: "CQ WW DX SSB", mode: "SSB", sent: "CQ 分区", rcvd: "CQ 分区", scoring: "knowledge.cb-scoring-cqww" },
  { id: "CQ-WPX-CW", name: "CQ WPX CW", mode: "CW", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-wpx" },
  { id: "CQ-WPX-SSB", name: "CQ WPX SSB", mode: "SSB", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-wpx" },
  { id: "ARRL-DX-CW", name: "ARRL International DX CW", mode: "CW", sent: "功率", rcvd: "州 / 省", scoring: "knowledge.cb-scoring-arrldx" },
  { id: "ARRL-DX-SSB", name: "ARRL International DX SSB", mode: "SSB", sent: "功率", rcvd: "州 / 省", scoring: "knowledge.cb-scoring-arrldx" },
  { id: "OTHER", name: "其他竞赛（序号交换）", mode: null, sent: "序号", rcvd: "交换", scoring: "knowledge.cb-scoring-simple" },
  { id: "ALL-ASIAN-CW", name: "All Asian DX CW", mode: "CW", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-dxcc" },
  { id: "ALL-ASIAN-SSB", name: "All Asian DX SSB", mode: "SSB", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-dxcc" },
  { id: "JIDX-CW", name: "JIDX CW", mode: "CW", sent: "CQ 分区", rcvd: "交换", scoring: "knowledge.cb-scoring-zone" },
  { id: "JIDX-SSB", name: "JIDX SSB", mode: "SSB", sent: "CQ 分区", rcvd: "交换", scoring: "knowledge.cb-scoring-zone" },
  { id: "WAE-CW", name: "WAE DX CW", mode: "CW", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-dxcc" },
  { id: "WAE-SSB", name: "WAE DX SSB", mode: "SSB", sent: "序号", rcvd: "序号", scoring: "knowledge.cb-scoring-dxcc" },
  { id: "IARU-HF", name: "IARU HF 锦标赛", mode: null, sent: "交换", rcvd: "交换", scoring: "knowledge.cb-scoring-zone" },
  { id: "RUSSIAN-DX", name: "俄罗斯 DX", mode: null, sent: "序号", rcvd: "CQ 分区", scoring: "knowledge.cb-scoring-zone" },
];

function contestChips(locale: Locale, contest: (typeof CONTESTS)[number]) {
  return [
    contest.mode ?? ui(locale, "contest.mixed"),
    uiF(locale, "knowledge.cb-meta-exchange", [
      coreText(locale, contest.sent),
      coreText(locale, contest.rcvd),
    ]),
    uiF(locale, "knowledge.cb-meta-scoring", [ui(locale, contest.scoring)]),
  ];
}

/** 与 core `cabrillo::CABRILLO_HEADER_LINES` 同序的 16 行头信息（`CLAIMED-SCORE` 示例值取 12）。 */
const HEADER_LINES: [string, string, string][] = [
  ["START-OF-LOG", "3.0", "file"],
  ["CREATED-BY", "HamExamWeb", "meta"],
  ["CONTEST", "CQ-WW-CW", "meta"],
  ["CALLSIGN", "BG4ABC", "station"],
  ["CATEGORY-OPERATOR", "SINGLE-OP", "cat"],
  ["CATEGORY-ASSISTED", "NON-ASSISTED", "cat"],
  ["CATEGORY-BAND", "ALL", "cat"],
  ["CATEGORY-MODE", "CW", "cat"],
  ["CATEGORY-POWER", "LOW", "cat"],
  ["CATEGORY-TRANSMITTER", "ONE", "cat"],
  ["CLAIMED-SCORE", "12", "score"],
  ["GRID-LOCATOR", "PM01", "station"],
  ["LOCATION", "", "station"],
  ["NAME", "", "station"],
  ["OPERATORS", "BG4ABC", "station"],
  ["SOAPBOX", "", "station"],
];

/** 与 core `cabrillo::CABRILLO_QSO_COLUMNS` 同序的 11 列。 */
const QSO_COLUMNS: [string, string, string, string][] = [
  ["频率", "14020", "kHz", "blue"],
  ["模式", "CW", "CW / PH / FM / RY / DG", "blue"],
  ["日期", "2026-10-31", "UTC 日期", "blue"],
  ["时间", "0010", "UTC 时间", "blue"],
  ["本台", "BG4ABC", "呼号大写", "accent"],
  ["RST 发", "599", "空值补 599 / 59", "accent"],
  ["交换发", "24", "分区 / 序号 / 功率", "accent"],
  ["对方", "JA1ABC", "呼号大写", "gold"],
  ["RST 收", "599", "空值补 599 / 59", "gold"],
  ["交换收", "25", "与竞赛一致", "gold"],
  ["发射机", "0", "固定 0", "muted"],
];

const SAMPLE_QSO_LINE = "QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0";

/** Deferred 占位（`60rem` / `15rem`，root 16px 下的高度，见 performance.md §2）。 */
const PLACEHOLDERS = [960, 240];

const LEAK_PHRASES = [
  "STATIC",
  "SIG ·",
  "LOCAL · 本地日志",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "原文照录",
  "逐字照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
  "s9-cb-",
];

async function routeKnowledge(page: Page) {
  for (const lang of ["en", "es"] as const) {
    await page.route(`**/data/knowledge-i18n/${lang}.json`, (route) =>
      route.fulfill({ json: BODY[lang] }),
    );
  }
}

/** 两条 CQ WW CW 通联：JA1ABC（同洲异国 1 分 / 分区 25）+ W1AW（跨洲 3 分 / 分区 5）。 */
const SEED_QSOS: SeedQso[] = [
  {
    date: "2026-10-31",
    time: "00:10",
    freq: "14.020",
    mode: "CW",
    callsign: "JA1ABC",
    stx: "24",
    srx: "25",
    rst_sent: "599",
    rst_rcvd: "599",
    contest_id: "CQ-WW-CW",
  },
  {
    date: "2026-10-31",
    time: "00:20",
    freq: "14.021",
    mode: "CW",
    callsign: "W1AW",
    stx: "25",
    srx: "5",
    rst_sent: "599",
    rst_rcvd: "599",
    contest_id: "CQ-WW-CW",
  },
];

async function openCabrillo(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    width?: number;
    height?: number;
    entries?: SeedQso[];
    station?: { callsign: string; operator: string; gridsquare: string };
  } = {},
) {
  const {
    locale = "zh",
    theme = "dark",
    width = 1440,
    height = 1000,
    entries = [],
    station,
  } = opts;
  await page.setViewportSize({ width, height });
  await routeKnowledge(page);
  if (entries.length) await seedLog(page, entries);
  await page.addInitScript(
    ({ loc, th, book }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
      if (book) localStorage.setItem("station-book", JSON.stringify(book));
    },
    {
      loc: locale,
      th: theme,
      book: station
        ? {
            next_id: 2,
            active_id: 1,
            profiles: [{ id: 1, label: "", ...station, rig: "", antenna: "" }],
          }
        : null,
    },
  );
  await page.goto("/cabrillo", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".md-cb-page")).toBeVisible();
  await expect(page.locator("#cb-submit")).toHaveCount(1, { timeout: 15_000 });
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

/** 比对真实下载与预览的逐行原文，保留定宽空格和文件末尾的换行。 */
async function downloadCbr(page: Page, contestId: string): Promise<string> {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: ui("zh", "log.download-cbr") }).click(),
  ]);
  expect(file.suggestedFilename()).toBe(`${contestId}.cbr`);
  const path = await file.path();
  if (!path) throw new Error(`无法读取 ${contestId}.cbr`);
  const saved = readFileSync(path, "utf8");
  const preview = await page.locator("#cb-output .md-cb-line code").allTextContents();
  expect(preview[0]).toBe("START-OF-LOG: 3.0");
  expect(preview.at(-1)).toBe("END-OF-LOG:");
  expect(saved).toBe(`${preview.join("\n")}\n`);
  return saved;
}

async function revealPanels(page: Page) {
  for (const selector of ["#cb-anatomy", "#cb-submit"]) {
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

function indexEntries(locale: Locale) {
  return [
    {
      id: "cb-generate",
      no: "01",
      name: ui(locale, "knowledge.cb-index-generate"),
      count: uiF(locale, "knowledge.cb-index-count-contests", ["15"]),
    },
    {
      id: "cb-anatomy",
      no: "02",
      name: ui(locale, "knowledge.cb-index-anatomy"),
      count: uiCount(locale, "knowledge.aa-primer-meta", 4),
    },
    {
      id: "cb-qso",
      no: "03",
      name: ui(locale, "log.qso-lines"),
      count: uiF(locale, "knowledge.cb-index-count-cols", ["11"]),
    },
    {
      id: "cb-score",
      no: "04",
      name: ui(locale, "log.scoring"),
      count: uiF(locale, "knowledge.cb-index-count-score", ["4"]),
    },
    {
      id: "cb-submit",
      no: "05",
      name: ui(locale, "knowledge.cb-index-flow"),
      count: uiCount(locale, "knowledge.dcm-step-count", 4),
    },
  ];
}

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.cabrillo-logs") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.cb-kicker"));
  await expect(page.locator(".md-cb-title-en")).toHaveText(ui(locale, "knowledge.cb-title-en"));
  await expect(page.locator(".md-cb-count")).toHaveText(
    uiF(locale, "knowledge.cb-counts", ["4", "4", "15"]),
  );
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "log.standard-format-scoring-submission"),
  );
  const scope = page.locator(".md-cb-scope");
  const lead = ui(locale, "knowledge.cb-scope-lead");
  const link = ui(locale, "shell.contest-log");
  const tail = ui(locale, "knowledge.cb-scope-tail");
  await expect(scope).toHaveJSProperty("textContent", `${lead} ${link}${tail}`);
  await expect(scope.locator("a")).toHaveText(link);
  await expect(scope.locator("a")).toHaveAttribute("href", "/contest-log");

  const side = page.locator(".md-cb-head-side");
  await expect(side.locator(".md-badge")).toHaveCount(0);
  await expect(side.locator(".md-cb-head-sample")).toHaveText(SAMPLE_QSO_LINE);
  await expect(side.locator(".md-cb-head-sample")).toHaveAttribute("aria-hidden", "true");
  await expect(side.locator(".md-cb-head-sample-note")).toHaveText(
    uiF(locale, "knowledge.cb-head-sample-note", ["11"]),
  );
}

async function expectIndex(page: Page, locale: Locale) {
  const index = page.locator(".md-cb-index");
  await expect(index).toHaveCSS("position", "sticky");
  await expect(index.locator(".md-cb-index-label")).toHaveText(
    ui(locale, "knowledge.cb-index-label"),
  );
  const nav = page.getByRole("navigation", { name: ui(locale, "knowledge.cb-index-nav") });
  const rows = nav.locator("a.md-cb-index-row");
  await expect(rows).toHaveCount(5);
  const items = indexEntries(locale);
  await expect(rows.locator(".md-cb-index-no")).toHaveText(items.map((item) => item.no));
  for (const [i, item] of items.entries()) {
    const row = rows.nth(i);
    await expect(row).toHaveAttribute("href", `#${item.id}`);
    await expect(row).toHaveAttribute("aria-controls", item.id);
    await expect(row).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rst-jump-aria", [item.name, item.count]),
    );
    await expect(row).toContainText(item.name);
    await expect(row.locator(".md-cb-index-count")).toHaveText(item.count);
  }
}

async function expectOutputState(page: Page, text: string) {
  const output = page.locator("#cb-generate .md-cb-output");
  const state = output.locator(".md-cb-out-state");
  await expect(state).toHaveText(text);
  await expect(state).toHaveAttribute("aria-live", "polite");
  await expect(state).toHaveAttribute("aria-atomic", "true");
  // 逐批补入上百行时，读屏只应播报状态，不应朗读原文。
  await expect(output.locator("#cb-output")).toHaveCount(1);
  await expect(output.locator("#cb-output")).not.toHaveAttribute("aria-live");
  await expect(output.locator("[aria-live]")).toHaveCount(1);
}

async function expectGeneratorIdle(page: Page, locale: Locale) {
  const panel = page.locator("#cb-generate");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cb-gen-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    ui(locale, "knowledge.cb-gen-meta"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.cb-gen-foot"));

  const form = panel.locator(".md-cb-form");
  await expect(form.locator(".md-cb-form-no")).toHaveText("INPUT / 01");
  await expect(form.locator(".md-cb-form-note")).toHaveText(ui(locale, "knowledge.cb-form-note"));
  await expect(form.getByLabel(ui(locale, "log.station-callsign"))).toHaveValue("");
  await expect(form.getByLabel(ui(locale, "log.operator"))).toHaveValue("");
  await expect(form.getByLabel(ui(locale, "log.station-grid"))).toHaveValue("");
  await expect(form.getByRole("combobox", { name: ui(locale, "contest.contest") })).toContainText(
    coreText(locale, "CQ WW DX CW"),
  );
  await expect(form.locator(".md-cb-metachip")).toHaveText(contestChips(locale, CONTESTS[0]));
  await expect(form.locator(".md-cb-source-label")).toHaveText("SOURCE");
  await expect(form.locator(".md-cb-source-text")).toHaveText(
    fill(entryText(locale, "log.qsos-tagged-with-this", 0), ["0"]),
  );
  await expect(form.locator(".md-cb-source-text b")).toHaveText("0");
  await expect(form.locator(".md-cb-source-link")).toHaveText(
    ui(locale, "knowledge.cb-source-link"),
  );
  await expect(form.locator(".md-cb-source-link")).toHaveAttribute("href", "/contest-log");

  const generate = form.getByRole("button", { name: ui(locale, "log.generate-cabrillo") });
  await expect(generate).toBeEnabled();
  const download = form.getByRole("button", { name: ui(locale, "log.download-cbr") });
  await expect(download).toBeDisabled();
  const note = form.locator(".md-cb-action-note");
  const reason = uiF(locale, "knowledge.cb-action-note-empty", ["CQ-WW-CW"]);
  await expect(note).toHaveText(reason);
  await expect(note).toHaveAttribute("id", /^\S+$/);
  await expect(download).toHaveAttribute("aria-describedby", /^\S+$/);
  expect(await download.getAttribute("aria-describedby")).toBe(await note.getAttribute("id"));
  await expect(download).toHaveAccessibleDescription(reason);

  const output = panel.locator(".md-cb-output");
  await expect(output.locator(".md-cb-out-file code")).toHaveText("CQ-WW-CW.cbr");
  await expect(output.locator(".md-cb-lamp")).toHaveAttribute("data-on", "0");
  await expectOutputState(page, ui(locale, "knowledge.cb-state-empty"));
  await expect(output.locator(".md-cb-out-tag")).toHaveText("OUTPUT / 02");

  const empty = output.locator(".md-cb-empty");
  await expect(empty.locator(".md-cb-ghost")).toHaveAttribute("aria-hidden", "true");
  await expect(empty.locator(".md-cb-ghost-line")).toHaveText([
    "START-OF-LOG: 3.0",
    SAMPLE_QSO_LINE,
    "END-OF-LOG:",
  ]);
  const steps = empty.locator(".md-cb-steps");
  await expect(steps).toHaveAttribute("role", "group");
  await expect(steps).toHaveAttribute("aria-label", ui(locale, "knowledge.cb-empty-steps-aria"));
  await expect(steps.locator(".md-cb-step")).toHaveText([
    `01${ui(locale, "knowledge.cb-empty-step-1")}`,
    `02${ui(locale, "log.generate-cabrillo")}`,
    `03${ui(locale, "log.download-cbr")}`,
  ]);
  await expect(empty.locator(".md-cb-empty-source")).toContainText(
    ui(locale, "log.reads-records-in-the"),
  );
  await expect(empty.locator(".md-cb-empty-source a")).toHaveText(ui(locale, "shell.contest-log"));
  await expect(empty.locator(".md-cb-empty-source a")).toHaveAttribute("href", "/contest-log");
  await expect(empty.locator(".md-cb-empty-source")).toContainText(
    ui(locale, "log.automatic-serials-live-dupe"),
  );
}

async function expectAnatomy(page: Page, locale: Locale) {
  const panel = page.locator("#cb-anatomy");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cb-anatomy-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.cb-anatomy-meta", ["4", "16", "11"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.cb-anatomy-foot"),
  );

  const concepts = panel.locator(".md-cb-concepts");
  await expect(concepts).toHaveAttribute("role", "list");
  await expect(concepts).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.cb-concepts-aria", ["4"]),
  );
  const cards = concepts.locator("button.md-cb-concept");
  await expect(cards).toHaveCount(4);
  for (const [i, [name, desc]] of CONCEPTS.entries()) {
    const card = cards.nth(i);
    await expect(card).toHaveAttribute("data-tone", CONCEPT_TONES[i]);
    await expect(card).toHaveAttribute("aria-controls", CONCEPT_TARGETS[i]);
    await expect(card.locator(".md-cb-concept-no")).toHaveText(`0${i + 1}`);
    await expect(card.locator(".md-cb-concept-name")).toHaveText(coreText(locale, name));
    await expect(card.locator(".md-cb-concept-desc")).toHaveText(coreText(locale, desc));
  }

  const sheet = panel.locator(".md-cb-sheet");
  await expect(sheet).toHaveAttribute("role", "group");
  await expect(sheet).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.cb-sheet-aria", ["16", "4"]),
  );
  await expect(sheet.locator(".md-cb-sheet-file")).toHaveText("CQ-WW-CW.cbr");
  await expect(sheet.locator(".md-cb-sheet-meta")).toHaveText(
    uiF(locale, "knowledge.cb-sheet-meta", ["21", "4"]),
  );
  await expect(sheet.locator(".md-cb-sheet-bar .md-badge")).toHaveText(
    ui(locale, "knowledge.cb-sample-tag"),
  );

  const header = sheet.locator("#cb-header");
  await expect(header).toHaveAttribute("aria-labelledby", "cb-header-title");
  await expect(header.locator(".md-cb-zone-no")).toHaveText("01");
  await expect(header.locator(".md-cb-zone-title")).toHaveText(coreText(locale, "头信息"));
  await expect(header.locator(".md-cb-zone-en")).toHaveText(
    uiF(locale, "knowledge.cb-zone-header-en", ["16"]),
  );
  await expect(header.locator(".md-cb-zone-note")).toHaveText(
    ui(locale, "knowledge.cb-zone-header-note"),
  );
  await expect(header.locator(".md-cb-zone-note-line")).toHaveText(
    ui(locale, "knowledge.cb-zone-header-note-line"),
  );
  const cols = header.locator("ol.md-cb-hcol");
  await expect(cols).toHaveCount(2);
  await expect(cols.nth(0)).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.cb-header-col1-aria", ["10"]),
  );
  await expect(cols.nth(1)).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.cb-header-col2-aria", ["11", "16"]),
  );
  const lines = header.locator(".md-cb-hline");
  await expect(lines).toHaveCount(16);
  for (const [i, [key, sample, kind]] of HEADER_LINES.entries()) {
    const line = lines.nth(i);
    await expect(line).toHaveAttribute("data-kind", kind);
    await expect(line.locator(".md-cb-hno")).toHaveText(String(i + 1).padStart(2, "0"));
    await expect(line.locator(".md-cb-key")).toHaveText(key);
    if (sample) {
      await expect(line.locator(".md-cb-val")).toHaveText(sample);
      await expect(line.locator(".md-cb-null")).toHaveCount(0);
    } else {
      await expect(line.locator(".md-cb-val")).toHaveCount(0);
      await expect(line.locator(".md-cb-null")).toHaveText(ui(locale, "knowledge.cb-null"));
    }
  }

  const qso = sheet.locator("#cb-qso");
  await expect(qso.locator(".md-cb-zone-no")).toHaveText("02");
  await expect(qso.locator(".md-cb-zone-title")).toHaveText(coreText(locale, "QSO 行"));
  await expect(qso.locator(".md-cb-zone-en")).toHaveText(
    uiF(locale, "knowledge.cb-zone-qso-en", ["11"]),
  );
  await expect(qso.locator(".md-cb-zone-note")).toHaveText(
    ui(locale, "knowledge.cb-zone-qso-note"),
  );
  const raw = qso.locator(".md-cb-raw");
  await expect(raw).toHaveAttribute("role", "region");
  await expect(raw).toHaveAttribute("tabindex", "0");
  await expect(raw).toHaveAttribute("aria-label", ui(locale, "knowledge.cb-raw-aria"));
  await expect(raw.locator("code")).toHaveText(SAMPLE_QSO_LINE);
  const qsoCols = qso.locator("ol.md-cb-cols");
  await expect(qsoCols).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.cb-qso-cols-aria", ["11"]),
  );
  const colItems = qsoCols.locator(".md-cb-col");
  await expect(colItems).toHaveCount(11);
  for (const [i, [label, sample, note, tone]] of QSO_COLUMNS.entries()) {
    const col = colItems.nth(i);
    await expect(col).toHaveAttribute("data-tone", tone);
    await expect(col.locator(".md-cb-col-label")).toHaveText(coreText(locale, label));
    await expect(col.locator(".md-cb-col-value")).toHaveText(sample);
    await expect(col.locator(".md-cb-col-note")).toHaveText(coreText(locale, note));
  }
  await expect(qso.locator(".md-cb-zone-note-line")).toHaveText(
    ui(locale, "knowledge.cb-zone-qso-note-line"),
  );

  const end = sheet.locator(".md-cb-end");
  await expect(end.locator(".md-cb-end-no")).toHaveText("21");
  await expect(end.locator("code")).toHaveText("END-OF-LOG:");
  await expect(end.locator(".md-cb-end-note")).toHaveText(ui(locale, "knowledge.cb-end-note"));

  const score = panel.locator(".md-cb-score");
  await expect(score.locator(".md-cb-score-kicker")).toHaveText(
    ui(locale, "knowledge.cb-score-kicker"),
  );
  await expect(score.locator(".md-cb-score-eq b")).toHaveText(["4", "3", "12"]);
  await expect(score.locator(".md-cb-score-eq span")).toHaveText([
    ui(locale, "contest.points"),
    ui(locale, "knowledge.cb-score-mults"),
    ui(locale, "knowledge.cb-readout-score"),
  ]);
  await expect(score.locator(".md-cb-score-main p")).toHaveText(coreText(locale, CONCEPTS[3][1]));
  const cells = score.locator(".md-cb-score-cells > div");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("span")).toHaveText([
    ui(locale, "contest.analysis-qsos"),
    ui(locale, "contest.points"),
    ui(locale, "knowledge.cb-score-mults"),
    ui(locale, "knowledge.cb-readout-score"),
  ]);
  await expect(cells.locator("b")).toHaveText(["4", "4", "3", "12"]);
  await expect(cells.nth(3)).toHaveAttribute("data-tone", "accent");
  await expect(score.locator(".md-cb-score-note")).toHaveText(
    uiF(locale, "knowledge.cb-score-note", ["11"]),
  );
}

async function expectFlow(page: Page, locale: Locale) {
  const panel = page.locator("#cb-submit");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cb-flow-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.cb-flow-meta", ["4"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.cb-flow-foot"),
  );
  const steps = panel.locator(".md-cb-flow-step");
  await expect(steps).toHaveCount(4);
  const tones = ["accent", "blue", "gold", "muted"];
  const whos = [
    ui(locale, "knowledge.cb-flow-who-page"),
    ui(locale, "knowledge.cb-flow-who-hand"),
    ui(locale, "knowledge.website"),
    ui(locale, "knowledge.cb-flow-who-local"),
  ];
  const titles = [
    ui(locale, "learning.export"),
    ui(locale, "morse.check"),
    ui(locale, "learning.submit"),
    ui(locale, "knowledge.cb-flow-title-keep"),
  ];
  const notes = [
    ui(locale, "knowledge.cb-flow-note-export"),
    ui(locale, "knowledge.cb-flow-note-check"),
    ui(locale, "knowledge.cb-flow-note-submit"),
    ui(locale, "knowledge.cb-flow-note-keep"),
  ];
  for (let i = 0; i < 4; i += 1) {
    const step = steps.nth(i);
    await expect(step).toHaveAttribute("data-tone", tones[i]);
    await expect(step.locator(".md-cb-flow-no")).toHaveText(`0${i + 1}`);
    await expect(step.locator(".md-cb-flow-who")).toHaveText(whos[i]);
    await expect(step.locator(".md-cb-flow-title")).toHaveText(titles[i]);
    await expect(step.locator(".md-cb-flow-tip")).toHaveText(coreText(locale, TIPS[i]));
    await expect(step.locator(".md-cb-flow-note")).toHaveText(notes[i]);
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectIndex(page, locale);
  await expectGeneratorIdle(page, locale);
  await expectAnatomy(page, locale);
  await expectFlow(page, locale);

  const text = await page.locator(".md-cb-page").innerText();
  for (const phrase of LEAK_PHRASES) {
    expect(text.includes(phrase), `设计期说明「${phrase}」不应出现在产品页`).toBe(false);
  }
}

test("现代风 Cabrillo：页头、索引、未生成态、文件剖面与提交动线", async ({ page }) => {
  await openCabrillo(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
});

test("现代风 Cabrillo：预填台站后直接生成并下载，呼号与网格均大写", async ({ page }) => {
  await openCabrillo(page, {
    entries: SEED_QSOS,
    station: { callsign: "bg4abc", operator: "BG4ABC", gridsquare: "pm01" },
  });
  const form = page.locator("#cb-generate .md-cb-form");
  await expect(form.getByLabel("本台呼号")).toHaveValue("bg4abc");
  await expect(form.getByLabel("操作员")).toHaveValue("BG4ABC");
  await expect(form.getByLabel("本台网格")).toHaveValue("pm01");
  await expect(form.locator(".md-cb-source-text")).toHaveText("日志中标记为该竞赛的通联：2 条");
  await expect(form.locator(".md-cb-source-text b")).toHaveText("2");
  // 不触发输入事件，预填的小写值也必须在导出时规范化。
  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  const saved = await downloadCbr(page, "CQ-WW-CW");
  expect(saved).toMatch(/^CALLSIGN: BG4ABC$/m);
  expect(saved).toMatch(/^GRID-LOCATOR: PM01$/m);
});

test("现代风 Cabrillo：OTHER 的 144.100 MHz FM 按波段代码与独立模式导出", async ({ page }) => {
  await openCabrillo(page, {
    entries: [
      ...SEED_QSOS,
      {
        contest_id: "OTHER",
        callsign: "JA1ABC",
        date: "2026-10-31",
        time: "00:30",
        freq: "144.100",
        mode: "FM",
        rst_sent: "57",
        stx: "001",
        rst_rcvd: "58",
        srx: "002",
      },
    ],
  });
  const form = page.locator("#cb-generate .md-cb-form");
  await form.getByLabel("本台呼号").fill("BG4ABC");
  await pickOption(form, "竞赛", ui("zh", "contest.other-contests-serial-exchange"));
  await expect(form.locator(".md-cb-source-text b")).toHaveText("1");
  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  const saved = await downloadCbr(page, "OTHER");
  expect(saved).toMatch(/^CONTEST: OTHER$/m);
  expect(saved).toMatch(/^CATEGORY-MODE: MIXED$/m);
  expect(saved.split("\n").filter((line) => line.startsWith("QSO:"))).toEqual([
    expect.stringMatching(/^QSO: +144 FM 2026-10-31 0030 BG4ABC +57 001 +JA1ABC +58 002 +0$/),
  ]);
});

test("现代风 Cabrillo：生成、读数、行类型、下载与改输入不自动重生成", async ({ page }) => {
  await openCabrillo(page, { entries: SEED_QSOS });
  const panel = page.locator("#cb-generate");
  const form = panel.locator(".md-cb-form");
  const fillInput = async (label: string, value: string) => {
    const input = form.getByLabel(label);
    await input.fill(value);
  };
  await fillInput("本台呼号", "bg4abc");
  await expect(form.getByLabel("本台呼号")).toHaveValue("BG4ABC");
  await fillInput("本台网格", "pm01");
  await expect(form.getByLabel("本台网格")).toHaveValue("PM01");
  await expect(panel.locator(".md-cb-out-state")).toHaveText("未生成");

  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  const output = panel.locator(".md-cb-output");
  await expect(output.locator(".md-cb-lamp")).toHaveAttribute("data-on", "1");
  await expectOutputState(page, "已生成 · 19 行");
  await expect(output.locator(".md-cb-out-state")).toHaveAttribute("data-on", "1");
  await expect(form.locator(".md-cb-action-note")).toHaveText("下载 CQ-WW-CW.cbr · text/plain");
  const download = form.getByRole("button", { name: "下载 .cbr" });
  await expect(download).toBeEnabled();

  const cells = output.locator(".md-cb-readout-cell");
  await expect(cells).toHaveCount(3);
  await expect(cells.locator("span")).toHaveText(["通联", "自报分数", "文件行数"]);
  await expect(cells.locator("b")).toHaveText(["2", "16", "19"]);
  await expect(cells.nth(0).locator("i")).toHaveText("条");
  await expect(cells.nth(1).locator("i")).toHaveText("CLAIMED-SCORE");
  await expect(cells.nth(2).locator("i")).toHaveText("行");
  await expect(output.locator(".md-cb-readout")).toHaveAttribute("aria-label", "输出读数");

  const code = output.locator(".md-cb-code");
  await expect(code).toHaveAttribute("role", "region");
  await expect(code).toHaveAttribute("tabindex", "0");
  await expect(code).toHaveAttribute("aria-label", "CQ-WW-CW.cbr 的生成结果（可横向滚动）");
  const lines = code.locator(".md-cb-line");
  await expect(lines).toHaveCount(19);
  await expect(lines.nth(0).locator("code")).toHaveText("START-OF-LOG: 3.0");
  await expect(lines.nth(0)).toHaveAttribute("data-kind", "file");
  await expect(lines.nth(0).locator(".md-cb-lno")).toHaveText("01");
  await expect(lines.nth(1).locator("code")).toHaveText("CREATED-BY: HamExamWeb");
  await expect(lines.nth(1)).toHaveAttribute("data-kind", "meta");
  await expect(lines.nth(3).locator("code")).toHaveText("CALLSIGN: BG4ABC");
  await expect(lines.nth(3)).toHaveAttribute("data-kind", "station");
  await expect(lines.nth(4)).toHaveAttribute("data-kind", "cat");
  await expect(lines.nth(10).locator("code")).toHaveText("CLAIMED-SCORE: 16");
  await expect(lines.nth(10)).toHaveAttribute("data-kind", "score");
  await expect(lines.nth(11).locator("code")).toHaveText("GRID-LOCATOR: PM01");
  await expect(lines.nth(12).locator("code")).toHaveText("LOCATION:");
  await expect(lines.nth(14).locator("code")).toHaveText("OPERATORS: BG4ABC");
  const qsoRows = code.locator(".md-cb-line[data-kind='qso']");
  await expect(qsoRows).toHaveCount(2);
  await expect(qsoRows.nth(0).locator("code")).toHaveText(
    /^QSO:\s+14020 CW 2026-10-31 0010 BG4ABC\s+599 24\s+JA1ABC\s+599 25\s+0$/,
  );
  await expect(qsoRows.nth(1).locator("code")).toHaveText(
    /^QSO:\s+14021 CW 2026-10-31 0020 BG4ABC\s+599 25\s+W1AW\s+599 5\s+0$/,
  );
  await expect(lines.nth(18).locator("code")).toHaveText("END-OF-LOG:");
  await expect(lines.nth(18)).toHaveAttribute("data-kind", "file");
  await expect(output.locator(".md-cb-result-foot")).toHaveText("按时间排序 · 重复不计分");

  // 改输入不自动重生成：改呼号后输出仍是上一次的结果。
  await fillInput("本台呼号", "W1AW");
  await expect(lines.nth(3).locator("code")).toHaveText("CALLSIGN: BG4ABC");
  await expect(panel.locator(".md-cb-out-state")).toHaveText("已生成 · 19 行");

  // 操作员留空时 OPERATORS 回落本台呼号。
  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  await expect(output.locator(".md-cb-line").nth(3).locator("code")).toHaveText("CALLSIGN: W1AW");
  await expect(output.locator(".md-cb-line").nth(14).locator("code")).toHaveText("OPERATORS: W1AW");

  const saved = await downloadCbr(page, "CQ-WW-CW");
  expect(saved).toMatch(/^CALLSIGN: W1AW$/m);
});

test("现代风 Cabrillo：0 条 QSO 状态与换竞赛清空输出", async ({ page }) => {
  await openCabrillo(page, { entries: SEED_QSOS });
  const panel = page.locator("#cb-generate");
  const form = panel.locator(".md-cb-form");
  await form.getByLabel("本台呼号").fill("BG4ABC");

  // 切到俄罗斯 DX（样例里 0 条标记通联）：输出清空、来源计数 0 条、参数 chip 更新。
  const contestSelect = form.getByRole("combobox", { name: "竞赛" });
  await contestSelect.click();
  await page.getByRole("option", { name: "俄罗斯 DX" }).click();
  await expect(contestSelect).toContainText("俄罗斯 DX");
  await expect(form.locator(".md-cb-source-text")).toHaveText("日志中标记为该竞赛的通联：0 条");
  const russian = CONTESTS.find((contest) => contest.id === "RUSSIAN-DX")!;
  await expect(form.locator(".md-cb-metachip")).toHaveText(contestChips("zh", russian));
  await expect(form.locator(".md-cb-action-note")).toHaveText("生成后可下载 · 文件名 RUSSIAN-DX.cbr");
  await expect(panel.locator(".md-cb-out-file code")).toHaveText("RUSSIAN-DX.cbr");
  await expect(panel.locator(".md-cb-out-state")).toHaveText("未生成");
  await expect(form.getByRole("button", { name: "下载 .cbr" })).toBeDisabled();
  await expect(form.getByLabel("本台呼号")).toHaveValue("BG4ABC");

  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  const output = panel.locator(".md-cb-output");
  await expect(output.locator(".md-cb-out-state")).toHaveText("已生成 · 17 行");
  await expect(output.locator(".md-cb-readout-cell b")).toHaveText(["0", "0", "17"]);
  await expect(output.locator(".md-cb-readout-cell").nth(0).locator("i")).toHaveText("条");
  await expect(output.locator(".md-cb-line")).toHaveCount(17);
  await expect(output.locator(".md-cb-line[data-kind='qso']")).toHaveCount(0);
  await expect(output.locator(".md-cb-result-foot")).toHaveText(
    "0 条 QSO · 只生成头信息与 END-OF-LOG",
  );

  // 换回 CQ WW CW：输出再次清空，下载禁用，输入值保留。
  await contestSelect.click();
  await page.getByRole("option", { name: "CQ WW DX CW" }).click();
  await expect(panel.locator(".md-cb-out-state")).toHaveText("未生成");
  await expect(panel.locator(".md-cb-empty")).toHaveCount(1);
  await expect(form.getByRole("button", { name: "下载 .cbr" })).toBeDisabled();
  await expect(form.getByLabel("本台呼号")).toHaveValue("BG4ABC");
  await expect(form.locator(".md-cb-source-text")).toHaveText("日志中标记为该竞赛的通联：2 条");
});

test("现代风 Cabrillo：重选当前竞赛不清空输出，真正换竞赛才清空", async ({ page }) => {
  await openCabrillo(page, { entries: SEED_QSOS });
  const panel = page.locator("#cb-generate");
  const form = panel.locator(".md-cb-form");
  await form.getByRole("button", { name: "生成 Cabrillo" }).click();
  await expect(panel.locator(".md-cb-out-state")).toHaveText("已生成 · 19 行");
  // 等生成提示退场，避免干扰后面的「不弹切换提示」断言。
  const toast = page.locator('[data-slot="toast-text"]');
  await expect(toast).toHaveText(uiF("zh", "knowledge.cb-toast-generated", ["CQ-WW-CW.cbr", "19"]));
  await expect(toast).toHaveCount(0, { timeout: 8_000 });

  const contestSelect = form.getByRole("combobox", { name: "竞赛" });
  await contestSelect.click();
  await page.getByRole("option", { name: "CQ WW DX CW" }).click();
  await settleFrames(page);
  await expect(panel.locator(".md-cb-out-state")).toHaveText("已生成 · 19 行");
  await expect(panel.locator(".md-cb-line")).toHaveCount(19);
  await expect(form.getByRole("button", { name: "下载 .cbr" })).toBeEnabled();
  await expect(toast).toHaveCount(0);

  await contestSelect.click();
  await page.getByRole("option", { name: "CQ WW DX SSB" }).click();
  await expect(panel.locator(".md-cb-out-state")).toHaveText("未生成");
  await expect(panel.locator(".md-cb-empty")).toHaveCount(1);
  await expect(form.getByRole("button", { name: "下载 .cbr" })).toBeDisabled();
  await expect(toast).toHaveText(uiF("zh", "knowledge.cb-toast-switched", ["CQ WW DX SSB"]));
});

test("现代风 Cabrillo：长日志首批 60 行、每批再补 120 行，下载包含全部通联", async ({ page }) => {
  const many: SeedQso[] = Array.from({ length: 200 }, (_, i) => ({
    date: "2026-10-31",
    time: `${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`,
    freq: "14.020",
    mode: "CW",
    callsign: `JA${String(i + 1).padStart(3, "0")}AB`,
    stx: "24",
    srx: String(24 + (i % 3)),
    rst_sent: "599",
    rst_rcvd: "599",
    contest_id: "CQ-WW-CW",
  }));
  await openCabrillo(page, { entries: many });
  const panel = page.locator("#cb-generate");
  const form = panel.locator(".md-cb-form");
  await form.getByLabel("本台呼号").fill("BG4ABC");

  // 在点击前开始观察，只记非零行数的变化；逐帧轮询或等一次微任务都会漏掉中间态。
  const batches = await form
    .getByRole("button", { name: "生成 Cabrillo" })
    .evaluate((btn) => new Promise<number[]>((resolve) => {
      const output = document.getElementById("cb-output")!;
      const counts: number[] = [];
      const observer = new MutationObserver(() => {
        const count = output.querySelectorAll(".md-cb-line").length;
        if (count > 0 && count !== counts.at(-1)) counts.push(count);
        if (count >= 217) finish();
      });
      function finish() {
        observer.disconnect();
        clearTimeout(timer);
        resolve(counts);
      }
      const timer = setTimeout(finish, 15_000);
      observer.observe(output, { childList: true, subtree: true });
      (btn as HTMLButtonElement).click();
    }));
  expect(batches).toEqual([60, 180, 217]);
  await expectOutputState(page, "已生成 · 217 行");
  await expect(panel.locator(".md-cb-line")).toHaveCount(217);
  await expect(panel.locator(".md-cb-readout-cell b")).toHaveText(["200", "800", "217"]);
  await expect(panel.locator(".md-cb-line").nth(10).locator("code")).toHaveText("CLAIMED-SCORE: 800");
  await expect(panel.locator(".md-cb-line").nth(216).locator("code")).toHaveText("END-OF-LOG:");
  const saved = await downloadCbr(page, "CQ-WW-CW");
  const qsos = saved.split("\n").filter((line) => line.startsWith("QSO:"));
  expect(qsos.map((line) => line.split(/\s+/)[8])).toEqual(many.map((qso) => qso.callsign));
});

test("现代风 Cabrillo：提交动线挂载前点击索引，挂载后聚焦且不写 URL", async ({ page }) => {
  type Probe = Window & { earlyJumpFrom?: string };
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const observer = new MutationObserver(() => {
      const row = document.querySelector<HTMLAnchorElement>('.md-cb-index-row[href="#cb-submit"]');
      if (!row) return;
      observer.disconnect();
      // 只在目标缺席时点击；等 Playwright 判断链接可点，往往两块面板都已挂载。
      if (document.getElementById("cb-submit")) return;
      (window as Probe).earlyJumpFrom = location.href;
      row.click();
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await openCabrillo(page);
  const before = await page.evaluate(() => (window as Probe).earlyJumpFrom);
  expect(before, "点击时 #cb-submit 必须尚未挂载").toMatch(/\/cabrillo$/);
  await expect(page.locator("#cb-submit")).toBeFocused();
  await expect(page.locator('.md-cb-index-row[aria-controls="cb-submit"]'))
    .toHaveAttribute("aria-current", "location");
  expect(page.url()).toBe(before);
});

test("现代风 Cabrillo：索引与概念卡跳转高亮 2s、移交焦点且不写 URL", async ({ page }) => {
  await openCabrillo(page);
  await revealPanels(page);
  const url = page.url();

  for (const item of indexEntries("zh")) {
    await page.locator("a.md-cb-index-row").filter({ hasText: item.name }).click();
    const target = page.locator(`#${item.id}`);
    await expect(target).toHaveAttribute("data-on", "1");
    await expect(target).toBeFocused();
    const row = page.locator(`.md-cb-index-row[aria-controls='${item.id}']`);
    await expect(row).toHaveAttribute("data-on", "1");
    await expect(row).toHaveAttribute("aria-current", "location");
    expect(page.url()).toBe(url);
  }
  // 2s 后高亮与 aria-current 自动清除。
  await expect(page.locator(".md-cb-index-row[aria-current]")).toHaveCount(0, {
    timeout: 5_000,
  });
  await expect(page.locator(".md-cb-page [data-on='1']")).toHaveCount(0);

  // 概念卡：头信息 → #cb-header；QSO 行 → #cb-qso；记分 → #cb-score。
  for (const [i, targetId] of [
    [1, "cb-header"],
    [2, "cb-qso"],
    [3, "cb-score"],
  ] as const) {
    await page.locator("button.md-cb-concept").nth(i).click();
    const target = page.locator(`#${targetId}`);
    await expect(target).toHaveAttribute("data-on", "1");
    await expect(target).toBeFocused();
  }
  await expect(page.locator(".md-cb-page [data-on='1']")).toHaveCount(0, {
    timeout: 5_000,
  });
  expect(page.url()).toBe(url);
});

test("现代风 Cabrillo：原地切换语言时页头、生成器与两块面板同步更新", async ({ page }) => {
  await openCabrillo(page, { width: 390, height: 844 });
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

/** 表单内的长标签可能先挤进内距，整页仍无横滚；输出区只有代码屏允许自行滚动。 */
async function expectGeneratorFit(page: Page, tag: string, generated: boolean) {
  const layout = await page.locator("#cb-generate").evaluate((panel, ready) => {
    const groups: [string, number][] = [
      [".md-cb-form", 1],
      [".md-cb-fields", 1],
      [".md-cb-fields .md-field", 4],
      [".md-cb-fields [role='combobox']", 1],
      [".md-cb-contest-meta", 1],
      [".md-cb-metachip", 3],
      [".md-cb-source", 1],
      [".md-cb-actions button", 2],
      [".md-cb-action-note", 1],
      [".md-cb-out-head", 1],
      [".md-cb-out-file", 1],
      [".md-cb-out-state", 1],
    ];
    if (ready) {
      groups.push(
        [".md-cb-result", 1],
        [".md-cb-readout-cell", 3],
        [".md-cb-readout-cell span", 3],
        [".md-cb-result-foot", 1],
      );
    } else {
      groups.push([".md-cb-empty", 1], [".md-cb-step", 3]);
    }
    const issues: string[] = [];
    for (const [selector, expected] of groups) {
      const nodes = panel.querySelectorAll(selector);
      if (nodes.length !== expected) {
        issues.push(`${selector}：应有 ${expected} 个，实际 ${nodes.length}`);
      }
      for (const el of nodes) {
        const box = el.getBoundingClientRect();
        const parent = el.parentElement!.getBoundingClientRect();
        const overflow = Math.max(
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
          parent.left - box.left,
          box.right - parent.right,
        );
        if (!box.width || !box.height || overflow > 1) {
          issues.push(
            `${selector}：${box.width}×${box.height}，越界 ${overflow}px，${el.textContent?.slice(0, 80)}`,
          );
        }
      }
    }
    return { issues, overflow: document.documentElement.scrollWidth - innerWidth };
  }, generated);
  expect(layout.overflow, `${tag} 整页横向溢出`).toBeLessThanOrEqual(1);
  expect(layout.issues, `${tag} 表单或输出屏裁切`).toEqual([]);
}

for (const locale of LOCALES) {
  test(`现代风 Cabrillo：${locale} 译文与各档版式`, async ({ page }) => {
    await openCabrillo(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const cs = (sel: string) => getComputedStyle(document.querySelector(sel) as HTMLElement);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-cb-index-row, .md-cb-concept, .md-cb-sheet-bar, .md-cb-zone-head, .md-cb-hline, .md-cb-hcode, .md-cb-col, .md-cb-end, .md-cb-score-main, .md-cb-score-cells > div, .md-cb-flow-step, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        // 只量 .md-cb-hline 抓不到内部 code 的省略号；键和值是行内元素，按分行后的字框量。
        const parts = Array.from(document.querySelectorAll(".md-cb-hcode > span"));
        const clippedParts = parts.filter((part) => {
          const code = part.parentElement!.getBoundingClientRect();
          const fragments = Array.from(part.getClientRects());
          return !fragments.length ||
            fragments.some((r) => r.left < code.left - 1 || r.right > code.right + 1);
        });
        const hanLeaves = Array.from(
          document.querySelectorAll(
            ".md-cb-scope, .md-cb-head-sample-note, .md-cb-count, .md-cb-index-label, .md-cb-index-row > span, .md-cb-index-count, .md-cb-form-note, .md-cb-metachip, .md-cb-source-label, .md-cb-source-text, .md-cb-source-link, .md-cb-action-note, .md-cb-out-state, .md-cb-empty-source, .md-cb-step, .md-cb-concept-name, .md-cb-concept-desc, .md-cb-sheet-file, .md-cb-sheet-meta, .md-cb-sheet-bar .md-badge, .md-cb-zone-title, .md-cb-zone-note, .md-cb-zone-note-line, .md-cb-null, .md-cb-col-label, .md-cb-col-note, .md-cb-end-note, .md-cb-score-kicker, .md-cb-score-eq span, .md-cb-score-main p, .md-cb-score-cells span, .md-cb-score-note, .md-cb-flow-who, .md-cb-flow-title, .md-cb-flow-tip, .md-cb-flow-note, .md-panel-head-title, .md-panel-head-meta, .md-panel-foot",
          ),
        ).filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        return {
          clipped: boxes.filter((b) => b.overflow > 1),
          headerCount: document.querySelectorAll(".md-cb-hcode").length,
          partCount: parts.length,
          clippedParts: clippedParts.map((part) => part.textContent),
          titleSize: cs(".md-article-title").fontSize,
          suffixSize: cs(".md-cb-title-en").fontSize,
          headCols: cols(".md-page-head"),
          headW: rect(".md-page-head").width,
          sideW: rect(".md-cb-head-side").width,
          genCols: cols(".md-cb-gen-body"),
          formCols: cols(".md-cb-fields"),
          conceptsCols: cols(".md-cb-concepts"),
          colsCols: cols(".md-cb-cols"),
          flowCols: cols(".md-cb-flow"),
          scoreCols: cs(".md-cb-score").gridTemplateColumns.split(" ").length,
          metaBasis: cs(".md-cb-page .md-panel-head-meta").flexBasis,
          hanCount: hanLeaves.length,
          minHan: hanLeaves.length
            ? Math.min(...hanLeaves.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      await expectGeneratorFit(page, `${tag} 未生成`, false);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.headerCount, `${tag} 头信息代码行`).toBe(HEADER_LINES.length);
      const nonempty = HEADER_LINES.filter(([, value]) => value).length;
      expect(layout.partCount, `${tag} 头信息键和值`).toBe(HEADER_LINES.length + nonempty);
      expect(layout.clippedParts, `${tag} 头信息键或值裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.suffixSize, `${tag} 页头后缀字号`).toBe("12px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, `${tag} 页头右栏`).toBeLessThanOrEqual(380);
      } else {
        expect(layout.sideW, `${tag} 右栏铺满整宽`).toBeCloseTo(layout.headW, 0);
      }
      expect(layout.genCols, `${tag} 生成器列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.formCols, `${tag} 表单字段列数`).toBe(width >= 1024 ? 1 : width >= 720 ? 2 : 1);
      expect(layout.conceptsCols, `${tag} 概念卡列数`).toBe(
        width >= 1024 ? 4 : width >= 480 ? 2 : 1,
      );
      expect(layout.colsCols, `${tag} QSO 列数`).toBe(
        width >= 1024 ? 11 : width >= 720 ? 6 : width >= 480 ? 3 : 2,
      );
      expect(layout.flowCols, `${tag} 提交动线列数`).toBe(width >= 1024 ? 4 : width >= 720 ? 2 : 1);
      expect(layout.scoreCols, `${tag} 记分带列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.metaBasis, `${tag} 面板 meta 折行`).toBe(width < 720 ? "100%" : "auto");
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });

  test(`现代风 Cabrillo：${locale} 已生成态各档版式与 320px 全部 15 个竞赛`, async ({ page }) => {
    await openCabrillo(page, { locale, entries: SEED_QSOS });
    const form = page.locator("#cb-generate .md-cb-form");
    await form.getByLabel(ui(locale, "log.station-callsign")).fill("BG4ABC");
    await expect(form.locator(".md-cb-source-text b")).toHaveText("2");
    await form.getByRole("button", { name: ui(locale, "log.generate-cabrillo") }).click();
    await expectOutputState(page, uiF(locale, "knowledge.cb-state-done", ["19"]));
    const output = page.locator("#cb-output");
    await expect(output.locator(".md-cb-readout-cell b")).toHaveText(["2", "16", "19"]);
    await expect(output.locator(".md-cb-readout-cell span")).toHaveText([
      ui(locale, "contest.analysis-qsos"),
      ui(locale, "knowledge.cb-readout-score"),
      ui(locale, "knowledge.cb-readout-lines"),
    ]);
    await expect(output.locator(".md-cb-result-foot")).toHaveText(
      ui(locale, "knowledge.cb-result-foot"),
    );
    await expect(output.locator(".md-cb-line")).toHaveCount(19);
    await expect(form.getByRole("button", { name: ui(locale, "log.download-cbr") }))
      .toHaveAccessibleDescription(uiF(locale, "knowledge.cb-action-note-ready", ["CQ-WW-CW"]));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      await expectGeneratorFit(page, `${locale} @ ${width} 已生成`, true);
    }
    const screen = output.locator(".md-cb-code");
    await expect(screen).toHaveCSS("overflow-x", "auto");
    expect(await screen.evaluate((el) => el.scrollWidth - el.clientWidth), "320px 下代码屏内横滚")
      .toBeGreaterThan(0);

    // 最窄档复用这一页。先切离默认项，最后再选回，保证每项都实际触发切换。
    expect(page.viewportSize()?.width).toBe(320);
    const select = form.getByRole("combobox", { name: ui(locale, "contest.contest") });
    await select.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const names = CONTESTS.map(({ name }) => coreText(locale, name));
    expect(names).toHaveLength(15);
    for (const [i, contest] of [...CONTESTS.slice(1), CONTESTS[0]].entries()) {
      const name = coreText(locale, contest.name);
      await select.click();
      if (i === 0) await expect(page.getByRole("option")).toHaveText(names);
      await page.getByRole("option", { name, exact: true }).click();
      // 退场中的下拉仍会计入字段的 scrollHeight。
      await form.locator('[role="listbox"]').waitFor({ state: "detached" });
      await expect(select).toHaveText(name);
      await expect(form.locator(".md-cb-metachip")).toHaveText(contestChips(locale, contest));
      await expect(page.locator(".md-cb-out-file code")).toHaveText(`${contest.id}.cbr`);
      await expectGeneratorFit(page, `${locale} @ 320 ${contest.id}`, false);
    }
  });

  test(`现代风 Cabrillo：${locale} 首帧挂页头 / 索引 / 生成器，两块面板独立延后`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await routeKnowledge(page);
    if (locale !== "zh") {
      // 占位高度取决于目标语言的换行，不能拿回退中文的高度充数。
      const entries = Object.entries(UI[locale]);
      const flat = Object.fromEntries(entries.filter(([, v]) => typeof v === "string"));
      const plural = Object.fromEntries(entries.filter(([, v]) => typeof v !== "string"));
      await page.route(`**/data/i18n/${locale}.json`, (route) =>
        route.fulfill({ json: { flat, plural } }),
      );
    }
    await page.addInitScript((loc) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/contest");
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    await expect(page.locator(".md-ct-page .md-page-head-kicker")).toHaveText(
      ui(locale, "knowledge.ct-kicker"),
    );
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-cb-page .md-page-head",
        ".md-cb-index",
        "#cb-generate .md-cb-form",
        "#cb-anatomy .md-cb-concept",
        "#cb-submit .md-cb-flow-step",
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
              root.querySelectorAll<HTMLElement>(".md-cb-page > [aria-hidden='true']"),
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
        link.href = "/cabrillo";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：五块标记都应挂载`).not.toContain(0);
    expect(batches[0], `${locale}：页头应在首帧`).toBeGreaterThan(0);
    expect(batches[1], `${locale}：索引应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：生成器应与页头同帧`).toBe(batches[0]);
    expect(batches[3], `${locale}：文件剖面不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：提交动线不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：两个 Deferred 不应在同一批挂载`).not.toBe(batches[3]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    // 概念和要点在界面词典也能命中；另等仅由知识库提供的 QSO 短注（如「空值补 599 / 59」）。
    await expect(page.locator("#cb-anatomy .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.cb-anatomy-title"),
    );
    await expect(page.locator("#cb-qso .md-cb-col-note")).toHaveText(
      QSO_COLUMNS.map(([, , note]) => coreText(locale, note)),
    );
    await expect(page.locator("#cb-submit .md-cb-flow-tip")).toHaveText(
      TIPS.map((tip) => coreText(locale, tip)),
    );
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#cb-anatomy", "#cb-submit"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 两块面板`).toHaveLength(2);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 1} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(placeholder);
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
  test(`现代风 Cabrillo：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await openCabrillo(page, { theme, locale, width, height: 1000 });
    await revealPanels(page);
    await waitSettled(page);
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .flatMap((v) => v.nodes.map((node) => `${v.id} ${node.target.join(" ")}: ${node.failureSummary}`))
      .join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风 Cabrillo：保留旧版说明卡与生成器", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cabrillo");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.cabrillo-logs") })).toBeVisible();
  await expect(page.locator(".md-cb-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain(ui("zh", "log.format-structure"));
  expect(mainText).toContain(ui("zh", "log.submission-tips"));
  expect(mainText).toContain(ui("zh", "log.contest-log-generator"));
  expect(mainText).toContain("业余无线电竞赛提交日志的标准纯文本格式。");
  expect(mainText).toContain("用日志软件（N1MM、DXLog 等）自动导出 Cabrillo，避免手工出错。");
  await expect(
    page.getByRole("button", { name: ui("zh", "log.generate-cabrillo") }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: ui("zh", "log.download-cbr") })).toBeDisabled();
});
