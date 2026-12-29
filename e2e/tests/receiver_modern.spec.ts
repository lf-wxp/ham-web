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
 * 现代风接收机关键指标（`/receiver`，S9 接收机指标台 RX BENCH）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法索引 / 范围说明 / 380px 信号窗口 / 4 项读数 /
 * 01 指标牌（A 核心三项 + B 失真与假响应，六张关系小图）/ 02 噪声链（N1–N7）/
 * 03 接收调整（4 张场景卡）；三语 × 13 档宽度零溢出与版式断言、关系小图几何与重绘、
 * Deferred 分批挂载与占位、深浅色 axe 扫描、像素风旧版冒烟。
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

/** 知识库正文译文：指标名 / 含义 / 决定因素 / 术语 / 说明 / 要点；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `RECEIVER_METRICS` 同序的 6 项指标（名称 / 含义 / 决定因素逐字）。 */
const METRICS = [
  {
    no: "01",
    en: "SENSITIVITY",
    group: "core",
    tone: "blue",
    figure: "sens",
    name: "灵敏度",
    meaning: "能接收的最弱信号电平（dBm / μV）",
    factor: "由噪声系数与带宽共同决定，数值越小越灵敏。",
  },
  {
    no: "02",
    en: "SELECTIVITY",
    group: "core",
    tone: "green",
    figure: "sel",
    name: "选择性",
    meaning: "区分相邻频率信号的能力",
    factor: "取决于中频滤波器带宽与矩形系数。",
  },
  {
    no: "03",
    en: "DYNAMIC RANGE",
    group: "core",
    tone: "accent",
    figure: "dr",
    name: "动态范围",
    meaning: "同时处理强信号与弱信号的能力",
    factor:
      "下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。",
  },
  {
    no: "04",
    en: "THIRD-ORDER INTERCEPT",
    group: "spur",
    tone: "violet",
    figure: "ip3",
    name: "三阶截点 IP3",
    meaning: "衡量互调失真抑制能力",
    factor:
      "IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。",
  },
  {
    no: "05",
    en: "BLOCKING",
    group: "spur",
    tone: "red",
    figure: "block",
    name: "阻塞",
    meaning: "强邻道信号压制弱信号的现象",
    factor: "取决于前端滤波与 AGC 性能。",
  },
  {
    no: "06",
    en: "IMAGE REJECTION",
    group: "spur",
    tone: "gold",
    figure: "image",
    name: "镜像抑制",
    meaning: "抑制镜像频率假响应的能力",
    factor: "超外差指标，二次变频可明显改善。",
  },
] as const;

/** 与 core `RCV_GROUPS` 同序的两组。 */
const GROUPS = [
  {
    key: "core",
    letter: "A",
    nameKey: "knowledge.rcv-group-core",
    en: "CORE THREE",
    tone: "blue",
    hintKey: "knowledge.rcv-hint-core",
    count: 3,
  },
  {
    key: "spur",
    letter: "B",
    nameKey: "knowledge.rcv-group-spur",
    en: "DISTORTION & SPUR",
    tone: "gold",
    hintKey: "knowledge.rcv-hint-spur",
    count: 3,
  },
] as const;

/** 与 core `NOISE_BASICS` 同序的 7 条噪声基础。 */
const NOISE = [
  {
    no: "N1",
    tone: "blue",
    en: "THERMAL FLOOR",
    tagKey: "knowledge.rcv-noise-tag-limit",
    formula: false,
    term: "热噪声底线",
    desc: "常温下约 -174 dBm/Hz，是接收灵敏度的物理极限。",
  },
  {
    no: "N2",
    tone: "blue",
    en: "NOISE FIGURE",
    tagKey: "knowledge.rcv-noise-tag-device",
    formula: false,
    term: "噪声系数 NF",
    desc: "接收机自身引入的噪声（dB），越小越好。",
  },
  {
    no: "N3",
    tone: "accent",
    en: "MINIMUM DISCERNIBLE SIGNAL",
    tagKey: "knowledge.rcv-noise-tag-threshold",
    formula: true,
    term: "最小可辨信号 MDS",
    desc:
      "MDS ≈ −174 + NF + 10·lg(B) + S/N_min（B 为带宽 Hz）。缺了 S/N_min 的式子算出来的是**噪声底**（0dB 信噪比），不是可辨门限；通常取 S/N_min ≈ 3dB，若按「10dB 信噪比灵敏度」口径还要再 +10dB。",
  },
  {
    no: "N4",
    tone: "green",
    en: "BANDWIDTH ×10",
    tagKey: "knowledge.rcv-noise-tag-bandwidth",
    formula: false,
    term: "带宽每增 10 倍",
    desc: "噪声底线升高约 10 dB，灵敏度相应变差。",
  },
  {
    no: "N5",
    tone: "gold",
    en: "TYPICAL SENSITIVITY",
    tagKey: "knowledge.rcv-noise-tag-typical",
    formula: false,
    term: "灵敏度典型值",
    desc: "典型 HF 接收机约 0.2 μV @50Ω（≈ −121 dBm）；同一灵敏度用 dBm 与 μV 表示时必须注明阻抗。",
  },
  {
    no: "N6",
    tone: "violet",
    en: "NOISE TEMPERATURE",
    tagKey: "knowledge.rcv-noise-tag-equivalent",
    formula: true,
    term: "噪声温度",
    desc: "Te = T₀·(F − 1)（T₀ = 290K），与噪声系数等价的另一种表述，级联计算时用噪声温度更方便。",
  },
  {
    no: "N7",
    tone: "red",
    en: "FRIIS CASCADE",
    tagKey: "knowledge.rcv-noise-tag-cascade",
    formula: true,
    term: "噪声系数级联（Friis）",
    desc: "F = F₁ + (F₂−1)/G₁ + (F₃−1)/(G₁G₂) + …；前级增益越高、噪声系数越低，整机越好。",
  },
] as const;

/** 与 core `RECEIVER_TIPS` 同序的 4 条改善要点（原句逐字）与摘词词条键。 */
const TIPS = [
  {
    no: "01",
    tone: "blue",
    sceneKey: "knowledge.rcv-scene-always",
    sceneEn: "ALWAYS",
    actionLabelKey: "knowledge.rcv-tip-label-pick",
    actionKey: "knowledge.rcv-tip-action-pick",
    keyLabelKey: "knowledge.rcv-tip-label-not",
    resultKey: "knowledge.rcv-tip-key-not-power",
    text: "优先关注灵敏度、选择性、动态范围三项，而非只看发射功率。",
  },
  {
    no: "02",
    tone: "accent",
    sceneKey: "knowledge.rt-family-weak",
    sceneEn: "WEAK SIGNAL",
    actionLabelKey: "knowledge.mdt-role-action",
    actionKey: "knowledge.rcv-tip-action-preamp",
    keyLabelKey: "knowledge.rcv-tip-label-cost",
    resultKey: "knowledge.rcv-tip-key-cost",
    text: "弱信号可开启前置放大器（preamp），但会降低动态范围。",
  },
  {
    no: "03",
    tone: "green",
    sceneKey: "knowledge.rcv-scene-cw",
    sceneEn: "CW / DATA",
    actionLabelKey: "knowledge.mdt-role-action",
    actionKey: "knowledge.rcv-tip-action-narrow",
    keyLabelKey: "knowledge.rcv-tip-label-gain",
    resultKey: "knowledge.rcv-tip-key-gain",
    text: "CW/数据模式用窄带滤波器，能显著提升弱信号可辨度。",
  },
  {
    no: "04",
    tone: "gold",
    sceneKey: "knowledge.rcv-scene-qrm",
    sceneEn: "STRONG LOCAL QRM",
    actionLabelKey: "knowledge.mdt-role-action",
    actionKey: "knowledge.rcv-tip-action-notch",
    keyLabelKey: "knowledge.rcv-tip-label-goal",
    resultKey: "knowledge.rcv-tip-key-goal",
    text: "本地强干扰可加陷波器或适当衰减，保护前端不过载。",
  },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const PLACEHOLDERS = [544, 384];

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
  "RECEIVER_METRICS",
  "NOISE_BASICS",
  "RECEIVER_TIPS",
  "RCV_METRIC_META",
  "RCV_GROUPS",
  "RCV_NOISE_META",
  "RCV_TIP_META",
  "原文顺序",
  "顺序不变",
  "设计标注",
  "原文",
];

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.rcv-count-metrics", 6),
    uiCount(locale, "knowledge.rcv-count-noise", 7),
    uiCount(locale, "knowledge.rcv-count-tips", 4),
    uiCount(locale, "knowledge.wspr-segment-count", 36),
  ].join(" · ");
}

function introText(locale: Locale): string {
  return uiF(locale, "knowledge.rcv-intro", ["6", "7", "4"]);
}

function specMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.rcv-spec-meta", 6, ["6", "3", "3"]);
}

function specIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.rcv-spec-intro", 6, ["6"]);
}

function noiseMeta(locale: Locale): string {
  return uiCountF(locale, "knowledge.rcv-noise-meta", 7, ["7"]);
}

function noiseIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.rcv-noise-intro", 7, ["7"]);
}

function adjustIntro(locale: Locale): string {
  return uiCountF(locale, "knowledge.rcv-adjust-intro", 4, ["4"]);
}

function readoutSubs(locale: Locale): string[] {
  return [
    uiF(locale, "knowledge.rcv-readout-metrics-sub", ["3", "3"]),
    ui(locale, "knowledge.rcv-readout-noise-sub"),
    ui(locale, "knowledge.rcv-readout-tips-sub"),
    uiF(locale, "knowledge.trx-readout-strings-sub", ["6", "7", "4"]),
  ];
}

/** 一张关系小图里按文档顺序出现的文字（随界面语言切换）。 */
function figureTexts(locale: Locale, kind: string): string[] {
  switch (kind) {
    case "sens":
      return ["MDS", ui(locale, "knowledge.rcv-fig-weakest"), ui(locale, "morse.level")];
    case "sel":
      return [
        ui(locale, "knowledge.rcv-fig-passband"),
        ui(locale, "knowledge.rcv-fig-adjacent"),
      ];
    case "dr":
      return [
        "P1dB / IP3",
        ui(locale, "knowledge.trx-fig-range-low-text"),
        ui(locale, "knowledge.rcv-dr-sub"),
      ];
    case "ip3":
      return [
        ui(locale, "knowledge.mdt-role-input"),
        ui(locale, "knowledge.trx-fig-slope-product"),
        "1 : 3",
      ];
    case "block":
      return [
        ui(locale, "knowledge.rcv-fig-strong-adjacent"),
        ui(locale, "knowledge.rt-family-weak"),
        "AGC",
      ];
    default:
      return [
        ui(locale, "knowledge.rcv-fig-wanted"),
        ui(locale, "knowledge.trx-node-image"),
        ui(locale, "knowledge.dsp-spec-suppress"),
      ];
  }
}

async function openReceiver(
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
  await page.goto("/receiver");
  await expect(page.locator(".md-rcv-page")).toBeVisible();
  await expect(page.locator("#md-rcv-spec .md-rcv-spec").first()).toBeVisible();
  await expect(page.locator(".md-rcv-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-rcv-noise", "#md-rcv-adjust"]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.receiver-specs") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.rcv-kicker"));
  await expect(page.locator(".md-rcv-title-en")).toHaveText(ui(locale, "knowledge.rcv-title-en"));
  await expect(page.locator(".md-rcv-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.sensitivity-selectivity-dynamic-range"),
  );
  await expect(page.locator(".md-rcv-intro")).toHaveText(introText(locale));

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(
    ui(locale, "knowledge.pol-readpath-label"),
  );
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `01${ui(locale, "knowledge.rcv-readpath-window")}`,
    `02${ui(locale, "knowledge.trx-readpath-spec")}`,
    `03${ui(locale, "knowledge.rcv-readpath-adjust")}`,
  ]);

  const scope = page.locator(".md-rcv-scope");
  await expect(scope.locator(".md-rcv-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-rcv-scope-text")).toHaveText(ui(locale, "knowledge.rcv-scope"));

  // 信号窗口：绘图区 role=img + 三语语义名；标题 / 侧注 / 读图注可读。
  const win = page.locator(".md-rcv-window");
  await expect(win.locator(".md-rcv-window-head span").first()).toHaveText(
    ui(locale, "knowledge.rcv-window-title"),
  );
  await expect(win.locator(".md-rcv-window-head .md-mono")).toHaveText(
    ui(locale, "knowledge.pws-net-flag"),
  );
  const bodyEl = win.locator(".md-rcv-window-body");
  await expect(bodyEl).toHaveAttribute("role", "img");
  await expect(bodyEl).toHaveAttribute("aria-label", ui(locale, "knowledge.rcv-window-aria"));
  await expect(win.locator(".md-rcv-window-axis span")).toHaveText([
    ui(locale, "knowledge.rcv-axis-strong"),
    ui(locale, "knowledge.rcv-axis-weak"),
  ]);
  await expect(win.locator(".md-rcv-window-ticks i")).toHaveCount(7);
  await expect(win.locator(".md-rcv-window-zone[data-zone='ceil'] .md-rcv-window-zone-label")).toHaveText(
    ui(locale, "knowledge.rcv-zone-ceil"),
  );
  await expect(
    win.locator(".md-rcv-window-zone[data-zone='ceil'] .md-rcv-window-chips span"),
  ).toHaveText([ui(locale, "knowledge.rcv-chip-p1db"), ui(locale, "knowledge.rcv-chip-ip3")]);
  await expect(win.locator(".md-rcv-window-dr-label b")).toHaveText(
    ui(locale, "knowledge.trx-chip-dynamic-range"),
  );
  await expect(win.locator(".md-rcv-window-dr-label em")).toHaveText(
    ui(locale, "knowledge.rcv-dr-sub"),
  );
  await expect(
    win.locator(".md-rcv-window-zone[data-zone='floor'] .md-rcv-window-zone-label"),
  ).toHaveText(ui(locale, "knowledge.rcv-zone-floor"));
  await expect(
    win.locator(".md-rcv-window-zone[data-zone='floor'] .md-rcv-window-chips span"),
  ).toHaveText([
    ui(locale, "knowledge.trx-fig-range-low-text"),
    ui(locale, "knowledge.rcv-chip-floor"),
  ]);
  const side = win.locator(".md-rcv-window-side span");
  await expect(side).toHaveText([
    `SENS${ui(locale, "knowledge.rcv-side-sens")}`,
    `SEL · IMG${ui(locale, "knowledge.rcv-side-sel")}`,
  ]);
  await expect(win.locator(".md-rcv-window-note")).toHaveText(
    ui(locale, "knowledge.rcv-window-note"),
  );
}

async function expectReadouts(page: Page, locale: Locale) {
  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  await expect(band).toHaveAttribute("data-layout", "inline");
  const cells = band.locator(":scope > [role='listitem']");
  await expect(cells).toHaveCount(4);
  for (const [index, tone] of ["blue", "accent", "green", "violet"].entries()) {
    await expect(cells.nth(index)).toHaveAttribute("data-tone", tone);
  }
  await expect(cells.locator("b")).toHaveText(["6", "7", "4", "36"]);
  await expect(cells.locator(".md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.rcv-readout-metrics"),
    ui(locale, "knowledge.rcv-readout-noise"),
    ui(locale, "knowledge.rcv-readout-tips"),
    ui(locale, "knowledge.bn-readout-segments"),
  ]);
  await expect(cells.locator("i")).toHaveText(readoutSubs(locale));
}

async function expectSpecPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-rcv-spec");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rcv-spec-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(specMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-rcv-intro-p")).toHaveText(specIntro(locale));

  const legend = panel.locator(".md-rcv-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", ui(locale, "knowledge.rcv-legend-aria"));
  await expect(legend.locator("[role='listitem']")).toHaveText([
    ui(locale, "knowledge.rcv-legend-fig"),
    ui(locale, "knowledge.rcv-legend-text"),
    ui(locale, "knowledge.rcv-legend-group"),
  ]);
  await expect(legend.locator("[role='listitem'] i")).toHaveCount(3);

  const groups = panel.locator(".md-rcv-group");
  await expect(groups).toHaveCount(2);
  for (const [index, group] of GROUPS.entries()) {
    const node = groups.nth(index);
    await expect(node).toHaveAttribute("data-tone", group.tone);
    await expect(node.locator(".md-rcv-group-name")).toHaveText(
      `${group.letter} · ${ui(locale, group.nameKey)}`,
    );
    await expect(node.locator(".md-rcv-group-en")).toHaveText(group.en);
    await expect(node.locator(".md-rcv-group-count")).toHaveText(
      uiCount(locale, "learning.exam-schedule-count-checks", group.count),
    );
    await expect(node.locator(".md-rcv-group-hint")).toHaveText(ui(locale, group.hintKey));
  }

  const cards = panel.locator(".md-rcv-spec");
  await expect(cards).toHaveCount(6);
  for (const [index, metric] of METRICS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", metric.tone);
    await expect(card.locator(".md-rcv-spec-no")).toHaveText(metric.no);
    await expect(card.locator(".md-rcv-spec-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-rcv-spec-en")).toHaveText(metric.en);
    await expect(card.locator(".md-rcv-spec-name")).toHaveText(body(locale, metric.name));
    await expect(card.locator(".md-rcv-spec-label")).toHaveText([
      ui(locale, "knowledge.meaning"),
      ui(locale, "knowledge.deciding-factors"),
    ]);
    await expect(card.locator(".md-rcv-spec-cell p")).toHaveText([
      body(locale, metric.meaning),
      body(locale, metric.factor),
    ]);

    const fig = card.locator(".md-rcv-spec-fig svg.md-rcv-fig");
    await expect(fig).toHaveCount(1);
    await expect(fig).toHaveAttribute("aria-hidden", "true");
    await expect(fig).toHaveAttribute("focusable", "false");
    await expect(fig.locator("text")).toHaveText(figureTexts(locale, metric.figure));
    await expect(fig.locator(".md-rcv-fig-grid")).toHaveCount(1);
    await expect(fig.locator(".md-rcv-fig-axis")).toHaveCount(1);
  }
}

async function expectNoisePanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-rcv-noise");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rcv-noise-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(noiseMeta(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-rcv-intro-p")).toHaveText(noiseIntro(locale));

  const chain = panel.locator("ol.md-rcv-chain");
  await expect(chain).toHaveAttribute("aria-label", ui(locale, "knowledge.rcv-chain-aria"));
  const rows = chain.locator(".md-rcv-noise-row");
  await expect(rows).toHaveCount(7);
  for (const [index, noise] of NOISE.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tone", noise.tone);
    await expect(row.locator(".md-rcv-noise-node")).toHaveText(noise.no);
    await expect(row.locator(".md-rcv-noise-node")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-rcv-noise-term")).toHaveText(body(locale, noise.term));
    await expect(row.locator(".md-rcv-noise-en")).toHaveText(noise.en);
    await expect(row.locator(".md-rcv-noise-tag")).toHaveText(ui(locale, noise.tagKey));
    if (noise.formula) {
      await expect(row.locator(".md-rcv-noise-fx")).toHaveText("ƒ");
      await expect(row.locator(".md-rcv-noise-fx")).toHaveAttribute("aria-hidden", "true");
    } else {
      await expect(row.locator(".md-rcv-noise-fx")).toHaveCount(0);
    }
    await expect(row.locator(".md-rcv-noise-desc")).toHaveText(body(locale, noise.desc));
  }
  await expect(panel.locator(".md-rcv-noise-fx")).toHaveCount(3);
  // `**噪声底**` 的字面星号保留，不转 Markdown（中文原文含星号）。
  if (locale === "zh") {
    await expect(rows.nth(2).locator(".md-rcv-noise-desc")).toContainText("**");
  }
}

async function expectAdjustPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-rcv-adjust");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rcv-adjust-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
  await expect(panel.locator(".md-rcv-intro-p")).toHaveText(adjustIntro(locale));

  const flow = panel.locator(".md-rcv-flow");
  await expect(flow).toHaveAttribute("role", "list");
  await expect(flow).toHaveAttribute("aria-label", ui(locale, "knowledge.rcv-flow-aria"));
  await expect(flow.locator("[role='listitem']")).toHaveText(
    TIPS.map((tip) => `${tip.no}${ui(locale, tip.sceneKey)}`),
  );

  const cards = panel.locator(".md-rcv-tip");
  await expect(cards).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-rcv-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-rcv-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-rcv-tip-scene")).toHaveText(ui(locale, tip.sceneKey));
    await expect(card.locator(".md-rcv-tip-en")).toHaveText(tip.sceneEn);
    await expect(card.locator(".md-rcv-tip-text")).toHaveText(body(locale, tip.text));
    const foot = card.locator(".md-rcv-tip-foot span");
    await expect(foot).toHaveCount(2);
    await expect(foot.nth(0).locator("i")).toHaveText(ui(locale, tip.actionLabelKey));
    await expect(foot.nth(0).locator("b")).toHaveText(ui(locale, tip.actionKey));
    await expect(foot.nth(1).locator("i")).toHaveText(ui(locale, tip.keyLabelKey));
    await expect(foot.nth(1).locator("b")).toHaveText(ui(locale, tip.resultKey));
  }
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHeadCopy(page, locale);
  await expectReadouts(page, locale);
  await expectSpecPanel(page, locale);
  await expectNoisePanel(page, locale);
  await expectAdjustPanel(page, locale);
  const pageText = (await page.locator(".md-rcv-page").textContent()) ?? "";
  for (const forbidden of DESIGN_LEAKS) {
    expect(pageText, `${locale} 含设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
}

test("现代风接收机关键指标：信号窗口、4 项读数、六张指标牌、噪声链与接收调整", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openReceiver(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  // 无设计板专用面板、类名、签名徽标；页面内没有按钮，三块面板共用同一套样式。
  await expect(page.locator("[class*='s9-']")).toHaveCount(0);
  await expect(page.locator(".md-rcv-page button")).toHaveCount(0);
  await expect(page.locator(".md-rcv-page h2")).toHaveCount(3);
  await expect(page.locator(".md-rcv-page .md-panel-foot")).toHaveCount(0);
  expect(Math.round((await page.locator(".md-rcv-head-side").boundingBox())!.width)).toBe(380);

  const panelStyles = await page.evaluate(() =>
    ["#md-rcv-spec", "#md-rcv-noise", "#md-rcv-adjust"].map((selector) => {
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
  expect(new Set(panelStyles).size, "三块面板共用同一套面板样式").toBe(1);
});

test("现代风接收机关键指标：关系小图按盒重绘不拉伸、信号窗口与窄屏重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openReceiver(page);
  await revealPanels(page);
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height };
      };
      const figs = Array.from(
        document.querySelectorAll<SVGSVGElement>(".md-rcv-spec-fig svg.md-rcv-fig"),
        (el) => {
          const r = el.getBoundingClientRect();
          const parent = el.parentElement!;
          const style = getComputedStyle(parent);
          const contentW =
            parent.getBoundingClientRect().width -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight) -
            parseFloat(style.borderLeftWidth) -
            parseFloat(style.borderRightWidth);
          const m = el.getScreenCTM();
          return {
            w: r.width,
            h: r.height,
            contentW,
            vbW: el.viewBox.baseVal.width,
            vbH: el.viewBox.baseVal.height,
            sx: m?.a ?? 0,
            sy: m?.d ?? 0,
          };
        },
      );
      const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
      const cols = (sel: string) =>
        getComputedStyle(q(sel)).gridTemplateColumns.split(" ").length;
      return {
        figs,
        windowBodyCols: cols(".md-rcv-window-body"),
        gridCols: cols(".md-rcv-grid"),
        tipsCols: cols(".md-rcv-tips"),
        figBox: box(q(".md-rcv-spec-fig")),
        figMaxWidth: getComputedStyle(q(".md-rcv-spec-fig")).maxWidth,
        windowSideDir: getComputedStyle(q(".md-rcv-window-side")).flexDirection,
      };
    });
    expect(layout.figs.length, `${width} 六张关系小图`).toBe(6);
    for (const fig of layout.figs) {
      expect(fig.vbH, `${width} 关系小图 viewBox 高 88`).toBeCloseTo(88, 0);
      expect(fig.vbW / fig.vbH, `${width} viewBox 比例跟随盒子`).toBeCloseTo(
        fig.w / fig.h,
        1,
      );
      expect(fig.w, `${width} 小图铺满盒子内容宽`).toBeCloseTo(fig.contentW, 0);
      expect(Math.abs(fig.sx - fig.sy), `${width} 小图等比缩放不拉伸`).toBeLessThan(0.05);
      expect(fig.h, `${width} 小图高度不超过 100px 紧凑上限`).toBeLessThanOrEqual(100.5);
    }
    expect(layout.windowBodyCols, `${width} 信号窗口两列`).toBe(2);
    expect(layout.windowSideDir, `${width} 窗口侧注纵排`).toBe("column");
    expect(layout.gridCols, `${width} 指标牌列数`).toBe(
      width >= 1024 ? 3 : width >= 720 ? 2 : 1,
    );
    expect(layout.tipsCols, `${width} 调整卡列数`).toBe(width >= 900 ? 2 : 1);
    if (width < 720) {
      expect(layout.figMaxWidth, `${width} 关系图限宽 420px`).toBe("420px");
      expect(layout.figBox.w, `${width} 关系图不超过 420px`).toBeLessThanOrEqual(421);
    }
  }
});

test("现代风接收机关键指标：原地切换语言时读数、信号窗口、指标牌、噪声链与调整卡同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openReceiver(page);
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

test("现代风接收机关键指标：首帧挂页头 / 读数 / 01，02–03 分批挂载且占位不高于实高", async ({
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
      ".md-rcv-page .md-page-head",
      ".md-rcv-page .md-readout-band",
      "#md-rcv-spec .md-rcv-spec",
      "#md-rcv-noise .md-rcv-noise-row",
      "#md-rcv-adjust .md-rcv-tip",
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
            root.querySelectorAll<HTMLElement>(".md-rcv-page > [aria-hidden='true']"),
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
      link.href = "/receiver";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数、01 与 02–03 都应挂载").not.toContain(0);
  expect(batches.slice(1, 3), "读数与 01 指标牌应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  for (const index of [3, 4]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual(PLACEHOLDERS);
  await expect(page.locator("#md-rcv-adjust")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-rcv-noise", "#md-rcv-adjust"].map((selector) =>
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
  test(`现代风接收机关键指标：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openReceiver(page, { locale });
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
          ".md-page-head-kicker",
          ".md-rcv-title-en",
          ".md-rcv-count span",
          ".md-readpath [role='listitem']",
          ".md-rcv-intro",
          ".md-rcv-scope-label",
          ".md-rcv-scope-text",
          ".md-rcv-window-head span",
          ".md-rcv-window-axis span",
          ".md-rcv-window-zone-label",
          ".md-rcv-window-chips span",
          ".md-rcv-window-dr-label b",
          ".md-rcv-window-dr-label em",
          ".md-rcv-window-side span",
          ".md-rcv-window-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-rcv-intro-p",
          ".md-rcv-legend span",
          ".md-rcv-group-name",
          ".md-rcv-group-en",
          ".md-rcv-group-count",
          ".md-rcv-group-hint",
          ".md-rcv-spec-no",
          ".md-rcv-spec-name",
          ".md-rcv-spec-en",
          ".md-rcv-spec-label",
          ".md-rcv-spec-cell p",
          ".md-rcv-noise-node",
          ".md-rcv-noise-term",
          ".md-rcv-noise-en",
          ".md-rcv-noise-tag",
          ".md-rcv-noise-desc",
          ".md-rcv-flow span",
          ".md-rcv-tip-no",
          ".md-rcv-tip-scene",
          ".md-rcv-tip-en",
          ".md-rcv-tip-text",
          ".md-rcv-tip-foot i",
          ".md-rcv-tip-foot b",
        ];
        const leafLabels = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => !el.closest("svg"),
        );
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-readout-band > div, .md-panel-head, .md-rcv-window, .md-rcv-window-head, .md-rcv-window-body, .md-rcv-window-plot, .md-rcv-window-zone, .md-rcv-window-chips, .md-rcv-window-dr, .md-rcv-window-dr-label, .md-rcv-legend, .md-rcv-group-head, .md-rcv-grid, .md-rcv-spec, .md-rcv-spec-top, .md-rcv-spec-cell, .md-rcv-spec-fig, .md-rcv-chain, .md-rcv-noise-row, .md-rcv-noise-main, .md-rcv-noise-head, .md-rcv-flow, .md-rcv-tips, .md-rcv-tip, .md-rcv-tip-top, .md-rcv-tip-foot",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(
              el.scrollWidth - el.clientWidth,
              el.scrollHeight - el.clientHeight,
            ),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          titleEnSize: cs(".md-rcv-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-rcv-head-side").width,
          headGap: Math.round(rect(".md-page-head-actions").top - rect(".md-rcv-head-main").bottom),
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          count: (() => {
            const count = q(".md-rcv-count");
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
          windowBodyCols: cols(".md-rcv-window-body"),
          specCols: cols(".md-rcv-grid"),
          tipCols: cols(".md-rcv-tips"),
          bodyPad: [
            ".md-rcv-spec-panel .md-panel-body",
            ".md-rcv-noise-panel .md-panel-body",
            ".md-rcv-adjust-panel .md-panel-body",
          ].map((sel) => cs(sel).padding),
          introPad: cs(".md-rcv-intro-p").padding,
          groupsPad: cs(".md-rcv-groups").padding,
          chainMargin: cs(".md-rcv-chain").margin,
          tipsPad: cs(".md-rcv-tips").padding,
          flowPad: cs(".md-rcv-flow").padding,
          noiseRowCols: cols(".md-rcv-noise-row"),
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
          panelTitleBefore: Array.from(
            document.querySelectorAll(".md-rcv-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toEqual([
        "none",
        "none",
        "none",
      ]);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      const clipped = layout.boxes.filter((b) => b.overflow > 1);
      expect(clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe("11px");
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
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "22px" : "24px");
      expect(layout.readoutPad, `${tag} 读数格内距`).toBe(width < 480 ? "8px" : "8px 14px");
      expect(layout.windowBodyCols, `${tag} 信号窗口列数`).toBe(2);
      expect(layout.specCols, `${tag} 指标牌列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.tipCols, `${tag} 调整卡列数`).toBe(width >= 900 ? 2 : 1);
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      expect(layout.introPad, `${tag} 面板说明不再自带内距`).toBe("0px");
      expect(layout.groupsPad, `${tag} 指标牌组不再自带内距`).toBe("0px");
      expect(layout.tipsPad, `${tag} 调整卡不再自带内距`).toBe("0px");
      expect(layout.flowPad, `${tag} 场景流程条不再自带内距`).toBe("0px");
      expect(layout.chainMargin, `${tag} 噪声链只在面板正文内留上间距`).toBe(
        "12px 0px 0px",
      );
      expect(layout.noiseRowCols, `${tag} 噪声链行两列`).toBe(2);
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
  test(`现代风接收机关键指标：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openReceiver(page, { theme, locale });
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

test("像素风接收机关键指标：保留旧版指标表、噪声定义与改善要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/receiver");
  await expect(page.getByRole("heading", { name: ui("zh", "shell.receiver-specs") })).toBeVisible();
  await expect(page.locator(".md-rcv-page")).toHaveCount(0);
  await expect(page.getByRole("table", { name: "接收机关键指标", exact: true })).toBeVisible();
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("接收机关键指标");
  expect(mainText).toContain("灵敏度");
  expect(mainText).toContain("能接收的最弱信号电平（dBm / μV）");
  expect(mainText).toContain("噪声与灵敏度基础");
  expect(mainText).toContain("热噪声底线");
  expect(mainText).toContain("改善接收的要点");
  expect(mainText).toContain("优先关注灵敏度、选择性、动态范围三项，而非只看发射功率。");
});
