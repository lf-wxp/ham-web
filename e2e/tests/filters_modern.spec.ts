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
 * 现代风滤波器与双工器（`/filters`，S9 滤波台 FILTER BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 360px 六格响应矩阵（迷你曲线 44px 固定高、
 * 按盒子宽高比重绘）/ 4 项读数（Measured 版式，蓝 → 绿 → 金 → 紫）/ 01 器件类型
 * （说明 + 图例 + A 频率门 3 + B 专用器件 3 六张曲线卡）/ 02 选用要点（4 / 6 覆盖条 +
 * 四张场景卡）；三语 × 13 档宽度零溢出与版式断言、Deferred 分批挂载与占位（31rem）、
 * 深浅色 axe 扫描、像素风旧版冒烟。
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

/** 知识库正文译文：名称 / 缩写 / 说明 / 要点；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const TYPES = [
  {
    group: "gate",
    tone: "blue",
    kind: "lpf",
    shortKey: "knowledge.low-pass",
    shortEn: "LPF",
    keyKey: "knowledge.flt-key-lpf",
    chipKeys: ["knowledge.flt-chip-lpf-1", "knowledge.flt-chip-lpf-2"],
    name: "低通滤波器",
    abbr: "LPF（Low Pass Filter）",
    desc: "只通过低频，抑制谐波，接在发射机输出端。",
  },
  {
    group: "gate",
    tone: "blue",
    kind: "hpf",
    shortKey: "knowledge.high-pass",
    shortEn: "HPF",
    keyKey: "knowledge.flt-key-hpf",
    chipKeys: ["knowledge.flt-chip-hpf-1", "knowledge.flt-chip-hpf-2"],
    name: "高通滤波器",
    abbr: "HPF（High Pass Filter）",
    desc: "只通过高频，用于抑制低频干扰。",
  },
  {
    group: "gate",
    tone: "green",
    kind: "bpf",
    shortKey: "knowledge.band-pass",
    shortEn: "BPF",
    keyKey: "knowledge.flt-key-bpf",
    chipKeys: ["knowledge.flt-chip-bpf-1", "knowledge.flt-chip-bpf-2"],
    name: "带通滤波器",
    abbr: "BPF（Band Pass Filter）",
    desc: "只通过某频段，竞赛多机工作时隔离收发。",
  },
  {
    group: "special",
    tone: "gold",
    kind: "notch",
    shortKey: "knowledge.flt-short-notch",
    shortEn: "NOTCH",
    keyKey: "knowledge.flt-key-notch",
    chipKeys: ["knowledge.flt-chip-notch-1", "knowledge.flt-chip-notch-2"],
    name: "陷波器",
    abbr: "Notch Filter",
    desc: "滤除特定频率的强干扰，如广播干扰。",
  },
  {
    group: "special",
    tone: "accent",
    kind: "duplex",
    shortKey: "knowledge.flt-short-duplex",
    shortEn: "DUP",
    keyKey: "knowledge.flt-key-duplex",
    chipKeys: ["knowledge.flt-chip-duplex-1", "knowledge.flt-chip-duplex-2"],
    name: "双工器",
    abbr: "Duplexer",
    desc: "让收发共用一根天线，中继台核心器件。",
  },
  {
    group: "special",
    tone: "violet",
    kind: "crystal",
    shortKey: "knowledge.flt-short-crystal",
    shortEn: "XTAL",
    keyKey: "knowledge.flt-key-crystal",
    chipKeys: ["knowledge.flt-chip-crystal-1", "knowledge.flt-chip-crystal-2"],
    name: "晶体滤波器",
    abbr: "Crystal Filter",
    desc: "窄带高选择性，用于收信机中频。",
  },
];

const GROUPS = [
  {
    key: "gate",
    tone: "blue",
    nameKey: "knowledge.flt-group-gate",
    hintKey: "knowledge.flt-group-gate-hint",
    en: "FREQUENCY GATE",
    count: 3,
  },
  {
    key: "special",
    tone: "gold",
    nameKey: "knowledge.flt-group-special",
    hintKey: "knowledge.flt-group-special-hint",
    en: "SPECIAL PURPOSE",
    count: 3,
  },
];

const SELECTS = [
  {
    tone: "blue",
    sceneKey: "knowledge.flt-scene-tx",
    device: "低通滤波器",
    guardKey: "knowledge.flt-guard-tx",
    keyKeys: [
      "knowledge.flt-skey-tx-1",
      "tools.intermod-kind-harmonic",
      "knowledge.flt-skey-tx-3",
    ],
    text: "发射低通滤波器按最高工作频段选择，抑制谐波干扰电视 / 电话。",
  },
  {
    tone: "green",
    sceneKey: "knowledge.flt-scene-contest",
    device: "带通滤波器",
    guardKey: "knowledge.flt-guard-contest",
    keyKeys: [
      "knowledge.flt-scene-contest",
      "knowledge.flt-skey-contest-2",
      "knowledge.flt-guard-contest",
    ],
    text: "多机竞赛台用带通滤波器隔离，避免互相压制。",
  },
  {
    tone: "accent",
    sceneKey: "knowledge.flt-scene-repeater",
    device: "双工器",
    guardKey: "knowledge.flt-guard-repeater",
    keyKeys: ["knowledge.flt-skey-repeater-1", "knowledge.flt-skey-repeater-2"],
    text: "中继台双工器需承受大功率且收发隔离度足够。",
  },
  {
    tone: "gold",
    sceneKey: "knowledge.flt-scene-rx",
    device: "陷波器",
    guardKey: "knowledge.flt-guard-rx",
    keyKeys: ["knowledge.flt-guard-rx", "tools.signal-to-noise-ratio"],
    text: "接收端陷波器可压制本地强广播干扰，改善信噪比。",
  },
];

/** 4 / 6 覆盖条点亮的器件（器件名出现在任一条要点原句里）。 */
const COVERED = [true, false, true, true, true, false];

/** 每种曲线的轴标顺序（全尺寸）。 */
const CURVE_LABELS = [
  "|H|,f",
  "|H|,f",
  "|H|,f",
  "|H|,f,f0",
  "|H|,f,TX,RX",
  "|H|,f,XTAL",
];

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDER = 496;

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
  "FILTER_TYPES",
  "FILTER_TIPS",
  "FILTER_METRICS",
  "FILTER_RESPONSES",
  "外壳条目",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.fl-count-devices", 6),
    uiCount(locale, "knowledge.flt-count-tips", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 22),
  ].join(" · ");
}

function sceneNames(locale: Locale): string {
  return SELECTS.map((s) => ui(locale, s.sceneKey)).join(" · ");
}

function readoutSubs(locale: Locale): string[] {
  return [
    uiCountF(locale, "knowledge.flt-readout-types-sub", 3, ["3", "3"]),
    sceneNames(locale),
    uiCountF(locale, "knowledge.flt-readout-source-sub", 6, ["6", "4"]),
    uiCountF(locale, "knowledge.flt-readout-shell-sub", 3, ["3", "3"]),
  ];
}

function coverFoot(locale: Locale): string {
  const names = [body(locale, "高通滤波器"), body(locale, "晶体滤波器")].join(
    ui(locale, "knowledge.qcode-alias-sep"),
  );
  return uiCountF(locale, "knowledge.flt-cover-foot", 2, [names]);
}

async function openFilters(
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
  await page.goto("/filters");
  await expect(page.locator(".md-flt-page")).toBeVisible();
  await expect(page.locator("#md-flt-atlas .md-flt-type").first()).toBeVisible();
  await expect(page.locator(".md-flt-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator("#md-flt-atlas .md-flt-type-name").first().textContent(), {
        message: `${locale} 器件名译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealSelection(page: Page) {
  const panel = page.locator("#md-flt-select");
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.filters-duplexers") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.flt-kicker"));
  await expect(page.locator(".md-flt-title-en")).toHaveText(ui(locale, "knowledge.flt-title-en"));
  await expect(page.locator(".md-flt-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "tools.low-pass-band-pass"));
  await expect(page.locator(".md-flt-intro")).toHaveText(ui(locale, "knowledge.flt-intro"));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    "A" + ui(locale, "knowledge.flt-readpath-curve"),
    "B" + ui(locale, "knowledge.flt-readpath-source"),
    "C" + ui(locale, "knowledge.pt-readpath-select"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green"]);

  // 六格响应矩阵：序号 / 迷你曲线 / 短名 / 英文缩写；不是控件。
  const matrix = page.locator(".md-flt-matrix");
  await expect(matrix.locator(".md-flt-matrix-head span")).toHaveText([
    ui(locale, "knowledge.flt-matrix-title"),
    ui(locale, "knowledge.dcm-fig-tag"),
  ]);
  const grid = matrix.locator(".md-flt-matrix-grid");
  await expect(grid).toHaveAttribute("role", "list");
  await expect(grid).toHaveAttribute("aria-label", ui(locale, "knowledge.flt-matrix-aria"));
  const cells = grid.locator(".md-flt-mx");
  await expect(cells).toHaveCount(6);
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    TYPES.map((t) => t.tone),
  );
  await expect(cells.locator(".md-flt-mx-no")).toHaveText(
    TYPES.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(cells.locator(".md-flt-mx-no[aria-hidden='true']")).toHaveCount(6);
  await expect(cells.locator("b")).toHaveText(TYPES.map((t) => ui(locale, t.shortKey)));
  await expect(cells.locator(".md-flt-mx-en")).toHaveText(TYPES.map((t) => t.shortEn));
  await expect(matrix.locator("svg.md-flt-curve--mini")).toHaveCount(6);
  await expect(
    matrix.locator("svg.md-flt-curve--mini[aria-hidden='true'][focusable='false']"),
  ).toHaveCount(6);
  await expect(matrix.locator(".md-flt-matrix-note")).toHaveText(
    ui(locale, "knowledge.flt-matrix-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator(":scope > div");
  await expect(cells).toHaveCount(4);
  await expect(band.locator(":scope > [role='listitem']")).toHaveCount(4);
  await expect(cells.locator(".md-readout-band-value b")).toHaveText(["6", "4", "22", "6"]);
  await expect(cells.locator(".md-readout-band-value span")).toHaveText([
    unit(locale, "knowledge.dm-kind-count", 6),
    unit(locale, "exam.formula-item-count", 4),
    unit(locale, "knowledge.wspr-segment-count", 22),
    unit(locale, "exam.formula-item-count", 6),
  ]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "tools.component-type"),
    ui(locale, "tools.selection-notes"),
    ui(locale, "knowledge.ai-readout-records"),
    ui(locale, "knowledge.af-readout-after"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "green",
    "gold",
    "violet",
  ]);
}

async function expectAtlasPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-flt-atlas");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.flt-atlas-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.flt-atlas-meta", 6, ["6", "3", "3"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-flt-panel-intro")).toHaveText(
    ui(locale, "knowledge.flt-atlas-intro"),
  );

  const legend = panel.locator(".md-flt-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.flt-legend-aria"));
  const legendItems = legend.locator("[role='listitem']");
  await expect(legendItems).toHaveText([
    ui(locale, "knowledge.flt-legend-pass"),
    ui(locale, "knowledge.flt-legend-line"),
    ui(locale, "knowledge.flt-legend-chip"),
  ]);
  expect(
    await legendItems.evaluateAll((els) => els.map((el) => el.getAttribute("data-kind"))),
  ).toEqual(["pass", "line", "chip"]);

  const groups = panel.locator(".md-flt-group");
  await expect(groups).toHaveCount(2);
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    GROUPS.map((g) => g.tone),
  );
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-size")))).toEqual(
    GROUPS.map((g) => String(g.count)),
  );
  await expect(panel.locator(".md-flt-group-name")).toHaveText(
    GROUPS.map((g) => ui(locale, g.nameKey)),
  );
  await expect(panel.locator(".md-flt-group-en")).toHaveText(GROUPS.map((g) => g.en));
  await expect(panel.locator(".md-flt-group-count")).toHaveText(
    GROUPS.map((g) => uiCount(locale, "knowledge.dm-kind-count", g.count)),
  );
  await expect(panel.locator(".md-flt-group-hint")).toHaveText(
    GROUPS.map((g) => ui(locale, g.hintKey)),
  );
  // 设计板把提示放在组头内部：底边框在提示下方，而不是插在标题行与提示之间。
  await expect(panel.locator(".md-flt-group-head > .md-flt-group-hint")).toHaveCount(2);
  await expect(panel.locator(".md-flt-group > .md-flt-group-hint")).toHaveCount(0);
  for (const [index, group] of GROUPS.entries()) {
    await expect(groups.nth(index).locator(".md-flt-type")).toHaveCount(group.count);
  }

  const cards = panel.locator(".md-flt-type");
  await expect(cards).toHaveCount(6);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    TYPES.map((t) => t.tone),
  );
  await expect(panel.locator(".md-flt-type-no")).toHaveText(
    TYPES.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-flt-type-name")).toHaveText(
    TYPES.map((t) => body(locale, t.name)),
  );
  await expect(panel.locator(".md-flt-type-abbr")).toHaveText(
    TYPES.map((t) => body(locale, t.abbr)),
  );
  await expect(panel.locator(".md-flt-type-key")).toHaveText(
    TYPES.map((t) => ui(locale, t.keyKey)),
  );
  await expect(panel.locator(".md-flt-type-desc")).toHaveText(
    TYPES.map((t) => body(locale, t.desc)),
  );
  await expect(panel.locator(".md-flt-type-foot-label")).toHaveText(
    Array(6).fill(ui(locale, "knowledge.flt-chip-label")),
  );
  const chips = panel.locator(".md-flt-type-chips");
  await expect(chips).toHaveCount(6);
  for (const [index, type] of TYPES.entries()) {
    await expect(chips.nth(index).locator("span")).toHaveText(
      type.chipKeys.map((k) => ui(locale, k)),
    );
  }

  const curves = panel.locator("svg.md-flt-curve:not(.md-flt-curve--mini)");
  await expect(curves).toHaveCount(6);
  await expect(
    panel.locator("svg.md-flt-curve:not(.md-flt-curve--mini)[aria-hidden='true'][focusable='false']"),
  ).toHaveCount(6);
  const labels = await curves.evaluateAll((els) =>
    els.map((svg) =>
      Array.from(svg.querySelectorAll("text"), (text) => text.textContent ?? "").join(","),
    ),
  );
  expect(labels).toEqual(CURVE_LABELS);
}

async function expectSelectionPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-flt-select");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.flt-select-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-flt-panel-intro")).toHaveText(
    ui(locale, "knowledge.flt-select-intro"),
  );

  const cover = panel.locator(".md-flt-cover");
  await expect(cover.locator(".md-flt-cover-title")).toHaveText(
    ui(locale, "knowledge.flt-cover-title"),
  );
  await expect(cover.locator(".md-flt-cover-value b")).toHaveText("4");
  await expect(cover.locator(".md-flt-cover-value i")).toHaveText("/ 6");
  await expect(cover.locator(".md-flt-cover-note")).toHaveText(
    ui(locale, "knowledge.flt-cover-note"),
  );
  const chipList = cover.locator(".md-flt-cover-chips");
  await expect(chipList).toHaveAttribute("role", "list");
  await expect(chipList).toHaveAttribute("aria-label", ui(locale, "knowledge.flt-cover-aria"));
  const chipItems = chipList.locator("[role='listitem']");
  await expect(chipItems).toHaveCount(6);
  await expect(chipItems).toHaveText(TYPES.map((t) => body(locale, t.name)));
  expect(
    await chipItems.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(TYPES.map((t) => t.tone));
  expect(
    await chipItems.evaluateAll((els) => els.map((el) => el.getAttribute("data-lit"))),
  ).toEqual(["1", "0", "1", "1", "1", "0"]);
  const arias = await chipItems.evaluateAll((els) =>
    els.map((el) => el.getAttribute("aria-label")),
  );
  expect(arias).toEqual(
    TYPES.map((t, index) =>
      COVERED[index]
        ? body(locale, t.name)
        : body(locale, t.name) + ui(locale, "knowledge.flt-cover-unlit"),
    ),
  );
  await expect(cover.locator(".md-flt-cover-foot")).toHaveText(coverFoot(locale));

  const cards = panel.locator(".md-flt-sel");
  await expect(cards).toHaveCount(4);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    SELECTS.map((s) => s.tone),
  );
  await expect(panel.locator(".md-flt-sel-no")).toHaveText(
    SELECTS.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(panel.locator(".md-flt-sel-scene")).toHaveText(
    SELECTS.map((s) => ui(locale, s.sceneKey)),
  );
  await expect(panel.locator(".md-flt-sel-device")).toHaveText(
    SELECTS.map((s) => body(locale, s.device)),
  );
  await expect(panel.locator(".md-flt-sel-guard-label")).toHaveText(
    Array(4).fill(ui(locale, "knowledge.flt-guard-label")),
  );
  await expect(panel.locator(".md-flt-sel-guard b")).toHaveText(
    SELECTS.map((s) => ui(locale, s.guardKey)),
  );
  await expect(panel.locator(".md-flt-sel-text")).toHaveText(
    SELECTS.map((s) => body(locale, s.text)),
  );
  for (const [index, select] of SELECTS.entries()) {
    await expect(cards.nth(index).locator(".md-flt-sel-keys span")).toHaveText(
      select.keyKeys.map((k) => ui(locale, k)),
    );
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectAtlasPanel(page, locale);
  await expectSelectionPanel(page, locale);
  const pageText = (await page.locator(".md-flt-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风滤波器与双工器：页头矩阵、4 项读数、器件类型与选用要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFilters(page);
  await revealSelection(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标与页尾块；页面内没有按钮。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator("#md-flt-after")).toHaveCount(0);
  await expect(page.locator(".md-flt-page button")).toHaveCount(0);
  await expect(page.locator(".md-flt-page h2")).toHaveCount(2);
  expect(Math.round((await page.locator(".md-flt-head-side").boundingBox())!.width)).toBe(360);

  // 两块面板共用 ModernPanel 样式。
  const panelStyles = await page.evaluate(() =>
    ["#md-flt-atlas", "#md-flt-select"].map((selector) => {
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

test("现代风滤波器与双工器：响应曲线按盒子宽高比重绘，不拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFilters(page);
  await revealSelection(page);
  const measure = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll("svg.md-flt-curve"), (node) => {
        const svg = node as SVGSVGElement;
        const box = svg.getBoundingClientRect();
        const matrix = svg.getScreenCTM()!;
        const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        return {
          mini: svg.classList.contains("md-flt-curve--mini"),
          w: box.width,
          h: box.height,
          vb,
          scale: [Math.abs(matrix.a), Math.abs(matrix.d)],
          preserve: svg.getAttribute("preserveAspectRatio"),
        };
      }),
    );
  for (const width of [1440, 1024, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const curves = await measure();
    expect(curves.length, `${width} 12 条曲线`).toBe(12);
    const mini = curves.filter((c) => c.mini);
    const full = curves.filter((c) => !c.mini);
    expect(mini.length, `${width} 迷你曲线 6 条`).toBe(6);
    expect(full.length, `${width} 全尺寸曲线 6 条`).toBe(6);
    for (const curve of curves) {
      expect(curve.preserve, `${width} 不强制拉伸`).not.toBe("none");
      expect(curve.vb.slice(0, 2), `${width} viewBox 原点`).toEqual([0, 0]);
      expect(curve.vb[3], `${width} viewBox 高度`).toBe(96);
      expect(
        Math.abs(curve.scale[0] - curve.scale[1]),
        `${width} 横纵缩放一致`,
      ).toBeLessThan(0.02);
      expect(
        Math.abs(curve.vb[2] - (curve.vb[3] * curve.w) / curve.h),
        `${width} viewBox 比例跟随盒子`,
      ).toBeLessThan(0.8);
    }
    for (const curve of mini) {
      expect(curve.h, `${width} 迷你曲线固定 44px 高`).toBeGreaterThanOrEqual(43.5);
      expect(curve.h, `${width} 迷你曲线固定 44px 高`).toBeLessThanOrEqual(44.5);
      expect(curve.vb[2], `${width} 迷你曲线按宽度重算 viewBox`).toBeGreaterThan(220);
    }
    for (const curve of full) {
      expect(Math.abs(curve.vb[2] - 220), `${width} 全尺寸保持原 viewBox 宽`).toBeLessThan(1);
    }
  }
});

test("现代风滤波器与双工器：原地切换语言时读数、面板与器件册同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFilters(page);
  await revealSelection(page);
  const check = async (locale: Locale) => {
    await expectHeadCopy(page, locale);
    await expectReadouts(page, locale);
    await expectAtlasPanel(page, locale);
    await expectSelectionPanel(page, locale);
    const pageText = (await page.locator(".md-flt-page").textContent()) ?? "";
    for (const forbidden of DESIGN_LEAKS) {
      expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
    }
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

test("现代风滤波器与双工器：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-flt-page .md-page-head",
      ".md-flt-page .md-readout-band",
      "#md-flt-atlas .md-flt-type",
      "#md-flt-select .md-flt-sel",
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
            root.querySelectorAll<HTMLElement>(".md-flt-page > [aria-hidden='true']"),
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
      link.href = "/filters";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 器件类型应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[3], "02 选用要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([PLACEHOLDER]);
  await expect(page.locator("#md-flt-select")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.querySelector("#md-flt-select")!.getBoundingClientRect().height,
    );
    expect(height, `@ ${width} 02 选用要点挂载后不应低于占位`).toBeGreaterThanOrEqual(
      PLACEHOLDER,
    );
  }
});

for (const locale of LOCALES) {
  test(`现代风滤波器与双工器：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openFilters(page, { locale });
    await revealSelection(page);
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
          ".md-flt-intro",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-readout-band-value span",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-flt-matrix-head span",
          ".md-flt-mx b",
          ".md-flt-mx-en",
          ".md-flt-matrix-note",
          ".md-flt-panel-intro",
          ".md-flt-legend span",
          ".md-flt-group-name",
          ".md-flt-group-en",
          ".md-flt-group-count",
          ".md-flt-group-hint",
          ".md-flt-type-no",
          ".md-flt-type-name",
          ".md-flt-type-abbr",
          ".md-flt-type-key",
          ".md-flt-type-desc",
          ".md-flt-type-foot-label",
          ".md-flt-type-chips span",
          ".md-flt-cover-title",
          ".md-flt-cover-note",
          ".md-flt-cover-chips span",
          ".md-flt-cover-foot",
          ".md-flt-sel-no",
          ".md-flt-sel-scene",
          ".md-flt-sel-device",
          ".md-flt-sel-guard-label",
          ".md-flt-sel-guard b",
          ".md-flt-sel-text",
          ".md-flt-sel-keys span",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) =>
          /\p{Script=Han}/u.test(el.textContent ?? ""),
        );
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band > div, .md-flt-matrix-head, .md-flt-mx, .md-flt-group-head, .md-flt-type-top, .md-flt-type-foot, .md-flt-cover-head, .md-flt-cover-chips span, .md-flt-select-grid > article, .md-flt-sel-top, .md-flt-sel-guard, .md-flt-sel-keys, .md-panel-head",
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
        const curves = Array.from(document.querySelectorAll("svg.md-flt-curve")).map((node) => {
          const svg = node as SVGSVGElement;
          const box = svg.getBoundingClientRect();
          const matrix = svg.getScreenCTM()!;
          const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
          return {
            mini: svg.classList.contains("md-flt-curve--mini"),
            w: box.width,
            h: box.height,
            vb,
            scale: [Math.abs(matrix.a), Math.abs(matrix.d)],
          };
        });
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-flt-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-flt-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-flt-count");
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
          matrixCols: cols(".md-flt-matrix-grid"),
          gridCols: cols(".md-flt-grid"),
          typeDisplay: cs(".md-flt-type").display,
          typeCols: cs(".md-flt-type").gridTemplateColumns.split(" ").length,
          typeCardW: rect(".md-flt-type").width,
          typeFigW: rect(".md-flt-type-fig").width,
          legendCols: cols(".md-flt-legend"),
          legendSpan: (() => {
            const legend = q(".md-flt-legend");
            const box = legend.getBoundingClientRect();
            const spans = Array.from(legend.querySelectorAll(":scope > span"));
            const last = spans[spans.length - 1].getBoundingClientRect();
            return { w: box.width, lastLeft: last.left - box.left, count: spans.length };
          })(),
          coverCols: cols(".md-flt-cover-chips"),
          selCols: cols(".md-flt-select-grid"),
          curves,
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
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.matrixCols, `${tag} 响应矩阵列数`).toBe(width < 480 ? 2 : 3);
      expect(layout.gridCols, `${tag} 器件网格列数`).toBe(width >= 1024 ? 3 : 1);
      expect(layout.typeDisplay, `${tag} 器件卡排法`).toBe(
        width >= 720 && width < 1024 ? "grid" : "flex",
      );
      if (width >= 720 && width < 1024) {
        expect(layout.typeCols, `${tag} 横排卡两列`).toBe(2);
        expect(layout.typeFigW, `${tag} 横排卡曲线 220px`).toBeGreaterThanOrEqual(215);
        expect(layout.typeFigW, `${tag} 横排卡曲线 220px`).toBeLessThanOrEqual(225);
      }
      if (width < 720) {
        // 曲线屏铺满卡片内容宽（卡宽 − 左右 12px 内距 − 1px 边框），随容器宽度重绘。
        expect(layout.typeFigW, `${tag} 窄屏曲线铺满卡片内容宽`).toBeGreaterThanOrEqual(
          layout.typeCardW - 27,
        );
        expect(layout.typeFigW, `${tag} 窄屏曲线铺满卡片内容宽`).toBeLessThanOrEqual(
          layout.typeCardW - 25,
        );
      }
      // 图例铺满面板内容宽：≥640 三项等宽列，窄屏改单列，不再按内容宽度聚在左侧。
      expect(layout.legendSpan.count, `${tag} 图例项数`).toBe(3);
      expect(layout.legendCols, `${tag} 图例列数`).toBe(width >= 640 ? 3 : 1);
      if (width >= 640) {
        expect(layout.legendSpan.lastLeft, `${tag} 图例铺满内容宽`).toBeGreaterThan(
          layout.legendSpan.w * 0.55,
        );
      }
      expect(layout.coverCols, `${tag} 覆盖条列数`).toBe(
        width >= 1024 ? 6 : width >= 640 ? 3 : 2,
      );
      expect(layout.selCols, `${tag} 场景卡列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.curves.length, `${tag} 曲线总数`).toBe(12);
      for (const curve of layout.curves) {
        expect(curve.vb.slice(0, 2), `${tag} 曲线 viewBox 原点`).toEqual([0, 0]);
        expect(curve.vb[3], `${tag} 曲线 viewBox 高度`).toBe(96);
        expect(
          Math.abs(curve.scale[0] - curve.scale[1]),
          `${tag} 曲线不拉伸`,
        ).toBeLessThan(0.02);
        expect(
          Math.abs(curve.vb[2] - (curve.vb[3] * curve.w) / curve.h),
          `${tag} 曲线比例锁定`,
        ).toBeLessThan(0.8);
        if (curve.mini) {
          expect(curve.h, `${tag} 迷你曲线高 44px`).toBeGreaterThanOrEqual(43.5);
          expect(curve.h, `${tag} 迷你曲线高 44px`).toBeLessThanOrEqual(44.5);
        }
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
  test(`现代风滤波器与双工器：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFilters(page, { theme, locale });
    await revealSelection(page);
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

test("像素风滤波器与双工器：保留旧版器件类型表与选用要点清单", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/filters");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.filters-duplexers") }),
  ).toBeVisible();
  await expect(page.locator(".md-flt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("器件类型");
  expect(mainText).toContain("选用要点");
  expect(mainText).toContain("低通滤波器");
  expect(mainText).toContain("LPF（Low Pass Filter）");
  expect(mainText).toContain("只通过低频，抑制谐波，接在发射机输出端。");
  expect(mainText).toContain("中继台双工器需承受大功率且收发隔离度足够。");
});
