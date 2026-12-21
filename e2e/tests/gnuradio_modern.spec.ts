import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 SDR 硬件与 GNU Radio（`/gnuradio`，S9 接收链工作台 RECEIVE-CHAIN BENCH）。
 *
 * 覆盖：页头派生计数（6 机型 · 5 概念 · 4 步）与 318px 接线板（三档计数 + 四个无名方块）/
 * 选型架 3 条类型栏与 6 条端口行（名称 / 定位标签 / 覆盖 / 说明，USRP 缺项保持 —）/
 * 流图台 4 节点示例画布与 5 个概念积木 / 上手链 4 站与脚注 / 中文页尾自测与 3 条相关主题 /
 * 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版三块结构，只做冒烟。
 */

const LANES = [
  {
    lane: "receive",
    name: "接收",
    en: "RX",
    count: 3,
    tone: "blue",
    aria: "接收 3 款",
    meta: "RX · 3",
  },
  {
    lane: "transceive",
    name: "收发",
    en: "TX / RX",
    count: 2,
    tone: "violet",
    aria: "收发 2 款",
    meta: "TX / RX · 2",
  },
  {
    lane: "all-in-one",
    name: "收发一体",
    en: "ALL-IN-ONE",
    count: 1,
    tone: "gold",
    aria: "收发一体 1 款",
    meta: "ALL-IN-ONE · 1",
  },
] as const;

const RIGS = [
  {
    lane: "receive",
    name: "RTL-SDR",
    tags: ["廉价入门首选"],
    cover: "约 24MHz–1.7GHz",
    desc: "约 24MHz–1.7GHz，廉价入门首选。",
  },
  {
    lane: "receive",
    name: "Airspy",
    tags: ["高性能接收机"],
    cover: "R2 / Mini 覆盖宽频",
    desc: "高性能接收机，R2 / Mini 覆盖宽频。",
  },
  {
    lane: "receive",
    name: "SDRplay RSP",
    tags: ["宽频接收"],
    cover: "LW/MW/HF/VHF/UHF",
    desc: "宽频接收，覆盖 LW/MW/HF/VHF/UHF。",
  },
  {
    lane: "transceive",
    name: "HackRF One",
    tags: ["半双工收发", "适合实验"],
    cover: "1MHz–6GHz",
    desc: "1MHz–6GHz 半双工收发，适合实验。",
  },
  {
    lane: "transceive",
    name: "USRP",
    tags: ["科研与基站"],
    cover: "",
    desc: "高端软件无线电平台，科研与基站。",
  },
  {
    lane: "all-in-one",
    name: "ICOM IC-705",
    tags: ["便携", "内置频谱瀑布"],
    cover: "全频段",
    desc: "内置频谱瀑布，便携全频段收发。",
  },
] as const;

const FLOW_NODES = [
  { name: "信号源", en: "SOURCE", kind: "source" },
  { name: "低通", en: "LPF", kind: "block" },
  { name: "解调", en: "DEMOD", kind: "block" },
  { name: "音频输出", en: "SINK", kind: "sink" },
] as const;

const CONCEPTS = [
  {
    role: "结构",
    en: "FLOWGRAPH",
    tone: "accent",
    name: "流图 Flowgraph",
    desc: "用模块（block）连接成信号处理流水线。",
  },
  {
    role: "端点",
    en: "SOURCE / SINK",
    tone: "blue",
    name: "信号源 / 汇",
    desc: "Source 采集、Sink 输出，中间连接滤波器、解调器等模块。",
  },
  {
    role: "工具",
    en: "GRC",
    tone: "violet",
    name: "GNU Radio Companion",
    desc: "图形化拖拽搭建流图的工具（GRC）。",
  },
  {
    role: "约束",
    en: "RATE",
    tone: "gold",
    name: "采样率与带宽",
    desc: "采样率决定可观察带宽，需满足奈奎斯特采样定理。",
  },
  {
    role: "产物",
    en: "USE",
    tone: "green",
    name: "应用",
    desc: "解码数传、分析信号、自研接收机原型。",
  },
] as const;

const TIPS = [
  {
    stage: "装第一张图",
    en: "BUILD",
    tone: "accent",
    text: "入门从 GRC 拖拽「信号源 → 低通 → 解调 → 音频输出」开始。",
  },
  {
    stage: "换模式",
    en: "EXPAND",
    tone: "blue",
    text: "先熟悉 FM 接收流图，再尝试 AM / SSB 与数字模式解码。",
  },
  {
    stage: "稳采样",
    en: "STABILIZE",
    tone: "violet",
    text: "注意驱动与采样率设置，避免丢样（underflow / overflow）。",
  },
  {
    stage: "接硬件",
    en: "DRIVER",
    tone: "green",
    text: "配合 RTL-SDR 驱动（rtl-sdr）与 SoapySDR 通用接口。",
  },
] as const;

const COPY = {
  zh: {
    title: "SDR 硬件与 GNU Radio",
    suffix: "RECEIVE-CHAIN BENCH",
    kicker: "MODES / SDR HARDWARE + GNU RADIO",
    count: "6 机型 · 5 概念 · 4 步",
    subtitle: "接收机选型 · 软件无线电流图",
    scope:
      "只做速查：先按用途挑一台 SDR，再认识 GNU Radio 的 5 个概念，最后用 4 条要点跑通第一张流图。不展开频段规划、驱动安装步骤与流图参数调试；在线收听与常用软件见「软件定义无线电 SDR」，采样与滤波原理见「数字信号处理基础」。",
    patchTitle: "选型 → 积木 → 跑通",
    patchNote: "流图示意 · 非实测读数",
    units: ["机型", "概念", "步"],
    rackTitle: "选型架 / RIG RACK",
    rackMeta: "6 机型 · 接收 3 · 收发 2 · 收发一体 1",
    cover: "覆盖",
    coverEmpty: "说明未列出覆盖范围",
    laneLead: "接收",
    laneNames: ["接收", "收发", "收发一体"],
    laneAria: ["接收 3 款", "收发 2 款", "收发一体 1 款"],
    laneMeta: ["RX · 3", "TX / RX · 2", "ALL-IN-ONE · 1"],
    flowTitle: "流图台 / FLOWGRAPH",
    flowMeta: "5 概念 · 从画布到产物",
    canvasTitle: "示例流图 / SAMPLE",
    canvasBlocks: "4 BLOCKS",
    canvasAria: "示例流图：信号源、低通、解调、音频输出",
    canvasNote: "形态示意，不是 GRC 截图，也没有接线参数。",
    roles: ["结构", "端点", "工具", "约束", "产物"],
    flowNames: ["信号源", "低通", "解调", "音频输出"],
    blockDescs: CONCEPTS.map((item) => item.desc),
    tipsTitle: "上手链 / FIRST RUN",
    tipsMeta: "4 步 · 从 GRC 到接口",
    stages: ["装第一张图", "换模式", "稳采样", "接硬件"],
    tipTexts: TIPS.map((item) => item.text),
    tipsFoot: "四步只表示上手顺序，不记录完成进度，也不检查本地是否已装驱动。",
  },
  en: {
    title: "SDR & GNU Radio",
    suffix: "RECEIVE-CHAIN BENCH",
    kicker: "MODES / SDR HARDWARE + GNU RADIO",
    count: "6 rigs · 5 concepts · 4 steps",
    subtitle: "Choosing a receiver · SDR block diagram",
    scope:
      "Quick reference only: pick an SDR by use, then learn the 5 GNU Radio concepts and run your first flowgraph with the 4 getting-started notes. No band planning, driver installation steps or flowgraph parameter tuning; for online listening and common software see Software Defined Radio, and for sampling and filter principles see DSP Fundamentals.",
    patchTitle: "Rig → Blocks → Run",
    patchNote: "Flow schematic · not live readings",
    units: ["rigs", "concepts", "steps"],
    rackTitle: "RIG RACK",
    rackMeta: "6 rigs · 3 receive-only · 2 transceive · 1 all-in-one",
    cover: "Coverage",
    coverEmpty: "Coverage not listed in the description",
    laneLead: "Receive-only",
    laneNames: ["Receive-only", "Transceive", "Integrated transceiver"],
    laneAria: ["Receive-only 3 models", "Transceive 2 models", "Integrated transceiver 1 model"],
    laneMeta: ["RX · 3", "TX / RX · 2", "ALL-IN-ONE · 1"],
    flowTitle: "FLOWGRAPH",
    flowMeta: "5 concepts · from canvas to outcome",
    canvasTitle: "SAMPLE FLOWGRAPH",
    canvasBlocks: "4 BLOCKS",
    canvasAria: "Sample flowgraph: Source, Low-pass, Demod, Audio output",
    canvasNote: "Illustrative only — not a GRC screenshot and has no wiring parameters.",
    roles: ["Structure", "Endpoints", "Tool", "Constraint", "Outcome"],
    flowNames: ["Source", "Low-pass", "Demod", "Audio output"],
    blockDescs: [
      "Modules (blocks) connected into a signal-processing pipeline.",
      "A source captures and a sink outputs, with filters, demodulators and other blocks in between.",
      "A tool for building flowgraphs by dragging and dropping (GRC).",
      "The sample rate sets the observable bandwidth and must satisfy the Nyquist theorem.",
      "Decoding data transmissions, analysing signals, prototyping your own receiver.",
    ],
    tipsTitle: "FIRST RUN",
    tipsMeta: "4 steps · from GRC to interface",
    stages: ["First flowgraph", "Try other modes", "Stabilise sampling", "Connect hardware"],
    tipTexts: [
      'Start by dragging "source → low-pass → demodulator → audio output" in GRC.',
      "Get familiar with FM receive flowgraphs first, then try AM / SSB and digital mode decoding.",
      "Watch the driver and sample rate settings to avoid dropped samples (underflow / overflow).",
      "Works with the rtl-sdr driver and the generic SoapySDR interface.",
    ],
    tipsFoot:
      "These four steps only show the order; progress is not tracked and the page does not check whether a driver is installed locally.",
  },
  es: {
    title: "SDR y GNU Radio",
    suffix: "BANCO DE RECEPCIÓN",
    kicker: "MODOS / HARDWARE SDR + GNU RADIO",
    count: "6 equipos · 5 conceptos · 4 pasos",
    subtitle: "Elegir un receptor · diagrama de bloques SDR",
    scope:
      "Solo consulta rápida: elige un SDR según su uso, repasa los conceptos de GNU Radio (5 en total) y sigue las notas de inicio (4 en total) para ejecutar tu primer diagrama de flujo. Sin planificación de bandas, pasos de instalación de controladores ni ajuste de parámetros del diagrama; para escucha en línea y software habitual, consulta Radio definida por software; para principios de muestreo y filtrado, Fundamentos del DSP.",
    patchTitle: "Equipo → Bloques → En marcha",
    patchNote: "Esquema del flujo · no son lecturas reales",
    units: ["equipos", "conceptos", "pasos"],
    rackTitle: "BANCO DE EQUIPOS / RIG RACK",
    rackMeta: "6 equipos · 3 solo recepción · 2 transmisión y recepción · 1 transceptor integrado",
    cover: "Cobertura",
    coverEmpty: "Cobertura no indicada en la descripción",
    laneLead: "Solo recepción",
    laneNames: ["Solo recepción", "Transmisión y recepción", "Transceptor integrado"],
    laneAria: [
      "Solo recepción 3 modelos",
      "Transmisión y recepción 2 modelos",
      "Transceptor integrado 1 modelo",
    ],
    laneMeta: ["RX · 3", "TX / RX · 2", "ALL-IN-ONE · 1"],
    flowTitle: "DIAGRAMA DE FLUJO / FLOWGRAPH",
    flowMeta: "5 conceptos · del lienzo al resultado",
    canvasTitle: "DIAGRAMA DE EJEMPLO / SAMPLE",
    canvasBlocks: "4 BLOQUES",
    canvasAria: "Diagrama de ejemplo: Fuente, Paso bajo, Demod., Salida de audio",
    canvasNote: "Solo ilustrativo: no es una captura de GRC ni incluye parámetros de conexión.",
    roles: ["Estructura", "Extremos", "Herramienta", "Restricción", "Resultado"],
    flowNames: ["Fuente", "Paso bajo", "Demod.", "Salida de audio"],
    blockDescs: [
      "Bloques conectados formando una cadena de procesamiento de señal.",
      "La fuente captura y el sumidero emite, con filtros, demoduladores y otros bloques intermedios.",
      "Herramienta para construir diagramas de flujo arrastrando y soltando (GRC).",
      "La frecuencia de muestreo determina el ancho de banda observable y debe cumplir el teorema de Nyquist.",
      "Decodificar transmisiones de datos, analizar señales y crear prototipos de receptor.",
    ],
    tipsTitle: "CADENA DE INICIO / FIRST RUN",
    tipsMeta: "4 pasos · de GRC a la interfaz",
    stages: ["Primer diagrama", "Cambiar de modo", "Estabilizar muestreo", "Conectar hardware"],
    tipTexts: [
      "Empiece arrastrando en GRC «fuente → paso bajo → demodulador → salida de audio».",
      "Familiarícese primero con los diagramas de recepción FM y después pruebe con AM / SSB y decodificación digital.",
      "Cuide los ajustes de controlador y frecuencia de muestreo para evitar pérdida de muestras (underflow / overflow).",
      "Funciona con el controlador rtl-sdr y la interfaz genérica SoapySDR.",
    ],
    tipsFoot:
      "Estos cuatro pasos solo muestran el orden; no se guarda el progreso ni se comprueba si el controlador está instalado en el equipo.",
  },
} as const;

const PANELS = [".md-gnu-rack-panel", ".md-gnu-flow-panel", ".md-gnu-tips-panel"];

async function openGnu(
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
  await page.goto("/gnuradio");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-gnu-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-gnu-lane-name").first()).toHaveText(COPY[locale].laneLead);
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

function measureGnuLayout() {
  const q = (sel: string) => document.querySelector(sel) as HTMLElement;
  const cs = (sel: string) => getComputedStyle(q(sel));
  const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-gnu-scope"].map(
    (sel) => q(sel).getBoundingClientRect(),
  );
  const panelMetaVisible = [
    ".md-gnu-rack-panel",
    ".md-gnu-flow-panel",
    ".md-gnu-tips-panel",
  ].map((panel) => {
    const meta = q(`${panel} .md-panel-head-meta`);
    const rect = meta.getBoundingClientRect();
    return {
      panel,
      visible: getComputedStyle(meta).position === "static" && rect.width > 0,
    };
  });
  const labels: number[] = [];
  for (const el of Array.from(document.querySelectorAll(".md-gnu-page *"))) {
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
  const lastBlock = Array.from(document.querySelectorAll(".md-gnu-block")).at(-1) as HTMLElement;
  const nodeOut = q(".md-gnu-node-out");
  const blockEn = q(".md-gnu-block-en");
  const sinkName = q(".md-gnu-node[data-kind='sink'] .md-gnu-node-name");
  const sinkNameStyle = getComputedStyle(sinkName);
  const overflowers = [
    ".md-gnu-rig",
    ".md-gnu-rig-id",
    ".md-gnu-rig-tags",
    ".md-gnu-block",
    ".md-gnu-canvas",
    ".md-gnu-tip",
    ".md-gnu-lane",
    ".md-gnu-patch",
    ".md-gnu-panel-foot",
    ".md-gnu-rig-tag",
    ".md-gnu-lane-head",
    ".md-gnu-block-head",
    ".md-gnu-tip-id",
    ".md-gnu-canvas-head",
    ".md-gnu-node-name",
  ].flatMap((sel) =>
    Array.from(document.querySelectorAll(sel))
      .filter((el) => el.scrollWidth - el.clientWidth > 1)
      .map((el) => sel),
  );
  // 标签可以越过列间距却仍在整行内，此时整行和标签自身都没有滚动溢出。
  const crossedTags = Array.from(document.querySelectorAll(".md-gnu-rig")).flatMap((row) => {
    const cover = row.querySelector(".md-gnu-rig-cover")!.getBoundingClientRect();
    return Array.from(row.querySelectorAll(".md-gnu-rig-tag"))
      .filter((tag) => {
        const box = tag.getBoundingClientRect();
        return box.right > cover.left + 1 && box.bottom > cover.top && box.top < cover.bottom;
      })
      .map((tag) => `${row.getAttribute("data-rig")}: ${tag.textContent?.trim()}`);
  });
  const brokenLabels = [".md-gnu-rig-tag", ".md-gnu-block-role", ".md-gnu-lane-meta"].flatMap(
    (sel) =>
      Array.from(document.querySelectorAll(sel))
        .filter((el) => el.getBoundingClientRect().height > 26)
        .map((el) => `${sel}:${el.textContent?.trim()}`),
  );
  return {
    headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
    overflow: document.documentElement.scrollWidth - innerWidth,
    titleSize: cs(".md-article-title").fontSize,
    titleEnSize: cs(".md-gnu-title-en").fontSize,
    scopeSize: cs(".md-gnu-scope").fontSize,
    countGap: cs(".md-gnu-count").columnGap,
    patchBaySize: cs(".md-gnu-patch-head .md-mono").fontSize,
    canvasBlocksSize: cs(".md-gnu-canvas-head .md-mono").fontSize,
    sinkNameLines: Math.round(
      sinkName.getBoundingClientRect().height / parseFloat(sinkNameStyle.lineHeight),
    ),
    sinkNameWhiteSpace: sinkNameStyle.whiteSpace,
    headWidth: Math.round(q(".md-page-head").getBoundingClientRect().width),
    headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
    actionsRow: cs(".md-page-head-actions").gridRowStart,
    headSideAlign: cs(".md-gnu-head-side").alignItems,
    headSideDir: cs(".md-gnu-head-side").flexDirection,
    patchWidth: Math.round(q(".md-gnu-patch").getBoundingClientRect().width),
    laneCols: cs(".md-gnu-lane").gridTemplateColumns.split(" ").length,
    laneHeadDir: cs(".md-gnu-lane-head").flexDirection,
    rigCols: cs(".md-gnu-rig").gridTemplateColumns.split(" ").length,
    rigCoverDir: cs(".md-gnu-rig-cover").flexDirection,
    rigPortRowEnd: cs(".md-gnu-rig-port").gridRowEnd,
    flowCols: cs(".md-gnu-flow").gridTemplateColumns.split(" ").length,
    blockCols: cs(".md-gnu-blocks").gridTemplateColumns.split(" ").length,
    lastBlockDisplay: getComputedStyle(lastBlock).display,
    lastBlockCols: getComputedStyle(lastBlock).gridTemplateColumns.split(" ").length,
    tipCols: cs(".md-gnu-tip").gridTemplateColumns.split(" ").length,
    tipNoRowEnd: cs(".md-gnu-tip-no").gridRowEnd,
    tipEnDisplay: cs(".md-gnu-tip-en").display,
    nodeOutWidth: nodeOut ? getComputedStyle(nodeOut).width : "",
    blockEnDisplay: getComputedStyle(blockEn).display,
    canvasPad: cs(".md-gnu-canvas").padding,
    panelMetaVisible,
    minLabelFont: labels.length ? Math.min(...labels) : 0,
    labelCount: labels.length,
    selectorCount: document.querySelectorAll(
      ".md-gnu-page input, .md-gnu-page select, .md-gnu-page button, .md-gnu-page textarea",
    ).length,
    linkCount: document.querySelectorAll(".md-gnu-page a").length,
    overflowers,
    crossedTags,
    brokenLabels,
  };
}

test("现代风 SDR 硬件与 GNU Radio：页头接线板与选型架由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGnu(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "SDR 硬件与 GNU Radio" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-gnu-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-gnu-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-gnu-count i")).toHaveText(["·", "·"]);
  await expect(page.locator(".md-gnu-count i").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-gnu-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-gnu-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 接线板：三档计数（6 / 5 / 4）+ 四个无名方块 + 读图提示；整体对读屏隐藏。
  const patch = page.locator(".md-gnu-patch");
  await expect(patch).toHaveCount(1);
  await expect(patch).toHaveAttribute("aria-hidden", "true");
  await expect(patch.locator(".md-gnu-patch-head span")).toHaveText([
    "选型 → 积木 → 跑通",
    "PATCH BAY",
  ]);
  const stages = patch.locator(".md-gnu-patch-stage");
  await expect(stages).toHaveCount(3);
  expect(await stages.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "violet",
    "green",
  ]);
  await expect(stages.locator(".md-gnu-patch-key")).toHaveText(["01 RIG", "02 BLOCK", "03 RUN"]);
  await expect(stages.locator(".md-gnu-patch-num")).toHaveText(["6", "5", "4"]);
  await expect(stages.locator(".md-gnu-patch-unit")).toHaveText(["机型", "概念", "步"]);
  await expect(patch.locator(".md-gnu-patch-wire")).toHaveCount(2);
  const patchBlocks = patch.locator(".md-gnu-patch-block");
  await expect(patchBlocks).toHaveCount(4);
  expect(await patchBlocks.evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")))).toEqual([
    "source",
    "block",
    "block",
    "sink",
  ]);
  await expect(patchBlocks.locator("i")).toHaveCount(4);
  await expect(patch.locator(".md-gnu-patch-line")).toHaveCount(3);
  await expect(patch.locator(".md-gnu-patch-note")).toHaveText("流图示意 · 非实测读数");

  // 选型架：3 条类型栏（接收 3 / 收发 2 / 收发一体 1）与 6 条端口行。
  const rack = page.locator(".md-gnu-rack-panel");
  const rackTitle = rack.locator(".md-panel-head-title");
  await expect(rackTitle).toHaveText(COPY.zh.rackTitle);
  await expect(rackTitle).toHaveJSProperty("tagName", "H2");
  expect(await rackTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(rack.locator(".md-panel-head-meta")).toHaveText(COPY.zh.rackMeta);
  const lanes = rack.locator(".md-gnu-lane");
  await expect(lanes).toHaveCount(LANES.length);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-lane")))).toEqual([
    "receive",
    "transceive",
    "all-in-one",
  ]);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "blue",
    "violet",
    "gold",
  ]);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))).toEqual([
    ...COPY.zh.laneAria,
  ]);
  await expect(lanes.locator(".md-gnu-lane-no")).toHaveText(["01", "02", "03"]);
  await expect(lanes.locator(".md-gnu-lane-no").first()).toHaveAttribute("aria-hidden", "true");
  await expect(lanes.locator(".md-gnu-lane-name")).toHaveText([...COPY.zh.laneNames]);
  await expect(lanes.locator(".md-gnu-lane-meta")).toHaveText([...COPY.zh.laneMeta]);
  for (const [index, lane] of LANES.entries()) {
    await expect(lanes.nth(index).locator(".md-gnu-rig")).toHaveCount(lane.count);
  }
  const rigs = rack.locator(".md-gnu-rig");
  await expect(rigs).toHaveCount(RIGS.length);
  expect(await rigs.evaluateAll((els) => els.map((el) => el.getAttribute("data-rig")))).toEqual([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
  ]);
  for (const [index, rig] of RIGS.entries()) {
    const row = rigs.nth(index);
    const firstLane = LANES.find((lane) => lane.lane === rig.lane);
    await expect(row.locator(".md-gnu-rig-port")).toHaveAttribute("aria-hidden", "true");
    const svg = row.locator("svg.md-gnu-rig-port-svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    await expect(svg.locator(".md-gnu-port-ring")).toHaveCount(1);
    await expect(svg.locator(".md-gnu-port-dot")).toHaveCount(1);
    await expect(svg.locator(".md-gnu-port-pin")).toHaveCount(1);
    await expect(row.locator(".md-gnu-rig-name")).toHaveText(rig.name);
    await expect(row.locator(".md-gnu-rig-name")).toHaveJSProperty("tagName", "H4");
    await expect(row).toHaveRole("article");
    await expect(row).toHaveAttribute("aria-labelledby", `md-gnu-rig-${index + 1}`);
    await expect(row).toHaveAccessibleName(rig.name);
    await expect(row.locator(".md-gnu-rig-tag")).toHaveText([...rig.tags]);
    await expect(row.locator(".md-gnu-rig-label")).toHaveText(COPY.zh.cover);
    const cover = row.locator(".md-gnu-rig-cover-value");
    if (rig.cover === "") {
      await expect(cover).toHaveText("—");
      await expect(cover).toHaveClass(/md-gnu-rig-cover-value--empty/);
      await expect(cover).toHaveAttribute("title", COPY.zh.coverEmpty);
    } else {
      await expect(cover).toHaveText(rig.cover);
      await expect(cover).not.toHaveClass(/md-gnu-rig-cover-value--empty/);
    }
    await expect(row.locator(".md-gnu-rig-text")).toHaveText(rig.desc);
    if (firstLane) await expect(rigs.nth(index).locator("..")).toHaveAttribute("class", "md-gnu-lane-rows");
  }
  await expect(page.locator(".md-gnu-rack-panel .md-gnu-panel-foot")).toHaveCount(0);
});

test("现代风 SDR 硬件与 GNU Radio：流图台与上手链内容", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGnu(page);
  await revealAll(page);

  // 流图台：左侧 4 节点示例画布 + 右侧 5 个概念积木。
  const flow = page.locator(".md-gnu-flow-panel");
  const flowTitle = flow.locator(".md-panel-head-title");
  await expect(flowTitle).toHaveText(COPY.zh.flowTitle);
  await expect(flowTitle).toHaveJSProperty("tagName", "H2");
  expect(await flowTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(flow.locator(".md-panel-head-meta")).toHaveText(COPY.zh.flowMeta);
  const canvas = flow.locator(".md-gnu-canvas");
  await expect(canvas).toHaveAttribute("role", "group");
  await expect(canvas).toHaveAttribute("aria-label", COPY.zh.canvasAria);
  await expect(canvas.locator(".md-gnu-canvas-head span")).toHaveText([
    COPY.zh.canvasTitle,
    COPY.zh.canvasBlocks,
  ]);
  const nodes = canvas.locator(".md-gnu-node");
  await expect(nodes).toHaveCount(FLOW_NODES.length);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")))).toEqual([
    "source",
    "block",
    "block",
    "sink",
  ]);
  for (const [index, node] of FLOW_NODES.entries()) {
    const item = nodes.nth(index);
    await expect(item.locator(".md-gnu-node-name")).toHaveText(node.name);
    await expect(item.locator(".md-gnu-node-en")).toHaveText(node.en);
    await expect(item.locator(".md-gnu-node-out")).toHaveCount(index < FLOW_NODES.length - 1 ? 1 : 0);
  }
  await expect(canvas.locator(".md-gnu-node-out").first()).toHaveAttribute("aria-hidden", "true");
  await expect(canvas.locator(".md-gnu-canvas-foot")).toHaveText(COPY.zh.canvasNote);
  await expect(canvas.locator(".md-gnu-canvas-foot")).not.toContainText("原文");
  await expect(canvas.locator(".md-gnu-canvas-foot")).not.toContainText("照录");

  const blocks = flow.locator(".md-gnu-block");
  await expect(blocks).toHaveCount(CONCEPTS.length);
  expect(await blocks.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "accent",
    "blue",
    "violet",
    "gold",
    "green",
  ]);
  for (const [index, item] of CONCEPTS.entries()) {
    const card = blocks.nth(index);
    const no = `0${index + 1}`;
    await expect(card.locator(".md-gnu-block-no")).toHaveText(no);
    await expect(card.locator(".md-gnu-block-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-gnu-block-role")).toHaveText(item.role);
    await expect(card.locator(".md-gnu-block-en")).toHaveText(item.en);
    await expect(card.locator(".md-gnu-block-name")).toHaveText(item.name);
    await expect(card.locator(".md-gnu-block-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-gnu-block-text")).toHaveText(item.desc);
    await expect(card).toHaveRole("article");
    await expect(card).toHaveAttribute("aria-labelledby", `md-gnu-block-${index + 1}`);
    await expect(card).toHaveAccessibleName(item.name);
  }
  await expect(flow.locator(".md-gnu-panel-foot")).toHaveCount(0);

  // 上手链：竖向 4 站（阶段名 + 英文小标 + 要点），没有完成状态与进度存档。
  const tips = page.locator(".md-gnu-tips-panel");
  const tipsTitle = tips.locator(".md-panel-head-title");
  await expect(tipsTitle).toHaveText(COPY.zh.tipsTitle);
  await expect(tipsTitle).toHaveJSProperty("tagName", "H2");
  expect(await tipsTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.tipsMeta);
  const rows = tips.locator(".md-gnu-tips .md-gnu-tip");
  await expect(rows).toHaveCount(TIPS.length);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "accent",
    "blue",
    "violet",
    "green",
  ]);
  for (const [index, tip] of TIPS.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-gnu-tip-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-gnu-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-gnu-tip-stage")).toHaveText(tip.stage);
    await expect(row.locator(".md-gnu-tip-stage")).toHaveJSProperty("tagName", "H3");
    await expect(row.locator(".md-gnu-tip-en")).toHaveText(tip.en);
    await expect(row.locator(".md-gnu-tip-text")).toHaveText(tip.text);
  }
  const foot = tips.locator(".md-gnu-panel-foot");
  await expect(foot).toHaveCount(1);
  await expect(foot).toHaveText(COPY.zh.tipsFoot);
  await expect(foot).not.toContainText("原文");
  await expect(foot).not.toContainText("照录");
  await expect(tips.locator("input, button, a")).toHaveCount(0);

  // 本页只读：没有输入、按钮或站内链接。
  await expect(
    page.locator(".md-gnu-page input, .md-gnu-page select, .md-gnu-page button, .md-gnu-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-gnu-page a")).toHaveCount(0);
});

test("现代风 SDR 硬件与 GNU Radio：中文页尾外壳提供三题自测和三条相关主题", async ({ page }) => {
  await openGnu(page);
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
  await expect(related.getByRole("link")).toHaveCount(3);
  for (const [name, href] of [
    ["SDR", "/sdr"],
    ["FT8 / FT4", "/ft8"],
    ["WSPR", "/wspr"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

test("现代风 SDR 硬件与 GNU Radio：内部排版检测能识别断字与溢出", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await openGnu(page, { locale: "en" });
  await revealAll(page);
  const good = await page.evaluate(measureGnuLayout);
  expect(good.overflowers).toEqual([]);
  expect(good.brokenLabels).toEqual([]);
  expect(good.crossedTags).toEqual([]);
  const overlap = await page.addStyleTag({
    content: `.md-gnu-rig[data-rig="1"] .md-gnu-rig-tag { min-width: calc(100% + 24px); }`,
  });
  const crossed = await page.evaluate(measureGnuLayout);
  expect(crossed.overflowers).not.toContain(".md-gnu-rig");
  expect(crossed.overflowers).toContain(".md-gnu-rig-tags");
  expect(crossed.crossedTags).toEqual(["1: Inexpensive first choice"]);
  await overlap.evaluate((el) => el.remove());
  const css = await page.addStyleTag({
    content: `.md-gnu-rig-tag { width: 24px; white-space: normal; } .md-gnu-rig-name { white-space: nowrap; font-size: 160px; }`,
  });
  const bad = await page.evaluate(measureGnuLayout);
  expect(bad.brokenLabels.some((item) => item.includes("Inexpensive first choice"))).toBe(true);
  expect(bad.overflowers.length).toBeGreaterThan(0);
  await css.evaluate((el) => el.remove());
  const restored = await page.evaluate(measureGnuLayout);
  expect(restored.brokenLabels).toEqual([]);
  expect(restored.overflowers).toEqual([]);
  expect(restored.crossedTags).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 SDR 硬件与 GNU Radio：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openGnu(page, { locale });
    await revealAll(page);
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-gnu-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-gnu-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-gnu-count > span")).toHaveText(
      copy.count.split(" · ").map((text, i) => (i === 2 ? text : `${text} ·`)),
    );
    await expect(page.locator(".md-gnu-patch-head span").first()).toHaveText(copy.patchTitle);
    await expect(page.locator(".md-gnu-patch-unit")).toHaveText([...copy.units]);
    await expect(page.locator(".md-gnu-patch-note")).toHaveText(copy.patchNote);
    await expect(page.locator(".md-gnu-rack-panel .md-panel-head-title")).toHaveText(copy.rackTitle);
    await expect(page.locator(".md-gnu-rack-panel .md-panel-head-meta")).toHaveText(copy.rackMeta);
    await expect(page.locator(".md-gnu-lane-name")).toHaveText([...copy.laneNames]);
    expect(await page.locator(".md-gnu-lane").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")))).toEqual([
      ...copy.laneAria,
    ]);
    await expect(page.locator(".md-gnu-lane-meta")).toHaveText([...copy.laneMeta]);
    await expect(page.locator(".md-gnu-rig-label").first()).toHaveText(copy.cover);
    await expect(page.locator(".md-gnu-rig-cover-value--empty")).toHaveCount(1);
    await expect(page.locator(".md-gnu-rig-cover-value--empty")).toHaveText("—");
    await expect(page.locator(".md-gnu-rig-cover-value--empty")).toHaveAttribute(
      "title",
      copy.coverEmpty,
    );
    await expect(page.locator(".md-gnu-flow-panel .md-panel-head-title")).toHaveText(copy.flowTitle);
    await expect(page.locator(".md-gnu-flow-panel .md-panel-head-meta")).toHaveText(copy.flowMeta);
    await expect(page.locator(".md-gnu-canvas")).toHaveAttribute("aria-label", copy.canvasAria);
    await expect(page.locator(".md-gnu-canvas-head span")).toHaveText([
      copy.canvasTitle,
      copy.canvasBlocks,
    ]);
    await expect(page.locator(".md-gnu-node-name")).toHaveText([...copy.flowNames]);
    await expect(page.locator(".md-gnu-canvas-foot")).toHaveText(copy.canvasNote);
    await expect(page.locator(".md-gnu-block-role")).toHaveText([...copy.roles]);
    await expect(page.locator(".md-gnu-block-text")).toHaveText([...copy.blockDescs]);
    await expect(page.locator(".md-gnu-tips-panel .md-panel-head-title")).toHaveText(copy.tipsTitle);
    await expect(page.locator(".md-gnu-tips-panel .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator(".md-gnu-tip-stage")).toHaveText([...copy.stages]);
    await expect(page.locator(".md-gnu-tip-text")).toHaveText([...copy.tipTexts]);
    await expect(page.locator(".md-gnu-panel-foot")).toHaveText(copy.tipsFoot);
    await expect(page.locator(".md-gnu-node-en")).toHaveText(["SOURCE", "LPF", "DEMOD", "SINK"]);
    await expect(page.locator(".md-gnu-block-en")).toHaveText([
      "FLOWGRAPH",
      "SOURCE / SINK",
      "GRC",
      "RATE",
      "USE",
    ]);
    await expect(page.locator(".md-gnu-tip-en")).toHaveText(["BUILD", "EXPAND", "STABILIZE", "DRIVER"]);
    if (locale !== "zh") {
      await expect(page.locator(".md-gnu-page")).not.toContainText(/\p{Script=Han}/u);
    }
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    const surface = await page.locator(".md-gnu-page").evaluate((root) => [
      root.innerText,
      ...Array.from(root.querySelectorAll("[title]"), (node) => node.getAttribute("title") ?? ""),
    ].join("\n"));
    expect(surface).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增事实|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos|in the source|en la fuente/i,
    );

    for (const width of [1440, 1024, 1023, 900, 820, 800, 768, 720, 719, 640, 480, 479, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(measureGnuLayout);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.crossedTags, `${tag} 机型标签侵入覆盖栏`).toEqual([]);
      expect(layout.overflowers, `${tag} 卡片内溢出`).toEqual([]);
      expect(layout.brokenLabels, `${tag} 标签断字`).toEqual([]);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, tag).toBe(width < 480 ? "10px" : "11px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe("12px");
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.patchBaySize, `${tag} 接线板西文微标签字号`).toBe("10px");
      expect(layout.canvasBlocksSize, `${tag} 画布头西文微标签字号`).toBe("10px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      expect(layout.linkCount, `${tag} 页内无链接`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
        expect(layout.sinkNameLines, `${tag} 汇节点名不断行`).toBe(1);
        expect(layout.sinkNameWhiteSpace, `${tag} 中文汇节点锁单行`).toBe("nowrap");
      } else {
        expect(layout.sinkNameWhiteSpace, `${tag} 非中文汇节点允许换行`).toBe("normal");
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideAlign, tag).toBe("flex-end");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.patchWidth, tag).toBe(318);
        expect(layout.laneCols, tag).toBe(2);
        expect(layout.laneHeadDir, tag).toBe("column");
        expect(layout.rigCols, tag).toBe(4);
        expect(layout.rigCoverDir, tag).toBe("column");
        expect(layout.flowCols, tag).toBe(2);
        expect(layout.blockCols, tag).toBe(2);
        expect(layout.lastBlockDisplay, tag).toBe("grid");
        expect(layout.lastBlockCols, tag).toBe(2);
        expect(layout.tipCols, tag).toBe(3);
        expect(layout.tipEnDisplay, tag).toBe("block");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.patchWidth, `${tag} 接线板整宽`).toBe(layout.headWidth);
        expect(layout.laneCols, tag).toBe(1);
        expect(layout.laneHeadDir, tag).toBe("row");
        expect(layout.rigCols, tag).toBe(4);
        expect(layout.flowCols, tag).toBe(2);
        expect(layout.blockCols, tag).toBe(1);
        expect(layout.lastBlockDisplay, tag).toBe("flex");
        expect(layout.tipCols, tag).toBe(3);
        expect(layout.tipEnDisplay, tag).toBe("block");
      } else if (width >= 480) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.laneCols, tag).toBe(1);
        expect(layout.rigCols, tag).toBe(2);
        expect(layout.rigCoverDir, tag).toBe("row");
        expect(layout.rigPortRowEnd, tag).toBe("span 3");
        expect(layout.flowCols, tag).toBe(1);
        expect(layout.blockCols, tag).toBe(1);
        expect(layout.lastBlockDisplay, tag).toBe("flex");
        expect(layout.tipCols, tag).toBe(2);
        expect(layout.tipNoRowEnd, tag).toBe("span 2");
        expect(layout.tipEnDisplay, tag).toBe("inline");
        expect(layout.nodeOutWidth, tag).toBe("11px");
        expect(layout.blockEnDisplay, tag).toBe("block");
      } else {
        expect(layout.rigCols, tag).toBe(2);
        expect(layout.flowCols, tag).toBe(1);
        expect(layout.tipCols, tag).toBe(2);
        expect(layout.nodeOutWidth, tag).toBe("7px");
        expect(layout.blockEnDisplay, tag).toBe("none");
        expect(layout.canvasPad, tag).toBe("8px");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-gnu-page").innerText();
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
  test(`现代风 SDR 硬件与 GNU Radio：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openGnu(page, { theme, locale });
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

test("像素风 SDR 硬件与 GNU Radio：保留旧版硬件表、概念网格与要点列表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/gnuradio");
  await expect(page.getByRole("heading", { name: "SDR 硬件与 GNU Radio" })).toBeVisible();
  await expect(page.locator(".md-gnu-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("硬件选型");
  expect(mainText).toMatch(/GNU Radio 概念/i);
  expect(mainText).toContain("上手要点");
  expect(mainText).toContain("约 24MHz–1.7GHz，廉价入门首选。");
  expect(mainText).toContain("配合 RTL-SDR 驱动（rtl-sdr）与 SoapySDR 通用接口。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Solo recepción");
  await expect(page.locator("main")).toContainText("Diagrama de flujo (flowgraph)");
  await expect(page.locator(".md-gnu-page")).toHaveCount(0);
});
