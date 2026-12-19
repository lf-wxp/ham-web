import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风调制理论（`/modulation`，S9 调制台 MODULATION BENCH）。
 *
 * 覆盖：页头派生计数与载波监看 / 调制链 6 概念 / 调制方式三组四行 /
 * 带宽与频谱四行 / FM 四效应 / 检波四行 / 要点四行（共 60 个原文字段）/
 * 中文页尾自测与相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版六个区块，只做冒烟。
 */

const CONCEPTS = [
  ["调制 Modulation", "用信息信号（基带）去改变载波的幅度、频率或相位，使信息便于天线辐射与传输。"],
  ["载波 Carrier", "未调制的射频正弦波；频率高、便于天线高效辐射，本身不携带信息。"],
  ["基带 Baseband", "原始的音频或数据信号，频谱从接近直流开始，必须搬移到射频才能有效辐射。"],
  ["包络 Envelope", "已调波振幅的轮廓；AM 的包络直接反映音频，因此可用包络检波恢复。"],
  ["边带 Sideband", "调制在载波频率上下两侧新生出的频率分量，真正承载信息。"],
  ["调制指数 m / β", "信息改变载波的深度：AM 用调幅系数 m，FM 用 β = Δf / fm（峰值频偏 ÷ 音频频率）。"],
] as const;

const SCHEMES = [
  {
    param: "amplitude",
    code: "AM",
    label: "调幅",
    key: "m（0–100%）",
    desc: "载波 + 上下两个边带。100% 调制时载波占 2/3 功率、每边带各占 1/6，承载信息的功率仅 1/3，效率低但解调简单。",
  },
  {
    param: "amplitude",
    code: "DSB / SSB",
    label: "单边带",
    key: "—",
    desc: "先抑制载波（DSB），再抑制一个边带（SSB）。全部功率集中在单个边带，功率与带宽效率最高，是 HF 话音主力。",
  },
  {
    param: "frequency",
    code: "FM",
    label: "调频",
    key: "β = Δf / fm",
    desc: "幅度恒定、频率随音频变化；抗幅度噪声强、有捕获效应，但占用带宽大（见 Carson 公式）。",
  },
  {
    param: "phase",
    code: "PM",
    label: "调相",
    key: "β（相位偏移）",
    desc: "相位随音频变化；许多标称“调频”的电台实际采用相位调制（发射标识 G3E）。",
  },
] as const;

const BANDWIDTH = [
  ["AM", "BW = 2 · fm(max)", "am", "上下边带各占一段等于音频最高频率 fm 的频谱，总带宽为音频带宽的两倍（话音约 6 kHz）。"],
  ["SSB", "BW ≈ fm(max)", "ssb", "只传一个边带，带宽等于音频带宽（话音约 2.4–2.7 kHz）。"],
  ["FM（Carson 公式）", "BW ≈ 2(Δf + fm)", "fm", "宽带 FM 占用带宽约为峰值频偏 Δf 与最高音频 fm 之和的两倍。"],
  ["窄带 FM", "β < 1", "nbfm", "调制指数小于 1，带宽接近 2 · fm，常用于对讲与低速数据。"],
] as const;

const FM_EFFECTS = [
  [
    "捕获效应 Capture",
    "强信号压制弱信号",
    "FM 解调时较强信号压制较弱信号，强弱幅度比约 2:1（数 dB）以上时强台完全胜出——这既是同频“盖台”的原因，也是 FM 同频复用受限的根源。",
  ],
  [
    "门限效应 Threshold",
    "门限 ≈10 dB",
    "输入信噪比低于约 10 dB 的门限时，鉴频器输出信噪比急剧恶化（出现脉冲噪声“噼啪”声），故弱信号宜用窄带或改用 SSB。",
  ],
  [
    "信噪比改善",
    "改善 ≈3β²",
    "宽带 FM 靠增大调制指数换取输出信噪比改善（大 β 时改善量约正比于 β²，即约 3β²）；代价是占用带宽变宽。",
  ],
  [
    "预加重 / 去加重",
    "75 µs / 50 µs",
    "发射端预加重提升音频高频（时间常数 75 µs 美制 / 50 µs 欧制），接收端去加重等量衰减，从而改善高频信噪比。",
  ],
] as const;

const DEMOD = [
  ["包络检波", "AM", "envelope", "二极管 + RC 低通，取出已调波包络即恢复音频，简单但要求载波足够强。"],
  ["乘积（同步）检波", "DSB / SSB", "product", "本地恢复的载波与接收信号相乘再低通；SSB 常用拍频振荡器（BFO）注入，因此需要稳定 BFO。"],
  ["鉴频器", "FM", "discriminator", "把频率变化转换为幅度变化（Foster-Seeley / 比例鉴频器），或用 PLL 锁相解调。"],
  ["相干解调", "数字 PSK / QAM", "coherent", "用与发端同频同相的本地载波相乘，配合载波恢复环（如 Costas 环）。"],
] as const;

const TIPS = [
  "同一种信息（话音）用不同调制方式，占用带宽与所需功率差别很大：SSB 最省带宽与功率，FM 最费带宽但抗噪最好。",
  "AM 的“功率利用率”指信息功率占总功率的比例，100% 调制时也只有 1/3，故同等信息功率下 SSB 明显更省电（常记作效率约高 4 倍 / 6 dB）。",
  "调制指数决定占用带宽：AM 过调制会产生谐波与邻道干扰，FM 频偏过大同样会超出允许带宽。",
  "用「带宽」与「信噪比」两个维度比较调制方式，就能理解为何 HF 远距离用 SSB、VHF 本地用 FM。",
] as const;

const COPY = {
  zh: {
    title: "调制理论",
    suffix: "MODULATION THEORY",
    count: "6 概念 · 4 方式 · 4 带宽 · 4 效应 · 4 检波 · 4 要点",
    subtitle: "把信息加载到射频载波上的原理",
    params: ["幅度 A", "频率 f", "相位 φ"],
    applicable: "适用",
    digital: "数字 PSK / QAM",
    demodReference: "见鉴频器原理",
    scope:
      "只做调制原理速查：核心概念、模拟调制方式、带宽与调制指数、FM 四效应、检波方式与要点；不展开电路计算、频谱实测或具体设备操作。",
    monitor: "载波监看 / CARRIER",
    chainTitle: "调制链 / SIGNAL CHAIN",
    chainMeta: "6 概念 · 2 输入 → 1 调制 → 2 输出 + 1 尺度",
    schemesTitle: "调制方式 / MODULATION MODES",
    schemesMeta: "4 方式 · 按被改变的载波参数分 3 组",
    bwTitle: "带宽与频谱 / BANDWIDTH",
    bwMeta: "4 条公式 · 频谱布局示意 · 非同一频率轴",
    fmTitle: "FM 的四个关键效应 / FM EFFECTS",
    fmMeta: "4 条 · 捕获 / 门限 / 信噪比 / 预加重",
    demodTitle: "解调（检波）方式 / DEMODULATION",
    demodMeta: "4 方式 · AM / DSB·SSB / FM / PSK·QAM",
    tipsTitle: "要点 / KEY POINTS",
    tipsMeta: "4 条 · 原文顺序",
  },
  en: {
    title: "Modulation Theory",
    depthTerm: "Modulation index m / β",
    suffix: "MODULATION THEORY",
    count: "6 concepts · 4 schemes · 4 bandwidth rules · 4 effects · 4 detectors · 4 notes",
    subtitle: "How information is loaded onto an RF carrier",
    params: ["Amplitude A", "Frequency f", "Phase φ"],
    applicable: "Applies to",
    digital: "Digital PSK / QAM",
    demodReference: "see the principle under Discriminator",
    demodMeta: "4 methods · AM / DSB·SSB / FM / PSK·QAM",
  },
  es: {
    title: "Teoría de la modulación",
    depthTerm: "Índice de modulación m / β",
    suffix: "TEORÍA DE LA MODULACIÓN",
    count: "6 conceptos · 4 esquemas · 4 reglas de ancho de banda · 4 efectos · 4 detectores · 4 notas",
    subtitle: "Cómo se carga la información en una portadora de RF",
    params: ["Amplitud A", "Frecuencia f", "Fase φ"],
    applicable: "Aplicable a",
    digital: "PSK / QAM digital",
    demodReference: "véase el principio en «Discriminador»",
    demodMeta: "4 métodos · AM / DSB·SSB / FM / PSK·QAM",
  },
} as const;

const PANELS = [
  ".md-mdt-chain",
  ".md-mdt-schemes-panel",
  ".md-mdt-bw-panel",
  ".md-mdt-fm-panel",
  ".md-mdt-demod-panel",
  ".md-mdt-tips-panel",
];

async function openMod(
  page: Page,
  opts: { locale?: "zh" | "en" | "es"; theme?: "dark" | "light" } = {},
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
  await page.goto("/modulation");
  // 后四块各自 Deferred，外壳就绪或最后一块出现都不能代替逐块确认。
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  // 界面语言包与知识库词典分开加载，等两者都落到实际文字再量版式或扫 axe。
  await expect(page.locator(".md-mdt-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-mdt-use b").last()).toHaveText(COPY[locale].digital);
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of PANELS) {
    const panel = page.locator(selector);
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(panel).toBeInViewport();
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

test("现代风调制理论：页头、载波监看与调制链由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMod(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "调制理论" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / MODULATION");
  await expect(page.locator(".md-mdt-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-mdt-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-mdt-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-mdt-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-mdt-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · READ",
  ]);

  // 载波监看：A / f / φ 三条参数 + 深度刻度；波形与刻度是装饰。
  const monitor = page.locator(".md-mdt-monitor");
  await expect(monitor.locator(".md-mdt-monitor-head span")).toHaveText([
    COPY.zh.monitor,
    "A · f · φ",
  ]);
  const params = monitor.locator(".md-mdt-param");
  await expect(params).toHaveCount(3);
  const paramIds = await params.evaluateAll((els) => els.map((el) => el.getAttribute("data-param")));
  expect(paramIds).toEqual(["amplitude", "frequency", "phase"]);
  await expect(monitor.locator(".md-mdt-param-name")).toHaveText([...COPY.zh.params]);
  await expect(monitor.locator(".md-mdt-param-modes")).toHaveText([
    "AM · DSB / SSB",
    "FM",
    "PM",
  ]);
  await expect(monitor.locator(".md-mdt-param-wave")).toHaveCount(3);
  await expect(monitor.locator(".md-mdt-param-wave").first()).toHaveAttribute("aria-hidden", "true");
  await expect(monitor.locator(".md-mdt-wave")).toHaveCount(3);
  await expect(monitor.locator(".md-mdt-wave").first()).toHaveAttribute("aria-hidden", "true");
  await expect(monitor.locator(".md-mdt-depth-head span")).toHaveText(["调制指数 m / β", "DEPTH"]);
  const depthTrack = monitor.locator(".md-mdt-depth-track");
  await expect(depthTrack).not.toHaveAttribute("aria-hidden", "true");
  await expect(depthTrack.locator("i[aria-hidden='true']")).toHaveCount(5);
  await expect(depthTrack.locator("i")).toHaveCount(5);
  await expect(depthTrack.locator(".md-mdt-depth-scale")).toHaveText(["浅", "深"]);

  // 调制链：2 输入 → 1 调制 → 2 输出 + 整行尺度卡，术语与说明逐字照录。
  const chain = page.locator(".md-mdt-chain");
  const chainTitle = chain.locator(".md-panel-head-title");
  await expect(chainTitle).toHaveText(COPY.zh.chainTitle);
  await expect(chainTitle).toHaveJSProperty("tagName", "H2");
  expect(await chainTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(chain.locator(".md-panel-head-meta")).toHaveText(COPY.zh.chainMeta);
  const nodes = chain.locator(".md-mdt-node");
  await expect(nodes).toHaveCount(5);
  const keys = await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-key")));
  expect(keys).toEqual(["baseband", "carrier", "mod", "envelope", "sideband"]);
  const tones = await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(["input", "input", "action", "output", "output"]);
  const byKey = (key: string) => chain.locator(`.md-mdt-node[data-key="${key}"]`);
  const nodeData = {
    baseband: { concept: 2, role: "输入", suffix: "Baseband" },
    carrier: { concept: 1, role: "输入", suffix: "Carrier" },
    mod: { concept: 0, role: "动作", suffix: "Modulation" },
    envelope: { concept: 3, role: "输出", suffix: "Envelope" },
    sideband: { concept: 4, role: "输出", suffix: "Sideband" },
  };
  for (const [key, data] of Object.entries(nodeData)) {
    const node = byKey(key);
    await expect(node.locator(".md-mdt-node-role")).toHaveText(data.role);
    await expect(node.locator(".md-mdt-node-term")).toHaveText(CONCEPTS[data.concept][0]);
    await expect(node.locator(".md-mdt-node-term i")).toHaveText(data.suffix);
    await expect(node.locator(".md-mdt-node-text")).toHaveText(CONCEPTS[data.concept][1]);
  }
  await expect(chain.locator(".md-mdt-arrow")).toHaveCount(2);
  await expect(chain.locator(".md-mdt-arrow").first()).toHaveAttribute("aria-hidden", "true");
  const depthCard = chain.locator(".md-mdt-depth-card");
  await expect(depthCard.locator(".md-mdt-node-role")).toHaveText("尺度");
  await expect(depthCard.locator(".md-mdt-node-term")).toHaveText(CONCEPTS[5][0]);
  await expect(depthCard.locator(".md-mdt-node-term i")).toHaveText("m / β");
  await expect(depthCard.locator(".md-mdt-node-text")).toHaveText(CONCEPTS[5][1]);
  await expect(chain.locator(".md-mdt-panel-foot")).toHaveText(
    "调制链是按概念原文归纳的呈现结构：基带与载波两路输入，经调制得到包络与边带，调制指数是贯穿全程的深度尺度。六张卡片的术语与说明逐字照录原文；调制指数不写具体数值。",
  );
});

test("现代风调制理论：调制方式、带宽、FM 效应、检波与要点逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMod(page);

  // 调制方式：按幅度 / 频率 / 相位分 3 组，共 4 行。
  const schemes = page.locator(".md-mdt-schemes-panel");
  await expect(schemes.locator(".md-panel-head-title")).toHaveText(COPY.zh.schemesTitle);
  await expect(schemes.locator(".md-panel-head-meta")).toHaveText(COPY.zh.schemesMeta);
  await expect(schemes.locator(".md-mdt-panel-foot")).toHaveText(
    "参数分组是呈现派生：幅度组 2 条、频率组 1 条、相位组 1 条；三条速记都取自方式说明的原词。波形与 DSB / SSB 频谱只表示载波参数怎么变，不是实测波形；「关键参数」与「说明」逐字照录原文。",
  );
  const groups = schemes.locator(".md-mdt-scheme-group");
  await expect(groups).toHaveCount(3);
  const groupTones = await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(groupTones).toEqual(["blue", "accent", "violet"]);
  const groupNames = await groups.locator(".md-mdt-group-name").allTextContents();
  expect(groupNames).toEqual(["幅度 A", "频率 f", "相位 φ"]);
  const groupCounts = await groups.locator(".md-mdt-group-count").allTextContents();
  expect(groupCounts).toEqual(["2 方式", "1 方式", "1 方式"]);
  const schemeRows = schemes.locator(".md-mdt-scheme");
  await expect(schemeRows).toHaveCount(SCHEMES.length);
  for (const [index, scheme] of SCHEMES.entries()) {
    const row = schemeRows.nth(index);
    await expect(row).toHaveAttribute("data-param", scheme.param);
    await expect(row.locator(".md-mdt-scheme-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-mdt-scheme-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mdt-scheme-name")).toHaveJSProperty(
      "textContent",
      `${scheme.code} ${scheme.label}`,
    );
    await expect(row.locator(".md-mdt-scheme-name b")).toHaveText(scheme.code);
    await expect(row.locator(".md-mdt-scheme-name span")).toHaveText(scheme.label);
    await expect(row.locator(".md-mdt-key-label")).toHaveText("关键参数");
    await expect(row.locator(".md-mdt-key-value")).toHaveText(scheme.key);
    await expect(row.locator(".md-mdt-field-label")).toHaveText("说明");
    await expect(row.locator(".md-mdt-field-value")).toHaveText(scheme.desc);
    const glyph = row.locator(".md-mdt-glyph");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    if (scheme.code === "DSB / SSB") {
      await expect(glyph).toHaveClass(/md-mdt-glyph--pair/);
      await expect(glyph.locator(".md-mdt-mini b")).toHaveText(["DSB", "SSB"]);
      await expect(glyph.locator(".md-mdt-spec")).toHaveCount(2);
    } else {
      await expect(glyph.locator(".md-mdt-wave")).toHaveCount(1);
    }
  }
  const firstParamPills = await schemeRows.locator(".md-mdt-param-pill").allTextContents();
  expect(firstParamPills).toEqual(["幅度 A", "幅度 A", "频率 f", "相位 φ"]);

  // 带宽与频谱：4 条公式 + 频谱布局示意 + 图例。
  const bw = page.locator(".md-mdt-bw-panel");
  await expect(bw.locator(".md-panel-head-title")).toHaveText(COPY.zh.bwTitle);
  await expect(bw.locator(".md-panel-head-meta")).toHaveText(COPY.zh.bwMeta);
  const legend = bw.locator(".md-mdt-bw-legend > span");
  await expect(legend).toHaveCount(4);
  await expect(bw.locator(".md-mdt-bw-legend > span").nth(0)).toContainText("载波");
  await expect(bw.locator(".md-mdt-bw-legend > span").nth(1)).toContainText("抑制载波");
  await expect(bw.locator(".md-mdt-bw-legend > span").nth(2)).toContainText("边带");
  await expect(bw.locator(".md-mdt-legend-note")).toHaveText(
    "频谱块只表达边带数量与相对位置，不按同一频率轴换算",
  );
  const bwRows = bw.locator(".md-mdt-bw-row");
  await expect(bwRows).toHaveCount(BANDWIDTH.length);
  const expectedSideCounts = [2, 1, 6, 2];
  const expectedCarriers = ["on", "off", "on", "on"];
  for (const [index, [mode, formula, kind, desc]] of BANDWIDTH.entries()) {
    const row = bwRows.nth(index);
    await expect(row).toHaveAttribute("data-kind", kind);
    await expect(row.locator(".md-mdt-bw-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-mdt-bw-mode")).toHaveText(mode);
    await expect(row.locator(".md-mdt-bw-formula")).toHaveText(formula);
    await expect(row.locator(".md-mdt-field-label")).toHaveText("说明");
    await expect(row.locator(".md-mdt-field-value")).toHaveText(desc);
    const spec = row.locator(".md-mdt-spec");
    await expect(spec).toHaveAttribute("data-kind", kind);
    await expect(spec).toHaveAttribute("aria-hidden", "true");
    await expect(spec.locator(".md-mdt-spec-sb")).toHaveCount(expectedSideCounts[index]);
    await expect(spec.locator(".md-mdt-spec-carrier")).toHaveAttribute(
      "data-state",
      expectedCarriers[index],
    );
  }

  // FM 四效应：2×2 卡 + 方向图 + 图注。
  const fm = page.locator(".md-mdt-fm-panel");
  await expect(fm.locator(".md-panel-head-title")).toHaveText(COPY.zh.fmTitle);
  await expect(fm.locator(".md-panel-head-meta")).toHaveText(COPY.zh.fmMeta);
  const fmCards = fm.locator(".md-mdt-fm-card");
  await expect(fmCards).toHaveCount(FM_EFFECTS.length);
  for (const [index, [name, note, text]] of FM_EFFECTS.entries()) {
    const card = fmCards.nth(index);
    await expect(card).toHaveAttribute("data-effect", String(index + 1));
    await expect(card.locator(".md-mdt-fm-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-mdt-fm-name")).toHaveText(name);
    await expect(card.locator(".md-mdt-fm-note")).toHaveText(note);
    await expect(card.locator(".md-mdt-fm-text")).toHaveJSProperty("textContent", text);
    await expect(card.locator(".md-mdt-fm-glyph")).toHaveAttribute("aria-hidden", "true");
  }
  await expect(fmCards.nth(0).locator(".md-mdt-fm-strong")).toHaveCount(1);
  await expect(fmCards.nth(0).locator(".md-mdt-fm-weak")).toHaveCount(1);
  await expect(fmCards.nth(1).locator(".md-mdt-fm-curve")).toHaveCount(1);
  await expect(fmCards.nth(1).locator(".md-mdt-fm-dash")).toHaveCount(1);
  await expect(fmCards.nth(2).locator(".md-mdt-fm-bar")).toHaveCount(3);
  await expect(fmCards.nth(3).locator(".md-mdt-fm-pre")).toHaveCount(1);
  await expect(fmCards.nth(3).locator(".md-mdt-fm-de")).toHaveCount(1);

  // 检波：4 行图标 + 方式 + 适用 + 原理。
  const demod = page.locator(".md-mdt-demod-panel");
  await expect(demod.locator(".md-panel-head-title")).toHaveText(COPY.zh.demodTitle);
  await expect(demod.locator(".md-panel-head-meta")).toHaveText(COPY.zh.demodMeta);
  const demodRows = demod.locator(".md-mdt-demod-row");
  await expect(demodRows).toHaveCount(DEMOD.length);
  for (const [index, [name, applies, glyph, desc]] of DEMOD.entries()) {
    const row = demodRows.nth(index);
    await expect(row).toHaveAttribute("data-demod", glyph);
    await expect(row.locator(".md-mdt-demod-name")).toHaveText(name);
    await expect(row.locator(".md-mdt-use")).toContainText("适用");
    await expect(row.locator(".md-mdt-use b")).toHaveText(applies);
    await expect(row.locator(".md-mdt-field-label")).toHaveText("原理");
    await expect(row.locator(".md-mdt-field-value")).toHaveText(desc);
    await expect(row.locator(".md-mdt-demod-ico")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mdt-demod-ico svg")).toHaveCount(1);
  }

  // 要点：4 行派生标签 + 原文。
  const tips = page.locator(".md-mdt-tips-panel");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(COPY.zh.tipsTitle);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.tipsMeta);
  const tipRows = tips.locator(".md-mdt-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  await expect(tipRows.locator(".md-mdt-tip-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(tipRows.locator(".md-mdt-tip-tag")).toHaveText(["取舍", "功率", "指数", "判读"]);
  await expect(tipRows.locator(".md-mdt-tip-text")).toHaveText([...TIPS]);
  await expect(tips.locator(".md-mdt-panel-foot")).toHaveText(
    "标签（取舍 / 功率 / 指数 / 判读）是呈现派生；正文逐字照录原文，顺序不变。",
  );
});

test("现代风调制理论：中文页尾外壳提供三题自测和四条相关主题", async ({ page }) => {
  await openMod(page);
  const section = (name: string) => page.locator("main .md-related section", {
    has: page.getByRole("heading", { level: 2, name, exact: true }),
  });
  const quiz = section("自测 3 题");
  const questions = quiz.locator(".md-quiz");
  await expect(questions).toHaveCount(3);
  await expect(questions.locator(".md-quiz-q")).toHaveText([/\S/, /\S/, /\S/]);
  await expect(quiz.locator(".md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
  const retry = quiz.getByRole("button", { name: "换一组", exact: true });
  await expect(retry).toBeVisible();

  // 随机抽题可能抽到多选，点击一次有判分提示，但不一定已计入完成数。
  const first = questions.first();
  await first.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await settleReveal(page);
  await first.getByRole("button").first().click();
  await expect(first.locator(".md-quiz-verdict")).toBeVisible();
  await retry.click();
  await expect(quiz.locator('.md-quiz[data-answered="false"]')).toHaveCount(3);

  const related = section("相关主题");
  await expect(related.getByRole("link")).toHaveCount(4);
  for (const [name, href] of [
    ["模拟模式", "/analog-modes"],
    ["数字通信原理", "/digital-comms"],
    ["公式速查", "/formulas"],
    ["接收机指标", "/receiver"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风调制理论：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMod(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-mdt-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-mdt-param-name")).toHaveText([...copy.params]);
    const uses = page.locator(".md-mdt-demod-row .md-mdt-use");
    await expect(uses).toHaveCount(4);
    await expect(uses).toContainText(Array(4).fill(copy.applicable));
    await expect(uses.locator("b")).toHaveText(["AM", "DSB / SSB", "FM", copy.digital]);
    if (locale === "zh") {
      await expect(page.locator(".md-mdt-scope")).toHaveText(COPY.zh.scope);
    } else {
      await expect(page.locator(".md-mdt-page")).not.toContainText(/\p{Script=Han}/u);
      const depth = page.locator(".md-mdt-depth-card .md-mdt-node-term");
      await expect(depth).toHaveText(COPY[locale].depthTerm);
      await expect(depth.locator("i")).toHaveCount(0);
    }
    await expect(page.locator(".md-mdt-demod-panel .md-panel-head-meta")).toHaveText(
      copy.demodMeta,
    );
    const foot = page.locator(".md-mdt-demod-panel .md-mdt-panel-foot");
    await expect(foot).toContainText(copy.demodReference);
    await expect(foot).not.toContainText("03");

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-mdt-scope"]
          .map((sel) => q(sel).getBoundingClientRect());
        const params = Array.from(document.querySelectorAll(".md-mdt-monitor .md-mdt-param"), (row) => {
          const name = row.querySelector(".md-mdt-param-name")!;
          const wave = row.querySelector(".md-mdt-param-wave .md-mdt-wave")!.getBoundingClientRect();
          const modes = row.querySelector(".md-mdt-param-modes")!;
          // 固定列宽时列框与波形仍有间距，越过列框的是文字本身。
          const text = document.createRange();
          text.selectNodeContents(name);
          const nameBox = text.getBoundingClientRect();
          text.selectNodeContents(modes);
          const modesBox = text.getBoundingClientRect();
          return {
            name: name.textContent,
            nameWidth: nameBox.width,
            modesWidth: modesBox.width,
            overflow: name.scrollWidth - name.clientWidth,
            waveWidth: wave.width,
            leftGap: wave.left - nameBox.right,
            rightGap: modesBox.left - wave.right,
          };
        });
        // 外层面板会裁剪溢出，整页没有横向滚动并不能排除徽标里的第二行被截断。
        const badges = Array.from(document.querySelectorAll(".md-mdt-use"), (el) => ({
          text: el.textContent,
          width: el.clientWidth,
          height: el.clientHeight,
          overflowX: el.scrollWidth - el.clientWidth,
          overflowY: el.scrollHeight - el.clientHeight,
        }));
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const labels = Array.from(
          document.querySelectorAll(
            ".md-mdt-scope, .md-mdt-param-name, .md-mdt-node-role, .md-mdt-node-text, .md-mdt-field-label, .md-mdt-field-value, .md-mdt-group-name, .md-mdt-group-note, .md-mdt-panel-foot, .md-mdt-tip-tag, .md-mdt-tip-text, .md-mdt-fm-note, .md-mdt-use, .md-mdt-bw-legend, .md-mdt-depth-scale",
          ),
          (el) => parseFloat(getComputedStyle(el).fontSize),
        );
        const field = cs(".md-mdt-field-value");
        return {
          headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
          fieldLeading: parseFloat(field.lineHeight) / parseFloat(field.fontSize),
          params,
          badges,
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          monitorDisplay: cs(".md-mdt-monitor").display,
          monitorWidth: Math.round(q(".md-mdt-monitor").getBoundingClientRect().width),
          chainCols: cs(".md-mdt-chain-grid").gridTemplateColumns.split(" ").length,
          arrowDisplay: cs(".md-mdt-arrow").display,
          schemeAreas: cs(".md-mdt-scheme").gridTemplateAreas,
          bwAreas: cs(".md-mdt-bw-row").gridTemplateAreas,
          fmCols: cs(".md-mdt-fm-grid").gridTemplateColumns.split(" ").length,
          demodAreas: cs(".md-mdt-demod-row").gridTemplateAreas,
          tipAreas: cs(".md-mdt-tip").gridTemplateAreas,
          panelMetaVisible,
          labelCount: labels.length,
          minLabelFont: Math.min(...labels),
          selectorCount: document.querySelectorAll(".md-mdt-page input, .md-mdt-page select, .md-mdt-page button").length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.fieldLeading, `${tag} 正文行高`).toBeCloseTo(width < 720 ? 1.6 : 1.7, 2);
      expect(layout.badges, `${tag} 检波适用徽标`).toHaveLength(4);
      for (const badge of layout.badges) {
        const label = `${tag} ${badge.text}`;
        expect(badge.width, `${label} 可见宽度`).toBeGreaterThan(0);
        expect(badge.height, `${label} 可见高度`).toBeGreaterThan(0);
        expect(badge.overflowX, `${label} 内部横向溢出`).toBeLessThanOrEqual(1);
        expect(badge.overflowY, `${label} 内部纵向溢出`).toBeLessThanOrEqual(1);
      }
      if (width >= 720) {
        expect(layout.params, `${tag} 监看参数`).toHaveLength(3);
        for (const param of layout.params) {
          const label = `${tag} ${param.name}`;
          expect(param.nameWidth, `${label} 参数名可见`).toBeGreaterThan(0);
          expect(param.modesWidth, `${label} 方式名可见`).toBeGreaterThan(0);
          expect(param.overflow, `${label} 参数列容纳文字`).toBeLessThanOrEqual(1);
          expect(param.waveWidth, `${label} 波形可见`).toBeGreaterThan(0);
          expect(param.leftGap, `${label} 参数名与波形不重叠`).toBeGreaterThanOrEqual(0);
          expect(param.rightGap, `${label} 方式名与波形不重叠`).toBeGreaterThanOrEqual(0);
        }
      }
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(300);
        expect(layout.chainCols, tag).toBe(5);
        expect(layout.arrowDisplay, tag).not.toBe("none");
        expect(layout.schemeAreas, tag).toContain('"no id key glyph text"');
        expect(layout.bwAreas, tag).toContain('"no id spec text"');
        expect(layout.fmCols, tag).toBe(2);
        expect(layout.demodAreas, tag).toContain('"no ico id text"');
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(360);
        expect(layout.chainCols, tag).toBe(5);
        expect(layout.arrowDisplay, tag).not.toBe("none");
        expect(layout.schemeAreas, tag).toContain('"no id key glyph"');
        expect(layout.bwAreas, tag).toContain('"no id spec"');
        expect(layout.fmCols, tag).toBe(2);
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.chainCols, tag).toBe(2);
        expect(layout.arrowDisplay, tag).toBe("none");
        expect(layout.schemeAreas, tag).toContain('"no id"');
        expect(layout.bwAreas, tag).toContain('"no id"');
        expect(layout.fmCols, tag).toBe(1);
        expect(layout.demodAreas, tag).toContain('"no ico id"');
        expect(layout.tipAreas, tag).toContain('"no tag"');
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-mdt-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 390, "es"],
] as const) {
  test(`现代风调制理论：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMod(page, { theme, locale });
    await revealAll(page);
    await settleFrames(page);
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

test("像素风调制理论：保留旧版六个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/modulation");
  await expect(page.getByRole("heading", { name: "调制理论" })).toBeVisible();
  await expect(page.locator(".md-mdt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("模拟调制方式对比");
  expect(mainText).toContain("带宽与调制指数");
  expect(mainText).toContain("FM 的四个关键效应");
  expect(mainText).toContain("解调（检波）方式");
  expect(mainText).toContain("要点");
  expect(mainText).toContain("载波 + 上下两个边带。100% 调制时载波占 2/3 功率");

  // 像素风只靠 KnowledgePage 挂载正文词典，直接重载也要能拿到外语译文。
  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("AM (modulación de amplitud)");
  await expect(page.locator(".md-mdt-page")).toHaveCount(0);
});
