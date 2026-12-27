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
 * 现代风天线分析仪与史密斯圆图（`/antenna-analyzer`，S9 分析仪测量台 ANALYZER BENCH）。
 *
 * 覆盖：页头派生计数、导语、范围说明与四档读法索引、360px 史密斯盘（按自身宽度重绘、
 * 高度封顶 200px、圆与 01–04 标记保持原尺寸）/ 4 项读数（蓝 → 行动橙 → 绿 → 金）/
 * 01 三张仪表卡 + 选型条 / 02 大圆图 + 四条概念 / 03 扫频示意 + 四条应用 /
 * 04 四行测量条件 + 四张小图；三语 × 13 档宽度零溢出与版式断言、Deferred 分批挂载与占位
 * （38rem / 28rem / 30rem）、深浅色 axe 扫描、像素风旧版冒烟。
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

/** 知识库正文译文：术语 / 说明 / 名称；未译的纯单位串原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const TOOLS = [
  {
    no: "01",
    tone: "blue",
    en: "VNA",
    name: "NanoVNA",
    kind: "矢量网络分析仪",
    readKey: "knowledge.anz-tool-vna-read",
    useKey: "knowledge.anz-tool-vna-use",
    text: "低成本便携 VNA，测 S11、驻波比、阻抗、史密斯圆图，DIY 时代标配。",
  },
  {
    no: "02",
    tone: "accent",
    en: "ANALYZER",
    name: "天分仪（Antenna Analyzer）",
    kind: "驻波比/阻抗分析",
    readKey: "knowledge.anz-tool-analyzer-read",
    useKey: "knowledge.anz-tool-analyzer-use",
    text: "手持专用仪表，扫描天线驻波比与谐振频率，操作简单。",
  },
  {
    no: "03",
    tone: "gold",
    en: "SWR METER",
    name: "驻波表 SWR Meter",
    kind: "驻波比测量",
    readKey: "knowledge.anz-tool-swr-read",
    useKey: "knowledge.anz-tool-swr-use",
    text: "串接馈线测量正反向功率，实时监视匹配状态。",
  },
];

const CONCEPTS = [
  {
    no: "01",
    tone: "blue",
    term: "史密斯圆图",
    shortKey: "knowledge.anz-concept-chart-short",
    text: "把复数阻抗（电阻 + 电抗）映射到一个圆内，直观显示阻抗与匹配状态。",
  },
  {
    no: "02",
    tone: "accent",
    term: "圆心",
    shortKey: "knowledge.anz-concept-center-short",
    text: "对应系统特性阻抗（通常 50Ω），圆心处驻波比 = 1:1，完全匹配。",
  },
  {
    no: "03",
    tone: "gold",
    term: "等驻波圆",
    shortKey: "knowledge.anz-concept-swr-short",
    text: "同一圆上的点驻波比相同，离圆心越远驻波比越大、匹配越差。",
  },
  {
    no: "04",
    tone: "green",
    term: "感性与容性",
    shortKey: "knowledge.anz-concept-reactance-short",
    text: "圆图上半部分为感性（+jX），下半部分为容性（-jX）。",
  },
];

const USES = [
  {
    no: "01",
    tone: "blue",
    name: "找谐振点",
    readKey: "knowledge.anz-use-resonance-read",
    text: "扫描频率，驻波比最低处即为天线谐振频率。",
  },
  {
    no: "02",
    tone: "green",
    name: "看带宽",
    readKey: "knowledge.anz-use-bandwidth-read",
    text: "驻波比 ≤ 2:1 的频率范围，即天线可用带宽。",
  },
  {
    no: "03",
    tone: "accent",
    name: "判阻抗性质",
    readKey: "knowledge.anz-use-reactance-read",
    text: "谐振点偏感性/容性，决定需加电容还是电感补偿。",
  },
  {
    no: "04",
    tone: "gold",
    name: "验证馈线",
    readKey: "knowledge.anz-use-feedline-read",
    text: "配合已知负载检查馈线损耗与电气长度。",
  },
];

const TIPS = [
  {
    no: "01",
    tone: "blue",
    nameKey: "knowledge.anz-tip-cal",
    tag: "SOL",
    text: "测量前先校准（开路 / 短路 / 50Ω 负载），尤其 NanoVNA 需做 SOL 校准。",
  },
  {
    no: "02",
    tone: "green",
    nameKey: "knowledge.anz-tip-env",
    tag: "位置",
    text: "测量天线时应远离金属物与人体，避免影响谐振频率读数。",
  },
  {
    no: "03",
    tone: "accent",
    nameKey: "knowledge.anz-tip-trim",
    tag: "修剪",
    text: "谐振频率偏高可加长振子，偏低则剪短，边调边扫频。",
  },
  {
    no: "04",
    tone: "gold",
    nameKey: "knowledge.anz-tip-noise",
    tag: "干扰",
    text: "VNA 输出功率极低，测量时附近强信号可能干扰，选择合适带宽。",
  },
];

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PANELS = ["#md-anz-chart", "#md-anz-uses", "#md-anz-tips"];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.anz-count-tools", 3),
    uiCount(locale, "knowledge.mdm-concept-count", 4),
    uiCount(locale, "knowledge.anz-count-uses", 4),
    uiCount(locale, "knowledge.lc-tip-count", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 29),
  ].join(" · ");
}

function readoutSubs(locale: Locale): string[] {
  return [
    [
      ui(locale, "knowledge.anz-tool-vna-abbr"),
      ui(locale, "knowledge.anz-tool-analyzer-abbr"),
      ui(locale, "diy.instrument-swr"),
    ].join(" / "),
    [
      ui(locale, "knowledge.anz-word-chart"),
      ui(locale, "knowledge.anz-word-center"),
      ui(locale, "knowledge.anz-word-swr-ring"),
      ui(locale, "knowledge.anz-word-reactance"),
    ].join(" / "),
    [
      ui(locale, "knowledge.at-fig-resonance"),
      ui(locale, "tools.bandwidth"),
      ui(locale, "knowledge.anz-word-impedance-kind"),
      ui(locale, "knowledge.fl-chain-feedline"),
    ].join(" / "),
    TIPS.map((tip) => ui(locale, tip.nameKey)).join(" / "),
  ];
}

function guideText(locale: Locale): string {
  const shorts = [
    ui(locale, "knowledge.anz-tool-vna-short"),
    ui(locale, "knowledge.anz-tool-analyzer-abbr"),
    ui(locale, "diy.instrument-swr"),
  ];
  const args = TOOLS.flatMap((tool, index) => [ui(locale, tool.useKey), shorts[index]]);
  return uiF(locale, "knowledge.anz-tool-guide", args);
}

function tipTag(locale: Locale, tag: string): string {
  if (tag === "SOL") return "SOL";
  if (tag === "位置") return fromZh(locale, "位置");
  if (tag === "修剪") return ui(locale, "knowledge.anz-tag-trim");
  return ui(locale, "knowledge.anz-tag-noise");
}

async function openAnalyzer(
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
  await page.goto("/antenna-analyzer");
  await expect(page.locator(".md-anz-page")).toBeVisible();
  await expect(page.locator(".md-anz-tool").first()).toBeVisible();
  await expect(page.locator(".md-anz-count")).toHaveText(countText(locale));
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-anz-tool-text").first().textContent(), {
        message: `${locale} 工具说明译文`,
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.antenna-analyzers-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.anz-kicker"));
  await expect(page.locator(".md-anz-title-en")).toHaveText(ui(locale, "knowledge.anz-title-en"));
  await expect(page.locator(".md-anz-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.nanovna-impedance-measurement-swr"),
  );
  await expect(page.locator(".md-anz-head-main .md-anz-intro")).toHaveText(
    ui(locale, "knowledge.anz-intro"),
  );
  await expect(page.locator(".md-anz-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  const scope = page.locator(".md-anz-scope-text");
  await expect(scope).toHaveText(ui(locale, "knowledge.anz-scope"));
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
    "01" + ui(locale, "knowledge.anz-readpath-tools"),
    "02" + ui(locale, "knowledge.anz-readpath-chart"),
    "03" + ui(locale, "knowledge.anz-readpath-uses"),
    "04" + ui(locale, "knowledge.anz-readpath-tips"),
  ]);
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "green", "gold"]);

  // 史密斯盘卡片：头行 / 小盘 / 四概念图例 / 读图注。
  await expect(page.locator(".md-anz-plate-head span")).toHaveText([
    ui(locale, "knowledge.anz-plate-title"),
    ui(locale, "knowledge.at-sweep-flag"),
  ]);
  const plateSvg = page.locator(".md-anz-plate-svg");
  await expect(plateSvg).toHaveAttribute("role", "img");
  await expect(plateSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.anz-plate-aria"));
  await expect(plateSvg).not.toHaveAttribute("aria-hidden", "true");
  expect(await plateSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  const legend = page.locator(".md-anz-plate-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.anz-concepts-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText(
    CONCEPTS.map((concept) => concept.no + body(locale, concept.term)),
  );
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONCEPTS.map((concept) => concept.tone));
  await expect(page.locator(".md-anz-plate-note")).toHaveText(
    ui(locale, "knowledge.anz-plate-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAccessibleName(ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.locator("b")).toHaveText(["3", "4", "4", "4"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.anz-readout-tools"),
    ui(locale, "knowledge.fl-readout-concepts"),
    ui(locale, "knowledge.anz-readout-uses"),
    ui(locale, "knowledge.bn-readout-tips"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
  expect(
    await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "green", "gold"]);
}

async function expectToolsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-anz-tools");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.anz-tools-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.anz-tools-meta", 3),
  );
  await expect(panel.locator(".md-anz-intro")).toHaveText(
    ui(locale, "knowledge.anz-tools-intro"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const cards = panel.locator(".md-anz-tool");
  await expect(cards).toHaveCount(3);
  await expect(panel.locator(".md-anz-tool-no")).toHaveText(TOOLS.map((tool) => tool.no));
  await expect(panel.locator(".md-anz-tool-type")).toHaveText(
    TOOLS.map((tool) => body(locale, tool.kind)),
  );
  await expect(panel.locator(".md-anz-tool-en")).toHaveText(TOOLS.map((tool) => tool.en));
  await expect(panel.locator(".md-anz-tool-name")).toHaveText(
    TOOLS.map((tool) => body(locale, tool.name)),
  );
  await expect(panel.locator(".md-anz-tool-text")).toHaveText(
    TOOLS.map((tool) => body(locale, tool.text)),
  );
  expect(
    await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(TOOLS.map((tool) => tool.tone));

  const figures = panel.locator(".md-anz-fig");
  await expect(figures).toHaveCount(3);
  await expect(panel.locator(".md-anz-fig[aria-hidden='true']")).toHaveCount(3);
  await expect(panel.locator(".md-anz-tool-read span")).toHaveText(
    TOOLS.map(() => ui(locale, "knowledge.anz-read-label")),
  );
  await expect(panel.locator(".md-anz-tool-read b")).toHaveText(
    TOOLS.map((tool) => ui(locale, tool.readKey)),
  );
  await expect(panel.locator(".md-anz-tool-use span")).toHaveText(
    TOOLS.map(() => ui(locale, "knowledge.cn-advice-tag")),
  );
  await expect(panel.locator(".md-anz-tool-use b")).toHaveText(
    TOOLS.map((tool) => ui(locale, tool.useKey)),
  );

  await expect(panel.locator(".md-anz-guide-label")).toHaveText(
    ui(locale, "knowledge.anz-select-label"),
  );
  await expect(panel.locator(".md-anz-guide-text")).toHaveText(guideText(locale));
}

async function expectChartPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-anz-chart");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.anz-chart-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.anz-chart-meta", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-anz-intro")).toHaveText(
    ui(locale, "knowledge.anz-chart-intro"),
  );

  await expect(panel.locator(".md-anz-card-head span")).toHaveText([
    ui(locale, "knowledge.anz-chart-head"),
    ui(locale, "knowledge.at-sweep-flag"),
  ]);
  const chartSvg = panel.locator(".md-anz-chart-svg");
  await expect(chartSvg).toHaveAttribute("role", "img");
  await expect(chartSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.anz-chart-aria"));
  await expect(chartSvg).not.toHaveAttribute("aria-hidden", "true");
  expect(await chartSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  await expect(chartSvg.locator(".md-anz-chart-marks g")).toHaveCount(4);
  await expect(chartSvg.locator(".md-anz-chart-swr circle")).toHaveCount(3);

  const read = panel.locator(".md-anz-chart-read");
  await expect(read).toHaveAttribute("role", "list");
  await expect(read).toHaveAttribute("aria-label", ui(locale, "knowledge.anz-chart-read-aria"));
  await expect(read.locator("[role='listitem']")).toHaveText(
    CONCEPTS.map((concept) => concept.no + body(locale, concept.term)),
  );
  expect(
    await read
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONCEPTS.map((concept) => concept.tone));
  await expect(panel.locator(".md-anz-card-note")).toHaveText(
    ui(locale, "knowledge.anz-chart-note"),
  );
  await expect(panel.locator("ol.md-anz-concepts")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.anz-chart-concepts-aria"),
  );

  const rows = panel.locator(".md-anz-concept");
  await expect(rows).toHaveCount(4);
  await expect(panel.locator(".md-anz-concept-no")).toHaveText(
    CONCEPTS.map((concept) => concept.no),
  );
  await expect(panel.locator(".md-anz-concept-top h3")).toHaveText(
    CONCEPTS.map((concept) => body(locale, concept.term)),
  );
  await expect(panel.locator(".md-anz-concept-key")).toHaveText(
    CONCEPTS.map((concept) => ui(locale, concept.shortKey)),
  );
  await expect(panel.locator(".md-anz-concept-main p")).toHaveText(
    CONCEPTS.map((concept) => body(locale, concept.text)),
  );
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONCEPTS.map((concept) => concept.tone));
}

async function expectUsesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-anz-uses");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.anz-uses-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.anz-uses-meta", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-anz-intro")).toHaveText(
    ui(locale, "knowledge.anz-uses-intro"),
  );

  await expect(panel.locator(".md-anz-card-head span")).toHaveText([
    ui(locale, "knowledge.at-sweep-title"),
    ui(locale, "knowledge.at-sweep-flag"),
  ]);
  const sweepSvg = panel.locator(".md-anz-sweep-svg");
  await expect(sweepSvg).toHaveAttribute("role", "img");
  await expect(sweepSvg).toHaveAttribute("aria-label", ui(locale, "knowledge.anz-sweep-aria"));
  await expect(sweepSvg).not.toHaveAttribute("aria-hidden", "true");
  expect(await sweepSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  const legend = panel.locator(".md-anz-sweep-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.at-sweep-legend-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText([
    ui(locale, "knowledge.at-sweep-legend-curve"),
    ui(locale, "knowledge.anz-sweep-legend-resonance"),
    ui(locale, "knowledge.anz-sweep-legend-band"),
  ]);
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "green"]);
  await expect(panel.locator(".md-anz-card-note")).toHaveText(
    ui(locale, "knowledge.anz-sweep-note"),
  );

  const rows = panel.locator(".md-anz-use");
  await expect(rows).toHaveCount(4);
  await expect(panel.locator(".md-anz-use-no")).toHaveText(USES.map((row) => row.no));
  await expect(panel.locator(".md-anz-use-top h3")).toHaveText(
    USES.map((row) => body(locale, row.name)),
  );
  await expect(panel.locator(".md-anz-use-read")).toHaveText(
    USES.map((row) => ui(locale, row.readKey)),
  );
  await expect(panel.locator(".md-anz-use-main p")).toHaveText(
    USES.map((row) => body(locale, row.text)),
  );
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(USES.map((row) => row.tone));
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-anz-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.anz-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.anz-tips-meta", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-anz-intro")).toHaveText(
    ui(locale, "knowledge.anz-tips-intro"),
  );

  const rows = panel.locator(".md-anz-tip");
  await expect(rows).toHaveCount(4);
  await expect(panel.locator(".md-anz-tip-no")).toHaveText(TIPS.map((tip) => tip.no));
  await expect(panel.locator(".md-anz-tip-top h3")).toHaveText(
    TIPS.map((tip) => ui(locale, tip.nameKey)),
  );
  await expect(panel.locator(".md-anz-tip-tag")).toHaveText(
    TIPS.map((tip) => tipTag(locale, tip.tag)),
  );
  await expect(panel.locator(".md-anz-tip-main p")).toHaveText(
    TIPS.map((tip) => body(locale, tip.text)),
  );
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(TIPS.map((tip) => tip.tone));
  await expect(panel.locator(".md-anz-fig")).toHaveCount(4);
  await expect(panel.locator(".md-anz-fig[aria-hidden='true']")).toHaveCount(4);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectToolsPanel(page, locale);
  await expectChartPanel(page, locale);
  await expectUsesPanel(page, locale);
  await expectTipsPanel(page, locale);
  await expect(page.locator(".md-anz-page h4")).toHaveCount(0);
  await expect(page.locator(".md-anz-page h3")).toHaveCount(15);
  if (locale !== "zh") {
    const text = await page.locator(".md-anz-page").innerText();
    expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
  }
}

async function measurePlate(page: Page) {
  return page.locator(".md-anz-plate-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const card = svg.closest(".md-anz-plate")!.getBoundingClientRect();
    const m = svg.getScreenCTM()!;
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    return {
      box: { width: box.width, height: box.height },
      cardWidth: card.width,
      vb,
      scale: [Math.abs(m.a), Math.abs(m.d)],
      frameR: svg.querySelector(".md-anz-chart-frame circle")!.getAttribute("r"),
      axisX2: svg.querySelector(".md-anz-chart-frame line")!.getAttribute("x2"),
      marks: svg.querySelectorAll(".md-anz-chart-marks g").length,
    };
  });
}

async function measureGlyphs(page: Page) {
  return page.evaluate(() => {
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
      chart: info(".md-anz-chart-svg"),
      sweep: info(".md-anz-sweep-svg"),
      fig: info(".md-anz-fig"),
    };
  });
}

test("现代风天线分析仪：页头史密斯盘、4 项读数、三张仪表卡、大圆图、扫频与四行要点", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAnalyzer(page);
  await expectHeadCopy(page, "zh");
  await expectReadouts(page, "zh");
  expect(Math.round((await page.locator(".md-anz-head-side").boundingBox())!.width)).toBe(360);
  const plate = await measurePlate(page);
  expect(plate.vb).toEqual([0, 0, 220, 200]);
  expect(plate.box.height).toBeLessThanOrEqual(200.5);
  expect(plate.frameR).toBe("82");
  expect(plate.axisX2).toBe("206");
  expect(plate.marks).toBe(4);

  // 无设计板专用面板、类名与签名徽标。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  const pageText = (await page.locator(".md-anz-page").textContent()) ?? "";
  for (const forbidden of [
    "STATIC ·",
    "SIG ·",
    "版式状态",
    "数据契约",
    "族级参考",
    "原文照录",
    "呈现派生",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }

  await expectToolsPanel(page, "zh");
  await expect(page.locator("#md-anz-tools .md-anz-tool-read b").first()).toHaveText(
    "S11 / 驻波比 / 阻抗 / 史密斯圆图",
  );

  await revealAll(page);
  await expectChartPanel(page, "zh");
  await expectUsesPanel(page, "zh");
  await expectTipsPanel(page, "zh");
  const tones = await page
    .locator(".md-anz-page [data-tone]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(expect.arrayContaining(["blue", "accent", "green", "gold"]));
});

test("现代风天线分析仪：史密斯盘按宽度重绘、圆图 / 扫频 / 小图比例锁定", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAnalyzer(page);
  await revealAll(page);
  const base = await measurePlate(page);
  expect(base.cardWidth).toBeCloseTo(360, 0);
  expect(base.vb).toEqual([0, 0, 220, 200]);
  expect(base.box.height).toBeLessThanOrEqual(200.5);
  expect(Math.abs(base.scale[0] - base.scale[1])).toBeLessThan(0.02);

  const baseGlyphs = await measureGlyphs(page);
  expect(baseGlyphs.chart.width).toBeLessThanOrEqual(517.5);
  expect(baseGlyphs.chart.height).toBeLessThanOrEqual(460.5);
  expect(baseGlyphs.chart.vb[3]).toBe(320);
  expect(Math.abs(baseGlyphs.chart.vb[2] - (320 * baseGlyphs.chart.width) / baseGlyphs.chart.height)).toBeLessThan(2);
  expect(Math.abs(baseGlyphs.chart.scale[0] - baseGlyphs.chart.scale[1])).toBeLessThan(0.02);
  expect(baseGlyphs.sweep.vb[3]).toBe(220);
  expect(Math.abs(baseGlyphs.sweep.scale[0] - baseGlyphs.sweep.scale[1])).toBeLessThan(0.02);
  expect(baseGlyphs.fig.height).toBeCloseTo(72, 0);
  expect(baseGlyphs.fig.vb[3]).toBe(72);
  expect(Math.abs(baseGlyphs.fig.vb[2] - (72 * baseGlyphs.fig.width) / baseGlyphs.fig.height)).toBeLessThan(1.5);
  expect(baseGlyphs.fig.scale[0]).toBeCloseTo(baseGlyphs.fig.scale[1], 1);

  // 1023px：史密斯盘落到页头下方铺满整宽，viewBox 随宽度变宽、高度保持 200，圆与标记尺寸不变。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tablet = await measurePlate(page);
  expect(tablet.cardWidth).toBeGreaterThan(base.cardWidth + 200);
  expect(tablet.box.height).toBeLessThanOrEqual(200.5);
  expect(tablet.vb[2]).toBeGreaterThan(220);
  expect(tablet.vb[3]).toBe(200);
  expect(Math.abs(tablet.vb[2] - (200 * tablet.box.width) / tablet.box.height)).toBeLessThan(1.5);
  expect(Math.abs(tablet.scale[0] - tablet.scale[1])).toBeLessThan(0.02);
  expect(tablet.frameR).toBe("82");
  expect(Number(tablet.axisX2)).toBeCloseTo(tablet.vb[2] - 14, 1);
  const sideWidth = await page
    .locator(".md-anz-head-side")
    .evaluate((el) => el.getBoundingClientRect().width);
  const headWidth = await page
    .locator(".md-page-head")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(sideWidth).toBeCloseTo(headWidth, 0);

  // 390px：小盘不缩成窄卡；大圆图整宽按比例缩放；小图保持 72px 高度。
  await page.setViewportSize({ width: 390, height: 1000 });
  await settleFrames(page);
  const phone = await measurePlate(page);
  expect(phone.box.height).toBeLessThanOrEqual(200.5);
  expect(phone.vb[3]).toBe(200);
  expect(Math.abs(phone.vb[2] - (200 * phone.box.width) / phone.box.height)).toBeLessThan(1.5);
  expect(phone.frameR).toBe("82");
  const phoneGlyphs = await measureGlyphs(page);
  expect(phoneGlyphs.chart.width).toBeLessThanOrEqual(517.5);
  expect(phoneGlyphs.chart.height).toBeLessThanOrEqual(460.5);
  expect(Math.abs(phoneGlyphs.chart.vb[2] - (320 * phoneGlyphs.chart.width) / phoneGlyphs.chart.height)).toBeLessThan(2);
  expect(Math.abs(phoneGlyphs.chart.scale[0] - phoneGlyphs.chart.scale[1])).toBeLessThan(0.02);
  expect(phoneGlyphs.fig.height).toBeCloseTo(72, 0);
});

test("现代风天线分析仪：原地切换语言时读数、分栏与读图注同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAnalyzer(page);
  await revealAll(page);
  const check = async (locale: Locale) => {
    await expectHeadCopy(page, locale);
    await expectReadouts(page, locale);
    await expect(page.locator("#md-anz-tools .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.anz-tools-title"),
    );
    await expect(page.locator("#md-anz-chart .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.anz-chart-title"),
    );
    await expect(page.locator("#md-anz-uses .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.anz-uses-title"),
    );
    await expect(page.locator("#md-anz-tips .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.anz-tips-title"),
    );
    await expect(page.locator(".md-anz-guide-text")).toHaveText(guideText(locale));
    await expect(page.locator("#md-anz-chart .md-anz-card-note")).toHaveText(
      ui(locale, "knowledge.anz-chart-note"),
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

test("现代风天线分析仪：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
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
      ".md-anz-page .md-page-head",
      "#md-anz-tools .md-anz-tool",
      "#md-anz-chart .md-anz-concept",
      "#md-anz-uses .md-anz-use",
      "#md-anz-tips .md-anz-tip",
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
            root.querySelectorAll<HTMLElement>(".md-anz-page > [aria-hidden='true']"),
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
      link.href = "/antenna-analyzer";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 测量工具应与页头同步出现").toEqual([batches[0]]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `第 ${index} 个块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([608, 448, 480]);
  // 占位取三语全宽度最低实高下限：38rem ≤ 612.1px、28rem ≤ 458.6px、30rem ≤ 487.8px。
  await expect(page.locator("#md-anz-tips")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-anz-chart", "#md-anz-uses", "#md-anz-tips"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    expect(heights[0], `@ ${width} 史密斯圆图挂载后不应收缩`).toBeGreaterThanOrEqual(608);
    expect(heights[1], `@ ${width} 测量应用挂载后不应收缩`).toBeGreaterThanOrEqual(448);
    expect(heights[2], `@ ${width} 使用要点挂载后不应收缩`).toBeGreaterThanOrEqual(480);
  }
});

for (const locale of LOCALES) {
  test(`现代风天线分析仪：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAnalyzer(page, { locale });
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
          ".md-anz-scope-text",
          ".md-anz-plate-head span",
          ".md-anz-plate-legend span",
          ".md-anz-plate-note",
          ".md-anz-intro",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-readout-band .md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-anz-tool-type",
          ".md-anz-tool-name",
          ".md-anz-tool-text",
          ".md-anz-tool-read span",
          ".md-anz-tool-use span",
          ".md-anz-tool-read b",
          ".md-anz-tool-use b",
          ".md-anz-guide-text",
          ".md-anz-card-head span",
          ".md-anz-card-note",
          ".md-anz-chart-read span",
          ".md-anz-concept-top h3",
          ".md-anz-concept-key",
          ".md-anz-concept-main p",
          ".md-anz-sweep-legend span",
          ".md-anz-use-top h3",
          ".md-anz-use-read",
          ".md-anz-use-main p",
          ".md-anz-tip-top h3",
          ".md-anz-tip-tag",
          ".md-anz-tip-main p",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band [role='listitem'], .md-anz-plate-head, .md-anz-plate-legend span, .md-anz-tool-top, .md-anz-tool-read, .md-anz-tool-use, .md-anz-tool-guide, .md-anz-card-head, .md-anz-chart-read, .md-anz-concept-top, .md-anz-use-top, .md-anz-tip-top, .md-anz-sweep-legend, .md-anz-plate-legend",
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
        const plate = q(".md-anz-plate-svg") as unknown as SVGSVGElement;
        const plateBox = plate.getBoundingClientRect();
        const plateVb = plate.getAttribute("viewBox")!.split(" ").map(Number);
        const plateCtm = plate.getScreenCTM()!;
        const chart = q(".md-anz-chart-svg") as unknown as SVGSVGElement;
        const chartBox = chart.getBoundingClientRect();
        const chartVb = chart.getAttribute("viewBox")!.split(" ").map(Number);
        const chartCtm = chart.getScreenCTM()!;
        const sweep = q(".md-anz-sweep-svg") as unknown as SVGSVGElement;
        const sweepBox = sweep.getBoundingClientRect();
        const sweepVb = sweep.getAttribute("viewBox")!.split(" ").map(Number);
        const sweepCtm = sweep.getScreenCTM()!;
        const fig = q(".md-anz-fig") as unknown as SVGSVGElement;
        const figBox = fig.getBoundingClientRect();
        const figVb = fig.getAttribute("viewBox")!.split(" ").map(Number);
        const figCtm = fig.getScreenCTM()!;
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-anz-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-anz-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          toolsCols: cols(".md-anz-tools-grid"),
          plateBodyCols: cols(".md-anz-plate-body"),
          plateLegendDisplay: cs(".md-anz-plate-legend").display,
          plateLegendCols: cs(".md-anz-plate-legend").display === "grid"
            ? cs(".md-anz-plate-legend").gridTemplateColumns.split(" ").length
            : 1,
          chartCols: cols(".md-anz-chart-layout"),
          conceptCols: cols(".md-anz-concepts"),
          usesCols: cols(".md-anz-uses-grid"),
          useListCols: cols(".md-anz-uses-list"),
          tipCols: cs(".md-anz-tip").gridTemplateColumns.split(" ").length,
          tipFigureMax: cs(".md-anz-tip-figure").maxWidth,
          plateW: plateBox.width,
          plateH: plateBox.height,
          plateVb,
          plateScale: [Math.abs(plateCtm.a), Math.abs(plateCtm.d)],
          chartW: chartBox.width,
          chartH: chartBox.height,
          chartVb,
          chartScale: [Math.abs(chartCtm.a), Math.abs(chartCtm.d)],
          sweepW: sweepBox.width,
          sweepH: sweepBox.height,
          sweepVb,
          sweepScale: [Math.abs(sweepCtm.a), Math.abs(sweepCtm.d)],
          figW: figBox.width,
          figH: figBox.height,
          figVb,
          figScale: [Math.abs(figCtm.a), Math.abs(figCtm.d)],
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
      expect(layout.readoutCols, `${tag} 读数带`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "26px");
      expect(layout.toolsCols, `${tag} 仪表卡`).toBe(width >= 900 ? 3 : 1);
      expect(layout.plateBodyCols, `${tag} 史密斯盘正文`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.plateLegendDisplay, `${tag} 盘图例`).toBe(width >= 1024 ? "flex" : "grid");
      if (width < 1024) {
        expect(layout.plateLegendCols, `${tag} 盘图例列数`).toBe(width >= 640 ? 2 : 1);
      }
      expect(layout.chartCols, `${tag} 圆图区`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.conceptCols, `${tag} 概念列`).toBe(
        width >= 1024 ? 1 : width >= 720 ? 2 : 1,
      );
      expect(layout.usesCols, `${tag} 应用区`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.useListCols, `${tag} 应用列`).toBe(
        width >= 1024 ? 1 : width >= 720 ? 2 : 1,
      );
      expect(layout.tipCols, `${tag} 要点行`).toBe(width >= 900 ? 3 : 2);
      expect(layout.tipFigureMax, `${tag} 要点小图限宽`).toBe(width < 720 ? "220px" : "none");
      expect(layout.plateH, `${tag} 史密斯盘高度上限`).toBeLessThanOrEqual(200.5);
      expect(layout.plateVb[3], tag).toBe(200);
      expect(layout.plateVb[2], `${tag} 史密斯盘按宽度重绘`).toBeGreaterThanOrEqual(220);
      expect(
        Math.abs(layout.plateVb[2] - (200 * layout.plateW) / layout.plateH),
        `${tag} 史密斯盘 viewBox 比例`,
      ).toBeLessThan(1.5);
      expect(
        Math.abs(layout.plateScale[0] - layout.plateScale[1]),
        `${tag} 史密斯盘不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.chartW, `${tag} 大圆图宽度上限`).toBeLessThanOrEqual(517.5);
      expect(layout.chartH, `${tag} 大圆图高度上限`).toBeLessThanOrEqual(460.5);
      expect(layout.chartVb[3], tag).toBe(320);
      expect(
        Math.abs(layout.chartVb[2] - (320 * layout.chartW) / layout.chartH),
        `${tag} 大圆图 viewBox 比例`,
      ).toBeLessThan(2);
      expect(
        Math.abs(layout.chartScale[0] - layout.chartScale[1]),
        `${tag} 大圆图不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.sweepVb[3], tag).toBe(220);
      expect(
        Math.abs(layout.sweepVb[2] - (220 * layout.sweepW) / layout.sweepH),
        `${tag} 扫频图 viewBox 比例`,
      ).toBeLessThan(2);
      expect(
        Math.abs(layout.sweepScale[0] - layout.sweepScale[1]),
        `${tag} 扫频图不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.figH, `${tag} 小图高度`).toBeCloseTo(72, 0);
      expect(layout.figVb[3], tag).toBe(72);
      expect(
        Math.abs(layout.figVb[2] - (72 * layout.figW) / layout.figH),
        `${tag} 小图 viewBox 比例`,
      ).toBeLessThan(1.5);
      expect(layout.figVb[2], `${tag} 小图按宽度展开`).toBeGreaterThanOrEqual(120);
      expect(Math.abs(layout.figScale[0] - layout.figScale[1]), `${tag} 小图不拉伸`).toBeLessThan(
        0.02,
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
  test(`现代风天线分析仪：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAnalyzer(page, { theme, locale });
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

test("像素风天线分析仪与史密斯圆图：保留旧版工具表与三段速查", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-analyzer");
  await expect(
    page.getByRole("heading", { name: fromZh("zh", "天线分析仪与史密斯圆图") }),
  ).toBeVisible();
  await expect(page.locator(".md-anz-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("测量工具");
  expect(mainText).toContain("NanoVNA");
  expect(mainText).toContain("史密斯圆图概念");
  expect(mainText).toContain("测量应用");
  expect(mainText).toContain("使用要点");
  expect(mainText).toContain("测量前先校准");
});
