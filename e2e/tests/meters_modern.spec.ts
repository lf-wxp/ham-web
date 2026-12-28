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
 * 现代风测量仪表（`/meters`，S9 仪表台 INSTRUMENT BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 范围说明 / 380px 三族九槽仪表台 /
 * 4 项读数（Measured 版式，蓝 → 金 → 绿 → 紫）/ 01 台面（说明 + 四色图例 +
 * A 电与场 2 + B 功率与匹配 4 + C 波形与频谱 3，九张表面示意卡）/ 02 选表盘
 * （17 项「量 → 表」，三列 5 / 7 / 5）；三语 × 13 档宽度零溢出与版式断言、
 * Deferred 分批挂载与占位、九张表面固定比例锁盒、深浅色 axe 扫描、像素风旧版冒烟。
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

/** 计数词条里量词所在的半段（与 `BandReading::counted` 的 `count_unit` 同口径）。 */
function unit(locale: Locale, key: string, count: number): string {
  return uiCount(locale, key, count).replace(String(count), "").trim();
}

/** 知识库正文译文：名称 / 测量对象 / 用途；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const FAMILIES = [
  { key: "electric", letter: "A", tone: "blue", nameKey: "knowledge.mtr-family-electric", count: 2 },
  { key: "power", letter: "B", tone: "gold", nameKey: "knowledge.mtr-family-power", count: 4 },
  { key: "wave", letter: "C", tone: "green", nameKey: "knowledge.mtr-family-wave", count: 3 },
] as const;

type FamilyKey = (typeof FAMILIES)[number]["key"];

const UNITS = [
  {
    kind: "dmm",
    family: "electric",
    tone: "blue",
    en: "DMM",
    faceEn: "DMM",
    name: "万用表",
    targetText: "电压 / 电流 / 电阻 / 通断",
    use: "最基础仪表，检修与调试必备，可测交直流电压、电阻、电流。",
  },
  {
    kind: "swr",
    family: "power",
    tone: "gold",
    en: "SWR METER",
    faceEn: "SWR",
    name: "驻波表（SWR 表）",
    targetText: "驻波比 / 正向与反向功率",
    use: "串接在电台与天线之间，检测天线系统匹配情况。",
  },
  {
    kind: "power",
    family: "power",
    tone: "accent",
    en: "POWER METER",
    faceEn: "PWR",
    name: "功率计",
    targetText: "发射功率",
    use: "测量发射机实际输出功率，常与驻波表合一。",
  },
  {
    kind: "analyzer",
    family: "power",
    tone: "green",
    en: "ANTENNA ANALYZER",
    faceEn: "ANT",
    name: "天线分析仪",
    targetText: "阻抗 / 驻波 / 谐振频率",
    use: "扫频测量天线谐振点与阻抗，调天线利器。",
  },
  {
    kind: "field",
    family: "electric",
    tone: "violet",
    en: "FIELD METER",
    faceEn: "FIELD",
    name: "场强仪",
    targetText: "电场强度",
    use: "测量某处信号场强，用于评估辐射与天线方向图。",
  },
  {
    kind: "counter",
    family: "wave",
    tone: "blue",
    en: "FREQUENCY COUNTER",
    faceEn: "CNT",
    name: "频率计",
    targetText: "频率",
    use: "精确测量信号频率，校准发射机。",
  },
  {
    kind: "scope",
    family: "wave",
    tone: "green",
    en: "OSCILLOSCOPE",
    faceEn: "SCOPE",
    name: "示波器",
    targetText: "波形 / 幅度 / 周期",
    use: "观察信号波形，分析放大、调制与失真。",
  },
  {
    kind: "load",
    family: "power",
    tone: "violet",
    en: "DUMMY LOAD",
    faceEn: "LOAD",
    name: "假负载",
    targetText: "吸收功率",
    use: "替代天线的纯阻性负载，调机不发信号时使用，避免干扰。",
  },
  {
    kind: "spectrum",
    family: "wave",
    tone: "violet",
    en: "SPECTRUM ANALYZER",
    faceEn: "SPEC",
    name: "频谱分析仪",
    targetText: "频谱",
    use: "观察信号的频谱分布，分析杂散与谐波。",
  },
] as const;

type Unit = (typeof UNITS)[number];

function familyUnits(key: FamilyKey): Unit[] {
  return UNITS.filter((u) => u.family === key);
}

function targetLabels(locale: Locale, unit: Unit): string[] {
  return body(locale, unit.targetText).split(" / ");
}

function shortName(locale: Locale, unit: Unit): string {
  return body(locale, unit.name).replace(/\s*[（(].*$/u, "");
}

function familyHint(locale: Locale, key: FamilyKey): string {
  return familyUnits(key)
    .flatMap((u) => targetLabels(locale, u))
    .join(" / ");
}

function familyName(locale: Locale, family: (typeof FAMILIES)[number]): string {
  return ui(locale, family.nameKey);
}

/** 17 项「量 → 表」：按三族排，族内照 core 行序、行内照「测量对象」顺序。 */
const QUANTITY_ROWS = FAMILIES.flatMap((family) =>
  familyUnits(family.key).flatMap((unit) =>
    targetLabels("zh", unit).map((_, index) => ({ unit, index, family: family.key })),
  ),
);

/** 台面与仪表台的 DOM 顺序：按三族排，族内照 core 行序。 */
const FAMILY_UNITS = FAMILIES.flatMap((family) => familyUnits(family.key));

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDER = 336;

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
  "METER_META",
  "METER_FAMILIES",
  "派生",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.mtr-count-units", 9),
    uiCount(locale, "knowledge.mtr-count-quantities", 17),
    uiCount(locale, "knowledge.an-family-count", 3),
    uiCount(locale, "knowledge.wspr-segment-count", 27),
  ].join(" · ");
}

function rackMeta(locale: Locale): string {
  return uiF(locale, "knowledge.mtr-rack-meta", ["9", "3"]);
}

function benchMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.mtr-bench-meta", 9, ["9", "3", "2 / 4 / 3"]);
}

function selectMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.mtr-select-meta", 17, ["17"]);
}

function readoutSubs(locale: Locale): string[] {
  const names = FAMILIES.map((family) => familyName(locale, family)).join(" / ");
  return [
    uiCountF(locale, "knowledge.mtr-readout-units-sub", 3, ["3", names]),
    uiCountF(locale, "knowledge.mtr-readout-quantities-sub", 9, ["9"]),
    uiF(locale, "knowledge.mtr-readout-families-sub", ["2", "4", "3"]),
    uiCountF(locale, "knowledge.vna-duts-meta", 9, ["9"]),
  ];
}

function faceAria(locale: Locale, unit: Unit): string {
  return uiF(locale, "knowledge.mtr-face-aria", [body(locale, unit.name)]);
}

async function openMeters(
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
  await page.goto("/meters");
  await expect(page.locator(".md-mtr-page")).toBeVisible();
  await expect(page.locator("#md-mtr-bench .md-mtr-unit").first()).toBeVisible();
  await expect(page.locator(".md-mtr-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator("#md-mtr-bench .md-mtr-unit-name").first().textContent(), {
        message: `${locale} 仪表名译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealSelector(page: Page) {
  const panel = page.locator("#md-mtr-select");
  await expect(panel).toHaveCount(1, { timeout: 10_000 });
  await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(panel).toBeInViewport();
  await settleReveal(page);
  await expect(panel).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.test-instruments") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.mtr-kicker"));
  await expect(page.locator(".md-mtr-title-en")).toHaveText(ui(locale, "knowledge.mtr-title-en"));
  await expect(page.locator(".md-mtr-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "tools.multimeters-swr-meters-power"),
  );
  await expect(page.locator(".md-mtr-intro")).toHaveText(ui(locale, "knowledge.mtr-intro"));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    "A" + ui(locale, "knowledge.mtr-readpath-family"),
    "B" + ui(locale, "knowledge.mtr-readpath-find"),
    "C" + ui(locale, "knowledge.mtr-readpath-select"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green"]);

  const scope = page.locator(".md-mtr-scope");
  await expect(scope.locator(".md-mtr-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-mtr-scope-text")).toHaveText(
    ui(locale, "knowledge.mtr-scope"),
  );

  // 仪表台：三族九槽，只读分组。
  const rack = page.locator(".md-mtr-rack");
  await expect(rack).toHaveAttribute("role", "group");
  await expect(rack).toHaveAttribute("aria-label", ui(locale, "knowledge.mtr-rack-aria"));
  await expect(rack.locator(".md-mtr-rack-head span")).toHaveText([
    ui(locale, "knowledge.mtr-rack-title"),
    rackMeta(locale),
  ]);
  const rackBays = rack.locator(".md-mtr-rack-bay");
  await expect(rackBays).toHaveCount(3);
  expect(
    await rackBays.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(FAMILIES.map((f) => f.tone));
  await expect(rack.locator(".md-mtr-rack-tag b")).toHaveText(FAMILIES.map((f) => f.letter));
  await expect(rack.locator(".md-mtr-rack-tag span")).toHaveText(
    FAMILIES.map((f) => familyName(locale, f)),
  );
  await expect(rack.locator(".md-mtr-rack-tag i")).toHaveText(
    FAMILIES.map((f) => uiCount(locale, "knowledge.mtr-count-units", f.count)),
  );
  for (const [index, family] of FAMILIES.entries()) {
    await expect(rackBays.nth(index).locator(".md-mtr-slot")).toHaveCount(family.count);
  }
  const slots = rack.locator(".md-mtr-slot");
  await expect(slots).toHaveCount(9);
  expect(await slots.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FAMILY_UNITS.map((u) => u.tone),
  );
  await expect(slots.locator("em")).toHaveText(
    FAMILY_UNITS.map((u) => shortName(locale, u)),
  );
  await expect(rack.locator("svg.md-mtr-glyph")).toHaveCount(9);
  await expect(
    rack.locator("svg.md-mtr-glyph[aria-hidden='true'][focusable='false']"),
  ).toHaveCount(9);
  await expect(rack.locator(".md-mtr-rack-note")).toHaveText(
    ui(locale, "knowledge.mtr-rack-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator(":scope > div");
  await expect(cells).toHaveCount(4);
  await expect(band.locator(":scope > [role='listitem']")).toHaveCount(4);
  await expect(cells.locator(".md-readout-band-value b")).toHaveText(["9", "17", "3", "27"]);
  await expect(cells.locator(".md-readout-band-value span")).toHaveText([
    unit(locale, "knowledge.mtr-count-units", 9),
    unit(locale, "learning.exam-schedule-count-checks", 17),
    unit(locale, "knowledge.an-family-count", 3),
    unit(locale, "knowledge.wspr-segment-count", 27),
  ]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "common.common-meters"),
    ui(locale, "common.what-to-measure"),
    ui(locale, "knowledge.mtr-readout-families-label"),
    ui(locale, "knowledge.el-origin-label"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "gold",
    "green",
    "violet",
  ]);
}

async function expectBenchPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mtr-bench");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mtr-bench-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(benchMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mtr-panel-intro")).toHaveText(
    ui(locale, "knowledge.mtr-bench-intro"),
  );

  const legend = panel.locator(".md-mtr-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.mtr-legend-aria"));
  const legendItems = legend.locator("[role='listitem']");
  await expect(legendItems).toHaveText([
    ...FAMILIES.map((f) => `${f.letter} ${familyName(locale, f)}`),
    ui(locale, "knowledge.mtr-legend-face"),
  ]);
  expect(
    await legendItems.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual([...FAMILIES.map((f) => f.tone), null]);
  await expect(legend.locator("[data-kind='face']")).toHaveCount(1);

  const bays = panel.locator(".md-mtr-bay");
  await expect(bays).toHaveCount(3);
  expect(await bays.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FAMILIES.map((f) => f.tone),
  );
  expect(
    await bays.evaluateAll((els) => els.map((el) => el.getAttribute("data-size"))),
  ).toEqual(FAMILIES.map((f) => String(f.count)));
  await expect(panel.locator(".md-mtr-bay-name")).toHaveText(
    FAMILIES.map((f) => familyName(locale, f)),
  );
  await expect(panel.locator(".md-mtr-bay-count")).toHaveText(
    FAMILIES.map((f) => uiCount(locale, "knowledge.mtr-count-units", f.count)),
  );
  const bayEn = await panel
    .locator(".md-mtr-bay-en")
    .evaluateAll((els) => els.map((el) => el.textContent));
  expect(bayEn).toEqual(["ELECTRIC & FIELD", "POWER & MATCH", "WAVE & SPECTRUM"]);
  await expect(panel.locator(".md-mtr-bay-hint")).toHaveText(
    FAMILIES.map((f) => familyHint(locale, f.key)),
  );
  for (const [index, family] of FAMILIES.entries()) {
    await expect(bays.nth(index).locator(".md-mtr-unit")).toHaveCount(family.count);
  }

  const cards = panel.locator(".md-mtr-unit");
  await expect(cards).toHaveCount(9);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FAMILY_UNITS.map((u) => u.tone),
  );
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")))).toEqual(
    FAMILY_UNITS.map((u) => u.kind),
  );
  await expect(panel.locator(".md-mtr-unit-no")).toHaveText(
    FAMILY_UNITS.map((u) => String(UNITS.indexOf(u) + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-mtr-unit-no[aria-hidden='true']")).toHaveCount(9);
  await expect(panel.locator(".md-mtr-unit-en")).toHaveText(FAMILY_UNITS.map((u) => u.en));
  await expect(panel.locator(".md-mtr-unit-name")).toHaveText(
    FAMILY_UNITS.map((u) => body(locale, u.name)),
  );
  await expect(panel.locator(".md-mtr-label")).toHaveText(
    Array.from({ length: 9 }, () => [
      ui(locale, "common.what-to-measure"),
      ui(locale, "common.uses"),
    ]).flat(),
  );
  const chipBoxes = panel.locator(".md-mtr-chips");
  await expect(chipBoxes).toHaveCount(9);
  for (const [index, unit] of FAMILY_UNITS.entries()) {
    await expect(chipBoxes.nth(index).locator("span")).toHaveText(targetLabels(locale, unit));
  }
  await expect(panel.locator(".md-mtr-unit-row--use p")).toHaveText(
    FAMILY_UNITS.map((u) => body(locale, u.use)),
  );

  const faces = panel.locator("svg.md-mtr-face-svg");
  await expect(faces).toHaveCount(9);
  await expect(panel.locator("svg.md-mtr-face-svg[role='img'][focusable='false']")).toHaveCount(9);
  for (const [index, unit] of FAMILY_UNITS.entries()) {
    await expect(faces.nth(index)).toHaveAttribute("viewBox", "0 0 160 96");
    await expect(faces.nth(index)).toHaveAttribute("aria-label", faceAria(locale, unit));
    await expect(faces.nth(index).locator("text").first()).toHaveText(unit.faceEn);
  }
  await expect(
    faces.evaluateAll((els) =>
      els.map((svg) => Array.from(svg.querySelectorAll("path")).length > 0),
    ),
  ).resolves.toEqual(Array(9).fill(true));
}

async function expectSelectorPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-mtr-select");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.mtr-select-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(selectMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-mtr-panel-intro")).toHaveText(
    ui(locale, "knowledge.mtr-select-intro"),
  );

  const cols = panel.locator(".md-mtr-sel-col");
  await expect(cols).toHaveCount(3);
  expect(await cols.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FAMILIES.map((f) => f.tone),
  );
  await expect(panel.locator(".md-mtr-sel-letter")).toHaveText(FAMILIES.map((f) => f.letter));
  await expect(panel.locator(".md-mtr-sel-head b")).toHaveText(
    FAMILIES.map((f) => familyName(locale, f)),
  );
  const quantityCounts = FAMILIES.map((f) =>
    familyUnits(f.key).reduce((total, u) => total + targetLabels("zh", u).length, 0),
  );
  await expect(panel.locator(".md-mtr-sel-count")).toHaveText(
    quantityCounts.map((count) => uiCount(locale, "learning.exam-schedule-count-checks", count)),
  );
  for (const [index, count] of quantityCounts.entries()) {
    await expect(cols.nth(index).locator(".md-mtr-q")).toHaveCount(count);
  }

  const rows = panel.locator(".md-mtr-q");
  await expect(rows).toHaveCount(17);
  await expect(panel.locator(".md-mtr-q-name")).toHaveText(
    QUANTITY_ROWS.map((row) => targetLabels(locale, row.unit)[row.index]),
  );
  await expect(panel.locator(".md-mtr-q-arrow")).toHaveText(Array(17).fill("→"));
  await expect(panel.locator(".md-mtr-q-arrow[aria-hidden='true']")).toHaveCount(17);
  await expect(panel.locator(".md-mtr-q-unit")).toHaveText(
    QUANTITY_ROWS.map((row) => shortName(locale, row.unit)),
  );
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    QUANTITY_ROWS.map((row) => row.unit.tone),
  );
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectBenchPanel(page, locale);
  await expectSelectorPanel(page, locale);
  const pageText = (await page.locator(".md-mtr-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风测量仪表：页头仪表台、4 项读数、九张表面与 17 项选表盘", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMeters(page);
  await revealSelector(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标与页尾块；页面内没有按钮。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator("#md-mtr-after")).toHaveCount(0);
  await expect(page.locator(".md-mtr-page button")).toHaveCount(0);
  await expect(page.locator(".md-mtr-page h2")).toHaveCount(2);
  await expect(page.locator(".md-mtr-page h3.md-mtr-unit-name")).toHaveCount(9);
  expect(Math.round((await page.locator(".md-mtr-head-side").boundingBox())!.width)).toBe(380);

  // 两块面板共用 ModernPanel 样式。
  const panelStyles = await page.evaluate(() =>
    ["#md-mtr-bench", "#md-mtr-select"].map((selector) => {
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

test("现代风测量仪表：九张表面按 viewBox 比例锁盒，不拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMeters(page);
  await revealSelector(page);
  const measure = () =>
    page.evaluate(() => {
      const faces = Array.from(document.querySelectorAll("svg.md-mtr-face-svg")).map((node) => {
        const svg = node as SVGSVGElement;
        const box = svg.getBoundingClientRect();
        const matrix = svg.getScreenCTM()!;
        const holder = svg.parentElement!.getBoundingClientRect();
        return {
          w: box.width,
          h: box.height,
          holder: holder.width,
          scale: [Math.abs(matrix.a), Math.abs(matrix.d)],
          preserve: svg.getAttribute("preserveAspectRatio"),
          vb: svg.getAttribute("viewBox"),
        };
      });
      const glyphs = Array.from(document.querySelectorAll("svg.md-mtr-glyph")).map((node) => {
        const svg = node as SVGSVGElement;
        const box = svg.getBoundingClientRect();
        return { w: box.width, h: box.height, vb: svg.getAttribute("viewBox") };
      });
      return { faces, glyphs };
    });
  for (const width of [1440, 1024, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const { faces, glyphs } = await measure();
    expect(faces.length, `${width} 九张表面`).toBe(9);
    expect(glyphs.length, `${width} 九枚小字形`).toBe(9);
    for (const face of faces) {
      expect(face.preserve, `${width} 不强制拉伸`).not.toBe("none");
      expect(face.vb, `${width} 保持原 viewBox`).toBe("0 0 160 96");
      expect(Math.abs(face.scale[0] - face.scale[1]), `${width} 横纵缩放一致`).toBeLessThan(0.02);
      expect(Math.abs(face.w / face.h - 160 / 96), `${width} 盒宽高比跟 viewBox`).toBeLessThan(
        0.03,
      );
      const maxW = width < 720 ? 320 : 300;
      expect(face.w, `${width} 表面限宽`).toBeLessThanOrEqual(maxW + 0.5);
      expect(face.w, `${width} 表面不超出盒`).toBeLessThanOrEqual(face.holder + 0.5);
    }
    for (const glyph of glyphs) {
      expect(glyph.vb, `${width} 字形 viewBox`).toBe("0 0 24 20");
      expect(glyph.w, `${width} 字形宽 22px`).toBeCloseTo(22, 0);
      expect(glyph.h, `${width} 字形高 18px`).toBeCloseTo(18, 0);
    }
  }
});

test("现代风测量仪表：原地切换语言时读数、仪表台、表面与选表盘同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMeters(page);
  await revealSelector(page);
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

test("现代风测量仪表：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-mtr-page .md-page-head",
      ".md-mtr-page .md-readout-band",
      "#md-mtr-bench .md-mtr-unit",
      "#md-mtr-select .md-mtr-q",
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
            root.querySelectorAll<HTMLElement>(".md-mtr-page > [aria-hidden='true']"),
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
      link.href = "/meters";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 台面应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[3], "02 选表盘不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([PLACEHOLDER]);
  await expect(page.locator("#md-mtr-select")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.querySelector("#md-mtr-select")!.getBoundingClientRect().height,
    );
    expect(height, `@ ${width} 02 选表盘挂载后不应低于占位`).toBeGreaterThanOrEqual(
      PLACEHOLDER,
    );
  }
});

for (const locale of LOCALES) {
  test(`现代风测量仪表：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMeters(page, { locale });
    await revealSelector(page);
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
          ".md-page-head-kicker",
          ".md-mtr-title-en",
          ".md-mtr-count span",
          ".md-mtr-intro",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-mtr-scope-label",
          ".md-mtr-scope-text",
          ".md-mtr-rack-head span",
          ".md-mtr-rack-tag b",
          ".md-mtr-rack-tag span",
          ".md-mtr-rack-tag i",
          ".md-mtr-slot em",
          ".md-mtr-rack-note",
          ".md-readout-band-value span",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-mtr-panel-intro",
          ".md-mtr-legend span",
          ".md-mtr-bay-letter",
          ".md-mtr-bay-name",
          ".md-mtr-bay-count",
          ".md-mtr-bay-en",
          ".md-mtr-bay-hint",
          ".md-mtr-unit-no",
          ".md-mtr-unit-en",
          ".md-mtr-unit-name",
          ".md-mtr-label",
          ".md-mtr-chips span",
          ".md-mtr-unit-row p",
          ".md-mtr-sel-letter",
          ".md-mtr-sel-head b",
          ".md-mtr-sel-count",
          ".md-mtr-q-name",
          ".md-mtr-q-arrow",
          ".md-mtr-q-unit",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) =>
          /\p{Script=Han}/u.test(el.textContent ?? ""),
        );
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band > div, .md-mtr-rack-head, .md-mtr-rack-bay, .md-mtr-rack-tag, .md-mtr-slot, .md-mtr-bay, .md-mtr-bay-head, .md-mtr-unit-top, .md-mtr-unit, .md-mtr-chips, .md-mtr-unit-row, .md-mtr-sel-col, .md-mtr-sel-head, .md-mtr-q, .md-panel-head, .md-mtr-legend span",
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
        const unitGrids = Array.from(document.querySelectorAll(".md-mtr-unit-grid")).map(
          (el) => getComputedStyle(el as HTMLElement).gridTemplateColumns.split(" ").length,
        );
        const faces = Array.from(document.querySelectorAll("svg.md-mtr-face-svg")).map(
          (node) => {
            const svg = node as SVGSVGElement;
            const box = svg.getBoundingClientRect();
            const matrix = svg.getScreenCTM()!;
            const holder = svg.parentElement!;
            const holderStyle = getComputedStyle(holder);
            const holderInner =
              holder.clientWidth -
              parseFloat(holderStyle.paddingLeft) -
              parseFloat(holderStyle.paddingRight);
            return {
              w: box.width,
              h: box.height,
              holderInner,
              scale: [Math.abs(matrix.a), Math.abs(matrix.d)],
            };
          },
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-mtr-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-mtr-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-mtr-count");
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
          rackBayCols: cols(".md-mtr-rack-bay"),
          rackTagDir: cs(".md-mtr-rack-tag").flexDirection,
          bayCols: cols(".md-mtr-bay"),
          bayHeadDisplay: cs(".md-mtr-bay-head").display,
          unitGrids,
          legendCols: cols(".md-mtr-legend"),
          legendSpan: (() => {
            const legend = q(".md-mtr-legend");
            const box = legend.getBoundingClientRect();
            const spans = Array.from(legend.querySelectorAll(":scope > span"));
            const last = spans[spans.length - 1].getBoundingClientRect();
            return { w: box.width, lastLeft: last.left - box.left, count: spans.length };
          })(),
          selectCols: cols(".md-mtr-selector"),
          faces,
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
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.rackBayCols, `${tag} 仪表台列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.rackTagDir, `${tag} 仪表台族签方向`).toBe(
        width < 720 ? "row" : "column",
      );
      expect(layout.bayCols, `${tag} 台面族列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.bayHeadDisplay, `${tag} 窄屏族头`).toBe(width >= 1024 ? "flex" : "grid");
      const expectedGrids = FAMILIES.map((f) =>
        width >= 1024 ? f.count : width >= 720 ? 2 : 1,
      );
      expect(layout.unitGrids, `${tag} 卡片网格列数`).toEqual(expectedGrids);
      expect(layout.faces.length, `${tag} 九张表面`).toBe(9);
      const faceMaxW = width < 720 ? 320 : 300;
      for (const face of layout.faces) {
        expect(Math.abs(face.scale[0] - face.scale[1]), `${tag} 表面不拉伸`).toBeLessThan(0.02);
        expect(Math.abs(face.w / face.h - 160 / 96), `${tag} 表面比例锁定`).toBeLessThan(0.03);
        expect(face.w, `${tag} 表面限宽`).toBeLessThanOrEqual(faceMaxW + 0.5);
        expect(
          Math.abs(face.w - Math.min(faceMaxW, face.holderInner)),
          `${tag} 表面锁盒居中、按比例取限宽`,
        ).toBeLessThan(1.5);
      }
      expect(layout.legendSpan.count, `${tag} 图例项数`).toBe(4);
      expect(layout.legendCols, `${tag} 图例列数`).toBe(
        width >= 1024 ? 4 : width >= 640 ? 2 : 1,
      );
      if (width >= 1024) {
        expect(layout.legendSpan.lastLeft, `${tag} 图例铺满内容宽`).toBeGreaterThan(
          layout.legendSpan.w * 0.7,
        );
      }
      expect(layout.selectCols, `${tag} 选表盘列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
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
  test(`现代风测量仪表：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMeters(page, { theme, locale });
    await revealSelector(page);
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

test("像素风测量仪表：保留旧版常用仪表 9 行三列表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/meters");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.test-instruments") }),
  ).toBeVisible();
  await expect(page.locator(".md-mtr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常用仪表");
  expect(mainText).toContain("万用表");
  expect(mainText).toContain("驻波表（SWR 表）");
  expect(mainText).toContain("电压 / 电流 / 电阻 / 通断");
  expect(mainText).toContain("最基础仪表，检修与调试必备，可测交直流电压、电阻、电流。");
  expect(mainText).toContain("频谱分析仪");
});
