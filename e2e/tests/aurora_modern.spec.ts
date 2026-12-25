import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风极光通信（`/aurora`，S9 极光椭圆台 AURORAL OVAL）。
 *
 * 覆盖：页头派生计数（6 概念 · 4 波段 · 4 指标 · 5 要点）与 340px 极光椭圆仪（240×150 椭圆
 * 示意 + Kp 0–9 刻度；窄屏收成三段尺）/ 01 六概念卡 / 02 四行波段台 / 03 四判据卡与判读链 /
 * 04 五行要点 / 37 段原文与读图注逐字 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描与
 * 标题顺序；像素风保留旧版，核对三语译文与表格。
 */

type Locale = "zh" | "en" | "es";

const CONCEPTS = [
  {
    no: "01",
    en: "AURORAL PROPAGATION",
    term: "极光传播",
    text: "太阳带电粒子沿地磁线注入极区高层大气，形成不规则电离体，可反射 VHF/UHF 电波。",
    readLabel: "机制",
    read: "VHF / UHF",
  },
  {
    no: "02",
    en: "AURORAL OVAL",
    term: "极光椭圆",
    text: "极光活动集中在地磁纬度约 65°～70° 的环带；强地磁暴时环带向低纬扩展，中纬度也可能开通。",
    readLabel: "环带",
    read: "65°–70°",
  },
  {
    no: "03",
    en: "KP INDEX",
    term: "Kp 指数",
    text: "全球地磁活动指数（0～9），Kp ≥ 5 即地磁暴。数值越大，极光区越靠南、传播越强。",
    readLabel: "阈值",
    read: "Kp ≥ 5",
  },
  {
    no: "04",
    en: "SIGNATURE",
    term: "音色特征",
    text: "极光反射伴随强烈多径起伏，CW 听起来沙哑颤动、语音近似「低语」，是典型识别特征。",
    readLabel: "音色",
    read: "沙哑 · 低语",
  },
  {
    no: "05",
    en: "BANDS",
    term: "适用波段",
    text: "以 6m（50 MHz）与 2m（144 MHz）为主，70cm 偶有开通，更高频段极少见。",
    readLabel: "主用",
    read: "50 / 144 MHz",
  },
  {
    no: "06",
    en: "ANTENNA & POLARISATION",
    term: "天线与极化",
    text: "天线需指向极光区（高纬的北 / 南方天空）。反射会使极化失真、去极化并快速起伏；实际以水平极化八木指向极区最常用，圆极化可减轻极化失配但并非公认「占优」——144MHz 上法拉第旋转量 ∝f⁻²，量值很小。",
    readLabel: "指向",
    read: "极区 · 水平八木",
  },
] as const;

const BANDS = [
  {
    no: "01",
    band: "6m",
    freq: "50 MHz",
    note: "极光通联最常用的波段，单次开通可达上千公里。",
    role: "最常用",
    tone: "accent",
  },
  {
    no: "02",
    band: "2m",
    freq: "144 MHz",
    note: "次常用波段，信号较弱但同样可行。",
    role: "次常用",
    tone: "blue",
  },
  {
    no: "03",
    band: "70cm",
    freq: "432 MHz",
    note: "仅在强地磁暴时偶尔开通，属进阶尝试。",
    role: "强暴偶开",
    tone: "gold",
  },
  {
    no: "04",
    band: "1.25m",
    freq: "222 MHz",
    note: "北美等地区可用，开通条件与 2m 相近。",
    role: "北美可用",
    tone: null,
  },
] as const;

const FORECAST = [
  {
    no: "01",
    read: "≥ 5",
    unit: "Kp",
    cue: "每 3 小时",
    name: "Kp 指数",
    text: "NOAA SWPC 每 3 小时发布；Kp ≥ 5 时高纬地区极光传播概率明显上升。",
    tone: "gold",
  },
  {
    no: "02",
    read: "> 500",
    unit: "km/s",
    cue: "上游驱动",
    name: "太阳风速度",
    text: "持续高于约 500 km/s 时地磁扰动增强，是极光活动的上游驱动。",
    tone: "blue",
  },
  {
    no: "03",
    read: "南向 −",
    unit: "Bz",
    cue: "关键先兆",
    name: "Bz（行星际磁场分量）",
    text: "南向（负值）且持续时能量更易注入极区，是极光活动的关键先兆。",
    tone: "blue",
  },
  {
    no: "04",
    read: "范围 · 概率",
    unit: null,
    cue: "粗略参考",
    name: "极光预报",
    text: "NOAA 极光预报给出可见范围与概率，可作为判断开通时间与纬度的粗略参考。",
    tone: null,
  },
] as const;

const CHAIN = [
  { name: "太阳风速度", role: "上游驱动" },
  { name: "Bz", role: "关键先兆" },
  { name: "Kp 指数", role: "地磁暴判据" },
  { name: "极光预报", role: "范围 · 概率" },
] as const;

const TIPS = [
  { no: "01", tag: "时机", text: "盯住 Kp 与太阳风参数：地磁暴刚起、Kp 由 4 升到 5～7 时，往往是开通最猛的时段。" },
  { no: "02", tag: "模式", text: "优先用 6m 配合 CW 或数字模式（MSK144 / FT8）尝试，极光信号起伏快，短促交换更可靠。" },
  { no: "03", tag: "指向", text: "天线指向极光区，尽量使用圆极化或将水平天线转到最佳方位；极光会让极化面不断旋转。" },
  { no: "04", tag: "音色", text: "沙哑、颤动的音色属正常现象，不要误判为设备或馈线故障。" },
  { no: "05", tag: "抄收", text: "信号含混时收窄带宽、放慢语音或改用 CW，可显著提高抄收率。" },
] as const;

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "../..", path), "utf8"));
}

const I18N: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/knowledge.json"),
  en: readJson("data/i18n/en/knowledge.json"),
  es: readJson("data/i18n/es/knowledge.json"),
};
const EXAM: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/exam.json"),
  en: readJson("data/i18n/en/exam.json"),
  es: readJson("data/i18n/es/exam.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/aurora.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/aurora.json") as Record<string, string>,
};

function fill(template: string, args: string[]): string {
  let i = 0;
  return template.replace(/\{\}/g, () => args[i++] ?? "{}");
}

function pluralText(entry: unknown, count: number): string {
  if (typeof entry === "string") return entry;
  return (entry as Record<string, string>)[count === 1 ? "one" : "other"] ?? "";
}

function copy(locale: Locale) {
  const d = I18N[locale];
  const conceptCount = (n: number) =>
    fill(pluralText(d["knowledge.mdm-concept-count"], n), [String(n)]);
  const bandCount = (n: number) =>
    fill(pluralText(d["knowledge.au-band-count"], n), [String(n)]);
  const indicatorCount = (n: number) =>
    fill(pluralText(d["knowledge.au-indicator-count"], n), [String(n)]);
  const tipCount = (n: number) =>
    fill(pluralText(d["knowledge.lc-tip-count"], n), [String(n)]);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [String(n)]);
  const bandsMeta = (n: number) =>
    fill(pluralText(d["knowledge.au-bands-meta"], n), [String(n), "50", "432"]);
  const forecastMeta = (n: number) =>
    fill(pluralText(d["knowledge.au-forecast-meta"], n), [String(n)]);
  const chainNames = CHAIN.map((node) =>
    locale === "zh"
      ? node.name
      : node.name === "Bz"
        ? "Bz"
        : KNOWLEDGE_I18N[locale][node.name],
  );
  return {
    title: String(d["knowledge.aurora-communication"]),
    subtitle: String(d["knowledge.polar-region-reflection-on"]),
    kicker: String(d["knowledge.au-kicker"]),
    suffix: String(d["knowledge.au-title-en"]),
    headCount: [conceptCount(6), bandCount(4), indicatorCount(4), tipCount(5)].join(" · "),
    scope: String(d["knowledge.au-scope"]),
    instTitle: String(d["knowledge.au-inst-title"]),
    legendOval: String(d["knowledge.au-legend-oval"]),
    legendStorm: String(d["knowledge.au-legend-storm"]),
    kpAria: String(d["knowledge.au-kp-aria"]),
    kpFoot: String(d["knowledge.au-kp-foot"]),
    instNote: String(d["knowledge.au-inst-note"]),
    liteLat: String(d["knowledge.au-lite-lat"]),
    liteStorm: String(d["knowledge.au-lite-storm"]),
    liteMhz: String(d["knowledge.au-lite-mhz"]),
    liteAria: String(d["knowledge.au-lite-aria"]),
    conceptsTitle: String(d["knowledge.ms-concepts-title"]),
    conceptsMeta: itemCount(6),
    bandsTitle: String(d["knowledge.au-bands-title"]),
    bandsMeta: bandsMeta(4),
    bandsAxis: String(d["knowledge.au-bands-axis"]),
    bandsFoot: String(d["knowledge.au-bands-foot"]),
    forecastTitle: String(d["knowledge.au-forecast-title"]),
    forecastMeta: forecastMeta(4),
    forecastFoot: String(d["knowledge.au-forecast-foot"]),
    chainAria: fill(String(d["knowledge.au-chain-aria"]), chainNames),
    opsTitle: String(d["knowledge.au-ops-title"]),
    opsMeta: itemCount(5),
  };
}

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data = KNOWLEDGE_I18N[locale];
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

async function openAurora(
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
  await page.goto("/aurora");
  await expect(page.locator(".md-au-page")).toBeVisible();
  await expect(page.locator("#md-au-concepts-title")).toBeAttached();
  await expect(page.locator(".md-au-count")).toHaveText(copy(locale).headCount);
  if (locale !== "zh") {
    await expect
      .poll(
        () =>
          page
            .locator(".md-au-concepts .md-knowledge-concept h3")
            .first()
            .evaluate((el) => el.textContent || ""),
        { message: `${locale} 概念卡标题译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of [".md-au-bands", ".md-au-forecast", ".md-au-ops"]) {
    const panel = page.locator(selector);
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

test("现代风极光通信：页头椭圆仪与 01 六概念卡", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAurora(page);
  const c = copy("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "极光通信" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / AURORA");
  await expect(page.locator(".md-au-title-en")).toHaveText("AURORA COMMUNICATION");
  await expect(page.locator(".md-au-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-au-count")).toHaveText("6 概念 · 4 波段 · 4 指标 · 5 要点");
  await expect(page.locator(".md-lede")).toHaveText("高纬 VHF/UHF 的极区反射传播");

  const scope = page.locator(".md-au-scope");
  await expect(scope).toHaveText(c.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "原文", "静态", "派生", "逐字", "数据契约"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头极光椭圆仪：340px、240×150 示意小图 + 图例 + Kp 0–9 刻度 + 注。
  const sideWidth = (await page.locator(".md-au-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  const inst = page.locator(".md-au-inst");
  await expect(inst.locator(".md-au-inst-head > span")).toHaveText([c.instTitle, "65°–70°"]);
  const full = inst.locator(".md-au-inst-full");
  await expect(full).toBeVisible();
  await expect(inst.locator(".md-au-inst-lite")).toHaveCSS("display", "none");
  const svg = full.locator(".md-au-oval-svg");
  const oval = await svg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const wrap = el.closest(".md-au-oval")!.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    const m = (el as SVGGraphicsElement).getScreenCTM();
    const rect = (sel: string) => el.querySelector(sel)!.getBoundingClientRect();
    const ring = rect(".md-au-ring");
    const jet = rect(".md-au-jet");
    const grid = rect(".md-au-grid");
    return {
      preserve: el.getAttribute("preserveAspectRatio"),
      vb,
      boxW: box.width,
      boxH: box.height,
      sx: m ? Math.abs(m.a) : 0,
      sy: m ? Math.abs(m.d) : 0,
      centered: Math.abs((box.left + box.right) / 2 - (wrap.left + wrap.right) / 2),
      ring: { l: ring.left, r: ring.right, t: ring.top, b: ring.bottom },
      jet: { l: jet.left, r: jet.right, t: jet.top, b: jet.bottom },
      grid: { l: grid.left, r: grid.right, t: grid.top, b: grid.bottom },
    };
  });
  expect(oval.preserve, "椭圆示意不从 preserveAspectRatio=none 拉伸").toBeNull();
  expect(oval.vb, "椭圆固定 240×150 viewBox，不随容器横向展开").toEqual([0, 0, 240, 150]);
  expect(oval.boxW / oval.vb[2], "椭圆盒保持 viewBox 比例").toBeCloseTo(
    oval.boxH / oval.vb[3],
    2,
  );
  expect(oval.sx, "椭圆横纵缩放一致").toBeCloseTo(oval.sy, 2);
  expect(Math.round(oval.boxW)).toBe(211);
  expect(Math.round(oval.boxH)).toBe(132);
  expect(oval.centered, "椭圆盒在容器内水平居中").toBeLessThanOrEqual(1);
  expect(oval.jet.l, "粒子注入射线在外环内").toBeGreaterThanOrEqual(oval.ring.l - 1);
  expect(oval.jet.r).toBeLessThanOrEqual(oval.ring.r + 1);
  expect(oval.jet.t).toBeGreaterThanOrEqual(oval.ring.t - 1);
  expect(oval.jet.b).toBeLessThanOrEqual(oval.ring.b + 1);
  expect(oval.grid.l, "十字网格不伸出外环").toBeGreaterThanOrEqual(oval.ring.l - 4);
  expect(oval.grid.r).toBeLessThanOrEqual(oval.ring.r + 4);
  expect(oval.grid.t).toBeGreaterThanOrEqual(oval.ring.t - 4);
  expect(oval.grid.b).toBeLessThanOrEqual(oval.ring.b + 4);
  await expect(full.locator(".md-au-oval")).toHaveAttribute("aria-hidden", "true");
  await expect(svg.locator(".md-au-grid")).toHaveCount(1);
  await expect(svg.locator(".md-au-ring")).toHaveCount(2);
  await expect(svg.locator(".md-au-oval-band")).toHaveCount(1);
  await expect(svg.locator(".md-au-oval-edge")).toHaveCount(1);
  await expect(svg.locator(".md-au-storm-ring")).toHaveCount(1);
  await expect(svg.locator(".md-au-jet")).toHaveCount(1);
  await expect(svg.locator(".md-au-pole")).toHaveCount(1);
  await expect(svg.locator(".md-au-svg-t")).toHaveCount(2);
  await expect(svg.locator(".md-au-svg-t")).toHaveText(["65°–70°", "GEO POLE"]);
  await expect(svg.locator(".md-au-svg-t--oval")).toHaveCount(1);

  const legend = full.locator(".md-au-oval-legend");
  await expect(legend).toHaveAttribute("aria-hidden", "true");
  await expect(legend.locator("span")).toHaveText([c.legendOval, c.legendStorm]);
  await expect(legend.locator("span").nth(1)).toHaveAttribute("data-tone", "storm");

  const kp = full.locator(".md-au-kp");
  await expect(kp).toHaveAttribute("role", "img");
  await expect(kp).toHaveAttribute("aria-label", c.kpAria);
  const cells = kp.locator("span");
  await expect(cells).toHaveCount(10);
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-storm")))).toEqual([
    ...Array(5).fill("0"),
    ...Array(5).fill("1"),
  ]);
  await expect(full.locator(".md-au-kp-foot > span")).toHaveText(["0", c.kpFoot, "9"]);
  await expect(full.locator(".md-au-oval-note")).toHaveText(c.instNote);

  const lite = inst.locator(".md-au-inst-lite");
  await expect(lite).toHaveAttribute("role", "group");
  await expect(lite).toHaveAttribute("aria-label", c.liteAria);
  await expect(lite.locator("span")).toHaveCount(3);
  await expect(lite.locator("b")).toHaveText(["65°–70°", "Kp ≥ 5", "50 / 144"]);
  await expect(lite.locator("i")).toHaveText([c.liteLat, c.liteStorm, c.liteMhz]);

  // 01 六概念卡。
  const concepts = page.locator(".md-au-concepts");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-au-concepts-title");
  const conceptsTitle = concepts.locator(".md-panel-head-title");
  await expect(conceptsTitle).toHaveText(c.conceptsTitle);
  await expect(conceptsTitle).toHaveJSProperty("tagName", "H2");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("6 条");
  const cards = concepts.locator(".md-knowledge-grid > article.md-knowledge-concept");
  await expect(cards).toHaveCount(6);
  await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
  await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
  await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => x.term));
  await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => x.text));
  const read = cards.locator(".md-knowledge-read");
  await expect(read.locator("span")).toHaveText(CONCEPTS.map((x) => x.readLabel));
  await expect(read.locator("b")).toHaveText(CONCEPTS.map((x) => x.read));
  await expect(read.first()).toHaveCSS("border-top-style", "dashed");
  await expect(read.locator("b").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(cards.first()).toHaveCSS("border-top-width", "2px");
  await expect(cards.first()).toHaveCSS("border-top-color", await tokenColor(page, "--md-accent"));

  // 六张卡各自逐字命中概念术语 / 说明 / 读法键。
  const cardTexts = await cards.allInnerTexts();
  CONCEPTS.forEach((item, index) => {
    for (const text of [item.term, item.text, item.readLabel, item.read]) {
      expect(cardTexts[index], `${item.no} 应包含 ${text}`).toContain(text);
    }
  });
});

test("现代风极光通信：02 波段台、03 判据与判读链、04 操作要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAurora(page);
  await revealAll(page);
  const c = copy("zh");

  const bands = page.locator(".md-au-bands");
  await expect(bands).toHaveAttribute("aria-labelledby", "md-au-bands-title");
  const bandsTitle = bands.locator(".md-panel-head-title");
  await expect(bandsTitle).toHaveText("02 常用波段 / BANDS");
  await expect(bandsTitle).toHaveJSProperty("tagName", "H2");
  await expect(bands.locator(".md-panel-head-meta")).toHaveText("4 个波段 · 50 → 432 MHz");
  const axis = bands.locator(".md-au-band-axis");
  await expect(axis).toHaveAttribute("aria-hidden", "true");
  await expect(axis.locator("span")).toHaveText(["VHF", "按波段顺序 · 不是频率线性轴", "UHF"]);
  const bandRows = bands.locator(".md-au-band");
  await expect(bandRows).toHaveCount(4);
  expect(await bandRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    BANDS.map((b) => b.tone),
  );
  await expect(bands.locator(".md-au-band-no")).toHaveText(BANDS.map((b) => b.no));
  await expect(bands.locator(".md-au-band-name")).toHaveText(BANDS.map((b) => b.band));
  await expect(bands.locator(".md-au-band-freq")).toHaveText(BANDS.map((b) => b.freq));
  await expect(bands.locator(".md-au-band p")).toHaveText(BANDS.map((b) => b.note));
  await expect(bands.locator(".md-au-band-role")).toHaveText(BANDS.map((b) => b.role));
  await expect(bandRows.first().locator(".md-au-band-role")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(bands.locator('.md-au-band[data-tone="blue"] .md-au-band-role')).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(bands.locator('.md-au-band[data-tone="gold"] .md-au-band-role')).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  await expect(bands.locator('.md-au-band:not([data-tone]) .md-au-band-role')).toHaveCSS(
    "color",
    await tokenColor(page, "--md-fg-muted"),
  );
  await expect(bands.locator(".md-panel-foot")).toHaveText(c.bandsFoot);

  const forecast = page.locator(".md-au-forecast");
  await expect(forecast).toHaveAttribute("aria-labelledby", "md-au-forecast-title");
  const forecastTitle = forecast.locator(".md-panel-head-title");
  await expect(forecastTitle).toHaveText("03 预测与监测 / MONITOR");
  await expect(forecastTitle).toHaveJSProperty("tagName", "H2");
  await expect(forecast.locator(".md-panel-head-meta")).toHaveText("4 条判据");
  const fcCards = forecast.locator(".md-au-fc");
  await expect(fcCards).toHaveCount(4);
  expect(await fcCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    FORECAST.map((f) => f.tone),
  );
  await expect(forecast.locator(".md-au-fc-no")).toHaveText(FORECAST.map((f) => f.no));
  await expect(forecast.locator(".md-au-fc-cue")).toHaveText(FORECAST.map((f) => f.cue));
  await expect(forecast.locator(".md-au-fc-read b")).toHaveText(FORECAST.map((f) => f.read));
  await expect(forecast.locator(".md-au-fc-read i")).toHaveText(
    FORECAST.map((f) => f.unit).filter((x): x is string => x !== null),
  );
  await expect(forecast.locator(".md-au-fc h3")).toHaveText(FORECAST.map((f) => f.name));
  await expect(forecast.locator(".md-au-fc p")).toHaveText(FORECAST.map((f) => f.text));
  await expect(fcCards.first()).toHaveCSS("border-top-width", "2px");
  await expect(fcCards.first()).toHaveCSS("border-top-color", await tokenColor(page, "--md-gold"));
  await expect(fcCards.nth(1)).toHaveCSS("border-top-color", await tokenColor(page, "--md-blue"));
  const chain = forecast.locator(".md-au-chain");
  await expect(chain).toHaveAttribute("aria-label", c.chainAria);
  await expect(chain.locator("li:not(.md-au-chain-arrow)")).toHaveCount(4);
  await expect(chain.locator("li:not(.md-au-chain-arrow) b")).toHaveText(CHAIN.map((n) => n.name));
  await expect(chain.locator("li:not(.md-au-chain-arrow) i")).toHaveText(CHAIN.map((n) => n.role));
  const arrows = chain.locator(".md-au-chain-arrow");
  await expect(arrows).toHaveCount(3);
  await expect(arrows).toHaveText(["→", "→", "→"]);
  for (const arrow of await arrows.all()) await expect(arrow).toHaveAttribute("aria-hidden", "true");
  await expect(forecast.locator(".md-panel-foot")).toHaveText(c.forecastFoot);

  const ops = page.locator(".md-au-ops");
  await expect(ops).toHaveAttribute("aria-labelledby", "md-au-ops-title");
  const opsTitle = ops.locator(".md-panel-head-title");
  await expect(opsTitle).toHaveText("04 操作要点 / OPERATING");
  await expect(opsTitle).toHaveJSProperty("tagName", "H2");
  await expect(ops.locator(".md-panel-head-meta")).toHaveText("5 条");
  const tips = ops.locator("ol.md-knowledge-ops > li.md-au-op");
  await expect(tips).toHaveCount(5);
  await expect(tips.first()).toHaveCSS("padding-top", "0px");
  await expect(tips.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
  await expect(tips.locator(".md-knowledge-op-no").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(tips.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => x.tag));
  await expect(ops.locator(".md-au-op p")).toHaveText(TIPS.map((x) => x.text));
  await expect(ops.locator(".md-au-op p").nth(3)).toContainText("不要误判为设备或馈线故障");

  // 长正文各自只出现一次；概念术语、波段名与判据名完整出现。
  const pageText = await page.locator(".md-au-page").innerText();
  for (const text of [
    ...CONCEPTS.map((x) => x.text),
    ...BANDS.map((b) => b.note),
    ...FORECAST.map((f) => f.text),
    ...TIPS.map((x) => x.text),
  ]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  for (const text of [
    ...CONCEPTS.flatMap((x) => [x.term, x.read]),
    ...BANDS.flatMap((b) => [b.band, b.freq, b.role]),
    ...FORECAST.flatMap((f) => [f.name, f.read, f.cue]),
    ...TIPS.flatMap((x) => [x.tag]),
  ]) {
    expect(pageText, `${text} 应完整出现`).toContain(text);
  }
  // 页面没有任何链接 / 按钮 / 输入 / 判分；页尾外壳不在本页 DOM。
  await expect(page.locator(".md-au-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-au-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 设计板专用面板与设计期说明不进产品页。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "本板",
    "路由外壳",
    "静态",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  // 标题层级：1 个 h1、4 个二级面板标题、6 张概念卡 + 4 张判据卡的 h3。
  await expect(page.locator(".md-au-page h1")).toHaveCount(1);
  await expect(page.locator(".md-au-page h2")).toHaveCount(4);
  await expect(page.locator(".md-au-page h3")).toHaveCount(10);
  expect(
    await page
      .locator(".md-au-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风极光通信：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAurora(page, { locale });
    const c = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-au-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-au-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-au-scope")).toHaveText(c.scope);

    await expect(page.locator(".md-au-inst-head > span")).toHaveText([c.instTitle, "65°–70°"]);
    await expect(page.locator(".md-au-oval-legend span")).toHaveText([c.legendOval, c.legendStorm]);
    await expect(page.locator(".md-au-kp")).toHaveAttribute("aria-label", c.kpAria);
    await expect(page.locator(".md-au-kp-foot > span")).toHaveText(["0", c.kpFoot, "9"]);
    await expect(page.locator(".md-au-oval-note")).toHaveText(c.instNote);
    await expect(page.locator(".md-au-inst-lite i")).toHaveText([c.liteLat, c.liteStorm, c.liteMhz]);
    await expect(page.locator(".md-au-inst-lite")).toHaveAttribute("aria-label", c.liteAria);

    await expect(page.locator(".md-au-concepts .md-panel-head-title")).toHaveText(c.conceptsTitle);
    await expect(page.locator(".md-au-concepts .md-panel-head-meta")).toHaveText(c.conceptsMeta);
    const cards = page.locator(".md-au-concepts .md-knowledge-concept");
    await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
    await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
    await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => tr(x.term)));
    await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => tr(x.text)));
    await expect(cards.locator(".md-knowledge-read span")).toHaveText(
      CONCEPTS.map((x) => tr(x.readLabel)),
    );
    await expect(cards.locator(".md-knowledge-read b")).toHaveText(CONCEPTS.map((x) => tr(x.read)));

    await revealAll(page);
    await expect(page.locator(".md-au-bands .md-panel-head-title")).toHaveText(c.bandsTitle);
    await expect(page.locator(".md-au-bands .md-panel-head-meta")).toHaveText(c.bandsMeta);
    await expect(page.locator(".md-au-band-axis span")).toHaveText(["VHF", c.bandsAxis, "UHF"]);
    await expect(page.locator(".md-au-band-no")).toHaveText(BANDS.map((b) => b.no));
    await expect(page.locator(".md-au-band-name")).toHaveText(BANDS.map((b) => b.band));
    await expect(page.locator(".md-au-band-freq")).toHaveText(BANDS.map((b) => b.freq));
    await expect(page.locator(".md-au-band p")).toHaveText(BANDS.map((b) => tr(b.note)));
    await expect(page.locator(".md-au-band-role")).toHaveText(BANDS.map((b) => tr(b.role)));
    await expect(page.locator(".md-au-bands .md-panel-foot")).toHaveText(c.bandsFoot);

    await expect(page.locator(".md-au-forecast .md-panel-head-title")).toHaveText(c.forecastTitle);
    await expect(page.locator(".md-au-forecast .md-panel-head-meta")).toHaveText(c.forecastMeta);
    await expect(page.locator(".md-au-fc-no")).toHaveText(FORECAST.map((f) => f.no));
    await expect(page.locator(".md-au-fc-cue")).toHaveText(FORECAST.map((f) => tr(f.cue)));
    await expect(page.locator(".md-au-fc-read b")).toHaveText(FORECAST.map((f) => tr(f.read)));
    await expect(page.locator(".md-au-fc-read i")).toHaveText(
      FORECAST.map((f) => f.unit).filter((x): x is string => x !== null),
    );
    await expect(page.locator(".md-au-fc h3")).toHaveText(FORECAST.map((f) => tr(f.name)));
    await expect(page.locator(".md-au-fc p")).toHaveText(FORECAST.map((f) => tr(f.text)));
    await expect(page.locator(".md-au-chain")).toHaveAttribute("aria-label", c.chainAria);
    await expect(page.locator(".md-au-chain li:not(.md-au-chain-arrow) b")).toHaveText(
      CHAIN.map((n) => (locale === "zh" ? n.name : n.name === "Bz" ? "Bz" : tr(n.name))),
    );
    await expect(page.locator(".md-au-chain li:not(.md-au-chain-arrow) i")).toHaveText(
      CHAIN.map((n) => tr(n.role)),
    );
    await expect(page.locator(".md-au-forecast .md-panel-foot")).toHaveText(c.forecastFoot);

    await expect(page.locator(".md-au-ops .md-panel-head-title")).toHaveText(c.opsTitle);
    await expect(page.locator(".md-au-ops .md-panel-head-meta")).toHaveText(c.opsMeta);
    await expect(page.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
    await expect(page.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => tr(x.tag)));
    await expect(page.locator(".md-au-op p")).toHaveText(TIPS.map((x) => tr(x.text)));

    await expect(page.locator(".md-au-page")).not.toContainText("{}");
    await expect(page.locator(".md-au-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      expect(await page.locator(".md-au-page").innerText()).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => {
          const value = cs(sel).gridTemplateColumns;
          return value === "none" ? 1 : value.split(" ").length;
        };
        const root = q(".md-au-page");
        const svg = root.querySelector<SVGGraphicsElement>(".md-au-oval-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const svgWrap = svg.closest<HTMLElement>(".md-au-oval")!.getBoundingClientRect();
        const vb = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const svgCtms = svg.getScreenCTM();
        const svgPart = (sel: string) => svg.querySelector(sel)!.getBoundingClientRect();
        const ringBox = svgPart(".md-au-ring");
        const jetBox = svgPart(".md-au-jet");
        const gridBox = svgPart(".md-au-grid");
        const overhang = (els: HTMLElement[], inner: string) =>
          Math.max(
            0,
            ...els.flatMap((el) => {
              const style = getComputedStyle(el);
              const box = el.getBoundingClientRect();
              const innerLeft = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
              const innerRight = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
              return Array.from(el.querySelectorAll<HTMLElement>(inner)).map((node) => {
                const r = node.getBoundingClientRect();
                return Math.max(innerLeft - r.left, r.right - innerRight, 0);
              });
            }),
          );
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-concept"));
        const bandRows = Array.from(root.querySelectorAll<HTMLElement>(".md-au-band"));
        const bandNames = Array.from(root.querySelectorAll<HTMLElement>(".md-au-band-name"));
        const chain = q(".md-au-chain");
        const nodes = chain.querySelectorAll("li:not(.md-au-chain-arrow)");
        const arrows = chain.querySelectorAll(".md-au-chain-arrow");
        const fcCards = Array.from(root.querySelectorAll<HTMLElement>(".md-au-fc"));
        const ops = Array.from(root.querySelectorAll<HTMLElement>(".md-au-op"));
        const zhLeaves = Array.from(root.querySelectorAll<HTMLElement>("*")).filter(
          (el) => el.children.length === 0 && /\p{Script=Han}/u.test(el.textContent || ""),
        );
        const head = q(".md-page-head");
        const tags = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-op-tag"));
        const lite = q(".md-au-inst-lite");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headTrack: parseFloat(getComputedStyle(head).gridTemplateColumns),
          headSideWidth: q(".md-au-head-side").getBoundingClientRect().width,
          fullDisplay: cs(".md-au-inst-full").display,
          fullCols:
            cs(".md-au-inst-full").display === "none"
              ? 0
              : cs(".md-au-inst-full").gridTemplateColumns === "none"
                ? 1
                : cs(".md-au-inst-full").gridTemplateColumns.split(" ").length,
          legendDisplay: cs(".md-au-oval-legend").display,
          legendCols:
            cs(".md-au-oval-legend").gridTemplateColumns === "none"
              ? 1
              : cs(".md-au-oval-legend").gridTemplateColumns.split(" ").length,
          liteDisplay: cs(".md-au-inst-lite").display,
          liteOverflow: lite.scrollHeight - lite.clientHeight,
          svgWidth: Math.round(svgBox.width),
          svgHeight: Math.round(svgBox.height),
          svgCentered: Math.abs(
            (svgBox.left + svgBox.right) / 2 - (svgWrap.left + svgWrap.right) / 2,
          ),
          svgGeometryOk:
            ringBox.left - 1 <= jetBox.left &&
            jetBox.right <= ringBox.right + 1 &&
            ringBox.top - 1 <= jetBox.top &&
            jetBox.bottom <= ringBox.bottom + 1 &&
            ringBox.left - 4 <= gridBox.left &&
            gridBox.right <= ringBox.right + 4 &&
            ringBox.top - 4 <= gridBox.top &&
            gridBox.bottom <= ringBox.bottom + 4,
          vbWidth: vb[2],
          vbHeight: vb[3],
          preserve: svg.getAttribute("preserveAspectRatio"),
          sx: svgCtms ? Math.abs(svgCtms.a) : 0,
          sy: svgCtms ? Math.abs(svgCtms.d) : 0,
          conceptCols: cols(".md-knowledge-grid"),
          bandCols: cols(".md-au-band"),
          bandNames: bandNames.map((name) => ({
            text: name.textContent,
            lines: Math.round(name.clientHeight / parseFloat(getComputedStyle(name).lineHeight)),
            overflow: name.scrollWidth - name.clientWidth,
          })),
          fcCols: cols(".md-au-fc-grid"),
          chainDisplay: cs(".md-au-chain").display,
          chainNodes: Array.from(nodes, (node) => {
            const { left, right, top, bottom } = node.getBoundingClientRect();
            return { left, right, top, bottom, mid: (top + bottom) / 2 };
          }),
          arrowDisplays: Array.from(arrows, (arrow) => getComputedStyle(arrow).display),
          visibleArrows: Array.from(arrows).filter((arrow) => arrow.getClientRects().length).length,
          opCols: cols(".md-au-op"),
          tagLines: tags.map((tag) => {
            const style = getComputedStyle(tag);
            const height =
              tag.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            return Math.round(height / parseFloat(style.lineHeight));
          }),
          opLeft: ops.map((row) => row.querySelector("p")!.getBoundingClientRect().left),
          bandsHeight: q(".md-au-bands").offsetHeight,
          forecastHeight: q(".md-au-forecast").offsetHeight,
          opsHeight: q(".md-au-ops").offsetHeight,
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
          cardOverhang: overhang(cards, "h3, p, .md-knowledge-read > *, .md-knowledge-top > *"),
          bandOverhang: overhang(bandRows, ".md-au-band-id > *, p, .md-au-band-role"),
          fcOverhang: overhang(fcCards, ".md-au-fc-top > *, .md-au-fc-read > *, h3, p"),
          opOverhang: overhang(ops, ".md-knowledge-op-no, .md-knowledge-op-tag, p"),
          cardTitle: cs(".md-knowledge-concept h3").fontSize,
          panelTitleMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-title"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          panelMetaMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-meta"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          zhLeafMin: zhLeaves.length
            ? Math.min(...zhLeaves.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 99,
          hanInText: /\p{Script=Han}/u.test(root.innerText),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headTrack, 0);
      }
      if (width >= 720 && width < 1024) {
        expect(layout.fullCols, `${tag} 椭圆仪两栏`).toBe(2);
        expect(layout.legendDisplay, `${tag} 椭圆仪图例网格`).toBe("grid");
        expect(layout.legendCols, `${tag} 椭圆仪图例两列`).toBe(2);
      } else if (width >= 1024) {
        expect(layout.fullCols, tag).toBe(1);
        expect(layout.legendDisplay, tag).toBe("flex");
      } else {
        expect(layout.fullCols, tag).toBe(0);
      }
      if (width < 720) {
        expect(layout.fullDisplay, `${tag} 窄屏收起椭圆仪`).toBe("none");
        expect(layout.liteDisplay, `${tag} 窄屏显示三段尺`).toBe("grid");
        expect(layout.liteOverflow, `${tag} 三段尺容纳全部译文`).toBeLessThanOrEqual(1);
      } else {
        expect(layout.fullDisplay, `${tag} 椭圆仪可见`).not.toBe("none");
        expect(layout.liteDisplay, `${tag} 三段尺隐藏`).toBe("none");
        expect(layout.svgWidth, `${tag} 椭圆盒宽上限 211px`).toBe(211);
        expect(layout.svgHeight, tag).toBe(132);
        expect(layout.vbWidth, `${tag} 椭圆固定 viewBox 宽`).toBe(240);
        expect(layout.vbHeight, `${tag} 椭圆固定 viewBox 高`).toBe(150);
        expect(layout.preserve, `${tag} 不用 preserveAspectRatio=none`).toBeNull();
        expect(layout.sx, `${tag} 椭圆横纵缩放一致`).toBeCloseTo(layout.sy, 2);
        expect(layout.svgCentered, `${tag} 椭圆盒居中`).toBeLessThanOrEqual(1);
        expect(layout.svgGeometryOk, `${tag} 椭圆内图元不脱离环带`).toBe(true);
      }
      expect(layout.conceptCols, tag).toBe(width < 720 ? 1 : 2);
      expect(layout.bandCols, tag).toBe(width < 480 ? 2 : 3);
      expect(layout.bandNames.map((b) => b.text), tag).toEqual(BANDS.map((b) => b.band));
      for (const band of layout.bandNames) {
        expect(band.lines, `${tag} ${band.text} 保持单行`).toBe(1);
        expect(band.overflow, `${tag} ${band.text} 不超出波段列`).toBeLessThanOrEqual(1);
      }
      expect(layout.fcCols, tag).toBe(width < 720 ? 1 : 2);
      expect(layout.chainDisplay, tag).toBe(width < 480 ? "grid" : "flex");
      expect(layout.arrowDisplays, `${tag} 判读链箭头`).toHaveLength(3);
      expect(layout.visibleArrows, `${tag} 箭头占位数`).toBe(width < 480 ? 0 : 3);
      if (width < 480) {
        expect(layout.arrowDisplays, tag).toEqual(["none", "none", "none"]);
        expect(layout.chainNodes, `${tag} 判读链四个节点`).toHaveLength(4);
        const [a, b, c, d] = layout.chainNodes;
        // 译文换行会让同一行的两个节点高度不同，按垂直中心判断是否同排。
        expect(a.mid, `${tag} 第一排`).toBeCloseTo(b.mid, 0);
        expect(c.mid, `${tag} 第二排`).toBeCloseTo(d.mid, 0);
        expect(a.left, `${tag} 第一列`).toBeCloseTo(c.left, 0);
        expect(b.left, `${tag} 第二列`).toBeCloseTo(d.left, 0);
        expect(Math.max(a.right, c.right), `${tag} 两列分开`).toBeLessThan(Math.min(b.left, d.left));
        expect(Math.max(a.bottom, b.bottom), `${tag} 两排分开`).toBeLessThan(Math.min(c.top, d.top));
      }
      expect(layout.opCols, tag).toBe(width < 720 ? 2 : 3);
      expect(layout.tagLines, `${tag} 操作标签不拆词`).toEqual([1, 1, 1, 1, 1]);
      expect(new Set(layout.opLeft).size, `${tag} 五行操作正文对齐`).toBe(1);
      expect(layout.bandsHeight, `${tag} 波段台不矮于占位`).toBeGreaterThanOrEqual(24 * layout.rem);
      expect(layout.forecastHeight, `${tag} 判据块不矮于占位`).toBeGreaterThanOrEqual(26 * layout.rem);
      expect(layout.opsHeight, `${tag} 要点不矮于占位`).toBeGreaterThanOrEqual(17 * layout.rem);
      expect(layout.cardOverhang, `${tag} 概念卡内容越界`).toBeLessThanOrEqual(1);
      expect(layout.bandOverhang, `${tag} 波段行内容越界`).toBeLessThanOrEqual(1);
      expect(layout.fcOverhang, `${tag} 判据卡内容越界`).toBeLessThanOrEqual(1);
      expect(layout.opOverhang, `${tag} 操作行内容越界`).toBeLessThanOrEqual(1);
      expect(layout.cardTitle, tag).toBe(width < 480 ? "16px" : "17px");
      if (locale === "zh") {
        expect(layout.panelTitleMin, `${tag} 面板标题字号`).toBeGreaterThanOrEqual(12);
        expect(layout.panelMetaMin, `${tag} 面板计数字号`).toBeGreaterThanOrEqual(12);
        expect(layout.zhLeafMin, `${tag} 中文最小字号`).toBeGreaterThanOrEqual(12);
      } else {
        expect(layout.hanInText, `${tag} 不应残留中文`).toBe(false);
      }
    }
  });
}

// 箭头是 aria-hidden，axe 不会检查；前景和判读链底色都是不透明的 sRGB 文字 / 表面色。
function chainContrast(foreground: string, background: string) {
  const luminance = (color: string) => {
    const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
    if (!rgb) throw new Error(`判读链颜色不是不透明的 RGB：${color}`);
    const [r, g, b] = rgb.slice(1).map((value) => {
      const c = Number(value) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const fg = luminance(foreground);
  const bg = luminance(background);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

test("现代风极光通信：判读链对比度能区分浅色旧边框色与深色文字色", () => {
  expect(chainContrast("rgb(188, 199, 214)", "rgb(237, 241, 247)")).toBeCloseTo(1.51, 2);
  expect(chainContrast("rgb(138, 146, 166)", "rgb(18, 21, 31)")).toBeCloseTo(5.85, 2);
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风极光通信：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAurora(page, { theme, locale });
    await revealAll(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
    // heading-order 属于最佳实践，不在上面的 WCAG 标签内。
    const outline = await new AxeBuilder({ page }).withRules(["heading-order"]).analyze();
    expect(outline.violations).toEqual([]);
    expect(outline.passes.map((rule) => rule.id)).toContain("heading-order");

    // 窄屏扫完后恢复到箭头刚出现的边界，浅深两档都实测 480 和桌面。
    if (width < 480) {
      await page.setViewportSize({ width: 480, height: 1000 });
      await settleFrames(page);
    }
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(
      theme === "dark",
    );
    const arrows = page.locator(".md-au-chain-arrow");
    await expect(arrows).toHaveCount(3);
    const ink = await tokenColor(page, "--md-fg-muted");
    const bg = await page.locator(".md-au-chain").evaluate((el) => getComputedStyle(el).backgroundColor);
    for (const arrow of await arrows.all()) {
      await expect(arrow).toBeVisible();
      const fg = await arrow.evaluate((el) => getComputedStyle(el).color);
      expect(chainContrast(fg, bg), `${theme} 箭头 ${fg} / ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(fg).toBe(ink);
    }
  });
}

test("像素风极光通信：保留旧版四块与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/aurora");
  await expect(page.getByRole("heading", { level: 1, name: "极光通信" })).toBeVisible();
  await expect(page.locator(".md-au-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "核心概念",
    "常用波段",
    "预测与监测",
    "操作要点",
    "波段",
    "频率",
    "说明",
    CONCEPTS[0].term,
    BANDS[0].band,
    FORECAST[0].name,
    TIPS[0].text,
  ]) {
    expect(mainText).toContain(text);
  }

  for (const locale of ["en", "es"] as const) {
    const tr = dict(locale);
    await page.evaluate((loc) => localStorage.setItem("locale", loc), locale);
    await page.reload();
    await expect(page.locator("main")).toContainText(copy(locale).title);
    await expect(page.locator("main")).toContainText(tr(CONCEPTS[0].term));
    await expect(page.locator("main")).toContainText(tr(TIPS[0].text));
    await expect(page.locator(".md-au-page")).toHaveCount(0);
  }
});
