import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风软件定义无线电 SDR（`/sdr`，S9 接收台 SDR STATION）。
 *
 * 覆盖：页头派生计数与频谱 · 瀑布监看 + I/Q 正交环 / 概念链 5 站（角色 / 分段 / 形态小图）/
 * 软件台（接收 4 + 数字模式 1）/ 在线收听 4 行与三列字段（缺项保持 —）+ SEE ALSO /
 * 中文页尾自测与 4 条相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版三组概念网格，只做冒烟。
 */

const NODES = [
  {
    term: "SDR",
    en: "DEF",
    role: "定义",
    seg: "原理",
    tone: "accent",
    glyph: "sine",
    text: "Software Defined Radio，用软件完成调制解调、滤波等大部分信号处理。",
  },
  {
    term: "正交采样",
    en: "IQ",
    role: "方法",
    seg: "原理",
    tone: "blue",
    glyph: "iq",
    text: "I/Q 两路信号采样，可还原幅度与相位，是 SDR 的核心。",
  },
  {
    term: "直接采样",
    en: "ADC",
    role: "架构",
    seg: "原理",
    tone: "violet",
    glyph: "adc",
    text: "ADC 直接对射频采样，无需模拟变频，代表高端 SDR。",
  },
  {
    term: "RTL-SDR",
    en: "USB",
    role: "硬件设备",
    seg: "硬件",
    tone: "green",
    glyph: "dongle",
    text: "基于电视棒芯片的廉价接收机，覆盖约 24MHz–1.7GHz，入门首选。",
  },
  {
    term: "频谱瀑布图",
    en: "VIEW",
    role: "视图",
    seg: "显示",
    tone: "gold",
    glyph: "fall",
    text: "实时显示频率-时间-强度的三维视图，直观观察信号。",
  },
] as const;

const GLYPHS = [
  { line: 1, grid: 1, mark: 1, iq: 0, input: 0, box: 0, ring: 0, screen: 0, band: 0, carrier: 0, text: [] },
  { line: 2, grid: 0, mark: 1, iq: 1, input: 0, box: 0, ring: 0, screen: 0, band: 0, carrier: 0, text: ["I", "Q"] },
  { line: 1, grid: 1, mark: 1, iq: 0, input: 1, box: 0, ring: 0, screen: 0, band: 0, carrier: 0, text: ["ADC"] },
  { line: 1, grid: 0, mark: 1, iq: 0, input: 0, box: 1, ring: 2, screen: 0, band: 0, carrier: 0, text: ["USB"] },
  { line: 0, grid: 0, mark: 0, iq: 0, input: 0, box: 0, ring: 0, screen: 1, band: 1, carrier: 1, text: ["f", "t"] },
] as const;

const BARS = [18, 26, 34, 22, 30, 16, 24, 40, 52, 62, 44, 28, 20, 30, 24, 34, 18, 26, 22, 16] as const;

const SOFTWARE = [
  { name: "SDR#", group: "rx", chips: ["Windows"], desc: "Windows 平台最流行的 SDR 接收软件。" },
  { name: "Gqrx", group: "rx", chips: ["Linux / macOS"], desc: "Linux/macOS 常用 SDR 接收软件。" },
  { name: "SDR++", group: "rx", chips: ["跨平台", "开源"], desc: "跨平台、开源、界面现代的 SDR 软件。" },
  { name: "HDSDR", group: "rx", chips: ["Windows", "插件"], desc: "Windows 常用，支持多种硬件与插件。" },
  {
    name: "WSJT-X / JTDX",
    group: "digital",
    chips: ["弱信号数字模式", "FT8 / FT4 / JT65"],
    desc: "基于 SDR 收发的弱信号数字模式软件（FT8/FT4/JT65）。",
  },
] as const;

const WEB = [
  {
    name: "WebSDR",
    desc: "荷兰 Twente 大学运营，全球多站点，浏览器直接收听。",
    fields: ["荷兰 Twente 大学", "全球多站点", "浏览器直接收听"],
    empty: [],
  },
  {
    name: "KiwiSDR",
    desc: "全球爱好者架设的在线接收机，覆盖 0–30MHz。",
    fields: ["全球爱好者架设", "0–30MHz", "在线接收机"],
    empty: [],
  },
  {
    name: "KFS WebSDR",
    desc: "美国 Half Moon Bay 站点，覆盖范围广。",
    fields: ["美国 Half Moon Bay", "覆盖范围广", "—"],
    empty: [2],
  },
  {
    name: "GlobalTuners",
    desc: "远程电台控制，可操作全球各地接收机。",
    fields: ["—", "全球各地接收机", "远程电台控制"],
    empty: [0],
  },
] as const;

const EN_SOFTWARE = [
  ["SDR#", ["Windows"], "The most popular SDR receive software on Windows."],
  ["Gqrx", ["Linux / macOS"], "Commonly used SDR receive software on Linux/macOS."],
  ["SDR++", ["Cross-platform", "Open source"], "Cross-platform, open-source SDR software with a modern interface."],
  ["HDSDR", ["Windows", "Plugins"], "Common on Windows, supporting many hardware types and plugins."],
  [
    "WSJT-X / JTDX",
    ["Weak-signal digital mode", "FT8 / FT4 / JT65"],
    "Weak-signal digital mode software (FT8/FT4/JT65) built on SDR transmit and receive.",
  ],
] as const;

const ES_SOFTWARE = [
  ["SDR#", ["Windows"], "El software de recepción SDR más popular en Windows."],
  ["Gqrx", ["Linux / macOS"], "Software de recepción SDR habitual en Linux/macOS."],
  ["SDR++", ["Multiplataforma", "Código abierto"], "Software SDR multiplataforma y de código abierto, con interfaz moderna."],
  ["HDSDR", ["Windows", "Complementos"], "Habitual en Windows; admite diversos equipos y complementos."],
  [
    "WSJT-X / JTDX",
    ["Modo digital de señal débil", "FT8 / FT4 / JT65"],
    "Software de modos digitales de señal débil (FT8/FT4/JT65) basado en la transmisión y recepción por SDR.",
  ],
] as const;

const EN_WEB = [
  [
    "WebSDR",
    "Run by the University of Twente in the Netherlands with sites worldwide; listen directly in a browser.",
    ["University of Twente, Netherlands", "Multiple sites worldwide", "Listen directly in a browser"],
  ],
  [
    "KiwiSDR",
    "Online receivers set up by enthusiasts worldwide, covering 0–30 MHz.",
    ["Set up by enthusiasts worldwide", "0–30MHz", "Online receiver"],
  ],
  [
    "KFS WebSDR",
    "The Half Moon Bay site in the USA, with wide coverage.",
    ["Half Moon Bay, USA", "Wide coverage", "—"],
  ],
  [
    "GlobalTuners",
    "Remote station control: operate receivers anywhere in the world.",
    ["—", "Receivers worldwide", "Remote station control"],
  ],
] as const;

const ES_WEB = [
  [
    "WebSDR",
    "Operado por la Universidad de Twente (Países Bajos) con sitios en todo el mundo: se escucha directamente en el navegador.",
    ["Universidad de Twente (Países Bajos)", "Varios sitios en todo el mundo", "Se escucha directamente en el navegador"],
  ],
  [
    "KiwiSDR",
    "Receptores en línea instalados por aficionados de todo el mundo; cubren 0–30 MHz.",
    ["Instalados por aficionados de todo el mundo", "0–30MHz", "Receptor en línea"],
  ],
  [
    "KFS WebSDR",
    "Sitio de Half Moon Bay (EE. UU.), con cobertura amplia.",
    ["Half Moon Bay (EE. UU.)", "Cobertura amplia", "—"],
  ],
  [
    "GlobalTuners",
    "Control remoto de estaciones: permite manejar receptores de cualquier parte del mundo.",
    ["—", "Receptores de todo el mundo", "Control remoto de estaciones"],
  ],
] as const;

const COPY = {
  zh: {
    title: "软件定义无线电 SDR",
    suffix: "SOFTWARE RADIO",
    kicker: "MODES / SOFTWARE DEFINED RADIO",
    count: "5 概念 · 5 软件 · 4 在线",
    subtitle: "概念 · 架构 · 常用软件",
    scope:
      "只做 SDR 速查：核心概念、常用软件与在线收听入口；不展开硬件参数与选购、上位机安装调试、在线站点的实时状态。站点与地图见「SDR 在线接收站地图」，本地瀑布观测见「SDR 瀑布图」。",
    monitorTitle: "频谱 · 瀑布 / SPECTRUM",
    iqQuad: "正交",
    monitorNote: "示意 · 非实测读数",
    chainTitle: "概念链 / SIGNAL PATH",
    chainMeta: "5 概念 · 从定义到显示",
    roles: ["定义", "方法", "架构", "硬件设备", "视图"],
    segments: ["原理", "原理", "原理", "硬件", "显示"],
    chainLegend: "原理 3 → 硬件 1 → 显示 1",
    chainNote: "节点小图只表示形态示意，不是频谱或实测曲线。",
    translatedTerm: "正交采样",
    softwareTitle: "软件台 / SOFTWARE",
    softwareMeta: "5 软件 · 接收 4 + 数字模式 1",
    groupNames: ["接收软件", "数字模式"],
    groupNotes: ["按平台与插件选择", "基于 SDR 收发的弱信号数字模式"],
    groupAria: ["接收软件", "数字模式软件"],
    kinds: ["接收", "接收", "接收", "接收", "数字模式"],
    chipSets: SOFTWARE.map((item) => [...item.chips]),
    softwareDescs: SOFTWARE.map((item) => item.desc),
    webTitle: "在线收听 / WEB SDR",
    webMeta: "4 在线 · 无需本地硬件",
    webLabels: ["站点 / 运营", "覆盖 / 能力", "方式"],
    webEmptyTitle: "说明未列出",
    xrefLabel: "SEE ALSO",
    xrefNote:
      "本页只列出平台名称与说明。查看站点位置或打开接收机，请前往「SDR 在线接收站地图」；观测本地信号，请前往「SDR 瀑布图」。",
    xrefNames: ["SDR 在线接收站地图", "SDR 瀑布图"],
  },
  en: {
    title: "Software Defined Radio",
    suffix: "SOFTWARE RADIO",
    kicker: "MODES / SOFTWARE DEFINED RADIO",
    count: "5 concepts · 5 programs · 4 online",
    subtitle: "Concepts · architecture · common software",
    scope: null,
    monitorTitle: "SPECTRUM · WATERFALL",
    iqQuad: "Quadrature",
    monitorNote: "Illustrative · not live readings",
    chainTitle: "SIGNAL PATH",
    chainMeta: "5 concepts · definition → display",
    roles: ["Definition", "Method", "Architecture", "Device", "View"],
    segments: ["Principle", "Principle", "Principle", "Hardware", "Display"],
    chainLegend: "Principle 3 → Hardware 1 → Display 1",
    chainNote: "The node glyphs are illustrative only, not a spectrum or a measured curve.",
    translatedTerm: "Quadrature sampling",
    softwareTitle: "SOFTWARE BENCH",
    softwareMeta: "5 programs · 4 receive + 1 digital",
    groupNames: ["Receive software", "Digital Modes"],
    groupNotes: [
      "Pick by platform and plugins",
      "Weak-signal digital modes over SDR transmit and receive",
    ],
    groupAria: ["Receive software", "Digital mode software"],
    kinds: ["Reception", "Reception", "Reception", "Reception", "Digital Modes"],
    chipSets: EN_SOFTWARE.map((item) => [...item[1]]),
    softwareDescs: EN_SOFTWARE.map((item) => item[2]),
    webTitle: "WEB SDR",
    webMeta: "4 online · no local hardware",
    webLabels: ["Site / operator", "Coverage / capability", "Method"],
    webEmptyTitle: "Not listed in the description",
    xrefLabel: "SEE ALSO",
    xrefNote:
      "This page lists platform names and descriptions only. Use the Online SDR Receiver Map to locate stations or open a receiver. Use SDR Waterfall to view local signals.",
    xrefNames: ["Online SDR Receiver Map", "SDR Waterfall"],
  },
  es: {
    title: "Radio definida por software",
    suffix: "RADIO POR SOFTWARE",
    kicker: "MODOS / RADIO DEFINIDA POR SOFTWARE",
    count: "5 conceptos · 5 programas · 4 en línea",
    subtitle: "Conceptos · arquitectura · software habitual",
    scope: null,
    monitorTitle: "ESPECTRO · CASCADA",
    iqQuad: "Cuadratura",
    monitorNote: "Ilustrativo · no son lecturas reales",
    chainTitle: "CADENA DE SEÑAL / SIGNAL PATH",
    chainMeta: "5 conceptos · de la definición a la pantalla",
    roles: ["Definición", "Método", "Arquitectura", "Dispositivo", "Vista"],
    segments: ["Principio", "Principio", "Principio", "Hardware", "Pantalla"],
    chainLegend: "Principio 3 → Hardware 1 → Pantalla 1",
    chainNote: "Los iconos de nodo son solo ilustrativos, no un espectro ni una curva medida.",
    translatedTerm: "Muestreo en cuadratura",
    softwareTitle: "BANCO DE SOFTWARE / SOFTWARE",
    softwareMeta: "5 programas · 4 recepción + 1 digital",
    groupNames: ["Software de recepción", "Modos digitales"],
    groupNotes: [
      "Elige según plataforma y complementos",
      "Modos digitales de señal débil sobre emisión y recepción SDR",
    ],
    groupAria: ["Software de recepción", "Software de modos digitales"],
    kinds: ["Recepción", "Recepción", "Recepción", "Recepción", "Modos digitales"],
    chipSets: ES_SOFTWARE.map((item) => [...item[1]]),
    softwareDescs: ES_SOFTWARE.map((item) => item[2]),
    webTitle: "ESCUCHA EN LÍNEA / WEB SDR",
    webMeta: "4 en línea · sin hardware local",
    webLabels: ["Sitio / operador", "Cobertura / capacidad", "Método"],
    webEmptyTitle: "No se indica en la descripción",
    xrefLabel: "VER TAMBIÉN",
    xrefNote:
      "Esta página solo muestra los nombres y las descripciones de las plataformas. Usa el Mapa de receptores SDR en línea para localizar estaciones o abrir un receptor. Para ver señales locales, usa Cascada SDR.",
    xrefNames: ["Mapa de receptores SDR en línea", "Cascada SDR"],
  },
} as const;

const PANELS = [".md-sdr-chain-panel", ".md-sdr-software-panel", ".md-sdr-web-panel"];

async function openSdr(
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
  await page.goto("/sdr");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-sdr-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-sdr-node-term").nth(1)).toContainText(COPY[locale].translatedTerm);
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

// 两路同频同幅，每个四分之一周期弧长相同。交替检查过零点与峰谷，防止把反相画成正交。
async function expectQuadrature(paths: Locator, quarters: number, mid: number) {
  await expect(paths).toHaveCount(2);
  const [i, q] = await paths.evaluateAll(
    (els, n) => els.map((el) => {
      const path = el as SVGPathElement;
      const step = path.getTotalLength() / n;
      return Array.from({ length: n + 1 }, (_, k) => {
        const { x, y } = path.getPointAtLength(step * k);
        return { x, y };
      });
    }),
    quarters,
  );
  const amplitude = mid - i[1].y;
  expect(amplitude).toBeGreaterThan(1);
  const cycle = [mid, mid - amplitude, mid, mid + amplitude];
  for (let k = 0; k <= quarters; k++) {
    expect(i[k].x).toBeCloseTo(q[k].x, 0);
    expect(i[k].y, `I @ ${k}/4`).toBeCloseTo(cycle[k % 4], 0);
    expect(q[k].y, `Q @ ${k}/4`).toBeCloseTo(cycle[(k + 3) % 4], 0);
  }
}

function measureSdrLayout() {
  const q = (sel: string) => document.querySelector(sel) as HTMLElement;
  const cs = (sel: string) => getComputedStyle(q(sel));
  const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-sdr-scope"].map(
    (sel) => q(sel).getBoundingClientRect(),
  );
  const panelMetaVisible = [
    ".md-sdr-chain-panel",
    ".md-sdr-software-panel",
    ".md-sdr-web-panel",
  ].map((panel) => {
    const meta = q(`${panel} .md-panel-head-meta`);
    const rect = meta.getBoundingClientRect();
    return {
      panel,
      visible: getComputedStyle(meta).position === "static" && rect.width > 0,
    };
  });
  const labels: number[] = [];
  for (const el of Array.from(document.querySelectorAll(".md-sdr-page *"))) {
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
  const node = q(".md-sdr-node");
  const secondNode = document.querySelectorAll(".md-sdr-node")[1] as HTMLElement;
  const softRx = q(".md-sdr-soft-group[data-group='rx'] .md-sdr-soft-grid");
  const monitor = q(".md-sdr-monitor");
  const overflowers = [
    ".md-sdr-node",
    ".md-sdr-soft",
    ".md-sdr-web-row",
    ".md-sdr-xref",
    ".md-sdr-soft-group-head",
    ".md-sdr-soft-head",
  ].flatMap((sel) =>
    Array.from(document.querySelectorAll(sel))
      .filter((el) => el.scrollWidth - el.clientWidth > 1)
      .map((el) => sel),
  );
  const brokenLabels = [
    ".md-sdr-node-role",
    ".md-sdr-node-seg",
    ".md-sdr-soft-kind",
    ".md-sdr-soft-chips span",
  ].flatMap((sel) =>
    Array.from(document.querySelectorAll(sel))
      .filter((el) => el.getBoundingClientRect().height > 26)
      .map((el) => `${sel}:${el.textContent?.trim()}`),
  );
  const webRow = q(".md-sdr-web-row");
  return {
    headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
    overflow: document.documentElement.scrollWidth - innerWidth,
    titleSize: cs(".md-article-title").fontSize,
    headWidth: Math.round(q(".md-page-head").getBoundingClientRect().width),
    headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
    actionsRow: cs(".md-page-head-actions").gridRowStart,
    headSideAlign: cs(".md-sdr-head-side").alignItems,
    headSideDir: cs(".md-sdr-head-side").flexDirection,
    scopeSize: cs(".md-sdr-scope").fontSize,
    countGap: cs(".md-sdr-count").columnGap,
    monitorDisplay: getComputedStyle(monitor).display,
    monitorWidth: Math.round(monitor.getBoundingClientRect().width),
    chainCols: cs(".md-sdr-chain").gridTemplateColumns.split(" ").length,
    nodeDisplay: getComputedStyle(node).display,
    nodeAreas: getComputedStyle(node).gridTemplateAreas,
    figureMaxWidth: cs(".md-sdr-node-figure").maxWidth,
    connectorDisplay: getComputedStyle(secondNode, "::before").display,
    softwareCols: cs(".md-sdr-software").gridTemplateColumns.split(" ").length,
    softGridCols: getComputedStyle(softRx).gridTemplateColumns.split(" ").length,
    webAreas: getComputedStyle(webRow).gridTemplateAreas,
    webFieldCols: cs(".md-sdr-web-fields").gridTemplateColumns.split(" ").length,
    webFieldsMargin: cs(".md-sdr-web-fields").marginTop,
    xrefLinks: document.querySelectorAll(".md-sdr-page a").length,
    panelMetaVisible,
    minLabelFont: labels.length ? Math.min(...labels) : 0,
    labelCount: labels.length,
    selectorCount: document.querySelectorAll(
      ".md-sdr-page input, .md-sdr-page select, .md-sdr-page button, .md-sdr-page textarea",
    ).length,
    overflowers,
    brokenLabels,
  };
}

test("现代风软件定义无线电 SDR：页头监看与概念链由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSdr(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "软件定义无线电 SDR" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-sdr-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-sdr-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-sdr-count i")).toHaveText(["·", "·"]);
  await expect(page.locator(".md-sdr-count i").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-sdr-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-sdr-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 监看：20 根频谱柱（2 根峰值）、瀑布条纹、载波竖带、I/Q 双曲线与读图提示。
  const monitor = page.locator(".md-sdr-monitor");
  await expect(monitor.locator(".md-sdr-monitor-head span")).toHaveText([
    "频谱 · 瀑布 / SPECTRUM",
    "f → · t ↓",
  ]);
  const scope = monitor.locator(".md-sdr-screen");
  await expect(scope).toHaveAttribute("aria-hidden", "true");
  const bars = scope.locator(".md-sdr-screen-bars i");
  await expect(bars).toHaveCount(BARS.length);
  expect(await bars.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.height))).toEqual(
    BARS.map((height) => `${height}%`),
  );
  await expect(scope.locator(".md-sdr-screen-bars i[data-on='1']")).toHaveCount(2);
  expect(await bars.evaluateAll((els) => els.map((el) => el.getAttribute("data-on")))).toEqual(
    BARS.map((_, index) => (index === 8 || index === 9 ? "1" : "0")),
  );
  await expect(scope.locator(".md-sdr-screen-fall")).toHaveCount(1);
  await expect(scope.locator(".md-sdr-screen-carrier")).toHaveCount(1);
  await expect(scope.locator(".md-sdr-screen-tick")).toHaveText("f");
  await expect(monitor.locator(".md-sdr-iq-head span")).toHaveText(["I / Q", "正交"]);
  const iq = monitor.locator(".md-sdr-iq-svg");
  await expect(iq).toHaveAttribute("aria-hidden", "true");
  await expect(iq.locator(".md-sdr-iq-axis")).toHaveCount(1);
  await expect(iq.locator(".md-sdr-iq-i")).toHaveCount(1);
  await expect(iq.locator(".md-sdr-iq-q")).toHaveCount(1);
  await expectQuadrature(iq.locator(".md-sdr-iq-i, .md-sdr-iq-q"), 10, 16);
  await expect(monitor.locator(".md-sdr-monitor-note")).toHaveText("示意 · 非实测读数");

  // 概念链：5 站按 core 原顺序，站号 / 角色 / 术语 / 形态小图 / 说明 / 分段。
  const chain = page.locator(".md-sdr-chain-panel");
  const chainTitle = chain.locator(".md-panel-head-title");
  await expect(chainTitle).toHaveText("概念链 / SIGNAL PATH");
  await expect(chainTitle).toHaveJSProperty("tagName", "H2");
  expect(await chainTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(chain.locator(".md-panel-head-meta")).toHaveText("5 概念 · 从定义到显示");
  const nodes = chain.locator(".md-sdr-node");
  await expect(nodes).toHaveCount(NODES.length);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-role")))).toEqual([
    "definition",
    "method",
    "architecture",
    "device",
    "view",
  ]);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-seg")))).toEqual([
    "principle",
    "principle",
    "principle",
    "hardware",
    "display",
  ]);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "accent",
    "blue",
    "violet",
    "green",
    "gold",
  ]);
  for (const [index, item] of NODES.entries()) {
    const node = nodes.nth(index);
    const no = `0${index + 1}`;
    const glyph = GLYPHS[index];
    await expect(node.locator(".md-sdr-node-no")).toHaveText(no);
    await expect(node.locator(".md-sdr-node-no")).toHaveAttribute("aria-hidden", "true");
    await expect(node.locator(".md-sdr-node-role")).toHaveText(item.role);
    await expect(node.locator(".md-sdr-node-term")).toContainText(item.term);
    await expect(node.locator(".md-sdr-node-term")).toHaveAccessibleName(
      `概念 ${no} ${item.term} ${item.en}`,
    );
    await expect(node.locator(".md-sdr-node-term i")).toHaveText(item.en);
    await expect(node.locator(".md-sdr-node-text")).toHaveText(item.text);
    await expect(node.locator(".md-sdr-node-seg")).toHaveText(item.seg);
    const svg = node.locator(".md-sdr-node-figure svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveAttribute("viewBox", "0 0 88 44");
    await expect(svg.locator(".md-sdr-glyph-line")).toHaveCount(glyph.line);
    await expect(svg.locator(".md-sdr-glyph-grid")).toHaveCount(glyph.grid);
    await expect(svg.locator(".md-sdr-glyph-mark")).toHaveCount(glyph.mark);
    await expect(svg.locator(".md-sdr-glyph-iq")).toHaveCount(glyph.iq);
    await expect(svg.locator(".md-sdr-glyph-input")).toHaveCount(glyph.input);
    await expect(svg.locator(".md-sdr-glyph-box")).toHaveCount(glyph.box);
    await expect(svg.locator(".md-sdr-glyph-ring")).toHaveCount(glyph.ring);
    await expect(svg.locator(".md-sdr-glyph-screen")).toHaveCount(glyph.screen);
    await expect(svg.locator(".md-sdr-glyph-band")).toHaveCount(glyph.band);
    await expect(svg.locator(".md-sdr-glyph-carrier")).toHaveCount(glyph.carrier);
    await expect(svg.locator(".md-sdr-glyph-text")).toHaveText([...glyph.text]);
  }
  await expectQuadrature(nodes.nth(1).locator(".md-sdr-glyph-line"), 6, 22);
  await expect(chain.locator(".md-sdr-chain-legend-item")).toHaveText(
    "原理 3 → 硬件 1 → 显示 1",
  );
  await expect(chain.locator(".md-sdr-chain-legend-item i")).toHaveText(["→", "→"]);
  await expect(chain.locator(".md-sdr-chain-legend-item i").first()).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(chain.locator(".md-sdr-chain-legend-note")).toHaveText(
    "节点小图只表示形态示意，不是频谱或实测曲线。",
  );
  await expect(page.locator(".md-sdr-panel-foot")).toHaveCount(0);
});

test("现代风软件定义无线电 SDR：软件台分组与在线收听三列字段", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSdr(page);
  await revealAll(page);

  // 软件台：左接收 4 张 2×2，右数字模式 1 张；平台标签只摘原文用词。
  const software = page.locator(".md-sdr-software-panel");
  await expect(software.locator(".md-panel-head-title")).toHaveText("软件台 / SOFTWARE");
  await expect(software.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(software.locator(".md-panel-head-meta")).toHaveText("5 软件 · 接收 4 + 数字模式 1");
  const groups = software.locator(".md-sdr-soft-group");
  await expect(groups).toHaveCount(2);
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-group")))).toEqual([
    "rx",
    "digital",
  ]);
  await expect(groups.locator(".md-sdr-soft-group-name")).toHaveText(["接收软件", "数字模式"]);
  await expect(groups.locator(".md-sdr-soft-group-en")).toHaveText(["RECEIVE", "DIGITAL"]);
  await expect(groups.locator(".md-sdr-soft-group-note")).toHaveText([
    "按平台与插件选择",
    "基于 SDR 收发的弱信号数字模式",
  ]);
  await expect(groups.nth(0)).toHaveAttribute("aria-label", "接收软件");
  await expect(groups.nth(1)).toHaveAttribute("aria-label", "数字模式软件");
  await expect(groups.nth(0).locator(".md-sdr-soft")).toHaveCount(4);
  await expect(groups.nth(1).locator(".md-sdr-soft")).toHaveCount(1);
  const cards = software.locator(".md-sdr-soft");
  await expect(cards).toHaveCount(SOFTWARE.length);
  for (const [index, item] of SOFTWARE.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-group", item.group);
    await expect(card.locator(".md-sdr-soft-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-sdr-soft-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-sdr-soft-name")).toHaveText(item.name);
    await expect(card.locator(".md-sdr-soft-kind")).toHaveText(
      item.group === "digital" ? "数字模式" : "接收",
    );
    await expect(card.locator(".md-sdr-soft-chips span")).toHaveText([...item.chips]);
    await expect(card.locator(".md-sdr-soft-text")).toHaveText(item.desc);
    await expect(card.getByRole("heading")).toHaveAccessibleName(item.name);
  }
  await expect(software.locator("a")).toHaveCount(0);

  // 在线收听：4 行 + 三列字段；缺项保持 — 并带提示文字。
  const web = page.locator(".md-sdr-web-panel");
  await expect(web.locator(".md-panel-head-title")).toHaveText("在线收听 / WEB SDR");
  await expect(web.locator(".md-panel-head-meta")).toHaveText("4 在线 · 无需本地硬件");
  const rows = web.locator(".md-sdr-web-row");
  await expect(rows).toHaveCount(WEB.length);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-web")))).toEqual([
    "1",
    "2",
    "3",
    "4",
  ]);
  for (const [index, item] of WEB.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-sdr-web-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-sdr-web-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-sdr-web-name")).toHaveText(item.name);
    await expect(row.locator(".md-sdr-web-text")).toHaveText(item.desc);
    await expect(row.locator(".md-sdr-web-label")).toHaveText(["站点 / 运营", "覆盖 / 能力", "方式"]);
    await expect(row.locator(".md-sdr-web-value")).toHaveText([...item.fields]);
    await expect(row.getByRole("heading")).toHaveAccessibleName(item.name);
    const empties = row.locator(".md-sdr-web-value--empty");
    await expect(empties).toHaveCount(item.empty.length);
    for (const fieldIndex of item.empty) {
      const cell = row.locator(".md-sdr-web-value").nth(fieldIndex);
      await expect(cell).toHaveText("—");
      await expect(cell).toHaveClass(/md-sdr-web-value--empty/);
      await expect(cell).toHaveAttribute("title", COPY.zh.webEmptyTitle);
    }
  }
  await expect(web.locator(".md-sdr-web-value--empty")).toHaveCount(2);

  // SEE ALSO：地图负责定位和打开接收机，瀑布图用于本地观测。
  const xref = web.locator(".md-sdr-xref");
  await expect(xref.locator(".md-sdr-xref-label")).toHaveText("SEE ALSO");
  const links = xref.locator("a.md-sdr-xref-item");
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute("href", "/sdr-map");
  await expect(links.nth(0).locator("b")).toHaveText("SDR 在线接收站地图");
  await expect(links.nth(0).locator("i")).toHaveText("/sdr-map");
  await expect(links.nth(1)).toHaveAttribute("href", "/sdr-waterfall");
  await expect(links.nth(1).locator("b")).toHaveText("SDR 瀑布图");
  await expect(links.nth(1).locator("i")).toHaveText("/sdr-waterfall");
  await expect(xref.locator(".md-sdr-xref-note")).toHaveText(COPY.zh.xrefNote);

  // 本页只读：除两条 SEE ALSO 链接外没有输入、按钮或外链。
  await expect(
    page.locator(".md-sdr-page input, .md-sdr-page select, .md-sdr-page button, .md-sdr-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-sdr-page a")).toHaveCount(2);
});

test("现代风软件定义无线电 SDR：中文页尾外壳提供三题自测和四条相关主题", async ({ page }) => {
  await openSdr(page);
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
    ["GNU Radio", "/gnuradio"],
    ["收发信机", "/transceiver"],
    ["数字模式", "/modes"],
    ["在线 SDR 接收站", "/sdr-map"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

test("现代风软件定义无线电 SDR：内部排版检测能识别断字与溢出", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await openSdr(page, { locale: "en" });
  await revealAll(page);
  const good = await page.evaluate(measureSdrLayout);
  expect(good.overflowers).toEqual([]);
  expect(good.brokenLabels).toEqual([]);
  const css = await page.addStyleTag({
    content: `.md-sdr-soft-chips span { width: 24px; white-space: normal; } .md-sdr-web-name { white-space: nowrap; font-size: 160px; }`,
  });
  const bad = await page.evaluate(measureSdrLayout);
  expect(bad.brokenLabels.some((item) => item.includes("Windows"))).toBe(true);
  expect(bad.overflowers.length).toBeGreaterThan(0);
  await css.evaluate((el) => el.remove());
  const restored = await page.evaluate(measureSdrLayout);
  expect(restored.brokenLabels).toEqual([]);
  expect(restored.overflowers).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风软件定义无线电 SDR：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openSdr(page, { locale });
    await revealAll(page);
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-sdr-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-sdr-monitor-head span").first()).toHaveText(copy.monitorTitle);
    await expect(page.locator(".md-sdr-iq-head span").nth(1)).toHaveText(copy.iqQuad);
    await expect(page.locator(".md-sdr-monitor-note")).toHaveText(copy.monitorNote);
    await expect(page.locator(".md-sdr-chain-panel .md-panel-head-title")).toHaveText(copy.chainTitle);
    await expect(page.locator(".md-sdr-chain-panel .md-panel-head-meta")).toHaveText(copy.chainMeta);
    await expect(page.locator(".md-sdr-node-role")).toHaveText([...copy.roles]);
    await expect(page.locator(".md-sdr-node-seg")).toHaveText([...copy.segments]);
    await expect(page.locator(".md-sdr-chain-legend-item")).toHaveText(copy.chainLegend);
    await expect(page.locator(".md-sdr-chain-legend-note")).toHaveText(copy.chainNote);
    await expect(page.locator(".md-sdr-count > span")).toHaveText(
      copy.count.split(" · ").map((text, i) => (i === 2 ? text : `${text} ·`)),
    );
    await expect(page.locator(".md-sdr-software-panel .md-panel-head-title")).toHaveText(
      copy.softwareTitle,
    );
    await expect(page.locator(".md-sdr-software-panel .md-panel-head-meta")).toHaveText(
      copy.softwareMeta,
    );
    await expect(page.locator(".md-sdr-soft-group-name")).toHaveText([...copy.groupNames]);
    await expect(page.locator(".md-sdr-soft-group-en")).toHaveText(["RECEIVE", "DIGITAL"]);
    await expect(page.locator(".md-sdr-soft-group-note")).toHaveText([...copy.groupNotes]);
    await expect(page.locator(".md-sdr-soft-group")).toHaveCount(2);
    await expect(page.locator(".md-sdr-soft-group").nth(0)).toHaveAttribute(
      "aria-label",
      copy.groupAria[0],
    );
    await expect(page.locator(".md-sdr-soft-group").nth(1)).toHaveAttribute(
      "aria-label",
      copy.groupAria[1],
    );
    await expect(page.locator(".md-sdr-soft-kind")).toHaveText([...copy.kinds]);
    await expect(page.locator(".md-sdr-soft-text")).toHaveText([...copy.softwareDescs]);
    for (const [index, chips] of copy.chipSets.entries()) {
      await expect(page.locator(".md-sdr-soft").nth(index).locator(".md-sdr-soft-chips span")).toHaveText([
        ...chips,
      ]);
    }
    await expect(page.locator(".md-sdr-web-panel .md-panel-head-title")).toHaveText(copy.webTitle);
    await expect(page.locator(".md-sdr-web-panel .md-panel-head-meta")).toHaveText(copy.webMeta);
    await expect(page.locator(".md-sdr-web-row").first().locator(".md-sdr-web-label")).toHaveText([
      ...copy.webLabels,
    ]);
    await expect(page.locator(".md-sdr-xref-label")).toHaveText(copy.xrefLabel);
    await expect(page.locator(".md-sdr-xref-note")).toHaveText(copy.xrefNote);
    await expect(page.locator(".md-sdr-xref-item b")).toHaveText([...copy.xrefNames]);

    const webRows = page.locator(".md-sdr-web-row");
    if (locale === "en") {
      for (const [index, [name, desc, fields]] of EN_WEB.entries()) {
        const row = webRows.nth(index);
        await expect(row.locator(".md-sdr-web-name")).toHaveText(name);
        await expect(row.locator(".md-sdr-web-text")).toHaveText(desc);
        await expect(row.locator(".md-sdr-web-value")).toHaveText([...fields]);
      }
      await expect(page.locator(".md-sdr-web-value--empty")).toHaveCount(2);
      await expect(page.locator(".md-sdr-web-value--empty").first()).toHaveAttribute(
        "title",
        copy.webEmptyTitle,
      );
    }
    if (locale === "es") {
      for (const [index, [name, desc, fields]] of ES_WEB.entries()) {
        const row = webRows.nth(index);
        await expect(row.locator(".md-sdr-web-name")).toHaveText(name);
        await expect(row.locator(".md-sdr-web-text")).toHaveText(desc);
        await expect(row.locator(".md-sdr-web-value")).toHaveText([...fields]);
      }
      await expect(page.locator(".md-sdr-web-value--empty")).toHaveCount(2);
      await expect(page.locator(".md-sdr-node-role")).toHaveText([
        "Definición",
        "Método",
        "Arquitectura",
        "Dispositivo",
        "Vista",
      ]);
    }
    if (locale === "zh") {
      await expect(page.locator(".md-sdr-scope")).toHaveText(COPY.zh.scope);
    } else {
      await expect(page.locator(".md-sdr-page")).not.toContainText(/\p{Script=Han}/u);
      const concept = locale === "en" ? "Concept" : "Concepto";
      await expect(page.locator(".md-sdr-node-term").nth(1)).toHaveAccessibleName(
        `${concept} 02 ${copy.translatedTerm} IQ`,
      );
    }
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    // `title` 等属性不在 `innerText` 里，单独收集，防止提示文字夹带设计措辞。
    const surface = await page.locator(".md-sdr-page").evaluate((root) => [
      root.innerText,
      ...Array.from(root.querySelectorAll("[title]"), (node) => node.getAttribute("title") ?? ""),
    ].join("\n"));
    expect(surface).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增事实|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos|in the source|en la fuente/i,
    );

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(measureSdrLayout);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.overflowers, `${tag} 卡片内溢出`).toEqual([]);
      expect(layout.brokenLabels, `${tag} 标签断字`).toEqual([]);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe("12px");
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      expect(layout.xrefLinks, `${tag} 两条 SEE ALSO 链接`).toBe(2);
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
        expect(layout.monitorWidth, tag).toBe(318);
        expect(layout.chainCols, tag).toBe(5);
        expect(layout.nodeDisplay, tag).toBe("flex");
        expect(layout.figureMaxWidth, tag).toBe("none");
        expect(layout.connectorDisplay, tag).not.toBe("none");
        expect(layout.softwareCols, tag).toBe(2);
        expect(layout.softGridCols, tag).toBe(2);
        expect(layout.webAreas, tag).toBe("none");
        expect(layout.webFieldCols, tag).toBe(3);
        expect(layout.webFieldsMargin, tag).toBe("0px");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, `${tag} 监看铺满页头`).toBe(layout.headWidth);
        expect(layout.chainCols, tag).toBe(2);
        expect(layout.nodeDisplay, tag).toBe("flex");
        expect(layout.figureMaxWidth, tag).toBe("320px");
        expect(layout.connectorDisplay, tag).toBe("none");
        expect(layout.softwareCols, tag).toBe(1);
        expect(layout.softGridCols, tag).toBe(2);
        expect(layout.webAreas, tag).toContain('"no id"');
        expect(layout.webAreas, tag).toContain('"no fields"');
        expect(layout.webFieldCols, tag).toBe(3);
        expect(layout.webFieldsMargin, tag).toBe("8px");
      } else if (width >= 480) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, `${tag} 监看占满页头`).toBe(layout.headWidth);
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.nodeDisplay, tag).toBe("grid");
        expect(layout.nodeAreas, tag).toContain('"head figure"');
        expect(layout.nodeAreas, tag).toContain('"seg figure"');
        expect(layout.figureMaxWidth, tag).toBe("168px");
        expect(layout.connectorDisplay, tag).toBe("none");
        expect(layout.softwareCols, tag).toBe(1);
        expect(layout.softGridCols, tag).toBe(1);
        expect(layout.webFieldCols, tag).toBe(2);
        expect(layout.webFieldsMargin, tag).toBe("8px");
      } else {
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.nodeDisplay, tag).toBe("flex");
        expect(layout.connectorDisplay, tag).toBe("none");
        expect(layout.softwareCols, tag).toBe(1);
        expect(layout.softGridCols, tag).toBe(1);
        expect(layout.webFieldCols, tag).toBe(2);
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-sdr-page").innerText();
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
  test(`现代风软件定义无线电 SDR：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openSdr(page, { theme, locale });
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

test("像素风软件定义无线电 SDR：保留旧版三组概念网格", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/sdr");
  await expect(page.getByRole("heading", { name: "软件定义无线电 SDR" })).toBeVisible();
  await expect(page.locator(".md-sdr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("常用软件");
  expect(mainText).toContain("在线收听（无需本地硬件）");
  expect(mainText).toContain("Software Defined Radio，用软件完成调制解调、滤波等大部分信号处理。");
  expect(mainText).toContain("荷兰 Twente 大学运营，全球多站点，浏览器直接收听。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Muestreo en cuadratura");
  await expect(page.locator("main")).toContainText("Cascada de espectro");
  await expect(page.locator(".md-sdr-page")).toHaveCount(0);
});
