import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风 NVIS 近垂直入射天波（`/nvis`，S9 天顶台 ZENITH DECK）。
 *
 * 覆盖：页头派生计数、范围说明与三格速查读数（可用频率 / 架高 / 波段）、340px 天顶覆盖盘
 * （按自身宽度重绘、高度封顶 160px、圆环与刻度整体平移居中）/ 01 垂直路径（剖面 + 三项图例 +
 * NVIS / 原理概念卡 + 三步读法）/ 02 频率窗口（`1.8–7.5 MHz` + 昼 / 夜波段窗 + 两张概念卡）/
 * 03 低架天线（`1/10–1/4 λ` + 架高剖面 + 天线形态卡 + 偶极 / 倒 V / 环形三枚固定比例线形）/
 * 04 应用与要点（取舍轴 + 四条编号要点 + 面板脚注边界）；三语 × 13 档宽度零溢出与版式断言
 * （含 .md-nvis-tag 12px 大写、含汉字微标签 zh 12px / 英西 11px、<480 面板口径独占一行、
 * 剖面 / 天顶盘 focusable="false"）、Deferred 分批挂载与占位（18rem / 18rem / 23rem）、深浅色 axe
 * 扫描、像素风旧版冒烟。
 */

const COPY = {
  zh: {
    title: "NVIS 近垂直入射天波",
    kicker: "NVIS / ZENITH",
    suffix: "NEAR VERTICAL INCIDENCE SKYWAVE",
    count: "5 概念 · 4 要点 · 9 条",
    subtitle: "近距离盲区通信的天线技术",
    scope:
      "只做速查：一条指向天顶的路径、一扇昼夜波段窗、一种低架天线。传播与电离层 / 天线型式 / SOTA·POTA 分别属于 /propagation、/antennas、/portable。",
    factsAria: "速查读数",
    factsLabels: ["可用频率", "架高", "波段"],
    factFreq: "1.8–7.5",
    factHeight: "1/10–1/4",
    factBands: "昼 40m/60m · 夜 80m/160m",
    discTitle: "天顶盘 / ZENITH",
    discFlag: "PLAN / 平面",
    discAxis: ["0", "250", "500 km"],
    discCoverLabel: "覆盖",
    discCoverValue: "0–500",
    discIncidenceLabel: "入射",
    discIncidenceValue: "近垂直",
    discNote:
      "盘为平面示意：0 / 250 / 500 km 是刻度，覆盖范围按 0–500 km 标注；不代表方向图、场强或链路预算。",
    discAria:
      "天顶覆盖盘示意：中心站点向正上方发射一条近垂直射线，同心环标出 0、250、500 km 刻度；覆盖范围按 0–500 km 标注。",
    pathTitle: "01 垂直路径 / VERTICAL PATH",
    pathMeta: "2 概念 · 01–02",
    pathAria:
      "垂直路径剖面示意：低架偶极向正上方辐射，经电离层近乎垂直反射，覆盖 0–500km 地波盲区。",
    pathNote: "剖面示意：不按距离比例，不表示仰角、场强、频率或链路预算。",
    legendAria: "图例",
    legendItems: ["电离层反射", "近垂直入射", "0–500 km 覆盖"],
    flowAria: "原理读法",
    flowKicker: "READ / 读法",
    flowSteps: ["天线向正上方辐射", "经电离层近乎垂直反射", "覆盖 0–500km 地波盲区"],
    flowNote: "三步按原理句拆读，不是新的计算。",
    conceptTerms: ["NVIS", "原理", "适用频率", "典型波段", "天线形态"],
    conceptDescs: [
      "Near Vertical Incidence Skywave，近垂直入射天波。",
      "天线向正上方辐射，经电离层近乎垂直反射，覆盖 0–500km 地波盲区。",
      "通常 1.8–7.5 MHz，取决于当时电离层临界频率。",
      "白天 40m / 60m，夜间 80m / 160m。",
      "低架设的偶极、倒 V 或环形天线，架高约 1/10–1/4 波长。",
    ],
    conceptKeys: [
      "0–500 km 盲区补位",
      "正上方 · 近乎垂直反射",
      "1.8–7.5 MHz",
      "昼 40/60 · 夜 80/160",
      "1/10–1/4 λ · 低架",
    ],
    conceptEns: [
      "NEAR VERTICAL INCIDENCE SKYWAVE",
      "PRINCIPLE",
      "USABLE FREQUENCIES",
      "TYPICAL BANDS",
      "ANTENNA FORMS",
    ],
    freqTitle: "02 频率窗口 / FREQUENCY WINDOW",
    freqMeta: "2 概念 · 03–04",
    freqKicker: "USABLE / WINDOW",
    freqCaption: "适用频率区间；实际取哪一段取决于当时电离层临界频率。",
    freqDayLabel: "DAY / 昼",
    freqNightLabel: "NIGHT / 夜",
    dayBands: ["40m", "60m"],
    nightBands: ["80m", "160m"],
    freqNote: "波段窗只按昼夜分两行，不表示具体时刻或波段边界。",
    lowTitle: "03 低架天线 / LOW WIRE",
    lowMeta: "1 概念 · 3 种形态",
    lowKicker: "HEIGHT / WAVELENGTH",
    lowNote: "架高区间按波长计；示意剖面不标具体米数。",
    formLabels: ["偶极", "倒 V", "环形"],
    formsNote: "三种形态只是列举；本页不提供振子长度、馈电或匹配计算。",
    notesTitle: "04 应用与要点 / FIELD NOTES",
    notesMeta: "4 条要点",
    tradeKicker: "TRADE-OFF / 取舍",
    tradeCaption: "地波盲区 → NVIS 覆盖",
    tradeNear: "近距离覆盖",
    tradeFar: "远距离 DX",
    tradeTags: ["应急", "山区", "城市"],
    tradeNote: "只表达取舍方向，无刻度；完整要点见右侧 02。",
    tipTags: ["应急", "取舍", "增强", "选段"],
    tipKeys: ["应急 · 山区 · 城市", "低架 · 主瓣朝上 · 牺牲 DX", "地面 / 金属网", "临界频率 · 过高穿透"],
    tipTexts: [
      "应急通信与山区、城市近距离通信的理想方案，无地波盲区。",
      "天线架设低（数米），主瓣朝上，牺牲远距离 DX 能力换取近距离覆盖。",
      "地面或金属网作反射面可增强向上辐射。",
      "根据实时临界频率选择波段，频率过高会穿透电离层失去反射。",
    ],
    notesFoot: "本页不提供场强预测、天线计算或频率协调。",
  },
  en: {
    title: "NVIS",
    kicker: "NVIS / ZENITH",
    suffix: "NEAR VERTICAL INCIDENCE SKYWAVE",
    count: "5 concepts · 4 notes · 9 items",
    subtitle: "Antenna techniques for close-in / NVIS work",
    scope:
      "Quick reference only: one path straight up to the zenith, one day / night band window, one low-wire antenna form. Propagation & ionosphere, antenna types and SOTA / POTA live under /propagation, /antennas and /portable.",
    factsAria: "Quick reference readings",
    factsLabels: ["Usable frequency", "Height", "Band"],
    factFreq: "1.8–7.5",
    factHeight: "1/10–1/4",
    factBands: "Day 40m/60m · night 80m/160m",
    discTitle: "Zenith disc / ZENITH",
    discFlag: "PLAN / top view",
    discAxis: ["0", "250", "500 km"],
    discCoverLabel: "Coverage",
    discCoverValue: "0–500",
    discIncidenceLabel: "Incidence",
    discIncidenceValue: "Near vertical",
    discNote:
      "Plan-view schematic: 0 / 250 / 500 km are ticks and coverage is marked at 0–500 km; not a pattern, field-strength map or link budget.",
    discAria:
      "Zenith coverage disc schematic: the station at the centre radiates a near-vertical ray straight up, and concentric rings mark 0, 250 and 500 km; coverage is marked at 0–500 km.",
    pathTitle: "01 VERTICAL PATH",
    pathMeta: "2 concepts · 01–02",
    pathAria:
      "Vertical path section schematic: a low dipole radiates straight up, the ionosphere reflects it almost vertically, covering the 0–500 km ground-wave blind zone.",
    pathNote:
      "Schematic section: not to distance scale; does not represent elevation angle, field strength, frequency or link budget.",
    legendAria: "Legend",
    legendItems: ["Ionosphere reflection", "Near-vertical incidence", "0–500 km coverage"],
    flowAria: "How to read the principle",
    flowKicker: "READ / HOW TO READ",
    flowSteps: [
      "The antenna radiates straight up",
      "The ionosphere reflects it almost vertically",
      "It covers the 0–500km ground-wave blind zone",
    ],
    flowNote: "Three steps split the principle sentence for reading; not a new calculation.",
    conceptTerms: ["NVIS", "Principle", "Usable frequencies", "Typical bands", "Antenna forms"],
    conceptDescs: [
      "Near Vertical Incidence Skywave (NVIS).",
      "The antenna radiates straight up and is reflected almost vertically by the ionosphere, covering the 0–500 km ground-wave blind zone.",
      "Usually 1.8–7.5 MHz, depending on the critical frequency at the time.",
      "40 m / 60 m by day, 80 m / 160 m at night.",
      "A low dipole, inverted V or loop, mounted about 1/10–1/4 wavelength high.",
    ],
    conceptKeys: [
      "0–500 km blind zone filled",
      "Straight up · near-vertical reflection",
      "1.8–7.5 MHz",
      "Day 40/60 · night 80/160",
      "1/10–1/4 λ · low mount",
    ],
    conceptEns: [
      "NEAR VERTICAL INCIDENCE SKYWAVE",
      "PRINCIPLE",
      "USABLE FREQUENCIES",
      "TYPICAL BANDS",
      "ANTENNA FORMS",
    ],
    freqTitle: "02 FREQUENCY WINDOW",
    freqMeta: "2 concepts · 03–04",
    freqKicker: "USABLE / WINDOW",
    freqCaption:
      "Usable frequency range; which part applies depends on the ionospheric critical frequency at the time.",
    freqDayLabel: "DAY / day",
    freqNightLabel: "NIGHT / night",
    dayBands: ["40m", "60m"],
    nightBands: ["80m", "160m"],
    freqNote:
      "The band window only splits the bands by day and night; it gives no times of day or band edges.",
    lowTitle: "03 LOW WIRE",
    lowMeta: "1 concept · 3 forms",
    lowKicker: "HEIGHT / WAVELENGTH",
    lowNote: "Height range is in wavelengths; the schematic section gives no metres.",
    formLabels: ["Dipole", "Inverted V", "Loop"],
    formsNote:
      "The three forms are only listed; this page gives no element length, feed or matching calculation.",
    notesTitle: "04 FIELD NOTES",
    notesMeta: "4 tips",
    tradeKicker: "TRADE-OFF / trade-off",
    tradeCaption: "Ground-wave blind zone → NVIS coverage",
    tradeNear: "Short-range coverage",
    tradeFar: "Long-distance DX",
    tradeTags: ["Emergency", "Mountains", "City"],
    tradeNote: "Shows only the trade-off direction, with no scale; full notes at 02 on the right.",
    tipTags: ["Emergency", "Trade-off", "Boost", "Band pick"],
    tipKeys: [
      "Emergency · mountains · cities",
      "Low mount · main lobe up · sacrifices DX",
      "Ground / metal mesh",
      "Critical frequency · too high penetrates",
    ],
    tipTexts: [
      "Ideal for emergency communication and short-range communication in mountains or cities, with no ground-wave blind zone.",
      "The antenna is mounted low (a few metres) with the main lobe upwards, trading long-distance DX for short-range coverage.",
      "Ground or a metal mesh as a reflector strengthens upward radiation.",
      "Choose the band from the live critical frequency; too high a frequency penetrates the ionosphere and is lost.",
    ],
    notesFoot:
      "This page gives no field-strength prediction, antenna calculation or frequency coordination.",
  },
  es: {
    title: "NVIS",
    kicker: "NVIS / CENIT",
    suffix: "INCIDENCIA CASI VERTICAL",
    count: "5 conceptos · 4 notas · 9 entradas",
    subtitle: "Técnicas de antena para comunicaciones cercanas / NVIS",
    scope:
      "Solo consulta rápida: un trayecto hacia el cenit, una ventana de bandas día / noche y una forma de antena baja. Propagación e ionosfera, tipos de antena y SOTA / POTA están en /propagation, /antennas y /portable.",
    factsAria: "Lecturas de consulta rápida",
    factsLabels: ["Frecuencia útil", "Altura", "Banda"],
    factFreq: "1.8–7.5",
    factHeight: "1/10–1/4",
    factBands: "Día 40m/60m · noche 80m/160m",
    discTitle: "Disco cenital / ZENITH",
    discFlag: "PLAN / planta",
    discAxis: ["0", "250", "500 km"],
    discCoverLabel: "Cobertura",
    discCoverValue: "0–500",
    discIncidenceLabel: "Incidencia",
    discIncidenceValue: "Casi vertical",
    discNote:
      "Esquema en planta: 0 / 250 / 500 km son marcas y la cobertura se anota en 0–500 km; no es un diagrama de radiación, de intensidad de campo ni un presupuesto de enlace.",
    discAria:
      "Esquema del disco de cobertura cenital: la estación del centro emite un rayo casi vertical hacia arriba y los anillos concéntricos marcan 0, 250 y 500 km; la cobertura se anota en 0–500 km.",
    pathTitle: "01 TRAYECTO VERTICAL",
    pathMeta: "2 conceptos · 01–02",
    pathAria:
      "Esquema del corte vertical: un dipolo bajo irradia justo hacia arriba, la ionosfera lo refleja casi en vertical y cubre la zona ciega de onda terrestre de 0–500 km.",
    pathNote:
      "Corte esquemático: no está a escala de distancia; no representa ángulo de elevación, intensidad de campo, frecuencia ni presupuesto de enlace.",
    legendAria: "Leyenda",
    legendItems: ["Reflexión ionosférica", "Incidencia casi vertical", "Cobertura 0–500 km"],
    flowAria: "Lectura del principio",
    flowKicker: "READ / LECTURA",
    flowSteps: [
      "La antena irradia justo hacia arriba",
      "La ionosfera lo refleja casi en vertical",
      "Cubre la zona ciega de onda terrestre de 0–500km",
    ],
    flowNote: "Los tres pasos separan la frase del principio para leerla; no son un cálculo nuevo.",
    conceptTerms: ["NVIS", "Principio", "Frecuencias utilizables", "Bandas típicas", "Formas de antena"],
    conceptDescs: [
      "Near Vertical Incidence Skywave (NVIS), onda ionosférica de incidencia casi vertical.",
      "La antena irradia hacia arriba y la ionosfera la refleja casi en vertical, cubriendo la zona ciega de la onda terrestre de 0–500 km.",
      "Normalmente 1,8–7,5 MHz, según la frecuencia crítica del momento.",
      "40 m / 60 m de día y 80 m / 160 m de noche.",
      "Dipolo bajo, V invertida o bucle, instalados a unos 1/10–1/4 de longitud de onda.",
    ],
    conceptKeys: [
      "0–500 km zona ciega cubierta",
      "Hacia arriba · reflexión casi vertical",
      "1.8–7.5 MHz",
      "Día 40/60 · noche 80/160",
      "1/10–1/4 λ · montaje bajo",
    ],
    conceptEns: [
      "NEAR VERTICAL INCIDENCE SKYWAVE",
      "PRINCIPLE",
      "USABLE FREQUENCIES",
      "TYPICAL BANDS",
      "ANTENNA FORMS",
    ],
    freqTitle: "02 VENTANA DE FRECUENCIAS",
    freqMeta: "2 conceptos · 03–04",
    freqKicker: "USABLE / VENTANA",
    freqCaption:
      "Intervalo de frecuencias útil; qué tramo se usa depende de la frecuencia crítica ionosférica del momento.",
    freqDayLabel: "DAY / día",
    freqNightLabel: "NIGHT / noche",
    dayBands: ["40m", "60m"],
    nightBands: ["80m", "160m"],
    freqNote:
      "La ventana de bandas solo separa por día y noche; no indica horas concretas ni los bordes de banda.",
    lowTitle: "03 ANTENA BAJA",
    lowMeta: "1 concepto · 3 formas",
    lowKicker: "HEIGHT / LONGITUD DE ONDA",
    lowNote: "La altura se mide en longitudes de onda; el corte esquemático no da metros.",
    formLabels: ["Dipolo", "V invertida", "Bucle"],
    formsNote:
      "Las tres formas son solo una lista; esta página no da longitud de elemento, alimentación ni cálculo de adaptación.",
    notesTitle: "04 NOTAS DE CAMPO",
    notesMeta: "4 consejos",
    tradeKicker: "TRADE-OFF / COMPROMISO",
    tradeCaption: "Zona ciega de onda terrestre → cobertura NVIS",
    tradeNear: "Cobertura cercana",
    tradeFar: "DX a larga distancia",
    tradeTags: ["Emergencia", "Montaña", "Ciudad"],
    tradeNote:
      "Solo indica la dirección del compromiso, sin escala; notas completas en 02 a la derecha.",
    tipTags: ["Emergencia", "Compromiso", "Refuerzo", "Elección"],
    tipKeys: [
      "Emergencia · montaña · ciudad",
      "Montaje bajo · lóbulo hacia arriba · sacrifica DX",
      "Suelo / malla metálica",
      "Frecuencia crítica · demasiado alta penetra",
    ],
    tipTexts: [
      "Solución ideal para emergencias y comunicaciones cercanas en montaña o ciudad, sin zona ciega de onda terrestre.",
      "La antena se instala baja (pocos metros) con el lóbulo principal hacia arriba: sacrifica el DX lejano por cobertura cercana.",
      "El suelo o una malla metálica como reflector refuerza la radiación hacia arriba.",
      "Elija la banda según la frecuencia crítica en tiempo real: una frecuencia demasiado alta atraviesa la ionosfera y se pierde.",
    ],
    notesFoot:
      "Esta página no ofrece predicción de intensidad de campo, cálculo de antena ni coordinación de frecuencias.",
  },
} as const;

type Locale = keyof typeof COPY;

const CONCEPT_TONES = ["accent", "blue", "gold", "gold", "green"];
const TIP_TONES = ["accent", "gold", "green", "blue"];
const FORMS = ["dipole", "vee", "loop"];

async function openNvis(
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
  await page.goto("/nvis");
  await expect(page.locator(".md-nvis-page")).toBeVisible();
  await expect(page.locator(".md-nvis-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-nvis-concept p").first().textContent(), {
        message: `${locale} 概念说明译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-nvis-freq", "#md-nvis-low", "#md-nvis-notes"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风 NVIS：天顶盘、01 垂直路径、02 频率窗口、03 低架天线与 04 应用与要点", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openNvis(page);
  const copy = COPY.zh;
  const text = (selector: string) => page.locator(selector);

  // 页头：身份 / 计数 / 范围说明 / 三格速查读数。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-nvis-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-nvis-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-nvis-scope")).toHaveText(copy.scope);
  await expect(page.locator(".md-nvis-facts")).toHaveAttribute("aria-label", copy.factsAria);
  await expect(page.locator(".md-nvis-facts")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-nvis-fact")).toHaveCount(3);
  await expect(page.locator(".md-nvis-fact[role='listitem']")).toHaveCount(3);
  await expect(page.locator(".md-nvis-fact span")).toHaveText([...copy.factsLabels]);
  await expect(page.locator(".md-nvis-fact b")).toHaveText([
    copy.factFreq,
    copy.factHeight,
    copy.factBands,
  ]);
  await expect(page.locator(".md-nvis-fact i")).toHaveText(["MHz", "λ"]);
  await expect(page.locator(".md-nvis-fact .md-mono")).toHaveCount(2);
  const headOrder = await page.evaluate(() => {
    const scope = document.querySelector(".md-nvis-scope")!.getBoundingClientRect();
    const facts = document.querySelector(".md-nvis-facts")!.getBoundingClientRect();
    const side = document.querySelector(".md-nvis-head-side")!.getBoundingClientRect();
    return {
      scopeBottom: Math.round(scope.bottom),
      factsTop: Math.round(facts.top),
      factsRight: Math.round(facts.right),
      sideLeft: Math.round(side.left),
      sideW: Math.round(side.width),
    };
  });
  expect(headOrder.factsTop, "三格读数排在范围说明之后").toBeGreaterThanOrEqual(
    headOrder.scopeBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（天顶盘）在三格读数右侧").toBeGreaterThan(
    headOrder.factsRight,
  );
  expect(headOrder.sideW, "桌面天顶盘栏宽").toBe(340);

  // 天顶覆盖盘：头行 / 可读屏的盘体区 / 刻度 / 两格读数 / 读图注。
  await expect(page.locator(".md-nvis-disc")).not.toHaveAttribute("role", "img");
  await expect(page.locator(".md-nvis-disc-head span")).toHaveText([copy.discTitle, copy.discFlag]);
  await expect(page.locator(".md-nvis-disc-body")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-nvis-disc-body")).toHaveAttribute("aria-label", copy.discAria);
  const disc = page.locator(".md-nvis-disc-svg");
  await expect(disc).toHaveAttribute("aria-hidden", "true");
  await expect(disc).toHaveAttribute("fill", "none");
  await expect(page.locator(".md-nvis-disc-axis")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-nvis-disc-axis span")).toHaveText([...copy.discAxis]);
  await expect(page.locator(".md-nvis-disc-cell span")).toHaveText([
    copy.discCoverLabel,
    copy.discIncidenceLabel,
  ]);
  await expect(page.locator(".md-nvis-disc-cell b")).toHaveText([
    copy.discCoverValue,
    copy.discIncidenceValue,
  ]);
  await expect(page.locator(".md-nvis-disc-cell i")).toHaveText(["km"]);
  await expect(page.locator(".md-nvis-disc-note")).toHaveText(copy.discNote);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-ring")).toHaveCount(3);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-ring--outer")).toHaveCount(1);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-ring--inner")).toHaveCount(1);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-station")).toHaveCount(1);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-beam")).toHaveCount(1);
  await expect(page.locator(".md-nvis-disc-svg .md-nvis-disc-tick")).toHaveCount(1);
  const discBox = await page.evaluate(() => {
    const svg = document.querySelector(".md-nvis-disc-svg") as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const outer = svg.querySelector(".md-nvis-ring--outer")!.getBoundingClientRect();
    const ctm = svg.getScreenCTM()!;
    const vb = (svg.getAttribute("viewBox") ?? "").split(" ").map(Number);
    return {
      w: rect.width,
      h: rect.height,
      vbW: vb[2],
      vbH: vb[3],
      scaleX: Math.hypot(ctm.a, ctm.b),
      scaleY: Math.hypot(ctm.c, ctm.d),
      ringCenter: outer.left + outer.width / 2,
      svgCenter: rect.left + rect.width / 2,
    };
  });
  expect(discBox.vbH).toBe(176);
  expect(discBox.vbW).toBeCloseTo(Math.max(300, (discBox.w * 176) / 160), 1);
  expect(discBox.h).toBeLessThanOrEqual(160.5);
  expect(Math.abs(discBox.scaleX - discBox.scaleY), "天顶盘不拉伸").toBeLessThan(0.02);
  expect(Math.abs(discBox.ringCenter - discBox.svgCenter), "天顶盘居中").toBeLessThan(1.5);

  // 01 垂直路径：剖面 / 图例 / 两张概念卡 / 三步读法。
  const pathPanel = page.locator("#md-nvis-path");
  await expect(pathPanel.locator(".md-panel-head-title")).toHaveText(copy.pathTitle);
  await expect(pathPanel.locator(".md-panel-head-meta")).toHaveText(copy.pathMeta);
  await expect(page.locator("#md-nvis-path [role='img']")).toHaveAttribute("role", "img");
  await expect(page.locator("#md-nvis-path [role='img']")).toHaveAttribute("aria-label", copy.pathAria);
  const pathSvg = page.locator(".md-nvis-path-svg");
  await expect(pathSvg).toHaveAttribute("aria-hidden", "true");
  await expect(pathSvg).toHaveAttribute("viewBox", "0 0 440 250");
  await expect(page.locator(".md-nvis-legend")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-nvis-legend")).toHaveAttribute("aria-label", copy.legendAria);
  await expect(page.locator(".md-nvis-legend span")).toHaveText([...copy.legendItems]);
  await expect(page.locator(".md-nvis-legend i[data-key]")).toHaveCount(3);
  await expect(pathPanel.locator(".md-nvis-figure-note").first()).toHaveText(copy.pathNote);
  await expect(page.locator(".md-nvis-concept")).toHaveCount(5);
  const conceptTones = await page
    .locator(".md-nvis-concept")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(conceptTones).toEqual(CONCEPT_TONES);
  await expect(page.locator(".md-nvis-concept-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
  ]);
  await expect(page.locator(".md-nvis-concept-key")).toHaveText([...copy.conceptKeys]);
  await expect(page.locator(".md-nvis-concept h3")).toHaveText(
    copy.conceptTerms.map((term, index) => `${term}${copy.conceptEns[index]}`),
  );
  await expect(page.locator(".md-nvis-concept p")).toHaveText([...copy.conceptDescs]);
  await expect(page.locator(".md-nvis-flow")).toHaveAttribute("role", "group");
  await expect(page.locator(".md-nvis-flow")).toHaveAttribute("aria-label", copy.flowAria);
  await expect(page.locator(".md-nvis-flow-kicker")).toHaveText(copy.flowKicker);
  await expect(page.locator(".md-nvis-flow li span")).toHaveText(["01", "02", "03"]);
  await expect(page.locator(".md-nvis-flow li b")).toHaveText([...copy.flowSteps]);
  await expect(page.locator(".md-nvis-flow .md-nvis-figure-note")).toHaveText(copy.flowNote);

  // 02 频率窗口。
  await revealAll(page);
  const freqPanel = page.locator("#md-nvis-freq");
  await expect(freqPanel.locator(".md-panel-head-title")).toHaveText(copy.freqTitle);
  await expect(freqPanel.locator(".md-panel-head-meta")).toHaveText(copy.freqMeta);
  await expect(freqPanel.locator(".md-nvis-freq-kicker")).toHaveText(copy.freqKicker);
  await expect(freqPanel.locator(".md-nvis-freq-read span")).toHaveText(["1.8", "7.5"]);
  await expect(freqPanel.locator(".md-nvis-freq-read b")).toHaveText("–");
  await expect(freqPanel.locator(".md-nvis-freq-read i")).toHaveText("MHz");
  await expect(freqPanel.locator(".md-nvis-freq-caption")).toHaveText(copy.freqCaption);
  await expect(freqPanel.locator(".md-nvis-freq-row")).toHaveCount(2);
  const rowTones = await freqPanel
    .locator(".md-nvis-freq-row")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(rowTones).toEqual(["gold", "blue"]);
  await expect(freqPanel.locator(".md-nvis-freq-day")).toHaveText([
    copy.freqDayLabel,
    copy.freqNightLabel,
  ]);
  await expect(freqPanel.locator(".md-nvis-freq-row b")).toHaveText([
    ...copy.dayBands,
    ...copy.nightBands,
  ]);
  await expect(freqPanel.locator(".md-nvis-figure-note")).toHaveText(copy.freqNote);
  await expect(freqPanel.locator(".md-nvis-concept-key")).toHaveText([
    copy.conceptKeys[2],
    copy.conceptKeys[3],
  ]);
  await expect(freqPanel.locator(".md-nvis-concept p")).toHaveText([
    copy.conceptDescs[2],
    copy.conceptDescs[3],
  ]);

  // 03 低架天线。
  const lowPanel = page.locator("#md-nvis-low");
  await expect(lowPanel.locator(".md-panel-head-title")).toHaveText(copy.lowTitle);
  await expect(lowPanel.locator(".md-panel-head-meta")).toHaveText(copy.lowMeta);
  await expect(lowPanel.locator(".md-nvis-low-kicker")).toHaveText(copy.lowKicker);
  await expect(lowPanel.locator(".md-nvis-low-read span")).toHaveText(["1/10", "1/4"]);
  await expect(lowPanel.locator(".md-nvis-low-read b")).toHaveText("–");
  await expect(lowPanel.locator(".md-nvis-low-read i")).toHaveText("λ");
  const heightSvg = lowPanel.locator(".md-nvis-height-svg");
  await expect(heightSvg).toHaveAttribute("aria-hidden", "true");
  await expect(heightSvg).toHaveAttribute("viewBox", "0 0 360 104");
  await expect(lowPanel.locator(".md-nvis-figure-note")).toHaveText(copy.lowNote);
  await expect(lowPanel.locator(".md-nvis-concept p")).toHaveText(copy.conceptDescs[4]);
  await expect(lowPanel.locator(".md-nvis-form")).toHaveCount(3);
  await expect(lowPanel.locator(".md-nvis-form span")).toHaveText([...copy.formLabels]);
  const formAttrs = await lowPanel
    .locator(".md-nvis-form")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-form")));
  expect(formAttrs).toEqual(FORMS);
  await expect(lowPanel.locator(".md-nvis-form-svg")).toHaveCount(3);
  await expect(lowPanel.locator(".md-nvis-form-svg").first()).toHaveAttribute("viewBox", "0 0 88 56");
  await expect(lowPanel.locator(".md-nvis-form-svg").first()).toHaveAttribute("aria-hidden", "true");
  await expect(lowPanel.locator(".md-nvis-low-note")).toHaveText(copy.formsNote);

  // 04 应用与要点。
  const notesPanel = page.locator("#md-nvis-notes");
  await expect(notesPanel.locator(".md-panel-head-title")).toHaveText(copy.notesTitle);
  await expect(notesPanel.locator(".md-panel-head-meta")).toHaveText(copy.notesMeta);
  await expect(notesPanel.locator(".md-nvis-trade-kicker")).toHaveText(copy.tradeKicker);
  await expect(notesPanel.locator(".md-nvis-trade-read span")).toHaveText(copy.discCoverValue);
  await expect(notesPanel.locator(".md-nvis-trade-read i")).toHaveText("km");
  await expect(notesPanel.locator(".md-nvis-trade-caption")).toHaveText(copy.tradeCaption);
  await expect(notesPanel.locator(".md-nvis-trade-rows div span")).toHaveText([
    copy.tradeNear,
    copy.tradeFar,
  ]);
  await expect(notesPanel.locator(".md-nvis-trade-up")).toHaveText("↑");
  await expect(notesPanel.locator(".md-nvis-trade-down")).toHaveText("↓");
  await expect(notesPanel.locator(".md-nvis-tag")).toHaveText([...copy.tradeTags]);
  await expect(notesPanel.locator(".md-nvis-trade .md-nvis-figure-note")).toHaveText(
    copy.tradeNote,
  );
  await expect(notesPanel.locator(".md-nvis-note")).toHaveCount(4);
  await expect(notesPanel.locator(".md-nvis-note-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(notesPanel.locator(".md-nvis-note-tag")).toHaveText([...copy.tipTags]);
  await expect(notesPanel.locator(".md-nvis-note-key")).toHaveText([...copy.tipKeys]);
  await expect(notesPanel.locator(".md-nvis-note p")).toHaveText([...copy.tipTexts]);
  const tipTones = await notesPanel
    .locator(".md-nvis-note")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tipTones).toEqual(TIP_TONES);
  await expect(notesPanel.locator(".md-panel-foot")).toHaveText(copy.notesFoot);
  await expect(notesPanel.locator(".md-panel-foot")).toHaveAttribute("data-join", "divided");

  // 结构：4 个 h2 面板、5 张 h3 概念卡；无设计期说明文字。
  await expect(page.locator(".md-nvis-page h1")).toHaveCount(1);
  await expect(page.locator(".md-nvis-page h2")).toHaveCount(4);
  await expect(page.locator(".md-nvis-page h3")).toHaveCount(5);
  await expect(page.locator(".md-nvis-page > .md-panel")).toHaveCount(4);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
  const pageText = await page.locator(".md-nvis-page").innerText();
  for (const forbidden of [
    "STATIC",
    "SIG ·",
    "逐字照录",
    "原文照录",
    "原文顺序",
    "呈现派生",
    "取自 core",
    "crates/",
    "路由外壳",
    "版式状态",
    "数据契约",
    "族级参考",
    "不写 URL",
    "外壳追加",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-nvis-page")).not.toContainText("{}");
  await expect(page.locator(".md-nvis-page")).not.toContainText("undefined");
});

test("现代风 NVIS：首帧挂页头 / 01，02–04 分批挂载且占位不高于实高", async ({ page }) => {
  await page.setViewportSize({ width: 1023, height: 1000 });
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
      ".md-nvis-page .md-page-head",
      "#md-nvis-path .md-nvis-concept",
      "#md-nvis-freq .md-nvis-freq-read",
      "#md-nvis-low .md-nvis-form",
      "#md-nvis-notes .md-nvis-trade",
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
            root.querySelectorAll<HTMLElement>(".md-nvis-page > [aria-hidden='true']"),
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
      link.href = "/nvis";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 垂直路径应与页头同步出现").toEqual([batches[0]]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `第 ${index} 个块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([288, 288, 368]);
  // 占位取三语全宽度最低实高下限：18rem ≤ 297px、18rem ≤ 301px、23rem ≤ 378px。
  await expect(page.locator("#md-nvis-notes")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-nvis-freq", "#md-nvis-low", "#md-nvis-notes"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    expect(heights[0], `@ ${width} 频率窗口挂载后不应收缩`).toBeGreaterThanOrEqual(288);
    expect(heights[1], `@ ${width} 低架天线挂载后不应收缩`).toBeGreaterThanOrEqual(288);
    expect(heights[2], `@ ${width} 应用与要点挂载后不应收缩`).toBeGreaterThanOrEqual(368);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 NVIS：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openNvis(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-nvis-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-nvis-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-nvis-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-nvis-fact span")).toHaveText([...copy.factsLabels]);
    await expect(page.locator(".md-nvis-fact b")).toHaveText([
      copy.factFreq,
      copy.factHeight,
      copy.factBands,
    ]);
    await expect(page.locator(".md-nvis-disc-body")).toHaveAttribute("aria-label", copy.discAria);
    await expect(page.locator(".md-nvis-disc-note")).toHaveText(copy.discNote);
    await expect(page.locator("#md-nvis-path [role='img']")).toHaveAttribute("aria-label", copy.pathAria);
    await expect(page.locator(".md-nvis-legend span")).toHaveText([...copy.legendItems]);
    await expect(page.locator("#md-nvis-path .md-panel-head-title")).toHaveText(copy.pathTitle);
    await expect(page.locator("#md-nvis-path .md-panel-head-meta")).toHaveText(copy.pathMeta);
    await expect(page.locator("#md-nvis-path .md-nvis-concept-key")).toHaveText([
      copy.conceptKeys[0],
      copy.conceptKeys[1],
    ]);
    await expect(page.locator("#md-nvis-path .md-nvis-concept p")).toHaveText([
      copy.conceptDescs[0],
      copy.conceptDescs[1],
    ]);
    await expect(page.locator(".md-nvis-flow li b")).toHaveText([...copy.flowSteps]);

    await revealAll(page);
    await expect(page.locator("#md-nvis-freq .md-panel-head-title")).toHaveText(copy.freqTitle);
    await expect(page.locator("#md-nvis-freq .md-panel-head-meta")).toHaveText(copy.freqMeta);
    await expect(page.locator("#md-nvis-freq .md-nvis-freq-row b")).toHaveText([
      ...copy.dayBands,
      ...copy.nightBands,
    ]);
    await expect(page.locator("#md-nvis-freq .md-nvis-concept p")).toHaveText([
      copy.conceptDescs[2],
      copy.conceptDescs[3],
    ]);
    await expect(page.locator("#md-nvis-low .md-panel-head-title")).toHaveText(copy.lowTitle);
    await expect(page.locator("#md-nvis-low .md-panel-head-meta")).toHaveText(copy.lowMeta);
    await expect(page.locator("#md-nvis-low .md-nvis-form span")).toHaveText([
      ...copy.formLabels,
    ]);
    await expect(page.locator("#md-nvis-notes .md-panel-head-title")).toHaveText(copy.notesTitle);
    await expect(page.locator("#md-nvis-notes .md-panel-head-meta")).toHaveText(copy.notesMeta);
    await expect(page.locator("#md-nvis-notes .md-nvis-note-tag")).toHaveText([...copy.tipTags]);
    await expect(page.locator("#md-nvis-notes .md-nvis-note-key")).toHaveText([...copy.tipKeys]);
    await expect(page.locator("#md-nvis-notes .md-nvis-note p")).toHaveText([...copy.tipTexts]);
    await expect(page.locator("#md-nvis-notes .md-panel-foot")).toHaveText(copy.notesFoot);

    if (locale !== "zh") {
      const text = await page.locator(".md-nvis-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const firstCol = (sel: string) =>
          Math.round(parseFloat(cs(sel).gridTemplateColumns.split(" ")[0] ?? "0"));
        const labels = Array.from(document.querySelectorAll(".md-nvis-page *")).filter(
          (el) =>
            Array.from(el.childNodes).some(
              (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
            ),
        );
        const svgMetrics = (sel: string) => {
          const svg = q(sel) as unknown as SVGSVGElement;
          const rect = svg.getBoundingClientRect();
          const ctm = svg.getScreenCTM();
          return {
            w: rect.width,
            h: rect.height,
            viewBox: svg.getAttribute("viewBox") ?? "",
            scaleX: ctm ? Math.hypot(ctm.a, ctm.b) : 1,
            scaleY: ctm ? Math.hypot(ctm.c, ctm.d) : 1,
          };
        };
        const headSide = q(".md-nvis-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const scope = q(".md-nvis-scope").getBoundingClientRect();
        const facts = q(".md-nvis-facts").getBoundingClientRect();
        const path = svgMetrics(".md-nvis-path-svg");
        const height = svgMetrics(".md-nvis-height-svg");
        const form = svgMetrics(".md-nvis-form-svg");
        const discSvg = q(".md-nvis-disc-svg");
        const discRect = discSvg.getBoundingClientRect();
        const outer = discSvg.querySelector(".md-nvis-ring--outer")!.getBoundingClientRect();
        const discCtm = (discSvg as unknown as SVGSVGElement).getScreenCTM();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          pathCols: cols(".md-nvis-path-body"),
          freqCols: cols(".md-nvis-freq-body"),
          lowCols: cols(".md-nvis-low-body"),
          notesCols: cols(".md-nvis-notes-body"),
          notesFirstCol: firstCol(".md-nvis-notes-body"),
          factsCols: cols(".md-nvis-facts"),
          headSideW: headSide.width,
          headSideLeft: Math.round(headSide.left),
          headW,
          headSideTop: Math.round(headSide.top),
          scopeRight: Math.round(scope.right),
          factsBottom: Math.round(facts.bottom),
          discVBW: parseFloat((discSvg.getAttribute("viewBox") ?? "").split(" ")[2] ?? "0"),
          discVBH: parseFloat((discSvg.getAttribute("viewBox") ?? "").split(" ")[3] ?? "0"),
          discW: discRect.width,
          discH: discRect.height,
          discScaleX: discCtm ? Math.hypot(discCtm.a, discCtm.b) : 1,
          discScaleY: discCtm ? Math.hypot(discCtm.c, discCtm.d) : 1,
          discRingCenter: outer.left + outer.width / 2,
          discCenter: discRect.left + discRect.width / 2,
          pathViewBox: path.viewBox,
          pathW: path.w,
          pathH: path.h,
          pathScaleX: path.scaleX,
          pathScaleY: path.scaleY,
          heightViewBox: height.viewBox,
          heightW: height.w,
          heightH: height.h,
          heightScaleX: height.scaleX,
          heightScaleY: height.scaleY,
          formViewBox: form.viewBox,
          formW: form.w,
          formScaleX: form.scaleX,
          formScaleY: form.scaleY,
          titleSize: cs(".md-nvis-page .md-article-title").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-nvis-notes .md-panel-head-title"),
            "::before",
          ).content,
          notesMetaPosition: cs("#md-nvis-notes .md-panel-head-meta").position,
          notesTitleBottom: q("#md-nvis-notes .md-panel-head-title").getBoundingClientRect().bottom,
          notesMetaTop: q("#md-nvis-notes .md-panel-head-meta").getBoundingClientRect().top,
          tagSize: cs(".md-nvis-tag").fontSize,
          tagTransform: cs(".md-nvis-tag").textTransform,
          conceptKeySize: cs(".md-nvis-concept-key").fontSize,
          discLabelSize: cs(".md-nvis-disc-cell span").fontSize,
          formLabelSize: cs(".md-nvis-form span").fontSize,
          pathFocusable: q(".md-nvis-path-svg").getAttribute("focusable"),
          discFocusable: q(".md-nvis-disc-svg").getAttribute("focusable"),
          positions: ["#md-nvis-path", "#md-nvis-freq", "#md-nvis-low", "#md-nvis-notes"].map(
            (sel) => {
              const r = q(sel).getBoundingClientRect();
              return { id: sel, w: Math.round(r.width), h: Math.round(r.height) };
            },
          ),
          hanCount: labels.length,
          minHanSize: Math.min(
            ...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      const single = width < 720 ? 1 : 2;
      expect(layout.pathCols, `${tag} 01 分栏`).toBe(single);
      expect(layout.freqCols, `${tag} 02 分栏`).toBe(single);
      expect(layout.lowCols, `${tag} 03 分栏`).toBe(single);
      expect(layout.notesCols, `${tag} 04 分栏`).toBe(single);
      if (width >= 720) {
        expect(layout.notesFirstCol, `${tag} 04 取舍列宽`).toBe(width >= 1024 ? 220 : 200);
      }
      expect(layout.factsCols, `${tag} 三格读数列数`).toBe(width >= 480 ? 3 : 2);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.notesMetaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.tagSize, `${tag} 取舍 tag 字号（设计板 .s9-tag 12px）`).toBe("12px");
      expect(layout.tagTransform, `${tag} 取舍 tag 全大写（设计板 .s9-tag）`).toBe("uppercase");
      const microSize = locale === "zh" ? "12px" : "11px";
      expect(layout.conceptKeySize, `${tag} 概念卡读法键字号`).toBe(microSize);
      expect(layout.discLabelSize, `${tag} 天顶盘读数标签字号`).toBe(microSize);
      expect(layout.formLabelSize, `${tag} 形态名字号`).toBe(microSize);
      expect(layout.pathFocusable, `${tag} 路径剖面不可聚焦`).toBe("false");
      expect(layout.discFocusable, `${tag} 天顶盘不可聚焦`).toBe("false");
      if (width < 480) {
        expect(layout.notesMetaTop, `${tag} 面板口径独占标题下一行`).toBeGreaterThanOrEqual(
          layout.notesTitleBottom - 1,
        );
      }
      for (const panel of layout.positions) {
        expect(panel.w, `${tag} ${panel.id} 宽`).toBeGreaterThan(width >= 1024 ? 900 : 240);
        expect(panel.h, `${tag} ${panel.id} 高`).toBeGreaterThan(150);
      }
      // 天顶盘：viewBox 按 160px 高度上限重绘，圆环保持原尺寸整体平移居中。
      expect(layout.discVBH, `${tag} 天顶盘 viewBox 高`).toBe(176);
      expect(layout.discVBW, `${tag} 天顶盘 viewBox 宽`).toBeCloseTo(
        Math.max(300, (layout.discW * 176) / 160),
        1,
      );
      expect(layout.discH, `${tag} 天顶盘高度上限`).toBeLessThanOrEqual(160.5);
      expect(Math.abs(layout.discScaleX - layout.discScaleY), `${tag} 天顶盘不拉伸`).toBeLessThan(
        0.02,
      );
      expect(
        Math.abs(layout.discRingCenter - layout.discCenter),
        `${tag} 天顶盘居中`,
      ).toBeLessThan(1.5);
      // 路径剖面 / 架高剖面 / 形态线形：固定比例、等比缩放，不横向拉伸。
      expect(layout.pathViewBox, `${tag} 路径剖面 viewBox`).toBe("0 0 440 250");
      expect(
        Math.abs(layout.pathH - (layout.pathW * 250) / 440),
        `${tag} 路径剖面按 viewBox 比例（含 1px 边框）`,
      ).toBeLessThan(2.5);
      expect(Math.abs(layout.pathScaleX - layout.pathScaleY), `${tag} 路径剖面不拉伸`).toBeLessThan(
        0.02,
      );
      expect(layout.heightViewBox, `${tag} 架高剖面 viewBox`).toBe("0 0 360 104");
      expect(
        Math.abs(layout.heightH - (layout.heightW * 104) / 360),
        `${tag} 架高剖面按 viewBox 比例`,
      ).toBeLessThan(1.5);
      expect(
        Math.abs(layout.heightScaleX - layout.heightScaleY),
        `${tag} 架高剖面不拉伸`,
      ).toBeLessThan(0.02);
      expect(layout.formViewBox, `${tag} 形态线形 viewBox`).toBe("0 0 88 56");
      expect(layout.formW, `${tag} 形态线形限宽`).toBeLessThanOrEqual(88.5);
      expect(Math.abs(layout.formScaleX - layout.formScaleY), `${tag} 形态线形不拉伸`).toBeLessThan(
        0.02,
      );
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(340, 0);
        expect(layout.headSideLeft, `${tag} 天顶盘在左列右侧`).toBeGreaterThan(layout.scopeRight);
      } else {
        expect(layout.headSideW, `${tag} 天顶盘整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 天顶盘排在读数之后`).toBeGreaterThanOrEqual(
          layout.factsBottom,
        );
      }
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字文本`).toBeGreaterThan(0);
        expect(layout.minHanSize, `${tag} 汉字最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风 NVIS：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openNvis(page, { theme, locale });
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

test("像素风 NVIS：保留旧版页头、核心概念与应用与要点两张卡", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/nvis");
  await expect(page.locator(".md-nvis-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("应用与要点");
  expect(mainText).toContain("Near Vertical Incidence Skywave，近垂直入射天波。");
  expect(mainText).toContain("根据实时临界频率选择波段，频率过高会穿透电离层失去反射。");
  expect(mainText).toContain("自测 3 题");
});
