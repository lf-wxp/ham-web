import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 APRS 自动位置报告系统（`/aprs`，S9 台站报告链 STATION CHAIN）。
 *
 * 覆盖：页头派生计数（5 概念 · 5 区域 / 4 频率 · 4 用途）与 318px 台站链 5 节点 /
 * 报告链 APRS 导语 + 逆向链路（定位 → 信标 → 数字中继 → IGate）与三枚箭头 /
 * 频率台 144.3–145.2 MHz 频率尺（10 刻度 + 4 频点，144.640 双环点共用）与 4 张频点卡 /
 * 用法台 4 张带形态图标的用法卡 / 页尾自测与 3 条相关主题 / 三语 × 多宽度版式与不溢出 /
 * 深浅色 axe 扫描；像素风保留旧版三张双列卡，只做冒烟。
 */

const STATIONS = [
  { key: "GPS", tone: "blue" },
  { key: "TX", tone: "accent" },
  { key: "DIGI", tone: "gold" },
  { key: "IGATE", tone: "green" },
  { key: "NET", tone: "green" },
] as const;

const NODES = [
  { role: "collect", tone: "blue", en: "GPS / POSITION", no: "02" },
  { role: "transmit", tone: "accent", en: "BEACON", no: "03" },
  { role: "relay", tone: "gold", en: "DIGIPEATER", no: "04" },
  { role: "gate", tone: "green", en: "INTERNET GATEWAY", no: "05" },
] as const;

const FREQ_GROUPS = [
  { value: "144.390", tone: "blue", shared: "0", pos: "left:10.00%", regions: 1 },
  { value: "144.640", tone: "accent", shared: "1", pos: "left:37.78%", regions: 2 },
  { value: "144.800", tone: "green", shared: "0", pos: "left:55.56%", regions: 1 },
  { value: "145.175", tone: "gold", shared: "0", pos: "left:97.22%", regions: 1 },
] as const;

const DIAL_TICKS = [
  "left:0.00%",
  "left:11.11%",
  "left:22.22%",
  "left:33.33%",
  "left:44.44%",
  "left:55.56%",
  "left:66.67%",
  "left:77.78%",
  "left:88.89%",
  "left:100.00%",
] as const;

const DIAL_MAJORS = ["144.3", "144.6", "144.9", "145.2"] as const;

const USES = [
  { glyph: "track", tone: "accent" },
  { glyph: "weather", tone: "blue" },
  { glyph: "message", tone: "green" },
  { glyph: "emergency", tone: "gold" },
] as const;

const COPY = {
  zh: {
    title: "APRS 自动位置报告系统",
    suffix: "AUTOMATIC POSITION REPORTING",
    kicker: "MODES / APRS",
    count: "5 概念 · 5 区域 / 4 频率 · 4 用途",
    subtitle: "定位追踪 · 气象站 · 短消息",
    scope:
      "本页介绍 APRS 的系统概念、常用频率与主要用途，不展开报文编码、SSID 规划、路径设置或设备配置。",
    stationTitle: "台站链 / STATION CHAIN",
    stationNames: ["定位", "信标", "数字中继", "IGate", "全球跟踪"],
    stationNote: "只示意流向：不是每个分组都必经全部节点。",
    stationAria: "APRS 台站链：定位、信标、数字中继、IGate、全球跟踪",
    chainTitle: "报告链 / CORE CONCEPTS",
    chainMeta: "5 概念",
    leadName: "APRS",
    leadRole: "系统",
    leadEn: "AUTOMATIC PACKET REPORTING SYSTEM",
    leadText: "Automatic Packet Reporting System，用分组无线电自动广播位置、气象、短消息等信息。",
    nodeNames: ["定位", "信标", "数字中继", "IGate"],
    nodeRoles: ["采集", "发射", "转发", "汇入"],
    nodeTexts: [
      "通过 GPS 获取坐标，用 AX.25 分组经 VHF 发射，由数字中继（digipeater）转发。",
      "台站按设定周期自动发送位置或状态分组。",
      "digipeater，接收并转发 APRS 分组，扩大覆盖范围。",
      "互联网网关，把收到的 APRS 分组转发到互联网，实现全球跟踪。",
    ],
    handoffs: [
      "GPS 坐标 → AX.25 分组 → VHF",
      "按设定周期自动发送",
      "接收并转发 · 扩大覆盖范围",
      "互联网 · 全球跟踪",
    ],
    chainFoot: "箭头只表示信息流向，不代表每个分组都必须经过数字中继与 IGate。",
    freqTitle: "频率台 / COMMON FREQUENCIES",
    freqMeta: "5 区域 / 4 频率",
    dialTitle: "频率尺 / FREQUENCY DIAL",
    dialRange: "144.300–145.200 MHz · 等比",
    dialFoot:
      "同一频点 144.640 MHz 同时登记为中国与日本（日本标注 9600 bps）；频率尺只示意位置，不表示功率、带宽或使用条件。",
    dialAria:
      "频率尺：144.390 MHz 北美 / ITU 二区；144.640 MHz 中国、日本（9600 bps）；144.800 MHz 欧洲 / ITU 一区；145.175 MHz 澳大利亚。按 144.300 至 145.200 MHz 等比放置，只示意位置。",
    sharedRegion: "中国·日本",
    dialRegions: ["北美", "中国·日本", "欧洲", "澳大利亚"],
    regionNames: ["北美 / ITU 二区", "中国", "日本", "欧洲 / ITU 一区", "澳大利亚"],
    freqCounts: ["1 区域", "2 区域 · 共用", "1 区域", "1 区域"],
    freqTexts: [
      "北美 / ITU 二区 APRS 标准频率（VHF）。",
      "中国 APRS 常用频率。",
      "日本 APRS 频率（9600 bps）。",
      "欧洲 / ITU 一区 APRS 标准频率。",
      "澳大利亚 APRS 频率。",
    ],
    usesTitle: "用法台 / MAIN USES",
    usesMeta: "4 用途",
    usesNames: ["位置追踪", "气象站", "短消息", "应急定位"],
    usesTexts: [
      "车辆、徒步、气球、船舶实时位置显示在地图上。",
      "自动上传温湿度、气压、风速等数据。",
      "台站之间发送文本消息与问候。",
      "灾害中用于人员与物资定位，是应急通信重要手段。",
    ],
    usesFoot: "四个图标只表示形态（轨迹 / 气象 / 文本 / 应急），不是 APRS 报文格式、符号码或设备界面。",
  },
  en: {
    title: "APRS automatic position reporting",
    suffix: "AUTOMATIC POSITION REPORTING",
    kicker: "MODES / APRS",
    count: "5 concepts · 5 regions / 4 frequencies · 4 uses",
    subtitle: "Position tracking · weather stations · short messages",
    scope:
      "This guide covers APRS basics, common frequencies and main uses. It does not cover message encoding, SSID planning, path configuration or device setup.",
    stationTitle: "STATION CHAIN",
    stationNames: ["Positioning", "Beacon", "Digipeater", "IGate", "Worldwide tracking"],
    stationNote: "Flow direction only: not every packet passes through every node.",
    stationAria:
      "APRS station chain: Positioning, Beacon, Digipeater, IGate, Worldwide tracking",
    chainTitle: "CORE CONCEPTS",
    chainMeta: "5 concepts",
    leadName: "APRS",
    leadRole: "System",
    leadEn: "AUTOMATIC PACKET REPORTING SYSTEM",
    leadText:
      "Automatic Packet Reporting System: broadcasts position, weather, short messages and similar information automatically by packet radio.",
    nodeNames: ["Positioning", "Beacon", "Digipeater", "IGate"],
    nodeRoles: ["Collect", "Transmit", "Relay", "Feed"],
    nodeTexts: [
      "Coordinates are obtained from GPS, transmitted on VHF as AX.25 packets and relayed by digipeaters.",
      "The station automatically sends position or status packets at a set interval.",
      "Digipeater: receives and retransmits APRS packets, extending coverage.",
      "Internet gateway: forwards received APRS packets to the Internet, enabling worldwide tracking.",
    ],
    handoffs: [
      "GPS coordinates → AX.25 packets → VHF",
      "Sent automatically at a set interval",
      "Receive and relay · extend coverage",
      "Internet · worldwide tracking",
    ],
    chainFoot:
      "The arrows only show the direction of information; not every packet has to pass through a digipeater and an IGate.",
    freqTitle: "COMMON FREQUENCIES",
    freqMeta: "5 regions / 4 frequencies",
    dialTitle: "FREQUENCY DIAL",
    dialRange: "144.300–145.200 MHz · linear scale",
    dialFoot:
      "The same 144.640 MHz channel is listed for both China and Japan (Japan marked 9600 bps); the dial only shows relative positions, not power, bandwidth or operating conditions.",
    dialAria:
      "Frequency dial: 144.390 MHz North America / ITU Region 2; 144.640 MHz China, Japan (9600 bps); 144.800 MHz Europe / ITU Region 1; 145.175 MHz Australia. Laid out linearly from 144.300 to 145.200 MHz; positions are illustrative only.",
    sharedRegion: "China & Japan",
    dialRegions: ["North America", "China & Japan", "Europe", "Australia"],
    regionNames: [
      "North America / ITU Region 2",
      "China",
      "Japan",
      "Europe / ITU Region 1",
      "Australia",
    ],
    freqCounts: ["1 region", "2 regions · shared", "1 region", "1 region"],
    freqTexts: [
      "Standard APRS frequency in North America / ITU Region 2 (VHF).",
      "Commonly used APRS frequency in China.",
      "APRS frequency in Japan (9600 bps).",
      "Standard APRS frequency in Europe / ITU Region 1.",
      "APRS frequency in Australia.",
    ],
    usesTitle: "MAIN USES",
    usesMeta: "4 uses",
    usesNames: ["Position tracking", "Weather station", "Short messages", "Emergency positioning"],
    usesTexts: [
      "Real-time positions of vehicles, walkers, balloons and ships shown on a map.",
      "Automatically uploads temperature, humidity, pressure, wind speed and other data.",
      "Text messages and greetings sent between stations.",
      "Used to locate people and supplies during disasters — an important means of emergency communication.",
    ],
    usesFoot:
      "The four icons only show the shape of each use (track / weather / text / emergency); they are not APRS message formats, symbol codes or device screens.",
  },
  es: {
    title: "APRS: reporte automático de posición",
    suffix: "REPORTE AUTOMÁTICO DE POSICIÓN",
    kicker: "MODOS / APRS",
    count: "5 conceptos · 5 regiones / 4 frecuencias · 4 usos",
    subtitle: "Seguimiento de posición · estaciones meteorológicas · mensajes cortos",
    scope:
      "Esta guía presenta los conceptos básicos, las frecuencias habituales y los principales usos de APRS. No aborda la codificación de mensajes, la planificación de SSID ni la configuración de rutas o equipos.",
    stationTitle: "CADENA DE ESTACIONES / STATION CHAIN",
    stationNames: ["Posicionamiento", "Baliza", "Repetidor digital (digipeater)", "IGate", "Seguimiento mundial"],
    stationNote: "Solo indica la dirección del flujo: no todos los paquetes pasan por todos los nodos.",
    stationAria:
      "Cadena de estaciones APRS: Posicionamiento, Baliza, Repetidor digital (digipeater), IGate, Seguimiento mundial",
    chainTitle: "CADENA DE INFORMES / CORE CONCEPTS",
    chainMeta: "5 conceptos",
    leadName: "APRS",
    leadRole: "Sistema",
    leadEn: "AUTOMATIC PACKET REPORTING SYSTEM",
    leadText:
      "Automatic Packet Reporting System: difunde automáticamente posición, datos meteorológicos, mensajes cortos y similares mediante radio por paquetes.",
    nodeNames: ["Posicionamiento", "Baliza", "Repetidor digital (digipeater)", "IGate"],
    nodeRoles: ["Captura", "Transmisión", "Reenvío", "Conexión"],
    nodeTexts: [
      "Las coordenadas se obtienen por GPS, se transmiten en VHF como paquetes AX.25 y se reenvían mediante digipeaters.",
      "La estación envía automáticamente paquetes de posición o de estado a intervalos prefijados.",
      "Digipeater: recibe y reemite paquetes APRS, ampliando la cobertura.",
      "Pasarela de Internet: reenvía los paquetes APRS recibidos a Internet, lo que permite el seguimiento mundial.",
    ],
    handoffs: [
      "Coordenadas GPS → paquetes AX.25 → VHF",
      "Envío automático a intervalos fijados",
      "Recibe y reenvía · amplía la cobertura",
      "Internet · seguimiento mundial",
    ],
    chainFoot:
      "Las flechas solo indican la dirección de la información; no todos los paquetes tienen que pasar por un repetidor digital y una IGate.",
    freqTitle: "BANCO DE FRECUENCIAS / COMMON FREQUENCIES",
    freqMeta: "5 regiones / 4 frecuencias",
    dialTitle: "ESCALA DE FRECUENCIAS / FREQUENCY DIAL",
    dialRange: "144.300–145.200 MHz · escala lineal",
    dialFoot:
      "La misma frecuencia de 144.640 MHz está registrada para China y Japón (Japón indicado como 9600 bps); la escala solo muestra la posición relativa, no la potencia, el ancho de banda ni las condiciones de uso.",
    dialAria:
      "Escala de frecuencias: 144.390 MHz Norteamérica / Región 2 de la UIT; 144.640 MHz China, Japón (9600 bps); 144.800 MHz Europa / Región 1 de la UIT; 145.175 MHz Australia. Distribuida de forma lineal de 144.300 a 145.200 MHz; solo indica la posición.",
    sharedRegion: "China y Japón",
    dialRegions: ["Norteamérica", "China y Japón", "Europa", "Australia"],
    regionNames: [
      "Norteamérica / Región 2 de la UIT",
      "China",
      "Japón",
      "Europa / Región 1 de la UIT",
      "Australia",
    ],
    freqCounts: ["1 región", "2 regiones · compartida", "1 región", "1 región"],
    freqTexts: [
      "Frecuencia APRS estándar en Norteamérica / Región 2 de la UIT (VHF).",
      "Frecuencia APRS habitual en China.",
      "Frecuencia APRS en Japón (9600 bps).",
      "Frecuencia APRS estándar en Europa / Región 1 de la UIT.",
      "Frecuencia APRS en Australia.",
    ],
    usesTitle: "BANCO DE USOS / MAIN USES",
    usesMeta: "4 usos",
    usesNames: [
      "Seguimiento de posición",
      "Estación meteorológica",
      "Mensajes cortos",
      "Localización de emergencia",
    ],
    usesTexts: [
      "Posiciones en tiempo real de vehículos, senderistas, globos y barcos mostradas en un mapa.",
      "Sube automáticamente temperatura, humedad, presión, velocidad del viento y otros datos.",
      "Mensajes de texto y saludos enviados entre estaciones.",
      "Se usa para localizar personas y suministros en catástrofes: un medio importante de las comunicaciones de emergencia.",
    ],
    usesFoot:
      "Los cuatro iconos solo representan la forma de cada uso (recorrido / meteorología / texto / emergencia); no son formatos de mensaje APRS, códigos de símbolo ni pantallas de equipos.",
  },
} as const;

const PANELS = [".md-apr-chain-panel", ".md-apr-freq-panel", ".md-apr-uses-panel"];

async function openAprs(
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
  await page.goto("/aprs");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-apr-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-apr-lead-name")).toHaveText(COPY[locale].leadName);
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

function measureAprLayout() {
  const q = (sel: string) => document.querySelector(sel) as HTMLElement;
  const cs = (sel: string) => getComputedStyle(q(sel));
  const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-apr-scope"].map(
    (sel) => q(sel).getBoundingClientRect(),
  );
  const panelMetaVisible = [
    ".md-apr-chain-panel",
    ".md-apr-freq-panel",
    ".md-apr-uses-panel",
  ].map((panel) => {
    const meta = q(`${panel} .md-panel-head-meta`);
    const rect = meta.getBoundingClientRect();
    return {
      panel,
      visible: getComputedStyle(meta).position === "static" && rect.width > 0,
    };
  });
  const labels: number[] = [];
  for (const el of Array.from(document.querySelectorAll(".md-apr-page *"))) {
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
  const overflowers = [
    ".md-apr-station",
    ".md-apr-station-node",
    ".md-apr-chain",
    ".md-apr-lead",
    ".md-apr-node",
    ".md-apr-rail",
    ".md-apr-rail-plot",
    ".md-apr-freqs",
    ".md-apr-freq",
    ".md-apr-uses",
    ".md-apr-use",
    ".md-panel-foot",
    ".md-apr-scope",
  ].flatMap((sel) =>
    Array.from(document.querySelectorAll(sel))
      .filter((el) => el.scrollWidth - el.clientWidth > 1)
      .map((el) => sel),
  );
  const markerLabels = Array.from(document.querySelectorAll(".md-apr-marker-label"));
  const markerRegions = Array.from(document.querySelectorAll(".md-apr-marker-region"));
  const tickLabels = Array.from(document.querySelectorAll(".md-apr-tick span"));
  const dialLabels = [...markerLabels, ...markerRegions, ...tickLabels];
  const boxes = dialLabels.map((el) => el.getBoundingClientRect());
  const names = dialLabels.map((el) => el.textContent?.trim() ?? "");
  const overlaps: string[] = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 1 && y > 1) overlaps.push(`${names[i]} × ${names[j]}`);
    }
  }
  const station = q(".md-apr-station");
  const stationRect = station.getBoundingClientRect();
  const stationList = q(".md-apr-station-list");
  const stationListStyle = getComputedStyle(stationList);
  const headRect = q(".md-page-head").getBoundingClientRect();
  const nodeLink = q(".md-apr-link");
  const glyph = q(".md-apr-use-glyph").getBoundingClientRect();
  return {
    headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
    overflow: document.documentElement.scrollWidth - innerWidth,
    titleSize: cs(".md-article-title").fontSize,
    titleEnSize: cs(".md-apr-title-en").fontSize,
    scopeSize: cs(".md-apr-scope").fontSize,
    countSize: cs(".md-apr-count").fontSize,
    roleSize: cs(".md-apr-node-role").fontSize,
    nodeEnSize: cs(".md-apr-node-en").fontSize,
    handoffSize: cs(".md-apr-node-handoff").fontSize,
    stationNoteSize: cs(".md-apr-station-note").fontSize,
    markerRegionSize: cs(".md-apr-marker-region").fontSize,
    railFootSize: cs(".md-apr-rail-foot").fontSize,
    freqUnitSize: cs(".md-apr-freq-unit").fontSize,
    freqCountSize: cs(".md-apr-freq-count").fontSize,
    regionTagSize: cs(".md-apr-freq-region i").fontSize,
    bodySizes: Array.from(
      document.querySelectorAll(".md-apr-node-text, .md-apr-freq-text, .md-apr-use-text"),
      (el) => getComputedStyle(el).fontSize,
    ),
    countGap: cs(".md-apr-count").columnGap,
    headWidth: Math.round(headRect.width),
    headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
    actionsRow: cs(".md-page-head-actions").gridRowStart,
    stationWidth: Math.round(stationRect.width),
    stationListDisplay: stationRect.width > 0 ? stationListStyle.display : "hidden",
    stationListCols:
      stationRect.width > 0 && stationListStyle.display === "grid"
        ? stationListStyle.gridTemplateColumns.split(" ").filter(Boolean).length
        : 0,
    chainCols: cs(".md-apr-chain").gridTemplateColumns.split(" ").length,
    linkDisplay: getComputedStyle(nodeLink).display,
    freqCols: cs(".md-apr-freqs").gridTemplateColumns.split(" ").length,
    usesCols: cs(".md-apr-uses").gridTemplateColumns.split(" ").length,
    glyphHeight: glyph.height,
    glyphWidth: glyph.width,
    nodeNameSize: cs(".md-apr-node-name").fontSize,
    freqValueSize: cs(".md-apr-freq-value").fontSize,
    markerLabelTops: markerLabels.map((el) => Math.round(el.getBoundingClientRect().top)),
    markerRegionTops: markerRegions.map((el) => Math.round(el.getBoundingClientRect().top)),
    overlaps,
    overflowers,
    panelMetaVisible,
    minLabelFont: labels.length ? Math.min(...labels) : 0,
    labelCount: labels.length,
    selectorCount: document.querySelectorAll(
      ".md-apr-page input, .md-apr-page select, .md-apr-page button, .md-apr-page textarea",
    ).length,
    linkCount: document.querySelectorAll(".md-apr-page a").length,
  };
}

test("现代风 APRS：页头台站链、报告链、频率台与用法台由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAprs(page);
  await revealAll(page);
  const copy = COPY.zh;

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: copy.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-apr-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-apr-count")).toHaveText(copy.count);
  await expect(page.locator(".md-apr-count i")).toHaveText(["·", "·"]);
  await expect(page.locator(".md-apr-count i").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-apr-scope")).toHaveText(copy.scope);
  await expect(page.locator(".md-apr-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-apr-scope")).not.toContainText("路由外壳");
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 台站链：5 个节点（短键 / 名称 / 色调）+ 读屏名 + 读图提示；整块没有签名徽标。
  const station = page.locator(".md-apr-station");
  await expect(station.locator(".md-apr-station-head span").first()).toHaveText(copy.stationTitle);
  await expect(station.locator(".md-apr-station-head span").last()).toHaveText("05");
  const stationNodes = station.locator(".md-apr-station-node");
  await expect(stationNodes).toHaveCount(5);
  expect(await stationNodes.evaluateAll((els) => els.map((el) => el.getAttribute("role")))).toEqual([
    "listitem",
    "listitem",
    "listitem",
    "listitem",
    "listitem",
  ]);
  expect(
    await stationNodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual([...STATIONS.map((item) => item.tone)]);
  await expect(station.locator(".md-apr-station-key")).toHaveText([...STATIONS.map((item) => item.key)]);
  await expect(station.locator(".md-apr-station-body b")).toHaveText([...copy.stationNames]);
  await expect(station.locator(".md-apr-station-dot").first()).toHaveAttribute("aria-hidden", "true");
  await expect(station.locator(".md-apr-station-list")).toHaveAttribute("aria-label", copy.stationAria);
  await expect(station.locator(".md-apr-station-note")).toHaveText(copy.stationNote);

  // 报告链：APRS 做导语，四条链路卡按「定位 → 信标 → 数字中继 → IGate」排列。
  const chain = page.locator(".md-apr-chain-panel");
  const chainTitle = chain.locator(".md-panel-head-title");
  await expect(chainTitle).toHaveText(copy.chainTitle);
  await expect(chainTitle).toHaveJSProperty("tagName", "H2");
  expect(await chainTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(chain.locator(".md-panel-head-meta")).toHaveText(copy.chainMeta);
  const lead = chain.locator(".md-apr-lead");
  await expect(lead).toHaveAttribute("aria-labelledby", "md-apr-lead-name");
  await expect(lead.locator(".md-apr-lead-no")).toHaveText("01");
  await expect(lead.locator(".md-apr-lead-no")).toHaveAttribute("aria-hidden", "true");
  await expect(lead.locator(".md-apr-lead-name")).toHaveText(copy.leadName);
  await expect(lead.locator(".md-apr-lead-name")).toHaveJSProperty("tagName", "H3");
  await expect(lead.locator(".md-apr-lead-role")).toHaveText(copy.leadRole);
  await expect(lead.locator(".md-apr-lead-en")).toHaveText(copy.leadEn);
  await expect(lead.locator(".md-apr-lead-text")).toHaveText(copy.leadText);

  const nodes = chain.locator(".md-apr-node");
  await expect(nodes).toHaveCount(NODES.length);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-role")))).toEqual([
    ...NODES.map((node) => node.role),
  ]);
  expect(await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    ...NODES.map((node) => node.tone),
  ]);
  await expect(nodes.locator(".md-apr-node-no")).toHaveText([...NODES.map((node) => node.no)]);
  await expect(nodes.locator(".md-apr-node-no").first()).toHaveAttribute("aria-hidden", "true");
  await expect(nodes.locator(".md-apr-node-role")).toHaveText([...copy.nodeRoles]);
  await expect(nodes.locator(".md-apr-node-en")).toHaveText([...NODES.map((node) => node.en)]);
  await expect(nodes.locator(".md-apr-node-name")).toHaveText([...copy.nodeNames]);
  await expect(nodes.locator(".md-apr-node-text")).toHaveText([...copy.nodeTexts]);
  await expect(nodes.locator(".md-apr-node-handoff")).toHaveText([...copy.handoffs]);
  for (let i = 0; i < NODES.length; i++) {
    await expect(nodes.nth(i)).toHaveRole("article");
    await expect(nodes.nth(i)).toHaveAttribute("aria-labelledby", `md-apr-node-${i + 1}`);
    await expect(nodes.nth(i)).toHaveAccessibleName(copy.nodeNames[i]);
  }
  const links = chain.locator(".md-apr-link");
  await expect(links).toHaveCount(3);
  await expect(links.first()).toHaveAttribute("aria-hidden", "true");
  await expect(links.locator("i")).toHaveCount(3);
  await expect(chain.locator(".md-panel-foot")).toHaveText(copy.chainFoot);

  // 频率台：10 根刻度、4 个频点，144.640 用双环点标出中日共用；4 张频点卡保留逐句原文。
  const freq = page.locator(".md-apr-freq-panel");
  await expect(freq.locator(".md-panel-head-title")).toHaveText(copy.freqTitle);
  await expect(freq.locator(".md-panel-head-meta")).toHaveText(copy.freqMeta);
  const rail = freq.locator(".md-apr-rail");
  const dialPlot = rail.locator(".md-apr-rail-plot");
  await expect(dialPlot).toHaveRole("img");
  await expect(dialPlot).toHaveAttribute("aria-label", copy.dialAria);
  await expect(rail.locator(".md-apr-rail-head")).not.toHaveAttribute("aria-hidden", "true");
  await expect(rail.locator(".md-apr-rail-foot")).not.toHaveAttribute("aria-hidden", "true");
  await expect(rail.locator(".md-apr-rail-head span").first()).toHaveText(copy.dialTitle);
  await expect(rail.locator(".md-apr-rail-note")).toHaveText(copy.dialRange);
  const ticks = rail.locator(".md-apr-tick");
  await expect(ticks).toHaveCount(DIAL_TICKS.length);
  expect(await ticks.evaluateAll((els) => els.map((el) => el.getAttribute("style")))).toEqual([
    ...DIAL_TICKS,
  ]);
  await expect(ticks.locator("span")).toHaveText([...DIAL_MAJORS]);
  await expect(rail.locator(".md-apr-rail-foot")).toHaveText(copy.dialFoot);
  const markers = rail.locator(".md-apr-marker");
  await expect(markers).toHaveCount(FREQ_GROUPS.length);
  expect(await markers.evaluateAll((els) => els.map((el) => el.getAttribute("style")))).toEqual([
    ...FREQ_GROUPS.map((group) => group.pos),
  ]);
  expect(await markers.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    ...FREQ_GROUPS.map((group) => group.tone),
  ]);
  expect(await markers.evaluateAll((els) => els.map((el) => el.getAttribute("data-shared")))).toEqual([
    ...FREQ_GROUPS.map((group) => group.shared),
  ]);
  await expect(markers.locator(".md-apr-marker-dot")).toHaveCount(4);
  await expect(markers.locator(".md-apr-marker-dot").first()).toHaveAttribute("aria-hidden", "true");
  await expect(markers.locator(".md-apr-marker-label")).toHaveText([
    ...FREQ_GROUPS.map((group) => group.value),
  ]);
  await expect(markers.locator(".md-apr-marker-region")).toHaveText([...copy.dialRegions]);

  const freqCards = freq.locator(".md-apr-freq");
  await expect(freqCards).toHaveCount(FREQ_GROUPS.length);
  expect(await freqCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    ...FREQ_GROUPS.map((group) => group.tone),
  ]);
  await expect(freqCards.locator(".md-apr-freq-value")).toHaveText([
    ...FREQ_GROUPS.map((group) => group.value),
  ]);
  await expect(freqCards.locator(".md-apr-freq-unit")).toHaveText(["MHz", "MHz", "MHz", "MHz"]);
  await expect(freqCards.locator(".md-apr-freq-count")).toHaveText([...copy.freqCounts]);
  await expect(freqCards.locator(".md-apr-freq-region > span")).toHaveText([...copy.regionNames]);
  await expect(freqCards.locator(".md-apr-freq-region i")).toHaveText(["9600 bps"]);
  await expect(freqCards.locator(".md-apr-freq-text")).toHaveText([...copy.freqTexts]);
  await expect(freqCards.nth(1).locator(".md-apr-freq-row")).toHaveCount(2);
  for (let i = 0; i < FREQ_GROUPS.length; i++) {
    await expect(freqCards.nth(i)).toHaveRole("article");
    await expect(freqCards.nth(i)).toHaveAttribute("aria-labelledby", `md-apr-freq-${i + 1}`);
  }

  // 用法台：4 张形态卡，图标 aria-hidden，脚注只保留读图提示。
  const uses = page.locator(".md-apr-uses-panel");
  await expect(uses.locator(".md-panel-head-title")).toHaveText(copy.usesTitle);
  await expect(uses.locator(".md-panel-head-meta")).toHaveText(copy.usesMeta);
  const useCards = uses.locator(".md-apr-use");
  await expect(useCards).toHaveCount(USES.length);
  expect(await useCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-glyph")))).toEqual([
    ...USES.map((item) => item.glyph),
  ]);
  expect(await useCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    ...USES.map((item) => item.tone),
  ]);
  await expect(useCards.locator(".md-apr-use-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(useCards.locator(".md-apr-use-no").first()).toHaveAttribute("aria-hidden", "true");
  await expect(useCards.locator(".md-apr-use-name")).toHaveText([...copy.usesNames]);
  await expect(useCards.locator(".md-apr-use-text")).toHaveText([...copy.usesTexts]);
  const glyphs = useCards.locator("svg.md-apr-use-glyph");
  await expect(glyphs).toHaveCount(4);
  // 共用 SVG 外壳后，图元必须仍在 SVG 命名空间内，不能只剩空画布。
  expect(await glyphs.evaluateAll((icons) => icons.map((icon) =>
    Array.from(icon.children, (shape) => shape instanceof SVGGeometryElement && shape.localName),
  ))).toEqual([
    ["path", "circle", "circle", "circle", "path"],
    ["circle", "path", "path"],
    ["rect", "path", "path", "circle", "circle", "circle"],
    ["circle", "circle", "path", "circle"],
  ]);
  for (let i = 0; i < USES.length; i++) {
    await expect(useCards.nth(i)).toHaveRole("article");
    await expect(useCards.nth(i)).toHaveAttribute("aria-labelledby", `md-apr-use-${i + 1}`);
    await expect(useCards.nth(i).locator("svg.md-apr-use-glyph")).toHaveAttribute("aria-hidden", "true");
  }
  await expect(uses.locator(".md-panel-foot")).toHaveText(copy.usesFoot);

  // 页面没有新增控件、链接或输入；设计期说明文字与页头签名徽标不得回流。
  expect(
    await page.locator(".md-apr-page input, .md-apr-page select, .md-apr-page textarea, .md-apr-page button, .md-apr-page a").count(),
  ).toBe(0);
  const surface = await page.locator(".md-apr-page").evaluate((root) =>
    [
      root.innerText,
      ...Array.from(root.querySelectorAll("[title]"), (node) => node.getAttribute("title") ?? ""),
    ].join("\n"),
  );
  expect(surface).not.toMatch(
    /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增|页尾位置|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos|en la fuente|textual/i,
  );
  expect(surface).not.toContain("{}");
  expect(surface).not.toContain("undefined");
});

test("现代风 APRS：中文页尾外壳提供三题自测和三条相关主题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAprs(page);
  const section = (name: string) =>
    page.locator("main .md-related section", {
      has: page.getByRole("heading", { name, exact: true }),
    });
  const quiz = section("自测 3 题");
  await expect(quiz.locator(".md-quiz")).toHaveCount(3);
  await expect(quiz.locator(".md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
  await expect(quiz.getByRole("button", { name: "换一组", exact: true })).toBeVisible();
  const related = section("相关主题");
  await expect(related.getByRole("link")).toHaveCount(3);
  for (const [name, href] of [
    ["Packet 分组无线电", "/packet"],
    ["常用频率", "/frequencies"],
    ["中继台与网关", "/repeater"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

test("现代风 APRS：内部版式检测能识别频率尺标签重叠与溢出", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await openAprs(page);
  await revealAll(page);
  const good = await page.evaluate(measureAprLayout);
  expect(good.overlaps).toEqual([]);
  expect(good.overflowers).toEqual([]);
  const overlap = await page.addStyleTag({
    content: ".md-apr-marker { left: 50% !important; }",
  });
  const broken = await page.evaluate(measureAprLayout);
  expect(
    broken.overlaps.some((pair) => pair.includes("144.390") && pair.includes("144.800")),
  ).toBe(true);
  await overlap.evaluate((el) => el.remove());
  const spill = await page.addStyleTag({
    content: ".md-apr-station-node { min-width: 900px; } .md-apr-rail-plot { width: 900px; }",
  });
  await page.setViewportSize({ width: 1024, height: 900 });
  await settleFrames(page);
  const wide = await page.evaluate(measureAprLayout);
  expect(wide.overflowers.length).toBeGreaterThan(0);
  await spill.evaluate((el) => el.remove());
  await page.setViewportSize({ width: 390, height: 900 });
  await settleFrames(page);
  const restored = await page.evaluate(measureAprLayout);
  expect(restored.overlaps).toEqual([]);
  expect(restored.overflowers).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 APRS：${locale} 派生内容、三语边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAprs(page, { locale });
    await revealAll(page);
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-apr-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-apr-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-apr-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-apr-station-head span").first()).toHaveText(copy.stationTitle);
    await expect(page.locator(".md-apr-station-body b")).toHaveText([...copy.stationNames]);
    await expect(page.locator(".md-apr-station-list")).toHaveAttribute("aria-label", copy.stationAria);
    await expect(page.locator(".md-apr-station-note")).toHaveText(copy.stationNote);
    await expect(page.locator(".md-apr-chain-panel .md-panel-head-title")).toHaveText(copy.chainTitle);
    await expect(page.locator(".md-apr-chain-panel .md-panel-head-meta")).toHaveText(copy.chainMeta);
    await expect(page.locator(".md-apr-lead-role")).toHaveText(copy.leadRole);
    await expect(page.locator(".md-apr-lead-text")).toHaveText(copy.leadText);
    await expect(page.locator(".md-apr-node-role")).toHaveText([...copy.nodeRoles]);
    await expect(page.locator(".md-apr-node-name")).toHaveText([...copy.nodeNames]);
    await expect(page.locator(".md-apr-node-text")).toHaveText([...copy.nodeTexts]);
    await expect(page.locator(".md-apr-node-handoff")).toHaveText([...copy.handoffs]);
    await expect(page.locator(".md-apr-chain-panel .md-panel-foot")).toHaveText(copy.chainFoot);
    await expect(page.locator(".md-apr-freq-panel .md-panel-head-title")).toHaveText(copy.freqTitle);
    await expect(page.locator(".md-apr-freq-panel .md-panel-head-meta")).toHaveText(copy.freqMeta);
    await expect(page.locator(".md-apr-rail-plot")).toHaveAttribute("aria-label", copy.dialAria);
    await expect(page.locator(".md-apr-rail-head")).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".md-apr-rail-foot")).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".md-apr-rail-head span").first()).toHaveText(copy.dialTitle);
    await expect(page.locator(".md-apr-rail-note")).toHaveText(copy.dialRange);
    await expect(page.locator(".md-apr-rail-foot")).toHaveText(copy.dialFoot);
    await expect(page.locator(".md-apr-marker-region")).toHaveText([...copy.dialRegions]);
    await expect(page.locator(".md-apr-freq-count")).toHaveText([...copy.freqCounts]);
    await expect(page.locator(".md-apr-freq-region > span")).toHaveText([...copy.regionNames]);
    await expect(page.locator(".md-apr-freq-text")).toHaveText([...copy.freqTexts]);
    await expect(page.locator(".md-apr-uses-panel .md-panel-head-title")).toHaveText(copy.usesTitle);
    await expect(page.locator(".md-apr-uses-panel .md-panel-head-meta")).toHaveText(copy.usesMeta);
    await expect(page.locator(".md-apr-use-name")).toHaveText([...copy.usesNames]);
    await expect(page.locator(".md-apr-use-text")).toHaveText([...copy.usesTexts]);
    await expect(page.locator(".md-apr-uses-panel .md-panel-foot")).toHaveText(copy.usesFoot);
    if (locale !== "zh") {
      await expect(page.locator(".md-apr-page")).not.toContainText(/\p{Script=Han}/u);
    }
    const surface = await page.locator(".md-apr-page").innerText();
    expect(surface).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增|页尾位置|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos|en la fuente|textual/i,
    );

    for (const width of [1440, 1024, 1023, 900, 820, 800, 768, 720, 719, 640, 480, 479, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(measureAprLayout);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.overflowers, `${tag} 卡片内溢出`).toEqual([]);
      expect(layout.overlaps, `${tag} 频率尺标签重叠`).toEqual([]);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.titleEnSize, tag).toBe(width < 480 ? "10px" : "11px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe(width < 720 ? "12px" : "12.5px");
      expect(layout.countSize, `${tag} 页头计数字号`).toBe("12px");
      expect(layout.nodeEnSize, `${tag} 链路英文小标字号`).toBe("9.5px");
      expect(layout.freqUnitSize, `${tag} 频点单位字号`).toBe("10.5px");
      expect(layout.regionTagSize, `${tag} 9600 bps 标签字号`).toBe("10.5px");
      const paragraphs = copy.nodeTexts.length + copy.freqTexts.length + copy.usesTexts.length;
      const expectedBodies =
        width < 720
          ? [
              ...Array(copy.nodeTexts.length).fill("12px"),
              ...Array(paragraphs - copy.nodeTexts.length).fill("12.5px"),
            ]
          : Array(paragraphs).fill("12.5px");
      expect(layout.bodySizes, `${tag} 链路、频点与用法正文`).toEqual(expectedBodies);
      if (locale === "zh") {
        expect(layout.roleSize, `${tag} 中文角色词`).toBe("12px");
        expect(layout.handoffSize, `${tag} 中文交接读数`).toBe("12px");
        expect(layout.stationNoteSize, `${tag} 中文台站链脚注`).toBe("12px");
        expect(layout.markerRegionSize, `${tag} 中文频率尺区域`).toBe("12px");
        expect(layout.railFootSize, `${tag} 中文频率尺脚注`).toBe("12px");
        expect(layout.freqCountSize, `${tag} 中文区域数`).toBe("12px");
      } else {
        expect(layout.roleSize, `${tag} 西文角色词`).toBe("11.5px");
        expect(layout.handoffSize, `${tag} 西文交接读数`).toBe("11px");
        expect(layout.stationNoteSize, `${tag} 西文台站链脚注`).toBe("11.5px");
        expect(layout.freqCountSize, `${tag} 西文区域数`).toBe("11.5px");
        expect(layout.markerRegionSize, `${tag} 西文频率尺区域`).toBe(width < 480 ? "11px" : "11.5px");
        expect(layout.railFootSize, `${tag} 西文频率尺脚注`).toBe(width < 720 ? "11px" : "11.5px");
      }
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      expect(layout.linkCount, `${tag} 页内无链接`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
      }
      // 图形按 96:56 等比排版，99.4px 宽在 Chromium 中实际高 57.96875px。
      expect(layout.glyphHeight, tag).toBeCloseTo(width >= 720 ? 58 : 52, 1);
      expect(layout.glyphHeight, `${tag} 用途图标保持比例`).toBeCloseTo(layout.glyphWidth * 56 / 96, 1);
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.stationWidth, `${tag} 台站链 318px`).toBe(318);
        expect(layout.stationListDisplay, tag).toBe("flex");
        expect(layout.chainCols, tag).toBe(7);
        expect(layout.linkDisplay, tag).toBe("flex");
        expect(layout.freqCols, tag).toBe(2);
        expect(layout.usesCols, tag).toBe(4);
        expect(layout.nodeNameSize, tag).toBe("17px");
        expect(layout.freqValueSize, tag).toBe("22px");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.stationWidth, `${tag} 台站链整宽`).toBe(layout.headWidth);
        expect(layout.stationListDisplay, tag).toBe("grid");
        expect(layout.stationListCols, tag).toBe(5);
        expect(layout.chainCols, tag).toBe(2);
        expect(layout.linkDisplay, tag).toBe("none");
        expect(layout.freqCols, tag).toBe(2);
        expect(layout.usesCols, tag).toBe(2);
        expect(layout.nodeNameSize, tag).toBe("17px");
        expect(layout.freqValueSize, tag).toBe("22px");
      } else if (width >= 480) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.stationWidth, `${tag} 台站链收起`).toBe(0);
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.linkDisplay, tag).toBe("none");
        expect(layout.freqCols, tag).toBe(1);
        expect(layout.usesCols, tag).toBe(1);
        expect(layout.nodeNameSize, tag).toBe("16px");
        expect(layout.freqValueSize, tag).toBe("22px");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.stationWidth, `${tag} 台站链收起`).toBe(0);
        expect(layout.chainCols, tag).toBe(1);
        expect(layout.freqCols, tag).toBe(1);
        expect(layout.usesCols, tag).toBe(1);
        expect(layout.nodeNameSize, tag).toBe("16px");
        expect(layout.freqValueSize, tag).toBe("20px");
      }
      // <480 时 144.640 与 144.800 只隔 0.16 MHz：频点与区域标签按奇偶各分两行。
      const [t0, t1, t2, t3] = layout.markerLabelTops;
      const [r0, r1, r2, r3] = layout.markerRegionTops;
      if (width < 480) {
        expect(t1 - t0, `${tag} 144.640 频点下移`).toBe(16);
        expect(t3 - t2, `${tag} 145.175 频点下移`).toBe(16);
        expect(r1 - r0, `${tag} 中国·日本 区域下移`).toBe(16);
        expect(r3 - r2, `${tag} 澳大利亚 区域下移`).toBe(16);
      } else {
        expect(new Set([t0, t1, t2, t3]).size, `${tag} 频点标签同一行`).toBe(1);
        expect(new Set([r0, r1, r2, r3]).size, `${tag} 区域标签同一行`).toBe(1);
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-apr-page").innerText();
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
  test(`现代风 APRS：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAprs(page, { theme, locale });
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

test("像素风 APRS：保留旧版三张双列卡", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/aprs");
  await expect(page.getByRole("heading", { name: "APRS 自动位置报告系统" })).toBeVisible();
  await expect(page.locator(".md-apr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("常用频率");
  expect(mainText).toContain("主要应用");
  expect(mainText).toContain("Automatic Packet Reporting System，用分组无线电自动广播位置、气象、短消息等信息。");
  const frequencies = page.locator("main section").filter({
    has: page.getByRole("heading", { name: "常用频率", exact: true }),
  });
  // 像素风逐行展示源数据，不能只检查日本的用途说明而漏掉对应频率。
  await expect(frequencies.locator('span:text-is("144.640 MHz") + span')).toHaveText([
    "中国 APRS 常用频率。",
    "日本 APRS 频率（9600 bps）。",
  ]);
  expect(mainText).toContain("灾害中用于人员与物资定位，是应急通信重要手段。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Estación meteorológica");
  await expect(page.locator("main")).toContainText("Frecuencia APRS en Australia.");
  await expect(page.locator(".md-apr-page")).toHaveCount(0);
});
