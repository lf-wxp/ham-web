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
 * 现代风线材与连接器（`/connectors`，S9 连接工作台 CONNECTOR BENCH）。
 *
 * 覆盖：页头派生计数、范围说明与四档读法索引、340px 接头剖面（按自身宽度重绘、高度封顶
 * 150px、压接点半径与外壳宽度不变）与安装五步速览 / 4 项读数（蓝 → 金 → 绿 → 行动橙）/
 * 01 接头册三组 9 行与 0.3–18 GHz 对数上限条（RCA 虚线空轨道）/ 02 电缆册三组 7 行与
 * 0–10 mm 外径条 / 结构读数 / 03 工艺台 6 张选型卡 + 5 步安装 / 04 故障台 4 张故障卡 +
 * 四站排查顺序；三语 × 13 档宽度零溢出与版式断言、Deferred 分批挂载与占位
 * （60rem / 50rem / 23rem）、深浅色 axe 扫描、像素风旧版冒烟。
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

const ZH_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(UI.zh).flatMap(([key, value]) =>
    typeof value === "string" ? [[value, key]] : [],
  ),
);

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

/** 从中文界面词条反查译文；只用于「中文原文就是词条值」的静态标签。 */
function fromZh(locale: Locale, zh: string): string {
  const key = ZH_KEY[zh];
  if (key === undefined) throw new Error(`没有中文值为「${zh}」的界面词条`);
  return ui(locale, key);
}

/** 知识库正文译文：型号 / 规格 / 说明 / 相关主题；未译的纯单位串原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const CONN_GROUPS = [
  {
    name: "50 Ω · 射频接头",
    en: "RF · 50 Ω",
    count: 7,
    hint: "组内按上限升序",
    colhead: "频率上限 · 0.3–18 GHz（对数）",
    tone: "blue",
  },
  {
    name: "75 Ω · 视频接头",
    en: "VIDEO · 75 Ω",
    count: 1,
    hint: "不能用于 50 Ω 发射系统",
    colhead: "频率上限",
    tone: "gold",
  },
  {
    name: "非射频 · 反例",
    en: "NOT RF",
    count: 1,
    hint: "不画上限条",
    colhead: "频率上限",
    tone: "red",
  },
];

const CONN_ROWS = [
  {
    no: "01",
    name: "PL-259 / SO-239（UHF 接头）",
    couple: "螺纹 · 插头 / 插座",
    spec: "50 Ω · 约 300 MHz",
    limit: "约 300 MHz",
    width: "0%",
    tone: "blue",
  },
  {
    no: "02",
    name: "BNC",
    couple: "卡口",
    spec: "50 Ω（另有 75 Ω 型）· 4 GHz",
    limit: "4 GHz",
    width: "63%",
    tone: "blue",
  },
  {
    no: "03",
    name: "SMB",
    couple: "卡扣",
    spec: "50 Ω · 4 GHz",
    limit: "4 GHz",
    width: "63%",
    tone: "blue",
  },
  {
    no: "04",
    name: "7/16 DIN",
    couple: "螺纹",
    spec: "50 Ω · 7.5 GHz",
    limit: "7.5 GHz",
    width: "79%",
    tone: "blue",
  },
  {
    no: "05",
    name: "N 型",
    couple: "螺纹",
    spec: "50 Ω · 11 GHz",
    limit: "11 GHz",
    width: "88%",
    tone: "blue",
  },
  {
    no: "06",
    name: "TNC",
    couple: "螺纹",
    spec: "50 Ω · 11 GHz",
    limit: "11 GHz",
    width: "88%",
    tone: "blue",
  },
  {
    no: "07",
    name: "SMA",
    couple: "螺纹",
    spec: "50 Ω · 18 GHz",
    limit: "18 GHz",
    width: "100%",
    tone: "blue",
  },
  {
    no: "08",
    name: "F 型",
    couple: "螺纹",
    spec: "75 Ω · 约 1 GHz",
    limit: "约 1 GHz",
    width: "29%",
    tone: "gold",
  },
  {
    no: "09",
    name: "RCA / 音视频插头",
    couple: "插拔",
    spec: "非射频（音频、视频用）",
    limit: "非射频",
    width: null,
    tone: "red",
  },
];

const CABLE_GROUPS = [
  {
    name: "50 Ω 同轴",
    en: "COAX · 50 Ω",
    count: 5,
    hint: { key: "knowledge.cn-hint-coax50", args: ["5"] },
    colhead: "外径 · 0–10 mm",
    tone: "blue",
  },
  {
    name: "75 Ω 视频",
    en: "COAX · 75 Ω",
    count: 1,
    hint: { key: "knowledge.cn-hint-cable75", args: [] },
    colhead: "阻抗 / 屏蔽",
    tone: "gold",
  },
  {
    name: "平衡馈线",
    en: "BALANCED",
    count: 1,
    hint: { key: "knowledge.cn-hint-balanced", args: [] },
    colhead: "阻抗 / 介质",
    tone: "green",
  },
];

const CABLE_ROWS = [
  {
    no: "01",
    name: "RG-58",
    z: "50 Ω",
    tag: "单层编织",
    flex: "柔性好",
    od: "5",
    width: "50%",
    tone: "blue",
  },
  {
    no: "02",
    name: "RG-8X",
    z: "50 Ω",
    tag: "单层编织",
    flex: "较柔软",
    od: "6",
    width: "60%",
    tone: "blue",
  },
  {
    no: "03",
    name: "RG-213",
    z: "50 Ω",
    tag: "单层编织",
    flex: "较硬",
    od: "10",
    width: "100%",
    tone: "blue",
  },
  {
    no: "04",
    name: "RG-174",
    z: "50 Ω",
    tag: "极细同轴",
    flex: "柔性最好",
    od: "2.5",
    width: "25%",
    tone: "blue",
  },
  {
    no: "05",
    name: "LMR-400",
    z: "50 Ω",
    tag: "铝箔 + 编织",
    flex: "低损耗",
    od: "10",
    width: "100%",
    tone: "blue",
  },
  {
    no: "06",
    name: "RG-59 / RG-6（75 Ω）",
    z: "75 Ω",
    tag: "视频同轴",
    flex: null,
    od: null,
    width: null,
    tone: "gold",
  },
  {
    no: "07",
    name: "300 Ω 扁馈线 / 450 Ω 梯形线",
    z: "300 / 450 Ω",
    tag: "空气介质",
    flex: null,
    od: null,
    width: null,
    tone: "green",
  },
];

const SELECT_ROWS = [
  {
    no: "01",
    key: "频率",
    tone: "blue",
    chips: ["HF · PL-259 / N", "VHF/UHF · N / BNC / SMA"],
  },
  {
    no: "02",
    key: "位置",
    tone: "gold",
    chips: ["室外 · N + 防水", "手台 / SDR · SMA", "测试台 · BNC"],
  },
  {
    no: "03",
    key: "阻抗",
    tone: "accent",
    chips: ["50 Ω 系统", "不用 75 Ω 接头"],
  },
  {
    no: "04",
    key: "转接",
    tone: "green",
    chips: ["每级 = 损耗 + 失配", "固定安装换接头"],
  },
  {
    no: "05",
    key: "功率 / 尺寸",
    tone: "blue",
    chips: ["大功率 · N / 7/16 DIN", "小功率 · SMA / SMB"],
  },
  {
    no: "06",
    key: "1/4 波长",
    tone: "gold",
    chips: ["线内波长 = 自由空间 × VF", "VF 约 0.66–0.91"],
  },
];

const INSTALL_ROWS = [
  {
    no: "01",
    key: "焊接",
    tone: "blue",
    chips: ["焊透焊牢", "焊锡不外溢", "对应压接钳"],
  },
  {
    no: "02",
    key: "屏蔽",
    tone: "accent",
    chips: ["360° 环接", "不留猪尾"],
  },
  {
    no: "03",
    key: "防水",
    tone: "green",
    chips: ["自融胶带半重叠", "热缩管", "滴水环"],
  },
  {
    no: "04",
    key: "弯曲",
    tone: "gold",
    chips: ["≥ 5 × 外径", "扎带固定"],
  },
  {
    no: "05",
    key: "复测",
    tone: "blue",
    chips: ["万用表通断 / 不短路", "驻波表 / 天线分析仪"],
  },
];

const FAULT_ROWS = [
  {
    no: "01",
    key: "受潮进水",
    read: "驻波缓慢变差",
    tone: "red",
    text: "受潮进水：介质损耗变大、导体氧化甚至断路，驻波缓慢变差 —— 室外接头防水是第一要务。",
  },
  {
    no: "02",
    key: "屏蔽破损 / 氧化",
    read: "驻波突变 + RFI",
    tone: "gold",
    text: "屏蔽破损或编织氧化：驻波突变，还可能干扰电视与音响（RFI）；重点查接头根部与弯折处。",
  },
  {
    no: "03",
    key: "接头松动 / 中心针缩回",
    read: "打火 + 驻波忽高忽低",
    tone: "accent",
    text: "接头松动、中心针缩回：接触电阻与打火，发射时驻波忽高忽低；重新拧紧或重做接头。",
  },
  {
    no: "04",
    key: "50 Ω 与 75 Ω 混用",
    read: "驻波偏高 + 损耗变大",
    tone: "red",
    text: "50 Ω 与 75 Ω 混用：驻波偏高、损耗变大；接收尚可，发射前务必核对阻抗。",
  },
];

const ORDER_TEXT =
  "排查顺序：先看外观（氧化、进水、松动），再用万用表测通断与短路，最后用驻波表或天线分析仪逐段定位。";

const ORDER_ROWS = [
  { no: "01", name: "外观", sub: "氧化 · 进水 · 松动" },
  { no: "02", name: "万用表", sub: "通断 · 短路" },
  { no: "03", name: "驻波表 / 分析仪", sub: "上机复测" },
  { no: "04", name: "逐段定位", sub: "缩小范围" },
];

const LEGEND = [
  ["gold", "中心针"],
  ["blue", "介质"],
  ["blue", "屏蔽 / 压接"],
  ["muted", "外护套"],
  ["accent", "防水端面"],
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PANELS = ["#md-cn-cables", "#md-cn-work", "#md-cn-faults"];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.cn-count-connectors", 9),
    uiCount(locale, "knowledge.cn-count-cables", 7),
    uiCount(locale, "knowledge.cn-count-tips", 16),
    uiCount(locale, "knowledge.wspr-segment-count", 64),
  ].join(" · ");
}

function scopeText(locale: Locale): string {
  return uiF(locale, "knowledge.cn-scope", ["9", "7", "6", "5", "5"]);
}

function relatedSub(locale: Locale): string {
  // `core_text_tracked`：界面词典里有的标签走界面词条，其余走知识库词典（related.json）。
  return ["匹配与馈线", "天线架设", "测量仪表"]
    .map((label) => {
      const key = ZH_KEY[label];
      return key === undefined ? body(locale, label) : ui(locale, key);
    })
    .join(" · ");
}

function odText(locale: Locale, od: string): string {
  const number = locale === "es" ? od.replace(".", ",") : od;
  return uiF(locale, "knowledge.cn-od-approx", [number]);
}

async function openConnectors(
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
  await page.goto("/connectors");
  await expect(page.locator(".md-cn-page")).toBeVisible();
  await expect(page.locator(".md-cn-conn").first()).toBeVisible();
  await expect(page.locator(".md-cn-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-cn-conn p").first().textContent(), {
        message: `${locale} 接头说明译文`,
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
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.cables-and-connectors") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.cn-kicker"));
  await expect(page.locator(".md-cn-title-en")).toHaveText(ui(locale, "knowledge.cn-title-en"));
  await expect(page.locator(".md-cn-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.cable-selection-rf-connectors"),
  );
  const scope = page.locator(".md-cn-scope");
  await expect(scope).toHaveText(scopeText(locale));
  for (const forbidden of [
    "STATIC",
    "SIG ·",
    "逐字照录",
    "原文",
    "路由外壳",
    "页尾",
    "版式状态",
    "数据契约",
    "族级参考",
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
    "01" + ui(locale, "knowledge.cn-readpath-connectors"),
    "02" + ui(locale, "knowledge.cn-readpath-cables"),
    "03" + ui(locale, "knowledge.cn-readpath-work"),
    "04" + ui(locale, "knowledge.cn-readpath-faults"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green", "red"]);
  await expect(page.locator(".md-domain-tag")).toHaveText(["50 Ω / 75 Ω"]);

  // 接头剖面卡片：头行 / SVG / 5 项图例 / 读图注。
  await expect(page.locator(".md-cn-xs-head span")).toHaveText([
    ui(locale, "knowledge.cn-xs-title"),
    ui(locale, "knowledge.cn-xs-flag"),
  ]);
  const legend = page.locator(".md-cn-xs-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.cn-xs-legend-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText(
    LEGEND.map(([, label]) => fromZh(locale, label)),
  );
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(LEGEND.map(([tone]) => tone));
  await expect(page.locator(".md-cn-xs-note")).toHaveText(ui(locale, "knowledge.cn-xs-note"));
  const svg = page.locator(".md-cn-xs-svg");
  await expect(svg).toHaveAttribute("aria-hidden", "true");
  await expect(svg).toHaveAttribute("focusable", "false");
  expect(await svg.getAttribute("preserveAspectRatio")).not.toBe("none");
  await expect(svg.locator(".md-cn-xs-crimp")).toHaveCount(1);
  await expect(svg.locator(".md-cn-xs-braid")).toHaveCount(2);

  // 安装五步速览。
  const mini = page.locator(".md-cn-steps-mini");
  await expect(mini).toHaveAttribute("role", "list");
  await expect(mini).toHaveAttribute("aria-label", ui(locale, "knowledge.cn-steps-mini-aria"));
  const miniLabel = mini.locator(".md-cn-steps-mini-label");
  await expect(miniLabel).toHaveText(ui(locale, "knowledge.cn-steps-mini-label"));
  await expect(miniLabel).toHaveAttribute("aria-hidden", "true");
  await expect(mini.locator("[role='listitem']")).toHaveText(
    INSTALL_ROWS.map((row) => row.no + fromZh(locale, row.key)),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAccessibleName(ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText(["9", "7", "16", "3"]);
  await expect(cells.locator("span")).toHaveText([
    fromZh(locale, "种接头"),
    fromZh(locale, "种电缆"),
    fromZh(locale, "条工艺"),
    fromZh(locale, "条相关"),
  ]);
  await expect(cells.locator("i")).toHaveText([
    uiF(locale, "knowledge.cn-readout-connectors-sub", ["7", "1", "1"]),
    uiF(locale, "knowledge.fl-readout-lines-sub", ["5", "1", "1"]),
    uiF(locale, "knowledge.cn-readout-tips-sub", ["6", "5", "5"]),
    relatedSub(locale),
  ]);
  expect(
    await band
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green", "accent"]);
}

async function expectConnectorsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-cn-connectors");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cn-connectors-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    `${uiCount(locale, "knowledge.dm-kind-count", 9)} · ${uiCount(locale, "common.group-count", 3)}`,
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.cn-connectors-foot"),
  );
  await expect(panel.locator(".md-cn-group-name")).toHaveText(
    CONN_GROUPS.map((group) => fromZh(locale, group.name)),
  );
  await expect(panel.locator(".md-cn-group-en")).toHaveText(
    CONN_GROUPS.map((group) => fromZh(locale, group.en)),
  );
  await expect(panel.locator(".md-cn-group-count")).toHaveText(
    CONN_GROUPS.map((group) => uiCount(locale, "knowledge.dm-kind-count", group.count)),
  );
  await expect(panel.locator(".md-cn-group-hint")).toHaveText(
    CONN_GROUPS.map((group) => fromZh(locale, group.hint)),
  );
  expect(
    await panel
      .locator(".md-cn-group")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONN_GROUPS.map((group) => group.tone));
  expect(
    await panel
      .locator(".md-cn-colhead")
      .evaluateAll((els) => els.map((el) => Array.from(el.children, (c) => c.textContent))),
  ).toEqual(
    CONN_GROUPS.map((group) => [
      fromZh(locale, "型号 / 规格"),
      fromZh(locale, group.colhead),
    ]),
  );

  const rows = panel.locator(".md-cn-conn");
  await expect(rows).toHaveCount(9);
  await expect(panel.locator(".md-cn-conn-no")).toHaveText(CONN_ROWS.map((row) => row.no));
  await expect(panel.locator(".md-cn-conn-name")).toHaveText(
    CONN_ROWS.map((row) => body(locale, row.name)),
  );
  await expect(panel.locator(".md-cn-conn-couple")).toHaveText(
    CONN_ROWS.map((row) => fromZh(locale, row.couple)),
  );
  await expect(panel.locator(".md-cn-conn-spec")).toHaveText(
    CONN_ROWS.map((row) => body(locale, row.spec)),
  );
  await expect(panel.locator(".md-cn-conn .md-cn-read-top b")).toHaveText(
    CONN_ROWS.map((row) => fromZh(locale, row.limit)),
  );
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONN_ROWS.map((row) => row.tone));
  expect(
    await rows
      .locator(".md-cn-rail i")
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.width)),
  ).toEqual(CONN_ROWS.flatMap((row) => (row.width ? [row.width] : [])));
  const off = panel.locator(".md-cn-rail--off");
  await expect(off).toHaveCount(1);
  await expect(off).toHaveAttribute("aria-hidden", "true");
  await expect(panel.locator(".md-cn-conn").last().locator(".md-cn-rail-scale span")).toHaveText([
    fromZh(locale, "不画上限条"),
    "—",
  ]);
  // 每组列头与行数一致。
  const groupCounts = await panel
    .locator(".md-cn-group")
    .evaluateAll((els) => els.map((el) => el.querySelectorAll(".md-cn-conn").length));
  expect(groupCounts).toEqual([7, 1, 1]);
  // 上限条 / 读数条都不暴露屏幕阅读器。
  await expect(panel.locator(".md-cn-rail")).toHaveCount(9);
  await expect(panel.locator("[aria-hidden='true'].md-cn-rail")).toHaveCount(9);
}

async function expectCablesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-cn-cables");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cn-cables-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    `${uiCount(locale, "knowledge.dm-kind-count", 7)} · ${uiCount(locale, "common.group-count", 3)}`,
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.cn-cables-foot"),
  );
  await expect(panel.locator(".md-cn-group-name")).toHaveText(
    CABLE_GROUPS.map((group) => fromZh(locale, group.name)),
  );
  await expect(panel.locator(".md-cn-group-en")).toHaveText(
    CABLE_GROUPS.map((group) => fromZh(locale, group.en)),
  );
  await expect(panel.locator(".md-cn-group-count")).toHaveText(
    CABLE_GROUPS.map((group) => uiCount(locale, "knowledge.dm-kind-count", group.count)),
  );
  await expect(panel.locator(".md-cn-group-hint")).toHaveText(
    CABLE_GROUPS.map((group) => uiF(locale, group.hint.key, group.hint.args)),
  );
  expect(
    await panel
      .locator(".md-cn-group")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CABLE_GROUPS.map((group) => group.tone));
  expect(
    await panel
      .locator(".md-cn-colhead")
      .evaluateAll((els) => els.map((el) => Array.from(el.children, (c) => c.textContent))),
  ).toEqual(
    CABLE_GROUPS.map((group) => [
      fromZh(locale, "型号 / 结构 / 选型"),
      fromZh(locale, group.colhead),
    ]),
  );

  const rows = panel.locator(".md-cn-cable");
  await expect(rows).toHaveCount(7);
  await expect(panel.locator(".md-cn-cable-no")).toHaveText(CABLE_ROWS.map((row) => row.no));
  await expect(panel.locator(".md-cn-cable-name")).toHaveText(
    CABLE_ROWS.map((row) => body(locale, row.name)),
  );
  await expect(panel.locator(".md-cn-cable-z")).toHaveText(CABLE_ROWS.map((row) => row.z));
  await expect(panel.locator(".md-cn-cable-tag")).toHaveText(
    CABLE_ROWS.map((row) => fromZh(locale, row.tag)),
  );
  await expect(panel.locator(".md-cn-cable-flex")).toHaveText(
    CABLE_ROWS.flatMap((row) => (row.flex ? [fromZh(locale, row.flex)] : [])),
  );
  await expect(panel.locator(".md-cn-cable-advice span")).toHaveCount(7);
  await expect(panel.locator(".md-cn-cable-advice span")).toHaveText(
    CABLE_ROWS.map(() => fromZh(locale, "选型")),
  );
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CABLE_ROWS.map((row) => row.tone));
  // 50 Ω 同轴 5 条：外径读数 + 0–10 mm 外径条；75 Ω / 平衡线：两行结构读数。
  await expect(panel.locator(".md-cn-cable-read:has(.md-cn-rail)")).toHaveCount(5);
  await expect(panel.locator(".md-cn-cable-read .md-cn-read-top b")).toHaveText(
    CABLE_ROWS.flatMap((row) => (row.od ? [odText(locale, row.od)] : [])),
  );
  expect(
    await panel
      .locator(".md-cn-rail i")
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.width)),
  ).toEqual(CABLE_ROWS.flatMap((row) => (row.width ? [row.width] : [])));
  await expect(panel.locator(".md-cn-cable-rows")).toHaveCount(2);
  await expect(panel.locator(".md-cn-cable-rows").nth(0).locator("span")).toHaveText([
    `${fromZh(locale, "阻抗")}75 Ω`,
    `${fromZh(locale, "屏蔽")}${ui(locale, "knowledge.cn-cable-rg6-shield")}`,
  ]);
  await expect(panel.locator(".md-cn-cable-rows").nth(1).locator("span")).toHaveText([
    `${fromZh(locale, "阻抗")}300 / 450 Ω`,
    `${fromZh(locale, "介质")}${ui(locale, "knowledge.cn-cable-air-dielectric")}`,
  ]);
  // 外径条没有列头（窄屏隐藏列头时也能读懂），但读数写在小注里。
  await expect(panel.locator(".md-cn-rail-scale span").first()).toHaveText("0");
  await expect(panel.locator(".md-cn-rail-scale span").nth(1)).toHaveText("10 mm");
}

async function expectWorkPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-cn-work");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cn-work-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.cn-work-meta", ["6", "5"]),
  );
  await expect(panel.locator(".md-cn-subhead span").first()).toHaveText(
    ui(locale, "knowledge.cn-subhead-select"),
  );
  await expect(panel.locator(".md-cn-subhead span").nth(1)).toHaveText(
    uiF(locale, "knowledge.cn-select-subcount", ["6"]),
  );
  await expect(panel.locator(".md-cn-subhead span").nth(2)).toHaveText(
    ui(locale, "knowledge.cn-subhead-install"),
  );
  await expect(panel.locator(".md-cn-subhead span").nth(3)).toHaveText(
    uiF(locale, "knowledge.cn-install-subcount", ["5"]),
  );

  const cards = panel.locator(".md-cn-select");
  await expect(cards).toHaveCount(6);
  await expect(panel.locator(".md-cn-select-no")).toHaveText(SELECT_ROWS.map((row) => row.no));
  await expect(panel.locator(".md-cn-select-key")).toHaveText(
    SELECT_ROWS.map((row) => fromZh(locale, row.key)),
  );
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(SELECT_ROWS.map((row) => row.tone));
  expect(
    await cards.evaluateAll((els) =>
      els.map((el) =>
        Array.from(el.querySelectorAll(".md-cn-select-chips span"), (chip) => chip.textContent),
      ),
    ),
  ).toEqual(SELECT_ROWS.map((row) => row.chips.map((chip) => fromZh(locale, chip))));

  const steps = panel.locator(".md-cn-step");
  await expect(steps).toHaveCount(5);
  await expect(panel.locator(".md-cn-step-no")).toHaveText(INSTALL_ROWS.map((row) => row.no));
  await expect(panel.locator(".md-cn-step-key")).toHaveText(
    INSTALL_ROWS.map((row) => fromZh(locale, row.key)),
  );
  expect(
    await steps.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(INSTALL_ROWS.map((row) => row.tone));
  expect(
    await steps.evaluateAll((els) =>
      els.map((el) =>
        Array.from(el.querySelectorAll(".md-cn-step-chips span"), (chip) => chip.textContent),
      ),
    ),
  ).toEqual(INSTALL_ROWS.map((row) => row.chips.map((chip) => fromZh(locale, chip))));
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.cn-work-foot"));
}

async function expectFaultsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-cn-faults");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.cn-faults-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.cn-fault-meta", ["4", "1"]),
  );
  const cards = panel.locator(".md-cn-fault");
  await expect(cards).toHaveCount(4);
  await expect(panel.locator(".md-cn-fault-no")).toHaveText(FAULT_ROWS.map((row) => row.no));
  await expect(panel.locator(".md-cn-fault-read")).toHaveText(
    FAULT_ROWS.map((row) => fromZh(locale, row.read)),
  );
  await expect(panel.locator(".md-cn-fault h3")).toHaveText(
    FAULT_ROWS.map((row) => fromZh(locale, row.key)),
  );
  await expect(panel.locator(".md-cn-fault p")).toHaveText(
    FAULT_ROWS.map((row) => body(locale, row.text)),
  );
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(FAULT_ROWS.map((row) => row.tone));

  const order = panel.locator(".md-cn-order");
  await expect(order.locator(".md-cn-order-head span")).toHaveText(
    ui(locale, "knowledge.cn-order-flag"),
  );
  await expect(order.locator(".md-cn-order-head b")).toHaveText(
    fromZh(locale, "排查顺序"),
  );
  const track = order.locator(".md-cn-order-track");
  await expect(track).toHaveAttribute("role", "list");
  await expect(track).toHaveAttribute("aria-label", ui(locale, "knowledge.cn-order-aria"));
  await expect(order.locator(".md-cn-order-node")).toHaveCount(4);
  await expect(order.locator(".md-cn-order-node span")).toHaveText(
    ORDER_ROWS.map((row) => row.no),
  );
  await expect(order.locator(".md-cn-order-node b")).toHaveText(
    ORDER_ROWS.map((row) => fromZh(locale, row.name)),
  );
  await expect(order.locator(".md-cn-order-node i")).toHaveText(
    ORDER_ROWS.map((row) => fromZh(locale, row.sub)),
  );
  await expect(order.locator(".md-cn-order-link")).toHaveCount(3);
  await expect(order.locator("p")).toHaveText(body(locale, ORDER_TEXT));
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectConnectorsPanel(page, locale);
  await expectCablesPanel(page, locale);
  await expectWorkPanel(page, locale);
  await expectFaultsPanel(page, locale);
  if (locale !== "zh") {
    const text = await page.locator(".md-cn-page").innerText();
    expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
  }
}

async function measureCross(page: Page) {
  return page.locator(".md-cn-xs-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const card = svg.closest(".md-cn-xsection")!.getBoundingClientRect();
    const m = svg.getScreenCTM()!;
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    const shell = svg.querySelector(".md-cn-xs-shell")!.getBoundingClientRect();
    const jacket = svg.querySelector(".md-cn-xs-jacket")!.getBoundingClientRect();
    return {
      box: { width: box.width, height: box.height },
      cardWidth: card.width,
      vb,
      scale: [Math.abs(m.a), Math.abs(m.d)],
      shellWidth: shell.width,
      jacketWidth: jacket.width,
      crimpR: svg.querySelector(".md-cn-xs-crimp")!.getAttribute("r"),
      braidCount: svg.querySelectorAll(".md-cn-xs-braid").length,
    };
  });
}

test("现代风线材与连接器：页头接头剖面、4 项读数、接头册、电缆册、工艺台与故障台", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openConnectors(page);
  await expectHeadCopy(page, "zh");
  await expectReadouts(page, "zh");
  expect(Math.round((await page.locator(".md-cn-head-side").boundingBox())!.width)).toBe(340);
  const svg = page.locator(".md-cn-xs-svg");
  await expect(svg).toHaveAttribute("viewBox", "0 0 340 150");
  await expect(svg.locator(".md-cn-xs-shell")).toHaveCount(1);

  // 无设计板专用面板、类名与签名徽标。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  const pageText = (await page.locator(".md-cn-page").textContent()) ?? "";
  for (const forbidden of ["STATIC ·", "SIG ·", "版式状态", "数据契约", "族级参考", "原文照录"]) {
    expect(pageText).not.toContain(forbidden);
  }

  await expectConnectorsPanel(page, "zh");
  const conn = page.locator("#md-cn-connectors");
  await expect(conn.locator(".md-cn-conn p").first()).toHaveText(
    "HF 电台最常用的螺纹接头：PL-259 是插头、SO-239 是插座。“UHF 接头”只是历史叫法 —— 它不按恒阻抗设计，VHF 尚可用，UHF 以上损耗与不连续明显。",
  );

  await revealAll(page);
  await expectCablesPanel(page, "zh");
  await expectWorkPanel(page, "zh");
  await expectFaultsPanel(page, "zh");
  const tones = await page
    .locator(".md-cn-page [data-tone]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(expect.arrayContaining(["blue", "gold", "green", "accent", "red", "muted"]));
});

test("现代风线材与连接器：接头剖面按宽度重绘、比例锁定", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openConnectors(page);
  const base = await measureCross(page);
  expect(base.cardWidth).toBeCloseTo(340, 0);
  expect(base.vb).toEqual([0, 0, 340, 150]);
  expect(base.box.height).toBeLessThanOrEqual(150.5);
  expect(Math.abs(base.scale[0] - base.scale[1])).toBeLessThan(0.02);
  expect(base.crimpR).toBe("4");
  expect(base.braidCount).toBe(2);

  // 1023px：剖面落到页头下方铺满整宽，viewBox 随宽度变宽、高度不变，外壳 / 压接点保持原尺寸。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tablet = await measureCross(page);
  expect(tablet.cardWidth).toBeGreaterThan(base.cardWidth + 200);
  expect(tablet.box.height).toBeLessThanOrEqual(150.5);
  expect(tablet.vb[2]).toBeGreaterThan(340);
  expect(tablet.vb[3]).toBe(150);
  expect(Math.abs(tablet.vb[2] - (150 * tablet.box.width) / tablet.box.height)).toBeLessThan(1.5);
  expect(Math.abs(tablet.scale[0] - tablet.scale[1])).toBeLessThan(0.02);
  expect(tablet.crimpR).toBe("4");
  expect(tablet.shellWidth / tablet.scale[0]).toBeCloseTo(base.shellWidth / base.scale[0], 1);
  expect(tablet.jacketWidth).toBeGreaterThan(base.jacketWidth);
  const sideWidth = await page
    .locator(".md-cn-head-side")
    .evaluate((el) => el.getBoundingClientRect().width);
  const headWidth = await page
    .locator(".md-page-head")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(sideWidth).toBeCloseTo(headWidth, 0);

  // 719px 仍整宽；剖面不缩成窄卡，高度保持 150px 上限。
  await page.setViewportSize({ width: 719, height: 1000 });
  await settleFrames(page);
  const narrow = await measureCross(page);
  expect(narrow.box.height).toBeLessThanOrEqual(150.5);
  expect(narrow.vb[3]).toBe(150);
  expect(narrow.crimpR).toBe("4");
  expect(Math.abs(narrow.vb[2] - (150 * narrow.box.width) / narrow.box.height)).toBeLessThan(1.5);
});

test("现代风线材与连接器：原地切换语言时读数、分栏与脚注同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openConnectors(page);
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expectHeadCopy(page, locale);
    await expectReadouts(page, locale);
    await expect(page.locator("#md-cn-connectors .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.cn-connectors-title"),
    );
    await expect(page.locator("#md-cn-cables .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.cn-cables-title"),
    );
    await expect(page.locator("#md-cn-work .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.cn-work-title"),
    );
    await expect(page.locator("#md-cn-faults .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.cn-faults-title"),
    );
    await expect(page.locator("#md-cn-work .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.cn-work-foot"),
    );
    await expect(page.locator(".md-cn-order-head b")).toHaveText(fromZh(locale, "排查顺序"));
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

test("现代风线材与连接器：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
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
      ".md-cn-page .md-page-head",
      "#md-cn-connectors .md-cn-conn",
      "#md-cn-cables .md-cn-cable",
      "#md-cn-work .md-cn-select",
      "#md-cn-faults .md-cn-fault",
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
            root.querySelectorAll<HTMLElement>(".md-cn-page > [aria-hidden='true']"),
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
      link.href = "/connectors";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 接头册应与页头同步出现").toEqual([batches[0]]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `第 ${index} 个块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([960, 800, 368]);
  // 占位取三语全宽度最低实高下限：60rem ≤ 995px、50rem ≤ 831px、23rem ≤ 391px。
  await expect(page.locator("#md-cn-faults")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-cn-cables", "#md-cn-work", "#md-cn-faults"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    expect(heights[0], `@ ${width} 电缆册挂载后不应收缩`).toBeGreaterThanOrEqual(960);
    expect(heights[1], `@ ${width} 工艺台挂载后不应收缩`).toBeGreaterThanOrEqual(800);
    expect(heights[2], `@ ${width} 故障台挂载后不应收缩`).toBeGreaterThanOrEqual(368);
  }
});

for (const locale of LOCALES) {
  test(`现代风线材与连接器：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openConnectors(page, { locale });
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
          ".md-cn-scope",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-domain-tag",
          ".md-cn-xs-head span",
          ".md-cn-xs-legend span",
          ".md-cn-xs-note",
          ".md-cn-steps-mini-label",
          ".md-cn-steps-mini [role='listitem'] b",
          ".md-cn-steps-mini [role='listitem']",
          ".md-readout-band b",
          ".md-readout-band span",
          ".md-readout-band i",
          ".md-cn-group-name",
          ".md-cn-group-en",
          ".md-cn-group-count",
          ".md-cn-group-hint",
          ".md-cn-colhead span",
          ".md-cn-conn-no",
          ".md-cn-conn-name",
          ".md-cn-conn-couple",
          ".md-cn-conn-spec",
          ".md-cn-conn p",
          ".md-cn-read-top span",
          ".md-cn-read-top b",
          ".md-cn-rail-scale span",
          ".md-cn-cable-no",
          ".md-cn-cable-name",
          ".md-cn-cable-z",
          ".md-cn-cable-tag",
          ".md-cn-cable-flex",
          ".md-cn-cable p",
          ".md-cn-cable-advice span",
          ".md-cn-cable-rows i",
          ".md-cn-cable-rows b",
          ".md-cn-subhead span",
          ".md-cn-select-no",
          ".md-cn-select-key",
          ".md-cn-select-chips span",
          ".md-cn-select p",
          ".md-cn-step-no",
          ".md-cn-step-key",
          ".md-cn-step-chips span",
          ".md-cn-step p",
          ".md-cn-fault-no",
          ".md-cn-fault-read",
          ".md-cn-fault h3",
          ".md-cn-fault p",
          ".md-cn-order-head span",
          ".md-cn-order-head b",
          ".md-cn-order-node span",
          ".md-cn-order-node b",
          ".md-cn-order-node i",
          ".md-cn-order p",
          ".md-panel-foot",
          ".md-panel-head-title",
          ".md-panel-head-meta",
        ];
        const leafLabels = Array.from(
          document.querySelectorAll(leafSelectors.join(", ")),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-cn-steps-mini [role='listitem'], .md-readpath [role='listitem'], .md-domain-tag, .md-cn-xs-legend span, .md-readout-band [role='listitem'], .md-cn-conn-top, .md-cn-cable-top, .md-cn-read-top, .md-cn-cable-rows span, .md-cn-select-chips, .md-cn-step-top, .md-cn-step-chips, .md-cn-fault-top, .md-cn-order-head, .md-cn-order-node",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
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
        const svg = document.querySelector<SVGSVGElement>(".md-cn-xs-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const svgVb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        const svgCtm = svg.getScreenCTM()!;
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-cn-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-cn-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          connCols: cols(".md-cn-conn"),
          cableCols: cols(".md-cn-cable"),
          colheadDisplay: cs(".md-cn-colhead").display,
          selectCols: cols(".md-cn-select-grid"),
          faultCols: cols(".md-cn-fault-grid"),
          orderDirection: cs(".md-cn-order-track").flexDirection,
          xsWidth: rect(".md-cn-xsection").width,
          svgW: svgBox.width,
          svgH: svgBox.height,
          svgVb,
          svgScale: [Math.abs(svgCtm.a), Math.abs(svgCtm.d)],
          svgCrimp: svg.querySelector(".md-cn-xs-crimp")!.getAttribute("r"),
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
      expect(layout.readoutCols, `${tag} 读数带`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.connCols, `${tag} 接头行`).toBe(width >= 720 ? 2 : 1);
      expect(layout.cableCols, `${tag} 电缆行`).toBe(width >= 720 ? 2 : 1);
      expect(layout.colheadDisplay, `${tag} 列头`).toBe(width >= 720 ? "grid" : "none");
      expect(layout.selectCols, `${tag} 选型卡`).toBe(width >= 900 ? 2 : 1);
      expect(layout.faultCols, `${tag} 故障卡`).toBe(width >= 640 ? 2 : 1);
      expect(layout.orderDirection, `${tag} 排查顺序方向`).toBe(width >= 720 ? "row" : "column");
      expect(layout.xsWidth, `${tag} 剖面卡片宽度`).toBeCloseTo(layout.sideW, 0);
      expect(layout.svgW, `${tag} 剖面宽度`).toBeGreaterThan(layout.xsWidth - 20);
      expect(layout.svgH, `${tag} 剖面高度上限`).toBeLessThanOrEqual(150.5);
      expect(layout.svgVb[3], tag).toBe(150);
      expect(layout.svgVb[2], `${tag} 剖面按宽度重绘`).toBeGreaterThanOrEqual(340);
      expect(
        Math.abs(layout.svgVb[2] - (150 * layout.svgW) / layout.svgH),
        `${tag} 剖面 viewBox 比例`,
      ).toBeLessThan(1.5);
      expect(
        Math.abs(layout.svgScale[0] - layout.svgScale[1]),
        `${tag} 剖面不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.svgCrimp, `${tag} 压接点半径`).toBe("4");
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
  test(`现代风线材与连接器：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openConnectors(page, { theme, locale });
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

test("像素风线材与连接器：保留旧版两张表与三段要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/connectors");
  await expect(
    page.getByRole("heading", { name: fromZh("zh", "线材与连接器") }),
  ).toBeVisible();
  await expect(page.locator(".md-cn-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("射频连接器对比");
  expect(mainText).toContain("PL-259 / SO-239（UHF 接头）");
  expect(mainText).toContain("常用电缆选型");
  expect(mainText).toContain("接头安装与防水");
  expect(mainText).toContain("常见故障与排查");
});
