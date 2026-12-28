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
 * 现代风电源与电池（`/power`，S9 直流供电台 DC POWER BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 四步读法索引 / 340px 13.8V 母线屏 / 4 项读数（Inline 版式，
 * 蓝 → 橙 → 金 → 绿）/ 01 电池柜（2 组 5 卡 + 0–4V 电压尺）/ 02 母线台（三节点单线图 +
 * 2 条口径）/ 03 安全红线（2 条）/ 04 应急与存放（4 件套 + 3 条）；三语 × 13 档宽度零溢出
 * 与版式断言、Deferred 分批挂载与占位、电压尺定位、深浅色 axe 扫描、像素风旧版冒烟。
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

/** 知识库正文译文：电池名 / 电压串 / 备注 / 6 条要点；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `BATTERIES` 同序的 5 条电池（名称 / 电压 / 备注逐字，元数据由测试常量描述）。 */
const BATTERIES = [
  {
    no: "01",
    group: "pack",
    name: "铅酸电池",
    voltage: "单格 2V，常见 12V",
    digits: "2",
    scalePct: "50%",
    unitKey: "knowledge.pw-cell-grid-unit",
    desc: "便宜、电流大，但重、需防过放，应急电源常用。",
  },
  {
    no: "02",
    group: "pack",
    name: "磷酸铁锂 LiFePO₄",
    voltage: "单节 3.2V，4 串约 12.8V",
    digits: "3.2",
    scalePct: "80%",
    unitKey: "knowledge.pw-cell-single",
    desc: "轻、寿命长、安全，业余便携电源首选。",
  },
  {
    no: "03",
    group: "cell",
    name: "锂离子 Li-ion",
    voltage: "单节 3.7V",
    digits: "3.7",
    scalePct: "92.5%",
    unitKey: "knowledge.pw-cell-single",
    desc: "能量密度高，手台普遍使用，需保护板防过充过放。",
  },
  {
    no: "04",
    group: "cell",
    name: "镍氢 NiMH",
    voltage: "单节 1.2V",
    digits: "1.2",
    scalePct: "30%",
    unitKey: "knowledge.pw-cell-single",
    desc: "可充电、较环保，记忆效应低。",
  },
  {
    no: "05",
    group: "cell",
    name: "镍镉 NiCd",
    voltage: "单节 1.2V",
    digits: "1.2",
    scalePct: "30%",
    unitKey: "knowledge.pw-cell-single",
    desc: "耐过充、可大电流，但有记忆效应且含镉，已少用。",
  },
] as const;

const GROUPS = [
  {
    key: "pack",
    tone: "accent",
    en: "12V PACKS",
    nameKey: "knowledge.pw-group-pack",
    hintKey: "knowledge.pw-group-pack-hint",
    count: 2,
    tagKey: "knowledge.pw-cell-pack-tag",
  },
  {
    key: "cell",
    tone: "blue",
    en: "SINGLE CELLS",
    nameKey: "knowledge.pw-group-cell",
    hintKey: "knowledge.pw-group-cell-hint",
    count: 3,
    tagKey: "knowledge.pw-cell-single",
  },
] as const;

const TIPS = [
  "多数业余电台按 13.8V 直流供电设计（对应 12V 铅酸浮充电压），直接接 13.8V 稳压电源。",
  "大功率发射时电流大，需用足够粗的电源线与可靠接头，避免压降与发热。",
  "电池严禁短路，短路会产生极大电流导致灼伤、起火甚至爆炸。",
  "锂电池充电需使用匹配的充电器与保护电路，过充过放都会损坏甚至起火。",
  "应急电源可选择汽车电瓶 + 太阳能板 + 充电控制器，注意正负极与熔断保护。",
  "长期存放电池应保持适当电量并定期补电，避免深度放电。",
] as const;

const BUS_NODES = [
  {
    key: "source",
    no: "01",
    nameKey: "knowledge.pw-node-source",
    valueKey: "knowledge.pw-bus-reading",
    noteKey: "knowledge.pw-node-source-note",
  },
  {
    key: "line",
    no: "02",
    nameKey: "knowledge.pw-node-line",
    valueKey: "knowledge.pw-node-line-value",
    noteKey: "knowledge.pw-node-line-note",
  },
  {
    key: "radio",
    no: "03",
    nameKey: "knowledge.dvn-hop-radio",
    valueKey: "knowledge.pw-bus-reading",
    noteKey: "knowledge.pw-node-radio-note",
  },
] as const;

const BUS_RULES = [
  {
    no: "01",
    labelKey: "tools.voltage",
    titleKey: "knowledge.pw-rule-voltage-title",
    subKey: "knowledge.pw-rule-voltage-sub",
    tip: TIPS[0],
  },
  {
    no: "02",
    labelKey: "knowledge.pw-rule-current-label",
    titleKey: "knowledge.pw-rule-current-title",
    subKey: "knowledge.pw-rule-current-sub",
    tip: TIPS[1],
  },
] as const;

const SAFETY = [
  {
    tag: "DO NOT · 01",
    verdictKey: "knowledge.pw-safety-verdict-do-not",
    titleKey: "knowledge.pw-safety-short-title",
    tip: TIPS[2],
  },
  {
    tag: "CHECK · 02",
    verdictKey: "knowledge.pw-safety-verdict-check",
    titleKey: "knowledge.pw-safety-charger-title",
    tip: TIPS[3],
  },
] as const;

const KIT_KEYS = [
  "knowledge.pw-kit-battery",
  "knowledge.pw-kit-solar",
  "knowledge.pw-kit-controller",
  "knowledge.pw-kit-fuse",
] as const;

const STORAGE_KEYS = [
  "knowledge.pw-store-charge",
  "knowledge.pw-store-topup",
  "knowledge.pw-store-deep",
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [232, 168, 232];

/** 设计板专用的说明文字 / 签名徽标 / 面板表头：三语产品页正文都不应出现。 */
const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "版式状态",
  "数据契约",
  "族级参考",
  "原文照录",
  "呈现派生",
  "逐字照录",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "BATTERY_META",
  "BATTERY_GROUPS",
  "POWER_TIPS",
  "POWER_BUS",
  "POWER_KIT",
  "POWER_STORAGE",
  "原文顺序",
  "顺序不变",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.pw-count-batteries", 5),
    uiCount(locale, "knowledge.lc-tip-count", 6),
    uiCount(locale, "knowledge.wspr-segment-count", 21),
  ].join(" · ");
}

function introText(locale: Locale): string {
  return uiF(locale, "knowledge.pw-intro", ["5", "2", "4", "3"]);
}

function cellValue(locale: Locale, digits: string): string {
  if (locale === "es") return `${digits.replace(".", ",")} V`;
  return `${digits}V`;
}

function readoutSubs(locale: Locale): string[] {
  return [
    uiF(locale, "knowledge.pw-readout-batteries-sub", ["2", "3"]),
    ui(locale, "knowledge.pw-readout-tips-sub"),
    ui(locale, "knowledge.pw-readout-bus-sub"),
    ui(locale, "knowledge.pw-readout-kit-sub"),
  ];
}

function rackMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.pw-rack-meta", 5, ["5", "2"]);
}

async function openPower(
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
  await page.goto("/power");
  await expect(page.locator(".md-pw-page")).toBeVisible();
  await expect(page.locator("#md-pw-rack .md-pw-cell").first()).toBeVisible();
  await expect(page.locator(".md-pw-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-pw-bus", "#md-pw-safety", "#md-pw-kit"]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.power-batteries") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.pw-kicker"),
  );
  await expect(page.locator(".md-pw-title-en")).toHaveText(ui(locale, "knowledge.pw-title-en"));
  await expect(page.locator(".md-pw-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "tools.battery-types-dc-power"));
  await expect(page.locator(".md-pw-intro")).toHaveText(introText(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    "01" + ui(locale, "knowledge.pw-readpath-batteries"),
    "02" + ui(locale, "knowledge.pw-readpath-bus"),
    "03" + ui(locale, "knowledge.pw-readpath-safety"),
    "04" + ui(locale, "knowledge.pw-readpath-kit"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "red", "green"]);

  const busboard = page.locator(".md-pw-busboard");
  const boardScreen = busboard.locator("[role='img']");
  await expect(boardScreen).toHaveCount(1);
  await expect(boardScreen).toHaveAttribute("aria-label", ui(locale, "knowledge.pw-busboard-aria"));
  // 注记必须是卡片内的普通文本，不能被包进 `role="img"`（否则读屏只读语义名、注记静音）。
  await expect(boardScreen.locator(".md-pw-bb-note")).toHaveCount(0);
  await expect(busboard.locator(":scope > .md-pw-bb-note")).toHaveText(
    ui(locale, "knowledge.pw-bb-note"),
  );
  await expect(busboard.locator(".md-pw-bb-head span")).toHaveText([
    ui(locale, "knowledge.pw-busboard-kicker"),
    ui(locale, "knowledge.pw-busboard-design"),
  ]);
  await expect(busboard.locator(".md-pw-bb-value b")).toHaveText(
    ui(locale, "knowledge.pw-bus-digits"),
  );
  await expect(busboard.locator(".md-pw-bb-value span")).toHaveText("V");
  await expect(busboard.locator(".md-pw-bb-node")).toHaveCount(3);
  await expect(busboard.locator(".md-pw-bb-wire")).toHaveCount(2);
  await expect(busboard.locator(".md-pw-bb-labels span")).toHaveText([
    ui(locale, "knowledge.pw-node-source"),
    ui(locale, "knowledge.pw-bb-label-line"),
    ui(locale, "knowledge.dvn-hop-radio"),
  ]);
  await expect(page.locator(".md-pw-side-note")).toHaveText(ui(locale, "knowledge.pw-side-note"));
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator(":scope > div");
  await expect(cells).toHaveCount(4);
  await expect(band.locator(":scope > [role='listitem']")).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText([
    "5",
    "6",
    ui(locale, "knowledge.pw-bus-reading"),
    "4",
  ]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.pw-readout-batteries"),
    ui(locale, "knowledge.bn-readout-tips"),
    ui(locale, "knowledge.pw-readout-bus"),
    ui(locale, "knowledge.pw-readout-kit"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "accent",
    "gold",
    "green",
  ]);
}

async function expectRackPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pw-rack");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pw-rack-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(rackMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const groups = panel.locator(".md-pw-group");
  await expect(groups).toHaveCount(2);
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    GROUPS.map((g) => g.tone),
  );
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-size")))).toEqual(
    GROUPS.map((g) => String(g.count)),
  );
  await expect(panel.locator(".md-pw-group-name")).toHaveText(
    GROUPS.map((g) => ui(locale, g.nameKey)),
  );
  await expect(panel.locator(".md-pw-group-en")).toHaveText(GROUPS.map((g) => g.en));
  await expect(panel.locator(".md-pw-group-count")).toHaveText(
    GROUPS.map((g) => uiCount(locale, "knowledge.dm-kind-count", g.count)),
  );
  await expect(panel.locator(".md-pw-group-hint")).toHaveText(
    GROUPS.map((g) => `${ui(locale, g.hintKey)}${ui(locale, "knowledge.pw-group-readhead")}`),
  );
  for (const [index, group] of GROUPS.entries()) {
    await expect(groups.nth(index).locator(".md-pw-cell")).toHaveCount(group.count);
  }

  const cards = panel.locator(".md-pw-cell");
  await expect(cards).toHaveCount(5);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    BATTERIES.map((b) => (b.group === "pack" ? "accent" : "blue")),
  );
  await expect(panel.locator(".md-pw-cell-no")).toHaveText(BATTERIES.map((b) => b.no));
  await expect(panel.locator(".md-pw-cell-name")).toHaveText(
    BATTERIES.map((b) => body(locale, b.name)),
  );
  await expect(panel.locator(".md-pw-cell-group")).toHaveText(
    BATTERIES.map((b) =>
      ui(locale, b.group === "pack" ? "knowledge.pw-cell-pack-tag" : "knowledge.pw-cell-single"),
    ),
  );
  await expect(panel.locator(".md-pw-cell-volt")).toHaveText(
    BATTERIES.map((b) => cellValue(locale, b.digits)),
  );
  await expect(panel.locator(".md-pw-cell-unit")).toHaveText(
    BATTERIES.map((b) => ui(locale, b.unitKey)),
  );
  await expect(panel.locator(".md-pw-cell-origin")).toHaveText(
    BATTERIES.map(
      (b) => `${ui(locale, "knowledge.pw-cell-origin")}${body(locale, b.voltage)}`,
    ),
  );
  await expect(panel.locator(".md-pw-cell-desc")).toHaveText(
    BATTERIES.map((b) => body(locale, b.desc)),
  );

  const gauges = panel.locator(".md-pw-gauge");
  await expect(gauges).toHaveCount(5);
  await expect(panel.locator(".md-pw-gauge[role='img']")).toHaveCount(5);
  await expect(panel.locator(".md-pw-gauge-track[aria-hidden='true']")).toHaveCount(5);
  await expect(panel.locator(".md-pw-gauge-ticks[aria-hidden='true']")).toHaveCount(5);
  for (const [index, battery] of BATTERIES.entries()) {
    const gauge = gauges.nth(index);
    await expect(gauge).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.pw-gauge-aria", [body(locale, battery.voltage)]),
    );
    await expect(gauge.locator(".md-pw-gauge-ticks span")).toHaveText([
      "0",
      "1",
      "2",
      "3",
      ui(locale, "knowledge.pw-gauge-max"),
    ]);
    expect(
      await gauge
        .locator(".md-pw-gauge-fill, .md-pw-gauge-dot")
        .evaluateAll((els) =>
          els.map((el) => (el as HTMLElement).style.getPropertyValue("--pw-v")),
        ),
    ).toEqual([battery.scalePct, battery.scalePct]);
  }
}

async function expectBusPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pw-bus");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pw-bus-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.pw-bus-meta", 2, ["2"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const nodes = panel.locator(".md-pw-snode");
  await expect(nodes).toHaveCount(3);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-key")))).toEqual(
    BUS_NODES.map((n) => n.key),
  );
  await expect(panel.locator(".md-pw-snode-no")).toHaveText(BUS_NODES.map((n) => n.no));
  await expect(panel.locator(".md-pw-snode-name")).toHaveText(
    BUS_NODES.map((n) => ui(locale, n.nameKey)),
  );
  await expect(panel.locator(".md-pw-snode-value")).toHaveText(
    BUS_NODES.map((n) => ui(locale, n.valueKey)),
  );
  await expect(panel.locator(".md-pw-snode-note")).toHaveText(
    BUS_NODES.map((n) => ui(locale, n.noteKey)),
  );
  await expect(panel.locator(".md-pw-wire")).toHaveCount(2);
  await expect(panel.locator(".md-pw-wire i")).toHaveText(["DC", "DC"]);
  await expect(panel.locator(".md-pw-wire[aria-hidden='true']")).toHaveCount(2);

  const rules = panel.locator(".md-pw-rule");
  await expect(rules).toHaveCount(2);
  await expect(panel.locator(".md-pw-rule-no")).toHaveText(BUS_RULES.map((r) => r.no));
  await expect(panel.locator(".md-pw-rule-head b")).toHaveText(
    BUS_RULES.map((r) => ui(locale, r.labelKey)),
  );
  await expect(panel.locator(".md-pw-rule-head span")).toHaveText(
    BUS_RULES.map((r) => ui(locale, r.titleKey)),
  );
  await expect(panel.locator(".md-pw-rule-head i")).toHaveText(
    BUS_RULES.map((r) => ui(locale, r.subKey)),
  );
  await expect(panel.locator(".md-pw-rule p")).toHaveText(
    BUS_RULES.map((r) => body(locale, r.tip)),
  );
}

async function expectSafetyPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pw-safety");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pw-safety-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 2),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const lines = panel.locator(".md-pw-line");
  await expect(lines).toHaveCount(2);
  await expect(panel.locator(".md-pw-line-tag")).toHaveText(SAFETY.map((s) => s.tag));
  await expect(panel.locator(".md-pw-line-verdict")).toHaveText(
    SAFETY.map((s) => ui(locale, s.verdictKey)),
  );
  await expect(panel.locator(".md-pw-line-title")).toHaveText(
    SAFETY.map((s) => ui(locale, s.titleKey)),
  );
  await expect(panel.locator(".md-pw-line-text")).toHaveText(
    SAFETY.map((s) => body(locale, s.tip)),
  );
}

async function expectKitPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-pw-kit");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.pw-kit-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCountF(locale, "knowledge.pw-kit-meta", 4, ["4", "3"]),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const main = panel.locator(".md-pw-kit-main");
  await expect(main).toHaveAttribute("data-tone", "green");
  await expect(main.locator(".md-pw-kit-no")).toHaveText("05");
  await expect(main.locator(".md-pw-kit-head b")).toHaveText(
    ui(locale, "knowledge.pw-kit-main-title"),
  );
  await expect(main.locator(".md-pw-kit-flag")).toHaveText(
    ui(locale, "knowledge.pw-kit-main-flag"),
  );
  const slots = main.locator(".md-pw-kit-slot");
  await expect(slots).toHaveCount(4);
  await expect(main.locator(".md-pw-kit-idx")).toHaveText(["01", "02", "03", "04"]);
  await expect(main.locator(".md-pw-kit-slot b")).toHaveText(
    KIT_KEYS.map((key) => ui(locale, key)),
  );
  await expect(main.locator(".md-pw-kit-note")).toHaveText(
    ui(locale, "knowledge.pw-kit-main-note"),
  );
  await expect(main.locator(".md-pw-kit-origin span")).toHaveText(
    ui(locale, "knowledge.el-origin-label"),
  );
  expect((await main.locator(".md-pw-kit-origin").textContent()) ?? "").toContain(
    body(locale, TIPS[4]),
  );

  const store = panel.locator(".md-pw-store");
  await expect(store).toHaveAttribute("data-tone", "gold");
  await expect(store.locator(".md-pw-kit-no")).toHaveText("06");
  await expect(store.locator(".md-pw-kit-head b")).toHaveText(
    ui(locale, "knowledge.pw-store-title"),
  );
  await expect(store.locator(".md-pw-kit-flag")).toHaveText(
    ui(locale, "knowledge.pw-store-flag"),
  );
  await expect(store.locator(".md-pw-store-chips span")).toHaveText(
    STORAGE_KEYS.map((key) => ui(locale, key)),
  );
  await expect(store.locator(".md-pw-kit-origin span")).toHaveText(
    ui(locale, "knowledge.el-origin-label"),
  );
  expect((await store.locator(".md-pw-kit-origin").textContent()) ?? "").toContain(
    body(locale, TIPS[5]),
  );
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectRackPanel(page, locale);
  await expectBusPanel(page, locale);
  await expectSafetyPanel(page, locale);
  await expectKitPanel(page, locale);
  const pageText = (await page.locator(".md-pw-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风电源与电池：母线屏、4 项读数、电池柜、母线台、红线与应急存放", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPower(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标与页尾块；页面内没有按钮。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator("#md-pw-after")).toHaveCount(0);
  await expect(page.locator(".md-pw-page button")).toHaveCount(0);
  await expect(page.locator(".md-pw-page h2")).toHaveCount(4);
  await expect(page.locator(".md-pw-page h3.md-pw-group-name")).toHaveCount(2);
  expect(Math.round((await page.locator(".md-pw-head-side").boundingBox())!.width)).toBe(340);

  // 四块面板共用 ModernPanel 样式。
  const panelStyles = await page.evaluate(() =>
    ["#md-pw-rack", "#md-pw-bus", "#md-pw-safety", "#md-pw-kit"].map((selector) => {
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
});

test("现代风电源与电池：电压尺按 0–4V 定位，填充与标记点不变形不溢出", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPower(page);
  for (const width of [1440, 1024, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const gauges = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".md-pw-gauge")).map((node) => {
        const track = node.querySelector(".md-pw-gauge-track") as HTMLElement;
        const fill = node.querySelector(".md-pw-gauge-fill") as HTMLElement;
        const dot = node.querySelector(".md-pw-gauge-dot") as HTMLElement;
        const trackBox = track.getBoundingClientRect();
        const fillBox = fill.getBoundingClientRect();
        const dotBox = dot.getBoundingClientRect();
        return {
          trackW: trackBox.width,
          ratio: fillBox.width / trackBox.width,
          dotLeft: (dotBox.left + dotBox.width / 2 - trackBox.left) / trackBox.width,
          dotW: dotBox.width,
          dotH: dotBox.height,
        };
      }),
    );
    expect(gauges.length, `${width} 五条电压尺`).toBe(5);
    const expected = [0.5, 0.8, 0.925, 0.3, 0.3];
    for (const [index, gauge] of gauges.entries()) {
      expect(gauge.trackW, `${width} #${index} 轨道宽度`).toBeGreaterThan(20);
      expect(Math.abs(gauge.ratio - expected[index]), `${width} #${index} 填充比例`).toBeLessThan(
        0.03,
      );
      expect(
        Math.abs(gauge.dotLeft - expected[index]),
        `${width} #${index} 标记点位置`,
      ).toBeLessThan(0.03);
      expect(gauge.dotW, `${width} #${index} 点宽 9px`).toBeCloseTo(9, 0);
      expect(gauge.dotH, `${width} #${index} 点高 9px`).toBeCloseTo(9, 0);
    }
  }
});

test("现代风电源与电池：原地切换语言时读数、电池卡、母线台与红线同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPower(page);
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

test("现代风电源与电池：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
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
      ".md-pw-page .md-page-head",
      ".md-pw-page .md-readout-band",
      "#md-pw-rack .md-pw-cell",
      "#md-pw-bus .md-pw-snode",
      "#md-pw-safety .md-pw-line",
      "#md-pw-kit .md-pw-kit-slot",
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
            root.querySelectorAll<HTMLElement>(".md-pw-page > [aria-hidden='true']"),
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
      link.href = "/power";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 电池柜应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  for (const index of [3, 4, 5]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-pw-kit")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-pw-bus", "#md-pw-safety", "#md-pw-kit"].map((selector) =>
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
  test(`现代风电源与电池：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPower(page, { locale });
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
          ".md-pw-intro",
          ".md-pw-count span",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-pw-bb-head span",
          ".md-pw-bb-labels span",
          ".md-pw-bb-note",
          ".md-pw-side-note",
          ".md-pw-group-name",
          ".md-pw-group-count",
          ".md-pw-group-hint span",
          ".md-pw-cell-name",
          ".md-pw-cell-group",
          ".md-pw-cell-unit",
          ".md-pw-cell-origin",
          ".md-pw-cell-desc",
          ".md-pw-snode-name",
          ".md-pw-snode-note",
          ".md-pw-rule-head b",
          ".md-pw-rule-head span",
          ".md-pw-rule-head i",
          ".md-pw-rule p",
          ".md-pw-line-verdict",
          ".md-pw-line-title",
          ".md-pw-line-text",
          ".md-pw-kit-head b",
          ".md-pw-kit-flag",
          ".md-pw-kit-slot b",
          ".md-pw-kit-note",
          ".md-pw-store-chips span",
          ".md-pw-kit-origin",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", ")));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-pw-group, .md-pw-group-head, .md-pw-group-hint, .md-pw-cell, .md-pw-cell-top, .md-pw-cell-origin, .md-pw-busboard, .md-pw-bb-head, .md-pw-snode, .md-pw-rule, .md-pw-rule-head, .md-pw-line, .md-pw-line-top, .md-pw-kit-main, .md-pw-store, .md-pw-kit-head, .md-pw-kit-slot, .md-pw-kit-origin",
          ),
          (el) => ({
            text: el.textContent,
            overflow: Math.max(
              el.scrollWidth - el.clientWidth,
              el.scrollHeight - el.clientHeight,
            ),
          }),
        );
        const groupCards = Array.from(document.querySelectorAll(".md-pw-group")).map(
          (el) => getComputedStyle(el.querySelector(".md-pw-cards")!).gridTemplateColumns.split(" ").length,
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          titleEnSize: cs(".md-pw-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-pw-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-pw-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-pw-count");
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
          groupCards,
          rulesCols: cols(".md-pw-rules"),
          linesCols: cols(".md-pw-lines"),
          kitCols: cols(".md-pw-kit-grid"),
          kitSlotsCols: cols(".md-pw-kit-slots"),
          snodeW: rect(".md-pw-snode").width,
          schematicInnerW: (() => {
            const schematic = q(".md-pw-schematic");
            const style = getComputedStyle(schematic);
            return (
              schematic.clientWidth -
              parseFloat(style.paddingLeft) -
              parseFloat(style.paddingRight)
            );
          })(),
          bbValueSize: cs(".md-pw-bb-value b").fontSize,
          lineTitleSize: cs(".md-pw-line-title").fontSize,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe(width < 480 ? "10px" : "10.5px");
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
      expect(layout.count.groups.length, `${tag} 计数组数`).toBe(3);
      for (const group of layout.count.groups) {
        expect(group.whiteSpace, `${tag} 计数组内不断行`).toBe("nowrap");
        expect(group.height, `${tag} 计数组单行`).toBeLessThan(24);
      }
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(
        width < 480 ? "8px" : width < 640 ? "8px 12px" : "8px 14px 12px",
      );
      expect(layout.groupCards, `${tag} 电池组列数`).toEqual(
        width >= 1024 ? [2, 3] : width >= 720 ? [2, 2] : [1, 1],
      );
      expect(layout.rulesCols, `${tag} 口径列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.linesCols, `${tag} 红线列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.kitCols, `${tag} 应急与存放列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.kitSlotsCols, `${tag} 四槽列数`).toBe(width >= 640 ? 4 : 2);
      if (width >= 720) {
        expect(layout.snodeW, `${tag} 节点宽 178px`).toBeCloseTo(178, 0);
      } else {
        expect(layout.snodeW, `${tag} 窄屏节点铺满`).toBeCloseTo(layout.schematicInnerW, 0);
      }
      expect(layout.bbValueSize, `${tag} 母线读数`).toBe(
        width < 480 ? "36px" : width < 640 ? "40px" : "46px",
      );
      expect(layout.lineTitleSize, `${tag} 红线标题`).toBe(width < 480 ? "18px" : "20px");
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
  test(`现代风电源与电池：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPower(page, { theme, locale });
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

test("像素风电源与电池：保留旧版电池表与要点清单", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/power");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.power-batteries") })).toBeVisible();
  await expect(page.locator(".md-pw-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常见电池类型");
  expect(mainText).toContain("铅酸电池");
  expect(mainText).toContain("单格 2V，常见 12V");
  expect(mainText).toContain("便宜、电流大，但重、需防过放，应急电源常用。");
  expect(mainText).toContain("供电与应急电源要点");
  expect(mainText).toContain("电池严禁短路，短路会产生极大电流导致灼伤、起火甚至爆炸。");
});
