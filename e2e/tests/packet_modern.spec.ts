import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 Packet Radio 分组无线电（`/packet`，S9 分组装配台 PACKET BENCH）。
 *
 * 覆盖：页头派生计数（9 概念 · 3 应用 · 4 要点）与 330px 帧预览 / 协议栈 2 卡 + AX.25 帧
 * 7 格帧带（F01–F07、首尾 0x7E 橙、地址蓝）/ 台站链 3 卡 + 2 箭头 / 速率台导语 + 300·1200·9600
 * 三档 + Bell 202（双音 + 10 位帧）与 G3RUH（直接 FSK 流程 + 方波）/ 应用载荷 3 卡 /
 * 操作纪律 4 行（第 4 条金色）/ 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版
 * 三张列表卡，只做冒烟。
 */

const FRAME_FIELDS = [
  { key: "7E", flag: "1", tone: "" },
  { key: "ADDR", flag: "0", tone: "blue" },
  { key: "CTRL", flag: "0", tone: "" },
  { key: "PID", flag: "0", tone: "" },
  { key: "INFO", flag: "0", tone: "" },
  { key: "CRC", flag: "0", tone: "" },
  { key: "7E", flag: "1", tone: "" },
] as const;

const STATIONS = [
  { tone: "accent", en: "HOST ↔ TNC", no: "04" },
  { tone: "blue", en: "DATA ↔ AUDIO", no: "05" },
  { tone: "gold", en: "CALLSIGN PATH", no: "06" },
] as const;

const APPS = [
  { tone: "blue", glyph: "position", no: "PAYLOAD 01" },
  { tone: "gold", glyph: "board", no: "PAYLOAD 02" },
  { tone: "green", glyph: "mail", no: "PAYLOAD 03" },
] as const;

const COPY = {
  zh: {
    title: "Packet Radio 分组无线电",
    kicker: "MODES / PACKET RADIO",
    suffix: "AX.25 · TNC · WINLINK",
    count: "9 概念 · 3 应用 · 4 要点",
    subtitle: "AX.25 · TNC · Winlink 邮件网关",
    scope:
      "只做分组无线电的三层速查：协议、台站与速率，不展开报文编码、SSID 规划、TNC 参数或 Winlink 网关架设。",
    previewTitle: "帧预览 / FRAME PREVIEW",
    previewMeta: "AX.25 · 7 FIELD",
    previewNote: "0x7E 定界 · NRZI · 比特填充 · CRC-16",
    tapeAria:
      "AX.25 帧字段顺序：0x7E 标志、地址（呼号 + SSID，含扩展位）、控制、PID、信息、CRC-16 校验、0x7E 标志。",
    frameLabels: ["标志", "地址", "控制", "PID", "信息", "校验", "标志"],
    frameNotes: [
      "0x7E 定界",
      "呼号 + SSID · 扩展位",
      "控制字段",
      "PID 字段",
      "信息字段",
      "CRC-16 校验",
      "0x7E 定界",
    ],
    protocolTitle: "协议栈 / PROTOCOL STACK",
    protocolMeta: "3 概念 · Packet → AX.25 → 帧",
    protocolRoles: ["数据包", "链路层"],
    protocolReadouts: ["数据 → 带地址的包", "源呼号 · 目的呼号 · 校验"],
    frameRole: "帧结构",
    frameTag: "7 FIELD",
    frameFoot: "NRZI 编码 · 比特填充 · 0x7E 首尾定界",
    protocolFoot: "帧字段只示意字段顺序，等宽排版不代表实际字节长度。",
    stationTitle: "台站链 / STATION CHAIN",
    stationMeta: "3 概念 · 主机 → TNC → 空中",
    chainAria: "台站链：KISS 串行封装、TNC 终端节点控制器、数字中继。",
    stationRoles: ["串行封装", "终端节点控制器", "数字中继"],
    stationTags: [
      ["0xC0 定界", "0xDB 转义"],
      ["数据流", "电台音频"],
      ["呼号路径", "逐跳转发"],
    ],
    stationReadouts: ["主机 ⇄ TNC", "数据流 ⇄ 电台音频", "按呼号路径 · 逐跳转发"],
    chainFoot: "箭头只表示接口关系，不代表实际拓扑，也不表示每个分组都必须经过数字中继。",
    rateTitle: "速率台 / RATE DECK",
    rateMeta: "3 概念 · 300 / 1200 / 9600 baud",
    rateChips: ["1200 / 9600 baud", "HF 300 baud"],
    ladderNote: "档位示意 · 非线性轴 · 不是同一把等距刻度",
    ladderAria: "速率档位：HF 常用 300 baud，VHF 与 UHF 常用 1200 与 9600 baud。",
    rungModes: ["常用档", "Bell 202", "G3RUH"],
    modemRoles: ["AFSK", "直接 FSK"],
    bellTags: ["mark 1200 Hz", "space 2200 Hz", "1 起始 + 8 数据 + 1 停止"],
    g3ruhTags: ["直接 FSK", "平坦 9600 接口", "足够带宽", "非话音麦克风口"],
    bitAria: "Bell 202 位帧：1 个起始位 + 8 个数据位 + 1 个停止位。",
    bitStart: "起始位",
    bitStop: "停止位",
    g3ruhFlow: ["DATA", "直接 FSK", "电台 9600 接口"],
    rateFoot: "AFSK 双音、1+8+1 位帧与直接 FSK 方波只是调制形态示意，不表示实测频谱、电平或带宽。",
    appsTitle: "应用载荷 / PAYLOADS",
    appsMeta: "3 应用",
    appTags: ["位置 · 气象 · 短消息", "留言 · 文件", "全球邮件 · 应急"],
    appsFoot: "位置 / 公告板 / 邮件三种图标只表示应用形态，不是报文格式、设备界面或服务入口。",
    tipsTitle: "操作纪律 / OPERATING NOTES",
    tipsMeta: "4 条 · 硬件 / 接入 / 传播 / 频率",
    tipDomains: ["硬件", "接入", "传播", "频率"],
    tipEns: ["HARDWARE", "ACCESS", "PROPAGATION", "FREQUENCY"],
    tipKeys: ["声卡 + 软件", "Winlink Express", "HF · 覆盖远", "勿占话音频率"],
    tipsFoot: "操作域与关键词仅用于扫读。",
  },
  en: {
    title: "Packet Radio",
    kicker: "MODES / PACKET RADIO",
    suffix: "AX.25 · TNC · WINLINK",
    count: "9 concepts · 3 apps · 4 notes",
    subtitle: "AX.25 · TNC · Winlink email gateways",
    scope:
      "A three-layer quick reference for packet radio: protocol, station and rate. It does not cover message encoding, SSID planning, TNC parameters or Winlink gateway setup.",
    previewTitle: "FRAME PREVIEW",
    previewMeta: "AX.25 · 7 FIELD",
    previewNote: "0x7E delimiter · NRZI · bit stuffing · CRC-16",
    tapeAria:
      "AX.25 frame field order: 0x7E flag, Address (callsign + SSID, with extension bits), Control, PID, Information, CRC-16 check, 0x7E flag.",
    frameLabels: ["Flag", "Address", "Control", "PID", "Information", "Check", "Flag"],
    frameNotes: [
      "0x7E delimiter",
      "Callsign + SSID · extension bit",
      "Control field",
      "PID field",
      "Information field",
      "CRC-16 check",
      "0x7E delimiter",
    ],
    protocolTitle: "PROTOCOL STACK",
    protocolMeta: "3 concepts · Packet → AX.25 → frame",
    protocolRoles: ["Data packet", "Link layer"],
    protocolReadouts: ["Data → addressed packets", "Source call · destination call · check"],
    frameRole: "Frame structure",
    frameTag: "7 FIELD",
    frameFoot: "NRZI encoding · bit stuffing · 0x7E delimiters at both ends",
    protocolFoot:
      "The frame fields show field order only; equal widths do not represent actual byte lengths.",
    stationTitle: "STATION CHAIN",
    stationMeta: "3 concepts · Host → TNC → On air",
    chainAria:
      "Station chain: KISS serial encapsulation, TNC terminal node controller, Digipeater.",
    stationRoles: ["Serial encapsulation", "Terminal node controller", "Digipeater"],
    stationTags: [
      ["0xC0 delimiter", "0xDB escape"],
      ["Data stream", "Radio audio"],
      ["Callsign path", "Hop-by-hop relay"],
    ],
    stationReadouts: ["Host ⇄ TNC", "Data stream ⇄ radio audio", "Along the callsign path · hop by hop"],
    chainFoot:
      "Arrows show interface relationships only; they do not represent the actual topology or imply every packet passes through a digipeater.",
    rateTitle: "RATE DECK",
    rateMeta: "3 concepts · 300 / 1200 / 9600 baud",
    rateChips: ["1200 / 9600 baud", "HF 300 baud"],
    ladderNote: "Steps shown · non-linear axis · not one evenly spaced scale",
    ladderAria: "Rate steps: HF commonly 300 baud; VHF and UHF commonly 1200 and 9600 baud.",
    rungModes: ["Common", "Bell 202", "G3RUH"],
    modemRoles: ["AFSK", "Direct FSK"],
    bellTags: ["mark 1200 Hz", "space 2200 Hz", "1 start + 8 data + 1 stop"],
    g3ruhTags: [
      "Direct FSK",
      "Flat 9600 interface",
      "Enough bandwidth",
      "Non-voice microphone port",
    ],
    bitAria: "Bell 202 bit frame: 1 start bit + 8 data bits + 1 stop bit.",
    bitStart: "Start",
    bitStop: "Stop",
    g3ruhFlow: ["DATA", "Direct FSK", "Radio 9600 interface"],
    rateFoot:
      "The AFSK two tones, 1+8+1 bit frame and direct-FSK square wave only illustrate modulation shapes; they do not represent measured spectrum, levels or bandwidth.",
    appsTitle: "PAYLOADS",
    appsMeta: "3 apps",
    appTags: ["Position · weather · short messages", "Messages · files", "Global e-mail · emergency"],
    appsFoot:
      "The position / board / mail icons only show the shape of each application; they are not message formats, device screens or service entry points.",
    tipsTitle: "OPERATING NOTES",
    tipsMeta: "4 items · Hardware / Access / Propagation / Frequency",
    tipDomains: ["Hardware", "Access", "Propagation", "Frequency"],
    tipEns: ["HARDWARE", "ACCESS", "PROPAGATION", "FREQUENCY"],
    tipKeys: ["Sound card + software", "Winlink Express", "HF · long reach", "Do not occupy voice frequencies"],
    tipsFoot: "Domain tags and keywords are for quick scanning only.",
  },
  es: {
    title: "Radio por paquetes",
    kicker: "MODOS / PACKET RADIO",
    suffix: "AX.25 · TNC · WINLINK",
    count: "9 conceptos · 3 aplicaciones · 4 notas",
    subtitle: "AX.25 · TNC · pasarelas de correo Winlink",
    scope:
      "Consulta rápida en tres capas de la radio por paquetes: protocolo, estación y velocidad. No cubre la codificación de mensajes, la planificación de SSID, los parámetros del TNC ni la configuración de pasarelas Winlink.",
    previewTitle: "VISTA DE TRAMA",
    previewMeta: "AX.25 · 7 CAMPOS",
    previewNote: "Delimitador 0x7E · NRZI · relleno de bits · CRC-16",
    tapeAria:
      "Orden de campos de la trama AX.25: Bandera 0x7E, Dirección (indicativo + SSID, con bits de extensión), Control, PID, Información, Comprobación CRC-16, Bandera 0x7E.",
    frameLabels: ["Bandera", "Dirección", "Control", "PID", "Información", "Comprobación", "Bandera"],
    frameNotes: [
      "Delimitador 0x7E",
      "Indicativo + SSID · bit de extensión",
      "Campo de control",
      "Campo PID",
      "Campo de información",
      "Comprobación CRC-16",
      "Delimitador 0x7E",
    ],
    protocolTitle: "PILA DE PROTOCOLOS / PROTOCOL STACK",
    protocolMeta: "3 conceptos · Packet → AX.25 → trama",
    protocolRoles: ["Paquete de datos", "Capa de enlace"],
    protocolReadouts: [
      "Datos → paquetes con dirección",
      "Indicativo origen · indicativo destino · comprobación",
    ],
    frameRole: "Estructura de trama",
    frameTag: "7 CAMPOS",
    frameFoot: "Codificación NRZI · relleno de bits · delimitadores 0x7E al inicio y al final",
    protocolFoot:
      "Los campos de la trama solo muestran su orden; el ancho igual no representa longitudes reales en bytes.",
    stationTitle: "CADENA DE ESTACIONES / STATION CHAIN",
    stationMeta: "3 conceptos · Equipo → TNC → Aire",
    chainAria:
      "Cadena de estaciones: KISS encapsulado serie, TNC controlador de nodo terminal, Repetidor digital (digipeater).",
    stationRoles: ["Encapsulado serie", "Controlador de nodo terminal", "Repetidor digital (digipeater)"],
    stationTags: [
      ["Delimitador 0xC0", "Escape 0xDB"],
      ["Flujo de datos", "Audio de la radio"],
      ["Ruta de indicativos", "Reenvío salto a salto"],
    ],
    stationReadouts: [
      "Ordenador ⇄ TNC",
      "Flujo de datos ⇄ audio de la radio",
      "Según la ruta de indicativos · salto a salto",
    ],
    chainFoot:
      "Las flechas solo indican relaciones de interfaz: no representan la topología real ni implican que todos los paquetes pasen por un repetidor digital.",
    rateTitle: "BANCO DE VELOCIDADES / RATE DECK",
    rateMeta: "3 conceptos · 300 / 1200 / 9600 baudios",
    rateChips: ["1200 / 9600 baud", "HF 300 baud"],
    ladderNote: "Escalones ilustrativos · eje no lineal · no es una escala equidistante",
    ladderAria:
      "Escalones de velocidad: HF usa habitualmente 300 baudios; VHF y UHF, 1200 y 9600 baudios.",
    rungModes: ["Habitual", "Bell 202", "G3RUH"],
    modemRoles: ["AFSK", "FSK directa"],
    bellTags: ["marca de 1200 Hz", "espacio de 2200 Hz", "1 inicio + 8 datos + 1 parada"],
    g3ruhTags: [
      "FSK directa",
      "Interfaz 9600 plana",
      "Ancho de banda suficiente",
      "Puerto de micrófono no de voz",
    ],
    bitAria: "Trama de bits Bell 202: 1 bit de inicio + 8 bits de datos + 1 bit de parada.",
    bitStart: "Inicio",
    bitStop: "Parada",
    g3ruhFlow: ["DATA", "FSK directa", "Interfaz 9600 de la radio"],
    rateFoot:
      "Los dos tonos AFSK, la trama de bits 1+8+1 y la onda cuadrada de FSK directa solo ilustran formas de modulación; no representan espectro, niveles ni ancho de banda medidos.",
    appsTitle: "CARGAS ÚTILES / PAYLOADS",
    appsMeta: "3 aplicaciones",
    appTags: [
      "Posición · meteorología · mensajes cortos",
      "Mensajes · archivos",
      "Correo mundial · emergencia",
    ],
    appsFoot:
      "Los iconos de posición / tablón / correo solo representan la forma de cada aplicación; no son formatos de mensaje, pantallas de equipo ni puntos de entrada de servicio.",
    tipsTitle: "DISCIPLINA OPERATIVA / OPERATING NOTES",
    tipsMeta: "4 entradas · Hardware / Acceso / Propagación / Frecuencia",
    tipDomains: ["Hardware", "Acceso", "Propagación", "Frecuencia"],
    tipEns: ["HARDWARE", "ACCESS", "PROPAGATION", "FREQUENCY"],
    tipKeys: [
      "Tarjeta de sonido + software",
      "Winlink Express",
      "HF · largo alcance",
      "No ocupar frecuencias de voz",
    ],
    tipsFoot: "Las etiquetas de dominio y las palabras clave solo sirven para una lectura rápida.",
  },
} as const;

// 按正文阅读顺序独立列出原文；只从词典取译文，防止卡片漏渲染或拿错下标。
const BODY = [
  "把数据切成带地址的数据包，用 AX.25 协议传输。",
  "业余分组通信的链路层协议，含源/目的呼号与校验。",
  "以 0x7E 标志定界，含地址字段（呼号 + SSID，含扩展位）、控制与 PID 字段、信息字段及 CRC-16 校验；链路用 NRZI 编码与比特填充。",
  "Keep It Simple Stupid，TNC 与主机间的串行封装：0xC0 定界、0xDB 转义，使软件可替代硬件 TNC。",
  "终端节点控制器，在数据流与电台音频之间相互转换。",
  "数字中继，按呼号路径逐跳转发分组。",
  "VHF/UHF 常用 1200 / 9600 baud，HF 常用 300 baud。",
  "VHF 主流：AFSK，mark 1200 Hz、space 2200 Hz，1200 baud、1 个起始位 + 8 数据位 + 1 个停止位。",
  "直接 FSK 调制（不经音频 AFSK），需电台有平坦的 9600 接口与足够带宽，不能用普通话音麦克风口。",
  "基于 Packet 的位置、气象与短消息自动广播。",
  "业余分组公告板，可留言与收发文件。",
  "通过 HF/VHF 电台收发电子邮件的全球网关，应急通信刚需。",
  "现代 TNC 可用声卡 + 软件（如 Direwolf）替代专用硬件。",
  "Winlink 用 Winlink Express 接入，支持 Pactor / ARDOP / VARA 等协议。",
  "HF Packet 速度慢但覆盖远，适合长距离与应急场景。",
  "收发前确认频率占用情况，分组信号勿占用话音通联频率。",
];

const PANELS = [
  ".md-pkt-protocol",
  ".md-pkt-station-panel",
  ".md-pkt-rate-panel",
  ".md-pkt-apps-panel",
  ".md-pkt-tips-panel",
];

async function openPacket(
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
  await page.goto("/packet");
  await expect(page.locator(".md-pkt-page")).toBeVisible();
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-pkt-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(() => page.locator(".md-pkt-proto-role").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 协议角色译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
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

test("现代风 Packet Radio：页头、帧预览、协议栈与 AX.25 帧带", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPacket(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-pkt-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-pkt-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-pkt-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);

  const scope = page.locator(".md-pkt-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  await expect(scope).not.toContainText("页尾");
  await expect(scope).not.toContainText("路由外壳");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 帧预览：330px、7 格、首尾 0x7E 橙、地址蓝；整条带 role="img"。
  const preview = page.locator(".md-pkt-tape-mini");
  expect(Math.round((await preview.boundingBox())!.width)).toBe(330);
  await expect(preview.locator(".md-pkt-tape-mini-head span")).toHaveText([
    COPY.zh.previewTitle,
    COPY.zh.previewMeta,
  ]);
  await expect(preview.locator(".md-pkt-tape-mini-note")).toHaveText(COPY.zh.previewNote);
  const previewTape = preview.locator(".md-pkt-tape");
  await expect(previewTape).toHaveAttribute("role", "img");
  await expect(previewTape).toHaveAttribute("aria-label", COPY.zh.tapeAria);
  await expect(previewTape.locator(".md-pkt-tape-cell")).toHaveCount(7);
  await expect(previewTape.locator(".md-pkt-tape-cell b")).toHaveText(
    FRAME_FIELDS.map((field) => field.key),
  );
  await expect(previewTape.locator(".md-pkt-tape-cell i")).toHaveText([...COPY.zh.frameLabels]);
  expect(
    await previewTape
      .locator(".md-pkt-tape-cell")
      .evaluateAll((els) => els.map((el) => [el.getAttribute("data-flag"), el.getAttribute("data-tone")])),
  ).toEqual(FRAME_FIELDS.map((field) => [field.flag, field.tone]));
  const flagCell = previewTape.locator(".md-pkt-tape-cell").first();
  await expect(flagCell).toHaveCSS("border-top-color", await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.borderColor = "color-mix(in srgb, var(--md-accent) 46%, var(--md-border))";
    document.body.append(probe);
    const color = getComputedStyle(probe).borderTopColor;
    probe.remove();
    return color;
  }));

  // 协议栈：2 张协议卡 + AX.25 帧卡。
  const protocol = page.locator(".md-pkt-protocol");
  await expect(protocol.locator(".md-panel-head-title")).toHaveText(COPY.zh.protocolTitle);
  await expect(protocol.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(protocol.locator(".md-panel-head-meta")).toHaveText(COPY.zh.protocolMeta);
  const protoCards = protocol.locator(".md-pkt-proto-card");
  await expect(protoCards).toHaveCount(2);
  for (const [i, card] of (await protoCards.all()).entries()) {
    await expect(card).toHaveAttribute("aria-labelledby", `md-pkt-proto-${i + 1}`);
    await expect(card.locator(".md-pkt-proto-no")).toHaveText(`0${i + 1}`);
    await expect(card.locator(".md-pkt-proto-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-pkt-proto-role")).toHaveText(COPY.zh.protocolRoles[i]);
    await expect(card.locator(".md-pkt-proto-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-pkt-proto-readout")).toHaveText(COPY.zh.protocolReadouts[i]);
    const glyph = card.locator(".md-pkt-glyph");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    const glyphBox = await glyph.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
      return {
        preserve: el.getAttribute("preserveAspectRatio"),
        vw: vb[2],
        vh: vb[3],
        boxW: box.width,
        boxH: box.height,
      };
    });
    expect(glyphBox.preserve, "协议形态图不再用 preserveAspectRatio=none").toBeNull();
    expect(glyphBox.vh, "协议形态图 viewBox 高度保持 60").toBe(60);
    expect(glyphBox.vw / glyphBox.vh, "协议形态图宽高比跟随容器").toBeCloseTo(
      glyphBox.boxW / glyphBox.boxH,
      1,
    );
    if (i === 0) {
      await expect(glyph.locator("rect")).toHaveCount(3);
    } else {
      await expect(glyph.locator("rect")).toHaveCount(2);
      await expect(glyph.locator(".md-pkt-glyph-check")).toHaveCount(1);
    }
  }

  const frame = protocol.locator(".md-pkt-frame");
  await expect(frame).toHaveAttribute("aria-labelledby", "md-pkt-frame-name");
  await expect(frame.locator(".md-pkt-frame-name")).toHaveText("AX.25 帧");
  await expect(frame.locator(".md-pkt-frame-role")).toHaveText(COPY.zh.frameRole);
  await expect(frame.locator(".md-pkt-frame-tag")).toHaveText(COPY.zh.frameTag);
  const band = frame.locator(".md-pkt-frame-band");
  await expect(band).toHaveAttribute("role", "img");
  await expect(band).toHaveAttribute("aria-label", COPY.zh.tapeAria);
  const cells = band.locator(".md-pkt-frame-cell");
  await expect(cells).toHaveCount(7);
  await expect(band.locator(".md-pkt-frame-no")).toHaveText([
    "F01",
    "F02",
    "F03",
    "F04",
    "F05",
    "F06",
    "F07",
  ]);
  expect(await band.locator(".md-pkt-frame-no").evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden")))).toEqual([
    "true",
    "true",
    "true",
    "true",
    "true",
    "true",
    "true",
  ]);
  await expect(band.locator(".md-pkt-frame-key")).toHaveText(FRAME_FIELDS.map((field) => field.key));
  await expect(band.locator(".md-pkt-frame-label")).toHaveText([...COPY.zh.frameLabels]);
  await expect(band.locator(".md-pkt-frame-note")).toHaveText([...COPY.zh.frameNotes]);
  expect(
    await cells.evaluateAll((els) => els.map((el) => [el.getAttribute("data-flag"), el.getAttribute("data-tone")])),
  ).toEqual(FRAME_FIELDS.map((field) => [field.flag, field.tone]));
  await expect(frame.locator(".md-pkt-frame-foot")).toHaveText(COPY.zh.frameFoot);
  await expect(protocol.locator(".md-pkt-panel-foot")).toHaveText(COPY.zh.protocolFoot);

  // 设计板专用面板不进产品页；页面没有控件与链接。
  const pageText = await page.locator(".md-pkt-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文顺序",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-pkt-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-pkt-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 5 个面板 h2 → 2 协议 + 1 帧 + 3 台站 + 1 速率导语 + 2 调制 + 3 载荷 = 12 个 h3。
  await expect(page.locator(".md-pkt-page h1")).toHaveCount(1);
  await expect(page.locator(".md-pkt-page h2")).toHaveCount(5);
  await expect(page.locator(".md-pkt-page h3")).toHaveCount(12);
  // 章节号由 `read` 签名的 CSS 生成，文字断言捕获不到：面板标题的 ::before 必须为空。
  const panelTitles = page.locator(".md-pkt-page h2.md-panel-head-title");
  await expect(panelTitles).toHaveCount(5);
  expect(
    await panelTitles.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(PANELS.map(() => "none"));
});

test("现代风 Packet Radio：台站链、速率台、应用载荷与操作纪律", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPacket(page);

  const station = page.locator(".md-pkt-station-panel");
  await expect(station.locator(".md-panel-head-title")).toHaveText(COPY.zh.stationTitle);
  await expect(station.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(station.locator(".md-panel-head-meta")).toHaveText(COPY.zh.stationMeta);
  const chain = station.locator(".md-pkt-chain");
  await expect(chain).toHaveAttribute("role", "list");
  await expect(chain).toHaveAttribute("aria-label", COPY.zh.chainAria);
  await expect(chain.getByRole("listitem")).toHaveCount(3);
  await expect(chain.locator(".md-pkt-link")).toHaveCount(2);
  expect(
    await chain.locator(".md-pkt-link").evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(["true", "true"]);
  const cards = chain.locator(".md-pkt-station");
  for (const [i, card] of (await cards.all()).entries()) {
    const meta = STATIONS[i];
    await expect(card).toHaveAttribute("data-tone", meta.tone);
    await expect(card).toHaveAttribute("aria-labelledby", `md-pkt-station-${i + 1}`);
    await expect(card.locator(".md-pkt-station-no")).toHaveText(meta.no);
    await expect(card.locator(".md-pkt-station-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-pkt-station-role")).toHaveText(COPY.zh.stationRoles[i]);
    await expect(card.locator(".md-pkt-station-en")).toHaveText(meta.en);
    await expect(card.locator(".md-pkt-station-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-pkt-chip")).toHaveText([...COPY.zh.stationTags[i]]);
    await expect(card.locator(".md-pkt-station-readout")).toHaveText(COPY.zh.stationReadouts[i]);
    if (i === 0) {
      await expect(card.locator(".md-pkt-station-role")).toHaveCSS(
        "color",
        await tokenColor(page, "--md-accent-ink"),
      );
    } else if (i === 1) {
      await expect(card.locator(".md-pkt-station-role")).toHaveCSS(
        "color",
        await tokenColor(page, "--md-blue-ink"),
      );
    } else {
      await expect(card.locator(".md-pkt-station-role")).toHaveCSS(
        "color",
        await tokenColor(page, "--md-gold-ink"),
      );
    }
  }
  await expect(station.locator(".md-pkt-panel-foot")).toHaveText(COPY.zh.chainFoot);
  await expect(station.locator(".md-pkt-station-name")).toHaveText(["KISS", "TNC", "Digipeater"]);

  const rate = page.locator(".md-pkt-rate-panel");
  await expect(rate.locator(".md-panel-head-title")).toHaveText(COPY.zh.rateTitle);
  await expect(rate.locator(".md-panel-head-meta")).toHaveText(COPY.zh.rateMeta);
  const lead = rate.locator(".md-pkt-rate-lead");
  await expect(lead.locator(".md-pkt-rate-no")).toHaveText("07");
  await expect(lead.locator(".md-pkt-rate-no")).toHaveAttribute("aria-hidden", "true");
  await expect(lead.locator(".md-pkt-rate-name")).toHaveText("速率");
  await expect(lead.locator(".md-pkt-rate-chips .md-pkt-chip")).toHaveText([...COPY.zh.rateChips]);
  const ladder = rate.locator(".md-pkt-ladder");
  await expect(ladder).toHaveAttribute("role", "list");
  await expect(ladder).toHaveAttribute("aria-label", COPY.zh.ladderAria);
  await expect(ladder.locator(".md-pkt-rung")).toHaveCount(3);
  await expect(ladder.locator(".md-pkt-rung-band")).toHaveText(["HF", "VHF / UHF", "VHF / UHF"]);
  await expect(ladder.locator(".md-pkt-rung-value")).toHaveText(["300", "1200", "9600"]);
  await expect(ladder.locator(".md-pkt-rung-unit")).toHaveText(["baud", "baud", "baud"]);
  await expect(ladder.locator(".md-pkt-rung-mode")).toHaveText([...COPY.zh.rungModes]);
  expect(
    await ladder.locator(".md-pkt-rung").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["gold", "accent", "blue"]);
  await expect(rate.locator(".md-pkt-ladder-note")).toHaveText(COPY.zh.ladderNote);

  const modems = rate.locator(".md-pkt-modem");
  await expect(modems).toHaveCount(2);
  const bell = modems.nth(0);
  await expect(bell).toHaveAttribute("data-modem", "bell");
  await expect(bell.locator(".md-pkt-modem-name")).toHaveText("Bell 202");
  await expect(bell.locator(".md-pkt-modem-rate")).toHaveText("1200 baud");
  await expect(bell.locator(".md-pkt-modem-role")).toHaveText("AFSK");
  await expect(bell.locator(".md-pkt-afsk")).toHaveAttribute("aria-hidden", "true");
  await expect(bell.locator(".md-pkt-afsk-row")).toHaveCount(2);
  await expect(bell.locator(".md-pkt-afsk-label")).toHaveText(["mark 1200 Hz", "space 2200 Hz"]);
  await expect(bell.locator(".md-pkt-afsk-row").nth(1)).toHaveAttribute("data-tone", "space");
  const bitframe = bell.locator(".md-pkt-bitframe");
  await expect(bitframe).toHaveAttribute("role", "img");
  await expect(bitframe).toHaveAttribute("aria-label", COPY.zh.bitAria);
  await expect(bitframe.locator(".md-pkt-bit")).toHaveCount(10);
  await expect(bitframe.locator(".md-pkt-bit[data-kind='start']")).toHaveText(COPY.zh.bitStart);
  await expect(bitframe.locator(".md-pkt-bit[data-kind='stop']")).toHaveText(COPY.zh.bitStop);
  await expect(bitframe.locator(".md-pkt-bit.md-mono")).toHaveText([
    "D0",
    "D1",
    "D2",
    "D3",
    "D4",
    "D5",
    "D6",
    "D7",
  ]);
  await expect(bell.locator(".md-pkt-modem-tags .md-pkt-chip")).toHaveText([...COPY.zh.bellTags]);

  const g3ruh = modems.nth(1);
  await expect(g3ruh).toHaveAttribute("data-modem", "g3ruh");
  await expect(g3ruh.locator(".md-pkt-modem-name")).toHaveText("G3RUH");
  await expect(g3ruh.locator(".md-pkt-modem-rate")).toHaveText("9600 baud");
  await expect(g3ruh.locator(".md-pkt-modem-role")).toHaveText("直接 FSK");
  const direct = g3ruh.locator(".md-pkt-direct");
  await expect(direct).toHaveAttribute("aria-hidden", "true");
  await expect(direct.locator(".md-pkt-direct-box")).toHaveText([...COPY.zh.g3ruhFlow]);
  await expect(direct.locator(".md-pkt-direct-arrow")).toHaveCount(2);
  const directWave = direct.locator(".md-pkt-direct-wave");
  await expect(directWave).toHaveCount(1);
  const waveBox = await directWave.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    return {
      preserve: el.getAttribute("preserveAspectRatio"),
      vw: vb[2],
      vh: vb[3],
      boxW: box.width,
      boxH: box.height,
    };
  });
  expect(waveBox.preserve, "方波屏不再用 preserveAspectRatio=none 拉伸").toBeNull();
  expect(waveBox.vh).toBe(34);
  expect(waveBox.vw / waveBox.vh).toBeCloseTo(waveBox.boxW / waveBox.boxH, 1);
  await expect(g3ruh.locator(".md-pkt-modem-tags .md-pkt-chip")).toHaveText([...COPY.zh.g3ruhTags]);
  await expect(g3ruh.locator(".md-pkt-chip--warn")).toHaveText("非话音麦克风口");
  await expect(g3ruh.locator(".md-pkt-chip--warn")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  await expect(rate.locator(".md-pkt-panel-foot")).toHaveText(COPY.zh.rateFoot);

  const apps = page.locator(".md-pkt-apps-panel");
  await expect(apps.locator(".md-panel-head-title")).toHaveText(COPY.zh.appsTitle);
  await expect(apps.locator(".md-panel-head-meta")).toHaveText(COPY.zh.appsMeta);
  const appCards = apps.locator(".md-pkt-app");
  await expect(appCards).toHaveCount(3);
  await expect(apps.locator(".md-pkt-app-name")).toHaveText(["APRS", "Packet BBS", "Winlink"]);
  for (const [i, card] of (await appCards.all()).entries()) {
    const meta = APPS[i];
    await expect(card).toHaveAttribute("data-tone", meta.tone);
    await expect(card).toHaveAttribute("data-glyph", meta.glyph);
    await expect(card).toHaveAttribute("aria-labelledby", `md-pkt-app-${i + 1}`);
    await expect(card.locator(".md-pkt-app-no")).toHaveText(meta.no);
    await expect(card.locator(".md-pkt-app-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-pkt-app-tag")).toHaveText(COPY.zh.appTags[i]);
    const glyph = card.locator(".md-pkt-app-glyph");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 96 56");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    if (i === 0) await expect(glyph.locator(".md-pkt-app-ring")).toHaveCount(1);
    if (i === 1) await expect(glyph.locator(".md-pkt-app-note")).toHaveCount(1);
    if (i === 2) await expect(glyph.locator("circle")).toHaveCount(1);
  }
  await expect(apps.locator(".md-pkt-panel-foot")).toHaveText(COPY.zh.appsFoot);

  const tips = page.locator(".md-pkt-tips-panel");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(COPY.zh.tipsTitle);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.tipsMeta);
  const rows = tips.locator(".md-pkt-tips");
  await expect(rows).toHaveJSProperty("tagName", "OL");
  await expect(rows.locator(".md-pkt-tip")).toHaveCount(4);
  expect(
    await rows.locator(".md-pkt-tip").evaluateAll((els) => els.map((el) => el.getAttribute("data-domain"))),
  ).toEqual(["hardware", "access", "propagation", "frequency"]);
  expect(
    await rows.locator(".md-pkt-tip").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["", "", "", "gold"]);
  await expect(rows.locator(".md-pkt-tip-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(rows.locator(".md-pkt-tip-domain")).toHaveText(
    COPY.zh.tipDomains.map((domain, i) => `${domain}${COPY.zh.tipEns[i]}`),
  );
  await expect(rows.locator(".md-pkt-tip-key")).toHaveText([...COPY.zh.tipKeys]);
  const last = rows.locator(".md-pkt-tip").nth(3);
  await expect(last.locator(".md-pkt-tip-domain")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  await expect(last.locator(".md-pkt-tip-key")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  await expect(tips.locator(".md-pkt-panel-foot")).toHaveText(COPY.zh.tipsFoot);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 Packet Radio：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPacket(page, { locale });
    const copy = COPY[locale];
    const translations: Record<string, string> | null = locale === "zh" ? null : JSON.parse(
      readFileSync(join(__dirname, `../../data/knowledge-i18n/${locale}/packet.json`), "utf8"),
    );
    const paragraphs = page.locator(
      ".md-pkt-proto-text, .md-pkt-frame-text, .md-pkt-station-text, .md-pkt-rate-text, " +
      ".md-pkt-modem-text, .md-pkt-app-text, .md-pkt-tip-text",
    );
    await expect(paragraphs).toHaveCount(16);
    await expect(paragraphs).toHaveText(translations ? BODY.map((text) => translations[text]) : BODY);
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-pkt-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-pkt-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-pkt-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-pkt-tape-mini-head span")).toHaveText([
      copy.previewTitle,
      copy.previewMeta,
    ]);
    await expect(page.locator(".md-pkt-tape-mini-note")).toHaveText(copy.previewNote);
    await expect(page.locator(".md-pkt-tape")).toHaveAttribute("aria-label", copy.tapeAria);
    await expect(page.locator(".md-pkt-frame-band")).toHaveAttribute("aria-label", copy.tapeAria);
    await expect(page.locator(".md-pkt-tape-cell i")).toHaveText([...copy.frameLabels]);
    await expect(page.locator(".md-pkt-frame-label")).toHaveText([...copy.frameLabels]);
    await expect(page.locator(".md-pkt-frame-note")).toHaveText([...copy.frameNotes]);
    await expect(page.locator(".md-pkt-protocol .md-panel-head-title")).toHaveText(copy.protocolTitle);
    await expect(page.locator(".md-pkt-protocol .md-panel-head-meta")).toHaveText(copy.protocolMeta);
    await expect(page.locator(".md-pkt-proto-role")).toHaveText([...copy.protocolRoles]);
    await expect(page.locator(".md-pkt-proto-readout")).toHaveText([...copy.protocolReadouts]);
    await expect(page.locator(".md-pkt-frame-role")).toHaveText(copy.frameRole);
    await expect(page.locator(".md-pkt-frame-tag")).toHaveText(copy.frameTag);
    await expect(page.locator(".md-pkt-frame-foot")).toHaveText(copy.frameFoot);
    await expect(page.locator(".md-pkt-protocol .md-pkt-panel-foot")).toHaveText(copy.protocolFoot);
    await expect(page.locator(".md-pkt-station-panel .md-panel-head-title")).toHaveText(copy.stationTitle);
    await expect(page.locator(".md-pkt-station-panel .md-panel-head-meta")).toHaveText(copy.stationMeta);
    await expect(page.locator(".md-pkt-chain")).toHaveAttribute("aria-label", copy.chainAria);
    await expect(page.locator(".md-pkt-station-role")).toHaveText([...copy.stationRoles]);
    await expect(page.locator(".md-pkt-station-tags .md-pkt-chip")).toHaveText([...copy.stationTags.flat()]);
    await expect(page.locator(".md-pkt-station-readout")).toHaveText([...copy.stationReadouts]);
    await expect(page.locator(".md-pkt-station-panel .md-pkt-panel-foot")).toHaveText(copy.chainFoot);
    await expect(page.locator(".md-pkt-rate-panel .md-panel-head-title")).toHaveText(copy.rateTitle);
    await expect(page.locator(".md-pkt-rate-panel .md-panel-head-meta")).toHaveText(copy.rateMeta);
    await expect(page.locator(".md-pkt-rate-chips .md-pkt-chip")).toHaveText([...copy.rateChips]);
    await expect(page.locator(".md-pkt-ladder")).toHaveAttribute("aria-label", copy.ladderAria);
    await expect(page.locator(".md-pkt-ladder-note")).toHaveText(copy.ladderNote);
    await expect(page.locator(".md-pkt-rung-mode")).toHaveText([...copy.rungModes]);
    await expect(page.locator(".md-pkt-modem-role")).toHaveText([...copy.modemRoles]);
    await expect(page.locator(".md-pkt-afsk-label")).toHaveText([copy.bellTags[0], copy.bellTags[1]]);
    await expect(page.locator(".md-pkt-modem").nth(0).locator(".md-pkt-chip")).toHaveText([...copy.bellTags]);
    await expect(page.locator(".md-pkt-modem").nth(1).locator(".md-pkt-chip")).toHaveText([...copy.g3ruhTags]);
    await expect(page.locator(".md-pkt-bitframe")).toHaveAttribute("aria-label", copy.bitAria);
    await expect(page.locator(".md-pkt-bit[data-kind='start']")).toHaveText(copy.bitStart);
    await expect(page.locator(".md-pkt-bit[data-kind='stop']")).toHaveText(copy.bitStop);
    await expect(page.locator(".md-pkt-direct-box")).toHaveText([...copy.g3ruhFlow]);
    await expect(page.locator(".md-pkt-rate-panel .md-pkt-panel-foot")).toHaveText(copy.rateFoot);
    await expect(page.locator(".md-pkt-apps-panel .md-panel-head-title")).toHaveText(copy.appsTitle);
    await expect(page.locator(".md-pkt-apps-panel .md-panel-head-meta")).toHaveText(copy.appsMeta);
    await expect(page.locator(".md-pkt-app-tag")).toHaveText([...copy.appTags]);
    await expect(page.locator(".md-pkt-apps-panel .md-pkt-panel-foot")).toHaveText(copy.appsFoot);
    await expect(page.locator(".md-pkt-tips-panel .md-panel-head-title")).toHaveText(copy.tipsTitle);
    await expect(page.locator(".md-pkt-tips-panel .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator(".md-pkt-tip-domain")).toHaveText(
      copy.tipDomains.map((domain, i) => `${domain}${copy.tipEns[i]}`),
    );
    await expect(page.locator(".md-pkt-tip-key")).toHaveText([...copy.tipKeys]);
    await expect(page.locator(".md-pkt-tips-panel .md-pkt-panel-foot")).toHaveText(copy.tipsFoot);
    await expect(page.locator(".md-pkt-page")).not.toContainText("{}");
    await expect(page.locator(".md-pkt-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-pkt-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 390, 360, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const metaInfo = (panel: string) => {
          const title = q(`${panel} .md-panel-head-title`).getBoundingClientRect();
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
            wrapped: rect.top >= title.bottom,
          };
        };
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          // 文字越过相邻位时整页仍可能没有滚动条，必须测文字本身。
          bits: Array.from(document.querySelectorAll(".md-pkt-bit"), (bit) => {
            const box = bit.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(bit);
            const text = range.getBoundingClientRect();
            return {
              label: bit.textContent,
              lines: range.getClientRects().length,
              clearance: Math.min(text.left - box.left, box.right - text.right),
            };
          }),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsDisplay: cs(".md-page-head-actions").display,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          previewDisplay: cs(".md-pkt-tape-mini").display,
          previewWidth: q(".md-pkt-tape-mini").getBoundingClientRect().width,
          headSideWidth: q(".md-pkt-head-side").getBoundingClientRect().width,
          protoCols: cs(".md-pkt-proto").gridTemplateColumns.split(" ").length,
          frameBandCols: cs(".md-pkt-frame-band").gridTemplateColumns.split(" ").length,
          frameFirstCellWidth: q(".md-pkt-frame-cell").getBoundingClientRect().width,
          stationEn: cs(".md-pkt-station-en").display,
          chainDir: cs(".md-pkt-chain").flexDirection,
          linkDisplay: cs(".md-pkt-link").display,
          ladderCols: cs(".md-pkt-ladder").gridTemplateColumns.split(" ").length,
          modemCols: cs(".md-pkt-modems").gridTemplateColumns.split(" ").length,
          appsCols: cs(".md-pkt-apps").gridTemplateColumns.split(" ").length,
          tipCols: cs(".md-pkt-tip").gridTemplateColumns.split(" ").length,
          directDir: cs(".md-pkt-direct-flow").flexDirection,
          scopeRowCols: cs(".md-pkt-afsk-row").gridTemplateColumns.split(" ")[0],
          footPadding: Array.from(document.querySelectorAll(".md-pkt-panel-foot"), (el) =>
            getComputedStyle(el).paddingLeft,
          ),
          heads: [
            metaInfo(".md-pkt-protocol"),
            metaInfo(".md-pkt-station-panel"),
            metaInfo(".md-pkt-rate-panel"),
            metaInfo(".md-pkt-apps-panel"),
            metaInfo(".md-pkt-tips-panel"),
          ],
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-pkt-scope, .md-pkt-tape-mini-head span:first-child, .md-pkt-tape-mini-note, .md-pkt-tape-cell i, .md-pkt-proto-role, .md-pkt-proto-readout, .md-pkt-frame-role, .md-pkt-frame-label, .md-pkt-frame-note, .md-pkt-frame-foot, .md-pkt-station-role, .md-pkt-chip, .md-pkt-station-readout, .md-pkt-rate-no, .md-pkt-rate-text, .md-pkt-rung-mode, .md-pkt-ladder-note, .md-pkt-modem-role, .md-pkt-direct-box:not(.md-mono), .md-pkt-app-tag, .md-pkt-tip-domain, .md-pkt-tip-text, .md-pkt-tip-key, .md-pkt-panel-foot",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.bits, tag).toHaveLength(10);
      for (const bit of layout.bits) {
        expect(bit.lines, `${tag} ${bit.label} 单行`).toBe(1);
        expect(bit.clearance, `${tag} ${bit.label} 格内余量`).toBeGreaterThanOrEqual(0);
      }
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.previewDisplay, tag).toBe(width < 720 ? "none" : "block");
      if (width >= 1024) {
        expect(layout.actionsDisplay, tag).not.toBe("none");
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.previewWidth, tag).toBeCloseTo(330, 0);
        expect(layout.protoCols, tag).toBe(2);
        expect(layout.frameBandCols, tag).toBe(7);
        expect(layout.chainDir, tag).toBe("row");
        expect(layout.linkDisplay, tag).toBe("flex");
        expect(layout.stationEn, tag).not.toBe("none");
        expect(layout.ladderCols, tag).toBe(3);
        expect(layout.modemCols, tag).toBe(2);
        expect(layout.appsCols, tag).toBe(3);
        expect(layout.tipCols, tag).toBe(4);
      } else if (width >= 900) {
        expect(layout.actionsDisplay, tag).not.toBe("none");
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideWidth, tag).toBeGreaterThan(width * 0.5);
        expect(layout.protoCols, tag).toBe(2);
        expect(layout.frameBandCols, tag).toBe(7);
        expect(layout.chainDir, tag).toBe("row");
        expect(layout.stationEn, tag).toBe("none");
        expect(layout.ladderCols, tag).toBe(3);
        expect(layout.modemCols, tag).toBe(2);
        expect(layout.appsCols, tag).toBe(3);
        expect(layout.tipCols, tag).toBe(4);
      } else if (width >= 720) {
        expect(layout.actionsDisplay, tag).not.toBe("none");
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.protoCols, tag).toBe(2);
        expect(layout.frameBandCols, tag).toBe(4);
        expect(layout.chainDir, tag).toBe("column");
        expect(layout.linkDisplay, tag).toBe("none");
        expect(layout.ladderCols, tag).toBe(1);
        expect(layout.modemCols, tag).toBe(1);
        expect(layout.appsCols, tag).toBe(3);
        expect(layout.tipCols, tag).toBe(3);
        expect(layout.footPadding, tag).toEqual(["14px", "14px", "14px", "14px", "14px"]);
      } else {
        expect(layout.actionsDisplay, tag).toBe("none");
        expect(layout.protoCols, tag).toBe(1);
        expect(layout.frameBandCols, tag).toBe(4);
        expect(layout.chainDir, tag).toBe("column");
        expect(layout.ladderCols, tag).toBe(1);
        expect(layout.modemCols, tag).toBe(1);
        expect(layout.appsCols, tag).toBe(1);
        expect(layout.tipCols, tag).toBe(2);
        expect(layout.footPadding, tag).toEqual(["13px", "13px", "13px", "13px", "13px"]);
      }
      if (width < 480) {
        expect(layout.directDir, tag).toBe("column");
        expect(layout.scopeRowCols, tag).toBe("88px");
      } else {
        expect(layout.directDir, tag).toBe("row");
      }
      for (const head of layout.heads) {
        expect(head.visible, `${tag} ${head.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

// 预览是整幅 role="img"，axe 不一定检查内部文字。让浏览器将 color-mix 转成 sRGB。
async function previewContrast(page: Page) {
  return page.locator(".md-pkt-tape-cell i").evaluateAll((labels) => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const luminance = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (byte) => {
        const c = byte / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return labels.map((label) => {
      const bg = luminance(getComputedStyle(label.parentElement!).backgroundColor);
      const fg = luminance(getComputedStyle(label).color);
      return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
    });
  });
}

test("现代风 Packet Radio：帧预览对比度能区分旧注色和修正色", async ({ page }) => {
  await page.setContent(`
    <div class="md-pkt-tape-cell" style="background:color-mix(in srgb, #c2410c 8%, #dfe6f0)">
      <i style="color:#5b6573">旧</i>
      <i style="color:color-mix(in srgb, #141922 28%, #5b6573)">新</i>
    </div>`);
  const [before, after] = await previewContrast(page);
  expect(before).toBeCloseTo(4.23, 1);
  expect(after).toBeGreaterThanOrEqual(4.5);
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风 Packet Radio：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPacket(page, { theme, locale });
    await revealAll(page);
    if (width >= 720) {
      const ratios = await previewContrast(page);
      expect(ratios).toHaveLength(7);
      for (const [i, ratio] of ratios.entries()) {
        expect(ratio, `${theme} 帧预览 ${i + 1} ${FRAME_FIELDS[i].key}`).toBeGreaterThanOrEqual(4.5);
      }
    }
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

test("像素风 Packet Radio：保留旧版三张列表卡与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/packet");
  await expect(page.getByRole("heading", { name: "Packet Radio 分组无线电" })).toBeVisible();
  await expect(page.locator(".md-pkt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("把数据切成带地址的数据包，用 AX.25 协议传输。");
  expect(mainText).toContain("通过 HF/VHF 电台收发电子邮件的全球网关，应急通信刚需。");
  expect(mainText).toContain("收发前确认频率占用情况，分组信号勿占用话音通联频率。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText(
    "Los datos se dividen en paquetes con dirección y se transmiten con el protocolo AX.25.",
  );
  await expect(page.locator(".md-pkt-page")).toHaveCount(0);
});
