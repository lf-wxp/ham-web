import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风数字信号处理基础（`/dsp`，S9 采样台 SAMPLING BENCH）。
 *
 * 覆盖：页头派生计数与采样监看（连续 / 采样 / 量化 + `fs > 2 · fmax` 闸）/ 四个站 10 概念 /
 * 5 条公式读数台与 13 格 bin / 信号与噪声柱 / 位数阶梯 / 5 窗主瓣格与旁瓣尺 + 取舍轴 /
 * 4 类滤波器两组的四格读数与示意 / 6 站 SDR 接收链与交叉引用 / 5 条要点 /
 * 中文页尾自测与相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版六块，只做冒烟。
 */

const CONCEPTS = [
  ["采样 Sampling", "按固定时间间隔把连续信号变成离散序列，间隔的倒数即采样率 fs。", "采样", "Sampling"],
  ["奈奎斯特定理", "无失真采样要求 fs > 2 · fmax（fmax 为信号最高频率），否则发生混叠。", "奈奎斯特定理", null],
  ["混叠 Aliasing", "高于 fs/2 的频率被折回低频，形成无法与真实信号区分的假信号；采样前必须加抗混叠低通。", "混叠", "Aliasing"],
  ["量化 Quantization", "把连续幅度离散为有限电平，位数 N 决定量化噪声与动态范围。", "量化", "Quantization"],
  ["FFT", "快速傅里叶变换，把时域样本转到频域，是频谱 / 瀑布图的核心。", "FFT", null],
  ["窗函数 Window", "对有限长样本加权以抑制频谱泄漏；窗越平滑旁瓣越低，但主瓣越宽。", "窗函数", "Window"],
  ["卷积 / 相关", "卷积描述系统对输入的响应；相关用于同步、测距与信噪比估计。", "卷积 / 相关", null],
  ["抽取 / 内插", "抽取降低采样率（须先抗混叠滤波），内插提高采样率（须后置平滑滤波）。", "抽取 / 内插", null],
  ["DDC / DUC", "数字下变频 / 上变频：混频到基带并抽取（DDC），或内插并混频到射频（DUC），是 SDR 的核心。", "DDC / DUC", null],
  ["AGC", "自动增益控制，用可变增益把信号幅度维持在 ADC 的有效动态范围内。", "AGC", null],
] as const;

const ROLES = ["动作", "条件", "风险", "动作", "变换", "处理", "运算", "重采样", "架构", "环路"] as const;

const STATIONS = [
  { no: "01", name: "离散化", en: "DISCRETIZE", note: "时间与幅度各切一刀", tone: "blue", count: 4 },
  { no: "02", name: "频域", en: "SPECTRUM", note: "FFT 把样本变成频谱，窗函数压住泄漏", tone: "accent", count: 2 },
  {
    no: "03",
    name: "运算",
    en: "OPERATIONS",
    note: "卷积 / 相关描述系统与同步，抽取 / 内插改变数据率",
    tone: "violet",
    count: 2,
  },
  { no: "04", name: "系统", en: "SYSTEM", note: "SDR 的变频与幅度控制", tone: "green", count: 2 },
] as const;

const FORMULAS = [
  ["采样定理", "fs > 2 · fmax", "否则混叠；工程上常取 2.5–5 倍并配抗混叠滤波器。", "guard", "NYQUIST", false],
  ["FFT 频率分辨率", "Δf = fs / N", "N 为 FFT 点数；点越多分辨率越高，但时间窗越长。", "bins", "BINS", false],
  ["量化信噪比", "SNR ≈ 6.02 · N + 1.76 dB", "满量程正弦的理论量化 SNR，N 为 ADC 位数。", "snr", "SNR", true],
  ["动态范围", "DR ≈ 6.02 · N + 1.76 dB", "可分辨的最大与最小信号之比，与位数直接相关。", "dr", "DR", true],
  ["过采样处理增益", "G = 10 · log₁₀(fs / (2B))", "过采样配合数字滤波带来的等效信噪比提升。", "gain", "GAIN", false],
] as const;

const BITS = [
  { name: "8 位", db: "≈ 50 dB", width: "width:51.0%" },
  { name: "12 位", db: "≈ 74 dB", width: "width:75.5%" },
  { name: "16 位", db: "≈ 98 dB", width: "width:100.0%" },
] as const;

const WINDOWS = [
  { key: "rect", name: "矩形窗", lobe: "最窄（约 1）", cells: 1, side: "-13 dB", left: "left:78.3%", desc: "约 -13 dB，旁瓣最高，适合瞬态或整周期信号。" },
  { key: "hann", name: "Hann", lobe: "约 2", cells: 2, side: "-31 dB", left: "left:48.3%", desc: "约 -31 dB，通用频谱分析首选。" },
  { key: "hamming", name: "Hamming", lobe: "约 2", cells: 2, side: "-43 dB", left: "left:28.3%", desc: "约 -43 dB，旁瓣进一步压低。" },
  { key: "blackman", name: "Blackman", lobe: "约 3", cells: 3, side: "-58 dB", left: "left:3.3%", desc: "约 -58 dB，适合大动态范围测量。" },
  { key: "flattop", name: "Flat-top", lobe: "很宽", cells: 4, side: "—", left: null, desc: "幅度读数最准，适合精确测幅。" },
] as const;

const FILTERS = [
  {
    kind: "linear",
    group: "general",
    code: "FIR",
    label: "有限冲激响应",
    tag: "线性相位",
    prop: "输出只依赖有限个历史输入",
    specs: [["相位", "可做严格线性"], ["稳定性", "天然稳定"], ["阶数", "高"], ["运算量", "大"]],
    desc: "可做严格线性相位（波形不畸变）、天然稳定；阶数高、运算量大。",
  },
  {
    kind: "nonlinear",
    group: "general",
    code: "IIR",
    label: "无限冲激响应",
    tag: "反馈",
    prop: "含反馈，输出也依赖历史输出",
    specs: [["相位", "非线性"], ["稳定性", "需注意"], ["阶数", "远低于 FIR"], ["效率", "较高"]],
    desc: "同指标下阶数远低于 FIR、效率高；相位非线性，需注意稳定性。",
  },
  {
    kind: "matched",
    group: "special",
    code: "",
    label: "匹配滤波器",
    tag: "最优前端",
    prop: "与已知符号波形做相关",
    specs: [["依据", "已知符号波形"], ["动作", "做相关"], ["最优", "高斯白噪声下 SNR 最大"], ["位置", "数字解调前端"]],
    desc: "加性高斯白噪声下输出信噪比最大，是数字解调的最优前端。",
  },
  {
    kind: "antialias",
    group: "special",
    code: "",
    label: "抗混叠 / 重建滤波",
    tag: "必备环节",
    prop: "采样前低通 / DAC 后低通",
    specs: [["位置", "采样前 · DAC 后"], ["手段", "低通"], ["抑制", "混叠与镜像"], ["环节", "ADC/DAC · DDC/DUC"]],
    desc: "抑制混叠与镜像，是 ADC/DAC 与 DDC/DUC 的必备环节。",
  },
] as const;

const FILTER_GROUPS = [
  { id: "general", name: "通用滤波器", en: "GENERAL", note: "按相位与阶数取舍" },
  { id: "special", name: "专用滤波器", en: "SPECIAL", note: "按任务选择" },
] as const;

const STEPS = [
  ["天线 → 低噪放大", "微弱射频信号先放大，尽量少引入噪声。", "RF · 模拟", []],
  ["混频 / 下变频", "把目标频段搬到中频或基带（模拟或数字）。", "RF → IF", []],
  ["ADC 采样", "满足奈奎斯特定理，位数决定动态范围。", "模 → 数", ["概念 01–04", "公式 01"]],
  ["DDC 数字下变频", "数字混频到基带 + 抽取，降低数据率。", "数字域", ["概念 03", "概念 08", "概念 09"]],
  ["数字滤波与解调", "用 FIR/IIR 选频，再做 AM / FM / SSB / 数字解调。", "数字域", ["滤波器 01–03"]],
  ["输出", "音频经 DAC 播放，或数据交上层协议处理。", "音频 · 数据", []],
] as const;

const TIPS = [
  "看不见的混叠：采样率不足时高频信号会「伪装」成低频，频谱与瀑布图上都是假象，采样前必须抗混叠滤波。",
  "位数即动态范围：8 位 ADC 理论动态范围约 50 dB、12 位约 74 dB、16 位约 98 dB——弱信号能否被看见取决于它。",
  "加窗是频谱分析的默认动作：不加窗（矩形窗）旁瓣高，会掩盖邻近的小信号。",
  "数字滤波比模拟滤波更灵活：可做到近乎理想的矩形系数与严格线性相位，这正是 SDR 的优势。",
  "抽取前不滤波 = 制造混叠：DDC 里降低采样率之前必须先低通。",
] as const;

const COPY = {
  zh: {
    title: "数字信号处理基础",
    suffix: "DSP FUNDAMENTALS",
    count: "10 概念 · 5 公式 · 5 窗 · 4 滤波器 · 6 链路 · 5 要点",
    subtitle: "采样 / 量化 / FFT / 滤波与 SDR 处理链",
    scope:
      "只做 DSP 原理速查：核心概念、采样与量化公式、窗函数、滤波器类型、典型 SDR 接收链与要点；不展开代码实现、器件选型或实测参数。",
    kicker: "MODES / DSP FUNDAMENTALS",
    monitorTitle: "采样监看 / SAMPLING",
    guardTitle: "不混叠的前提",
    scopeLabels: ["连续", "采样", "量化"],
    stationNames: ["离散化", "频域", "运算", "系统"],
    stationNotes: STATIONS.map((s) => s.note),
    firstTerm: "采样 Sampling",
    windowMeta: "5 窗 · 主瓣宽 × 最高旁瓣",
    filtersMeta: "4 类 · 2 通用 + 2 专用",
    chainMeta: "6 站 · 天线 → 输出",
    bitsNote:
      "8 位约 50 dB、12 位约 74 dB、16 位约 98 dB；柱长按约值等比示意，与量化信噪比、动态范围两个公式说的是同一件事。",
  },
  en: {
    title: "DSP Fundamentals",
    suffix: "DSP FUNDAMENTALS",
    count: "10 concepts · 5 formulas · 5 windows · 4 filters · 6 links · 5 notes",
    subtitle: "Sampling / quantization / FFT / filtering and the SDR chain",
    scope: null,
    kicker: "MODES / DSP FUNDAMENTALS",
    monitorTitle: "SAMPLING MONITOR",
    guardTitle: "No-alias condition",
    scopeLabels: ["Continuous", "Sampled", "Quantized"],
    stationNames: ["Discretization", "Frequency domain", "Operations", "System"],
    stationNotes: [
      "One cut in time, one in amplitude",
      "The FFT turns samples into a spectrum; a window holds leakage down",
      "Convolution and correlation describe systems and sync; decimation and interpolation change the data rate",
      "Frequency conversion and level control in an SDR",
    ],
    firstTerm: "Sampling",
    windowMeta: "5 windows · main lobe × highest sidelobe",
    filtersMeta: "4 types · 2 general + 2 special",
    chainMeta: "6 stages · antenna → output",
    bitsNote:
      "8 bits ≈ 50 dB, 12 bits ≈ 74 dB, 16 bits ≈ 98 dB. Bar lengths are proportional to the approximate values; they describe the same thing as the quantization SNR and dynamic range formulas.",
  },
  es: {
    title: "Fundamentos del DSP",
    suffix: "FUNDAMENTOS DE DSP",
    count: "10 conceptos · 5 fórmulas · 5 ventanas · 4 filtros · 6 eslabones · 5 notas",
    subtitle: "Muestreo / cuantificación / FFT / filtrado y la cadena SDR",
    scope: null,
    kicker: "MODOS / FUNDAMENTOS DE DSP",
    monitorTitle: "MONITOR DE MUESTREO",
    guardTitle: "Condición sin aliasing",
    scopeLabels: ["Continua", "Muestreada", "Cuantizada"],
    stationNames: ["Discretización", "Dominio de la frecuencia", "Operaciones", "Sistema"],
    stationNotes: [
      "Un corte en el tiempo y otro en la amplitud",
      "La FFT convierte muestras en espectro; la ventana contiene las fugas",
      "La convolución y la correlación describen sistemas y sincronía; la decimación y la interpolación cambian la tasa de datos",
      "Conversión de frecuencia y control de nivel en un SDR",
    ],
    firstTerm: "Muestreo",
    windowMeta: "5 ventanas · lóbulo principal × lóbulo lateral más alto",
    filtersMeta: "4 tipos · 2 generales + 2 especiales",
    chainMeta: "6 etapas · antena → salida",
    bitsNote:
      "8 bits ≈ 50 dB, 12 bits ≈ 74 dB, 16 bits ≈ 98 dB; la longitud de las barras es proporcional a los valores aproximados y describe lo mismo que las fórmulas de SNR de cuantificación y rango dinámico.",
  },
} as const;

const PANELS = [
  ".md-dsp-stations-panel",
  ".md-dsp-formulas-panel",
  ".md-dsp-windows-panel",
  ".md-dsp-filters-panel",
  ".md-dsp-chain-panel",
  ".md-dsp-tips-panel",
];

async function openDsp(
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
  await page.goto("/dsp");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-dsp-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-dsp-concept-term").first()).toContainText(COPY[locale].firstTerm);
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

test("现代风数字信号处理基础：页头、采样监看与四个站由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDsp(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "数字信号处理基础" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / DSP FUNDAMENTALS");
  await expect(page.locator(".md-dsp-title-en")).toHaveText("DSP FUNDAMENTALS");
  await expect(page.locator(".md-dsp-count")).toHaveText(
    "10 概念 · 5 公式 · 5 窗 · 4 滤波器 · 6 链路 · 5 要点",
  );
  await expect(page.locator(".md-dsp-count i")).toHaveText(["·", "·", "·", "·", "·"]);
  await expect(page.locator(".md-dsp-count i").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-lede")).toHaveText("采样 / 量化 / FFT / 滤波与 SDR 处理链");
  await expect(page.locator(".md-dsp-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-dsp-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 采样监看：连续 / 采样 / 量化三条迹线 + 奈奎斯特闸。
  const monitor = page.locator(".md-dsp-monitor");
  await expect(monitor.locator(".md-dsp-monitor-head span")).toHaveText([
    "采样监看 / SAMPLING",
    "t · A · f",
  ]);
  const rows = monitor.locator(".md-dsp-scope-row");
  await expect(rows).toHaveCount(3);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-trace")))).toEqual([
    "continuous",
    "sampled",
    "quantized",
  ]);
  await expect(monitor.locator(".md-dsp-scope-label")).toHaveText(["连续", "采样", "量化"]);
  await expect(monitor.locator(".md-dsp-trace")).toHaveCount(3);
  await expect(monitor.locator(".md-dsp-trace").first()).toHaveAttribute("aria-hidden", "true");
  await expect(rows.nth(0).locator(".md-dsp-trace-line")).toHaveCount(1);
  await expect(rows.nth(1).locator(".md-dsp-trace-ghost")).toHaveCount(1);
  await expect(rows.nth(1).locator(".md-dsp-trace-stem")).toHaveCount(11);
  await expect(rows.nth(1).locator(".md-dsp-trace-dot")).toHaveCount(11);
  await expect(rows.nth(2).locator(".md-dsp-trace-step")).toHaveCount(1);
  await expect(monitor.locator(".md-dsp-guard-head span")).toHaveText([
    "不混叠的前提",
    "fs > 2 · fmax",
  ]);
  await expect(monitor.locator(".md-dsp-guard-track")).toHaveAttribute("aria-hidden", "true");
  await expect(monitor.locator(".md-dsp-guard-label")).toHaveText(["0", "2·fmax", "fs"]);
  await expect(monitor.locator(".md-dsp-guard-band")).toHaveCount(1);
  await expect(monitor.locator(".md-dsp-guard-mark")).toHaveCount(1);

  // 四个站：4 / 2 / 2 / 2 分组，十条概念各出现一次。
  const stationsPanel = page.locator(".md-dsp-stations-panel");
  const stationsTitle = stationsPanel.locator(".md-panel-head-title");
  await expect(stationsTitle).toHaveText("DSP 的四个站 / FOUR STATIONS");
  await expect(stationsTitle).toHaveJSProperty("tagName", "H2");
  expect(await stationsTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(stationsPanel.locator(".md-panel-head-meta")).toHaveText("10 概念");
  const stationEls = stationsPanel.locator(".md-dsp-station");
  await expect(stationEls).toHaveCount(STATIONS.length);
  expect(await stationEls.evaluateAll((els) => els.map((el) => el.getAttribute("data-station")))).toEqual([
    "01",
    "02",
    "03",
    "04",
  ]);
  expect(await stationEls.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "accent",
    "violet",
    "green",
  ]);
  for (const [index, station] of STATIONS.entries()) {
    const block = stationEls.nth(index);
    await expect(block).toHaveAttribute("aria-label", station.name);
    await expect(block.locator(".md-dsp-station-no")).toHaveText(station.no);
    await expect(block.locator(".md-dsp-station-name")).toContainText(station.name);
    await expect(block.locator(".md-dsp-station-name i")).toHaveText(station.en);
    await expect(block.locator(".md-dsp-station-note")).toHaveText(station.note);
    await expect(block.locator(".md-dsp-station-count")).toHaveText(`${station.count} 概念`);
    await expect(block.locator(".md-dsp-concept")).toHaveCount(station.count);
  }
  const cards = stationsPanel.locator(".md-dsp-concept");
  await expect(cards).toHaveCount(CONCEPTS.length);
  // ModernTermName 的空格约 4px，后缀只补 2px 才对上设计板的 6px 间隔。
  await expect(page.locator(".md-dsp-concept-term i").first()).toHaveCSS("margin-left", "2px");
  for (const [index, [term, text, head, tail]] of CONCEPTS.entries()) {
    const card = cards.nth(index);
    await expect(card.locator(".md-dsp-concept-no")).toHaveText(`0${index + 1}`.slice(-2));
    const prefix = `概念 ${String(index + 1).padStart(2, "0")}`;
    await expect(card.getByRole("heading")).toHaveAccessibleName(`${prefix} ${term}`);
    await expect(card.locator(".md-dsp-role")).toHaveText(ROLES[index]);
    await expect(card.locator(".md-dsp-concept-text")).toHaveText(text);
    if (tail) {
      await expect(card.locator(".md-dsp-concept-term i")).toHaveText(tail);
      expect(
        await card
          .locator(".md-dsp-concept-term")
          .evaluate((el) => el.textContent?.replace(/\s+/g, " ").trim()),
      ).toBe(`${prefix} ${head} ${tail}`);
    } else {
      await expect(card.locator(".md-dsp-concept-term")).toHaveText(`${prefix} ${term}`);
      await expect(card.locator(".md-dsp-concept-term i")).toHaveCount(0);
    }
  }
  await expect(stationsPanel.locator(".md-dsp-panel-foot")).toHaveCount(0);
});

test("现代风数字信号处理基础：公式读数台、位数阶梯、窗与滤波器逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDsp(page);

  // 公式读数台：5 条公式，SNR / DR 标「同式」，行下接位数阶梯。
  const formulas = page.locator(".md-dsp-formulas-panel");
  await expect(formulas.locator(".md-panel-head-title")).toHaveText("采样与量化 / SAMPLING & BITS");
  await expect(formulas.locator(".md-panel-head-meta")).toHaveText("5 条公式");
  const formulaRows = formulas.locator(".md-dsp-formula");
  await expect(formulaRows).toHaveCount(FORMULAS.length);
  for (const [index, [name, formula, desc, viz, tag, same]] of FORMULAS.entries()) {
    const row = formulaRows.nth(index);
    await expect(row).toHaveAttribute("data-viz", viz);
    await expect(row.locator(".md-dsp-formula-no")).toHaveText(`0${index + 1}`);
    await expect(row.getByRole("heading")).toHaveAccessibleName(
      `公式 0${index + 1} ${name}${same ? " 同式" : ""}`,
    );
    await expect(row.locator(".md-dsp-formula-name")).toContainText(name);
    await expect(row.locator(".md-dsp-formula-exp")).toHaveText(formula);
    await expect(row.locator(".md-dsp-field-label")).toHaveText("说明");
    await expect(row.locator(".md-dsp-field-value")).toHaveText(desc);
    await expect(row.locator(".md-dsp-same")).toHaveCount(same ? 1 : 0);
    if (same) {
      await expect(row.locator(".md-dsp-same")).toHaveText("同式");
    }
    const glyph = row.locator(".md-dsp-viz");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph.locator(".md-dsp-viz-tag")).toHaveText(tag);
  }
  await expect(formulaRows.nth(0).locator(".md-dsp-mini-track")).toHaveCount(1);
  await expect(formulaRows.nth(0).locator(".md-dsp-mini-band")).toHaveCount(1);
  await expect(formulaRows.nth(0).locator(".md-dsp-mini-mark")).toHaveCount(1);
  await expect(formulaRows.nth(1).locator(".md-dsp-bins i")).toHaveCount(13);
  await expect(formulaRows.nth(1).locator('.md-dsp-bins i[data-on="1"]')).toHaveCount(5);
  await expect(formulaRows.nth(1).locator(".md-dsp-bins-bracket")).toHaveCount(1);
  await expect(formulaRows.nth(2).locator(".md-dsp-col b")).toHaveText(["信号", "噪声"]);
  await expect(formulaRows.nth(3).locator(".md-dsp-col b")).toHaveText(["最大", "最小"]);
  await expect(formulaRows.nth(4).locator(".md-dsp-gain-span")).toHaveCount(1);
  await expect(formulaRows.nth(4).locator(".md-dsp-gain-band")).toHaveCount(1);

  // 位数阶梯：读数照录要点 02，柱长按约值等比。
  const bits = formulas.locator(".md-dsp-bits");
  await expect(bits.locator(".md-dsp-bits-title")).toHaveText("位数阶梯 / BITS");
  await expect(bits.locator(".md-dsp-bits-head .md-mono")).toHaveText("8 · 12 · 16");
  const bitRows = bits.locator(".md-dsp-bit");
  await expect(bitRows).toHaveCount(BITS.length);
  for (const [index, item] of BITS.entries()) {
    const row = bitRows.nth(index);
    await expect(row.locator(".md-dsp-bit-name")).toHaveText(item.name);
    await expect(row.locator(".md-dsp-bit-db")).toHaveText(item.db);
    await expect(row.locator(".md-dsp-bit-track i")).toHaveAttribute("style", item.width);
  }
  await expect(bits.locator(".md-dsp-bits-note")).toHaveText(COPY.zh.bitsNote);
  await expect(formulas.locator(".md-dsp-panel-foot")).toHaveText(
    "小图只表达方向与关系（阈值、bin 疏密、满量程与噪声 / 最小值、fs 与 2B 的宽窄），不是实测曲线。",
  );

  // 窗函数：主瓣宽 × 最高旁瓣双轴，Flat-top 原文未给旁瓣值，留 —。
  const windows = page.locator(".md-dsp-windows-panel");
  await expect(windows.locator(".md-panel-head-title")).toHaveText("窗函数 / WINDOWS");
  await expect(windows.locator(".md-panel-head-meta")).toHaveText("5 窗 · 主瓣宽 × 最高旁瓣");
  await expect(windows.locator(".md-dsp-window-legend > span").first()).toHaveText("主瓣宽");
  await expect(windows.locator(".md-dsp-window-legend")).toContainText("最高旁瓣（−60 → 0 dB）");
  await expect(windows.locator(".md-dsp-window-legend")).toContainText("窗形示意");
  await expect(windows.locator(".md-dsp-legend-note")).toHaveText(
    "Flat-top 的最高旁瓣未标注，以 — 表示。",
  );
  const windowRows = windows.locator(".md-dsp-window");
  await expect(windowRows).toHaveCount(WINDOWS.length);
  for (const [index, item] of WINDOWS.entries()) {
    const row = windowRows.nth(index);
    await expect(row).toHaveAttribute("data-window", item.key);
    await expect(row.locator(".md-dsp-window-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-dsp-window-name")).toHaveText(item.name);
    await expect(row.locator(".md-dsp-lobe-head .md-dsp-field-label")).toHaveText("主瓣宽");
    await expect(row.locator(".md-dsp-lobe-value")).toHaveText(item.lobe);
    await expect(row.locator(".md-dsp-lobe-cells i")).toHaveCount(4);
    await expect(row.locator('.md-dsp-lobe-cells i[data-on="1"]')).toHaveCount(item.cells);
    await expect(row.locator(".md-dsp-side-head .md-dsp-field-label")).toHaveText("最高旁瓣");
    await expect(row.locator(".md-dsp-window-text .md-dsp-field-label")).toHaveText("旁瓣 / 适用");
    await expect(row.locator(".md-dsp-window-text .md-dsp-field-value")).toHaveText(item.desc);
    await expect(row.locator(".md-dsp-side-value")).toHaveText(item.side);
    await expect(row.locator(".md-dsp-window-shape")).toHaveAttribute("aria-hidden", "true");
    if (item.left) {
      await expect(row.locator(".md-dsp-side-meter")).not.toHaveAttribute("data-empty", "1");
      await expect(row.locator(".md-dsp-side-meter i")).toHaveAttribute("style", item.left);
    } else {
      await expect(row.locator(".md-dsp-side-meter")).toHaveAttribute("data-empty", "1");
      await expect(row.locator(".md-dsp-side-value")).toHaveAttribute("data-empty", "1");
    }
    if (item.key === "rect") {
      await expect(row.locator(".md-dsp-window-shape polyline")).toHaveCount(0);
      await expect(row.locator(".md-dsp-window-shape path")).toHaveCount(1);
    } else {
      await expect(row.locator(".md-dsp-window-shape polyline")).toHaveCount(1);
      await expect(row.locator(".md-dsp-window-shape path")).toHaveCount(1);
    }
  }
  await expect(windowRows.nth(4).locator('.md-dsp-lobe-cells i[data-open="1"]')).toHaveCount(1);
  await expect(windows.locator(".md-dsp-side-scale").first().locator("span")).toHaveText([
    "−60",
    "−40",
    "−20",
    "0",
  ]);
  await expect(windows.locator(".md-dsp-tradeoff-ends span")).toHaveText([
    "旁瓣低 · 弱信号不被掩盖",
    "主瓣窄 · 邻近信号分得开",
  ]);
  await expect(windows.locator(".md-dsp-tradeoff-note")).toHaveText(
    "选窗就是在这两端之间取舍：窗越平滑旁瓣越低，但主瓣越宽。",
  );
  await expect(windows.locator(".md-dsp-panel-foot")).toHaveText(
    "主瓣格数与旁瓣刻度表示约值，窗形不是窗函数的精确曲线。",
  );

  // 滤波器：2 通用 + 2 专用，四格读数是原文的取值重排。
  const filters = page.locator(".md-dsp-filters-panel");
  await expect(filters.locator(".md-panel-head-title")).toHaveText("滤波器 / FILTERS");
  await expect(filters.locator(".md-panel-head-meta")).toHaveText("4 类 · 2 通用 + 2 专用");
  const groups = filters.locator(".md-dsp-filter-group");
  await expect(groups).toHaveCount(2);
  for (const [index, group] of FILTER_GROUPS.entries()) {
    const block = groups.nth(index);
    await expect(block).toHaveAttribute("data-group", group.id);
    await expect(block.locator(".md-dsp-filter-group-name")).toHaveText(group.name);
    await expect(block.locator(".md-dsp-filter-group-en")).toHaveText(group.en);
    await expect(block.locator(".md-dsp-filter-group-note")).toHaveText(group.note);
    await expect(block.locator(".md-dsp-filter")).toHaveCount(2);
  }
  const filterCards = filters.locator(".md-dsp-filter");
  await expect(filterCards).toHaveCount(FILTERS.length);
  for (const [index, item] of FILTERS.entries()) {
    const card = filterCards.nth(index);
    await expect(card).toHaveAttribute("data-kind", item.kind);
    await expect(card.locator(".md-dsp-filter-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-dsp-filter-tag")).toHaveText(item.tag);
    const prefix = `滤波器 0${index + 1}`;
    await expect(card.getByRole("heading")).toHaveAccessibleName(
      [prefix, item.code, item.label].filter(Boolean).join(" "),
    );
    if (item.code) {
      await expect(card.locator(".md-dsp-filter-name i")).toHaveText(item.label);
      expect(
        await card
          .locator(".md-dsp-filter-name")
          .evaluate((el) => el.textContent?.replace(/\s+/g, " ").trim()),
      ).toBe(`${prefix} ${item.code} ${item.label}`);
    } else {
      await expect(card.locator(".md-dsp-filter-name")).toHaveText(`${prefix} ${item.label}`);
      await expect(card.locator(".md-dsp-filter-name i")).toHaveCount(0);
    }
    await expect(card.locator(".md-dsp-filter-figure svg")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dsp-figure-cap")).toHaveText("示意");
    await expect(card.locator(".md-dsp-filter-prop .md-dsp-field-label")).toHaveText("特点");
    await expect(card.locator(".md-dsp-filter-prop .md-dsp-field-value")).toHaveText(item.prop);
    const specs = card.locator(".md-dsp-specs > div");
    await expect(specs).toHaveCount(4);
    for (const [specIndex, [label, value]] of item.specs.entries()) {
      await expect(specs.nth(specIndex).locator("dt")).toHaveText(label);
      await expect(specs.nth(specIndex).locator("dd")).toHaveText(value);
    }
    await expect(card.locator(".md-dsp-filter-desc .md-dsp-field-label")).toHaveText("说明");
    await expect(card.locator(".md-dsp-filter-desc .md-dsp-field-value")).toHaveText(item.desc);
  }
  await expect(filters.locator(".md-dsp-panel-foot")).toHaveText(
    "相位、相关峰和低通示意图只表示变化趋势，不是实测响应。",
  );
});

test("现代风数字信号处理基础：接收链与要点逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDsp(page);

  // 典型 SDR 接收链：6 站 + 5 个箭头 + 交叉引用。
  const chain = page.locator(".md-dsp-chain-panel");
  await expect(chain.locator(".md-panel-head-title")).toHaveText(
    "典型 SDR 接收链 / RECEIVE CHAIN",
  );
  await expect(chain.locator(".md-panel-head-meta")).toHaveText("6 站 · 天线 → 输出");
  const stages = chain.locator(".md-dsp-stage");
  await expect(stages).toHaveCount(STEPS.length);
  await expect(chain.locator(".md-dsp-flow")).toHaveCount(5);
  await expect(chain.locator(".md-dsp-flow").first()).toHaveAttribute("aria-hidden", "true");
  for (const [index, [name, desc, domain, refs]] of STEPS.entries()) {
    const stage = stages.nth(index);
    await expect(stage).toHaveAttribute("data-stage", `${index + 1}`);
    await expect(stage).toHaveAttribute("data-refs", refs.length ? "1" : "0");
    await expect(stage.locator(".md-dsp-stage-no")).toHaveText(`0${index + 1}`);
    await expect(stage.locator(".md-dsp-stage-no")).toHaveAttribute("aria-hidden", "true");
    await expect(stage.locator(".md-dsp-domain")).toHaveText(domain);
    await expect(stage.locator(".md-dsp-stage-figure svg")).toHaveAttribute("aria-hidden", "true");
    await expect(stage.locator(".md-dsp-stage-name")).toHaveText(name);
    await expect(stage.locator(".md-dsp-stage-text")).toHaveText(desc);
    await expect(stage.locator(".md-dsp-refs span")).toHaveText([...refs]);
  }
  await expect(stages.nth(0).locator("polyline")).toHaveCount(2);
  await expect(stages.nth(1).locator(".md-dsp-stage-band")).toHaveCount(4);
  await expect(stages.nth(2).locator(".md-dsp-stage-stem")).toHaveCount(12);
  await expect(stages.nth(3).locator(".md-dsp-stage-stem")).toHaveCount(14);
  await expect(stages.nth(3).locator('.md-dsp-stage-stem[data-tone="keep"]')).toHaveCount(4);
  await expect(stages.nth(4).locator(".md-dsp-stage-mask")).toHaveCount(1);
  await expect(stages.nth(4).locator(".md-dsp-stage-bits")).toHaveCount(1);
  await expect(stages.nth(5).locator("polyline")).toHaveCount(1);
  await expect(chain.locator(".md-dsp-chain-legend-item")).toHaveText(
    "RF → IF → 数字域 → 音频 / 数据",
  );
  await expect(chain.locator(".md-dsp-chain-legend-note")).toHaveText(
    "交叉引用指向本页的概念、公式与滤波器。",
  );
  await expect(chain.locator(".md-dsp-panel-foot")).toHaveText(
    "六站的迹线只表示信号形态怎么变（放大、搬移、抽样、降率、选频、输出），不是实测波形；步骤编号表示先后顺序，不是器件之间的依赖。",
  );

  // 要点：5 行序号 + 派生标签 + 原文。
  const tips = page.locator(".md-dsp-tips-panel");
  await expect(tips.locator(".md-panel-head-title")).toHaveText("要点 / KEY POINTS");
  await expect(tips.locator(".md-panel-head-meta")).toHaveText("5 条");
  const tipRows = tips.locator(".md-dsp-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  await expect(tipRows.locator(".md-dsp-tip-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(tipRows.locator(".md-dsp-tip-tag")).toHaveText([
    "混叠",
    "量化位数",
    "加窗",
    "数字滤波",
    "抽取",
  ]);
  await expect(tipRows.locator(".md-dsp-tip-text")).toHaveText([...TIPS]);
  await expect(tips.locator(".md-dsp-panel-foot")).toHaveCount(0);
});

test("现代风数字信号处理基础：中文页尾外壳提供三题自测和四条相关主题", async ({ page }) => {
  await openDsp(page);
  const section = (name: string) =>
    page.locator("main .md-related section", {
      has: page.getByRole("heading", { level: 2, name, exact: true }),
    });
  const quiz = section("自测 3 题");
  const questions = quiz.locator(".md-quiz");
  await expect(questions).toHaveCount(3);
  await expect(questions.locator(".md-quiz-q")).toHaveText([/\S/, /\S/, /\S/]);
  await expect(quiz.locator(".md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
  const retry = quiz.getByRole("button", { name: "换一组", exact: true });
  await expect(retry).toBeVisible();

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
    ["SDR 软件定义无线电", "/sdr"],
    ["SDR 瀑布图", "/sdr-waterfall"],
    ["接收机指标", "/receiver"],
    ["数字通信原理", "/digital-comms"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

// 整页不滚动并不代表卡片内部没有越界或断字。按实际字形、柱子和刻度位置验收。
function measureDspDetails() {
  const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
  const labels = all(".md-dsp-count > span, .md-dsp-bit-name, .md-dsp-scope-label")
    .filter((el) => el.offsetWidth > 0);
  const broken = labels.filter((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = new Set(Array.from(range.getClientRects(), (r) => Math.round(r.top)));
    return lines.size !== 1 || el.scrollWidth > el.clientWidth + 1;
  }).map((el) => el.textContent);
  const specs = all(".md-dsp-specs dt, .md-dsp-specs dd");
  for (const el of specs) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      for (const match of (text.textContent ?? "").matchAll(/\p{Script=Latin}+/gu)) {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        if (range.getClientRects().length > 1) broken.push(match[0]);
      }
    }
  }
  const bars = all(".md-dsp-col i, .md-dsp-col b, .md-dsp-viz-tag");
  const overshoot = bars.map((el) => {
    const frame = el.closest(".md-dsp-viz")!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return Math.max(frame.top - box.top, box.bottom - frame.bottom, frame.left - box.left, box.right - frame.right);
  });
  const offsets = all(".md-dsp-side").flatMap((row) => {
    const track = row.querySelector(".md-dsp-side-meter")!;
    const meter = track.getBoundingClientRect();
    const step = parseFloat(getComputedStyle(track).backgroundSize) / 100;
    return Array.from(row.querySelectorAll(".md-dsp-side-scale span"), (span, i) => {
      const box = span.getBoundingClientRect();
      const center = box.left + box.width / 2 - meter.left;
      const tick = track.hasAttribute("data-empty") ? i / 3 : step * i;
      return Math.max(Math.abs(center - meter.width * i / 3), Math.abs(center - meter.width * tick));
    });
  });
  const traces = all(".md-dsp-scope-view").map((el) => el.getBoundingClientRect().left);
  return {
    labels: labels.length, specs: specs.length, broken,
    bars: bars.length, overshoot: Math.max(...overshoot),
    ticks: offsets.length, offset: Math.max(...offsets),
    traceSpread: Math.max(...traces) - Math.min(...traces),
  };
}

test("现代风数字信号处理基础：内部排版检测能识别断字、越界与刻度偏移", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await openDsp(page, { locale: "es" });
  const css = await page.addStyleTag({ content: `
    .md-dsp-scope-label, .md-dsp-specs dd { width: 24px; overflow-wrap: anywhere; }
    .md-dsp-cols { height: 34px; }
    .md-dsp-side-meter { background-size: 25% 100%; }
  ` });
  const bad = await page.evaluate(measureDspDetails);
  expect(bad.broken).toContain("Muestreada");
  expect(bad.broken).toContain("Estable");
  expect(bad.overshoot).toBeGreaterThan(1);
  expect(bad.offset).toBeGreaterThan(1);
  await css.evaluate((el) => el.remove());
  const good = await page.evaluate(measureDspDetails);
  expect(good.broken).toEqual([]);
  expect(good.overshoot).toBeLessThanOrEqual(1);
  expect(good.offset).toBeLessThanOrEqual(1);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风数字信号处理基础：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDsp(page, { locale });
    const copy = COPY[locale];
    const paths = page.locator(".md-dsp-filter-glyph path");
    await expect(paths).toHaveCount(9);
    const clipped = await paths.evaluateAll((els) => els.filter((el) => {
      const path = el as SVGPathElement;
      const box = path.getBoundingClientRect();
      const frame = path.ownerSVGElement!.getBoundingClientRect();
      const stroke = parseFloat(getComputedStyle(path).strokeWidth) / 2;
      return box.top - stroke < frame.top || box.bottom + stroke > frame.bottom ||
        box.left - stroke < frame.left || box.right + stroke > frame.right;
    }).map((el) => el.getAttribute("d")));
    expect(clipped).toEqual([]);
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-dsp-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-dsp-monitor-head span").first()).toHaveText(copy.monitorTitle);
    await expect(page.locator(".md-dsp-guard-head span").first()).toHaveText(copy.guardTitle);
    await expect(page.locator(".md-dsp-scope-label")).toHaveText([...copy.scopeLabels]);
    await expect(page.locator(".md-dsp-station-name")).toHaveText(
      STATIONS.map((station, index) => `${copy.stationNames[index]} ${station.en}`),
    );
    await expect(page.locator(".md-dsp-station-note")).toHaveText([...copy.stationNotes]);
    await expect(page.locator(".md-dsp-windows-panel .md-panel-head-meta")).toHaveText(copy.windowMeta);
    await expect(page.locator(".md-dsp-filters-panel .md-panel-head-meta")).toHaveText(copy.filtersMeta);
    await expect(page.locator(".md-dsp-chain-panel .md-panel-head-meta")).toHaveText(copy.chainMeta);
    await expect(page.locator(".md-dsp-bits-note")).toHaveText(copy.bitsNote);
    await expect(page.locator(".md-dsp-bit-name")).toHaveText(
      BITS.map((item) => (locale === "zh" ? item.name : item.name.replace(" 位", " bits"))),
    );
    await expect(page.locator(".md-dsp-count > span")).toHaveText(
      copy.count.split(" · ").map((text, i) => i === 5 ? text : `${text} ·`),
    );
    const guides = page.locator(".md-dsp-window-legend, .md-dsp-panel-foot");
    await expect(guides).toHaveCount(5);
    expect((await guides.allTextContents()).join(" ")).not.toMatch(/原文|\b(source|fuente)\b/i);
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    expect(await page.locator(".md-dsp-page").innerText()).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增事实|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos/i,
    );
    if (locale === "es") {
      const specs = page.locator(".md-dsp-specs > div");
      await expect(specs.filter({ hasText: "Orden" }).first().locator("dd")).toHaveText("Alto");
      await expect(specs.filter({ hasText: "Eficiencia" }).locator("dd")).toHaveText("Relativamente alta");
    }
    if (locale === "en") {
      await expect(
        page.locator(".md-dsp-specs > div").filter({ hasText: "Efficiency" }).locator("dd"),
      ).toHaveText("Relatively high");
    }
    if (locale === "zh") {
      await expect(page.locator(".md-dsp-scope")).toHaveText(COPY.zh.scope);
    } else {
      await expect(page.locator(".md-dsp-page")).not.toContainText(/\p{Script=Han}/u);
      const concept = locale === "en" ? "Concept" : "Concepto";
      await expect(page.locator(".md-dsp-refs span").first()).toHaveText(`${concept}s 01–04`);
      await expect(page.locator(".md-dsp-concept-term").first()).toHaveAccessibleName(
        `${concept} 01 ${copy.firstTerm}`,
      );
      await expect(page.locator(".md-dsp-concept-term i")).toHaveCount(0);
      await expect(page.locator(".md-dsp-filter-name i")).toHaveCount(2);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-dsp-scope"].map(
          (sel) => q(sel).getBoundingClientRect(),
        );
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const labels: number[] = [];
        for (const el of Array.from(document.querySelectorAll(".md-dsp-page *"))) {
          const own = Array.from(el.childNodes)
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent ?? "")
            .join("");
          if (!/[\u4e00-\u9fff]/.test(own)) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          labels.push(parseFloat(style.fontSize));
        }
        const station = q(".md-dsp-station");
        const stationRail = cs(".md-dsp-station-rail");
        const monitor = q(".md-dsp-monitor");
        const monitorStyle = getComputedStyle(monitor);
        const monitorRect = monitor.getBoundingClientRect();
        return {
          headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideAlign: cs(".md-dsp-head-side").alignItems,
          headSideDir: cs(".md-dsp-head-side").flexDirection,
          headSideWidth: Math.round(q(".md-dsp-head-side").getBoundingClientRect().width),
          scopeSize: cs(".md-dsp-scope").fontSize,
          countGap: cs(".md-dsp-count").columnGap,
          fieldSize: cs(".md-dsp-field-value").fontSize,
          tipSize: cs(".md-dsp-tip-text").fontSize,
          monitorDisplay: monitorStyle.display,
          monitorWidth: Math.round(monitorRect.width),
          stationCols: getComputedStyle(station).gridTemplateColumns.split(" ").length,
          stationRailDir: stationRail.flexDirection,
          stationRailBorderRight: stationRail.borderRightWidth,
          stationRailBorderBottom: stationRail.borderBottomWidth,
          conceptsCols: cs(".md-dsp-concepts").gridTemplateColumns.split(" ").length,
          formulaAreas: cs(".md-dsp-formula").gridTemplateAreas,
          windowAreas: cs(".md-dsp-window").gridTemplateAreas,
          filterCols: cs(".md-dsp-filter-grid").gridTemplateColumns.split(" ").length,
          chainCols: cs(".md-dsp-chain").gridTemplateColumns.split(" ").length,
          flowDisplay: cs(".md-dsp-flow").display,
          tipAreas: cs(".md-dsp-tip").gridTemplateAreas,
          panelMetaVisible,
          minLabelFont: labels.length ? Math.min(...labels) : 0,
          labelCount: labels.length,
          selectorCount: document.querySelectorAll(
            ".md-dsp-page input, .md-dsp-page select, .md-dsp-page button, .md-dsp-page textarea",
          ).length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      const details = await page.evaluate(measureDspDetails);
      expect(details.labels, tag).toBe(width < 480 ? 9 : 12);
      expect(details.specs, tag).toBe(32);
      expect(details.broken, `${tag} 标签或规格断字`).toEqual([]);
      expect(details.traceSpread, `${tag} 三条迹线左端对齐`).toBeLessThanOrEqual(1);
      expect(details.bars, tag).toBe(13);
      expect(details.overshoot, `${tag} 公式图框越界`).toBeLessThanOrEqual(1);
      expect(details.ticks, tag).toBe(20);
      expect(details.offset, `${tag} 旁瓣尺标注与三等分刻度偏移`).toBeLessThanOrEqual(1);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe(width < 720 ? "12px" : "13px");
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.fieldSize, `${tag} 说明文字字号`).toBe("13px");
      expect(layout.tipSize, `${tag} 要点正文字号`).toBe(width < 720 ? "12.5px" : "13px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideAlign, tag).toBe("flex-end");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(308);
        expect(layout.stationCols, tag).toBe(2);
        expect(layout.stationRailDir, tag).toBe("column");
        expect(layout.stationRailBorderRight, tag).not.toBe("0px");
        expect(layout.conceptsCols, tag).toBe(2);
        expect(layout.formulaAreas, tag).toContain('"no id viz text"');
        expect(layout.windowAreas, tag).toContain('"no id lobe side text"');
        expect(layout.filterCols, tag).toBe(2);
        expect(layout.chainCols, tag).toBe(11);
        expect(layout.flowDisplay, tag).not.toBe("none");
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, `${tag} 采样监看铺满页头`).toBe(layout.headSideWidth);
        expect(layout.stationCols, tag).toBe(1);
        expect(layout.stationRailDir, tag).toBe("row");
        expect(layout.stationRailBorderRight, tag).toBe("0px");
        expect(layout.stationRailBorderBottom, tag).not.toBe("0px");
        expect(layout.conceptsCols, tag).toBe(2);
        expect(layout.formulaAreas, tag).toContain('"no id text"');
        expect(layout.formulaAreas, tag).toContain('"no viz viz"');
        expect(layout.windowAreas, tag).toContain('"no id lobe side"');
        expect(layout.windowAreas, tag).toContain('"no text text text"');
        expect(layout.filterCols, tag).toBe(2);
        expect(layout.chainCols, tag).toBe(3);
        expect(layout.flowDisplay, tag).toBe("none");
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 480) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, `${tag} 采样监看在 480–719 铺满页头`).toBe(layout.headSideWidth);
        expect(layout.conceptsCols, tag).toBe(1);
        expect(layout.formulaAreas, tag).toContain('"no id"');
        expect(layout.windowAreas, tag).toContain('"no id"');
        expect(layout.filterCols, tag).toBe(1);
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.flowDisplay, tag).toBe("none");
        expect(layout.tipAreas, tag).toContain('"no tag"');
      } else {
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.conceptsCols, tag).toBe(1);
        expect(layout.formulaAreas, tag).toContain('"no id"');
        expect(layout.windowAreas, tag).toContain('"no id"');
        expect(layout.filterCols, tag).toBe(1);
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.tipAreas, tag).toContain('"no tag"');
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-dsp-page").innerText();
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
  test(`现代风数字信号处理基础：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDsp(page, { theme, locale });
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

test("像素风数字信号处理基础：保留旧版六个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dsp");
  await expect(page.getByRole("heading", { name: "数字信号处理基础" })).toBeVisible();
  await expect(page.locator(".md-dsp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("采样与量化");
  expect(mainText).toContain("常用窗函数");
  expect(mainText).toContain("滤波器类型");
  expect(mainText).toContain("典型 SDR 接收链");
  expect(mainText).toContain("要点");
  expect(mainText).toContain("按固定时间间隔把连续信号变成离散序列，间隔的倒数即采样率 fs。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Muestreo");
  await expect(page.locator("main")).toContainText("Teorema de Nyquist");
  await expect(page.locator(".md-dsp-page")).toHaveCount(0);
});
