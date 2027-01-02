import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风中继台建设与维护（`/repeater-build`，S9 台站剖面台 STATION SECTION）。
 *
 * 覆盖：页头派生计数、范围说明、三步读法与 300px 台站铭牌（两枚原文数值 + 5 / 4 计数 +
 * 脚注）/ 01 台站剖面与五要素（剖面铺满剖面区并按盒子宽高比重绘、B1–B5 五行 + 摘词）/
 * 02 维护四则（M1–M4 2 × 2 卡片 + 54px 小图）；三语 × 多档宽度与不溢出、Deferred 分批
 * 挂载与占位、深浅色 axe 扫描；像素风保留旧版建设要素 + 维护要点。
 */

const COPY = {
  "zh": {
    title: "中继台建设与维护",
    kicker: "REFERENCE / REPEATER SITE",
    suffix: "建设 / BUILD",
    count: "5 个建设要素 · 4 条维护要点 · 3 条相关主题",
    subtitle: "选址 · 双工器 · 覆盖 · 维护",
    scope:
      "只做速查：选址、双工器、天线、电源与频率五个建设要素，加上检测、日志、防雷与合规四条维护要点；中继查询、天线施工与防雷做法分别见中继台与网关、天线架设、接地与防雷。",
    readpathLabel: "读法索引",
    readpathAria: "本页读法顺序",
    readpathItems: ["看剖面", "读五条", "记维护"],
    plateHead: "台站铭牌 / STATION PLATE",
    plateTitle: "中继台",
    plateTitleEn: "REPEATER SITE",
    iso: "≥ 80 dB",
    isoLabel: "收发隔离度 · 通常",
    isoSub: "双工器",
    offset: "±5 MHz",
    offsetLabel: "频差 · 示例",
    offsetSub: "输入 / 输出",
    plateFoot: ["5 建设要素", "4 维护要点"],
    plateNote: "两个数值取自原文的「通常 ≥ 80dB」「如 ±5MHz」，不是本台实测。",
    plateAria:
      "中继台台站铭牌：5 个建设要素、4 条维护要点；双工器收发隔离度通常不低于 80 dB，频差示例 ±5 MHz",
    figTitle: "台站剖面 / SECTION",
    figScaleNote: "示意 · 非比例",
    figAria:
      "台站剖面示意：左侧高处为选址，右侧桅杆顶部是天线，外围弧线表示覆盖；下方机柜上层是双工器，分出发与收两路，中间标注隔离度通常 ≥ 80 dB；下层是电源，标注 UPS + 电池；左上角是频差尺，输入与输出之间是频差，示例 ±5 MHz。示意不按真实比例，不是接线图或施工图。",
    figLegendAria: "剖面中的五个建设要素",
    figNote: "剖面只画五要素的示意位置，不表示施工顺序、真实比例或接线。",
    figLabels: [
      "频差",
      "如 ±5 MHz",
      "输入",
      "输出",
      "高处",
      "天线",
      "覆盖",
      "发",
      "收",
      "双工器",
      "≥ 80 dB",
      "电源",
      "UPS + 电池",
    ],
    terms: ["选址", "双工器", "天线", "电源", "频率"],
    rowTexts: [
      "选高处以扩大覆盖，兼顾电源、天线与馈线条件。",
      "收发共用天线，需足够收发隔离度（通常 ≥ 80dB）。",
      "高增益全向或定向天线，馈线损耗要小。",
      "UPS + 电池，保证停电仍能工作。",
      "按当地频率协调结果设定输入 / 输出频差（如 ±5MHz）。",
    ],
    rowSubs: [
      "SITE · 选址",
      "DUPLEXER · 射频",
      "ANTENNA · 射频",
      "POWER · 供电",
      "OFFSET · 频差",
    ],
    words: [
      ["高处", "扩大覆盖", "电源 / 天线 / 馈线"],
      ["收发共用天线", "收发隔离度", "通常 ≥ 80dB"],
      ["高增益", "全向或定向", "馈线损耗要小"],
      ["UPS + 电池", "停电仍能工作"],
      ["频率协调", "输入/输出", "如 ±5 MHz"],
    ],
    siteTitle: "01 台站剖面与五要素 / SITE SECTION",
    siteMeta: "5 项 · B1–B5",
    siteIntro:
      "左侧剖面只画五要素的示意位置，右侧每行给出说明；编号 B1–B5 只用于对照，不表示施工顺序。",
    siteFoot:
      "剖面、B1–B5、英文标签与「选址 / 射频 / 供电 / 频差」分组只服务扫读：位置不按真实比例，不是接线图或施工图；摘词只用于扫读。",
    siteRowsAria: "五项建设要素",
    maintTitle: "02 维护四则 / MAINTENANCE",
    maintMeta: "4 条 · 检测 / 日志 / 防雷 / 合规",
    maintIntro:
      "四条并列：只有 M1 写「定期」、M3 写「雷雨季节前」，另外两条没有周期；不表示优先级或先后顺序。",
    maintFoot:
      "卡片标签、摘词与小图只用于扫读，不表示优先级、执行顺序、周期或负责人。本页没有勾选、打卡、提醒或记录功能。",
    maintAria: "四条维护要点",
    maintTags: ["检测", "日志", "防雷", "合规"],
    maintTexts: [
      "定期检测输出功率、驻波比与接收灵敏度。",
      "记录通联日志与故障，便于追溯与排障。",
      "做好防雷接地，雷雨季节前重点检查。",
      "遵守频率协调与执照要求，避免干扰其他台站。",
    ],
    maintObjects: [
      ["输出功率", "驻波比", "接收灵敏度"],
      ["通联日志", "故障", "追溯与排障"],
      ["防雷接地", "雷雨季节前", "重点检查"],
      ["频率协调", "执照要求", "避免干扰其他台站"],
    ],
  },
  "en": {
    title: "Repeater Building",
    kicker: "REFERENCE / REPEATER SITE",
    suffix: "BUILD",
    count: "5 build elements · 4 maintenance points · 3 related topics",
    subtitle: "Site selection · duplexers · coverage · maintenance",
    scope:
      "Quick reference only: the five build elements — site, duplexer, antenna, power and frequency — plus four upkeep points — test, log, lightning and compliance. Repeater lookup, antenna erection and lightning protection are covered on Repeater & gateways, Antenna installation and Grounding & lightning.",
    readpathLabel: "READ PATH",
    readpathAria: "Reading order for this page",
    readpathItems: ["Read section", "Read five rows", "Upkeep"],
    plateHead: "Station plate / STATION PLATE",
    plateTitle: "Repeater",
    plateTitleEn: "REPEATER SITE",
    iso: "≥ 80 dB",
    isoLabel: "T/R isolation · usually",
    isoSub: "Duplexer",
    offset: "±5 MHz",
    offsetLabel: "Offset · example",
    offsetSub: "Input / output",
    plateFoot: ["5 Build elements", "4 Maintenance notes"],
    plateNote:
      "Both values come from the source text (“usually ≥ 80 dB”, “e.g. ±5 MHz”); they are not measurements of this station.",
    plateAria:
      "Repeater station plate: 5 build elements, 4 maintenance points; duplexer T/R isolation usually at least 80 dB, offset example ±5 MHz",
    figTitle: "Station section / SECTION",
    figScaleNote: "Schematic · not to scale",
    figAria:
      "Station section schematic: a high spot on the left is the site; the mast on the right carries the antenna, with coverage arcs around it; the upper shelf of the cabinet below is the duplexer, splitting into transmit and receive paths with typical isolation of ≥ 80 dB; the lower shelf is power, marked UPS + battery; the top-left scale is the offset between input and output, example ±5 MHz. The schematic is not to scale and is not a wiring or construction diagram.",
    figLegendAria: "Five build elements in the section",
    figNote:
      "The section only shows the schematic position of the five elements; it implies no build order, real scale or wiring.",
    figLabels: [
      "Offset",
      "e.g. ±5 MHz",
      "Input",
      "Output",
      "High spot",
      "Antenna",
      "Coverage",
      "TX",
      "RX",
      "Duplexer",
      "≥ 80 dB",
      "Power",
      "UPS + battery",
    ],
    terms: ["Site selection", "Duplexer", "Antennas", "Power supplies", "Frequency"],
    rowTexts: [
      "Pick a high site to extend coverage, taking power supply, antenna and feedline conditions into account.",
      "Transmit and receive share one antenna, needing sufficient isolation between them (usually ≥ 80 dB).",
      "A high-gain omnidirectional or directional antenna, with low feedline loss.",
      "A UPS plus batteries, so it keeps working through mains outages.",
      "Set the input/output offset according to local frequency coordination (e.g. ±5 MHz).",
    ],
    rowSubs: ["SITE · Site", "DUPLEXER · RF", "ANTENNA · RF", "POWER · Power", "OFFSET · Offset"],
    words: [
      ["High spot", "Extend coverage", "Power / antenna / feedline"],
      ["Shared antenna", "T/R isolation", "Usually ≥ 80 dB"],
      ["High gain", "Omni or directional", "Low feedline loss"],
      ["UPS + battery", "Works through outages"],
      ["Frequency Coordination", "Input/output", "e.g. ±5 MHz"],
    ],
    siteTitle: "01 SITE SECTION",
    siteMeta: "5 items · B1–B5",
    siteIntro:
      "The section on the left shows schematic positions of the five elements only, and each row on the right gives the statement; the B1–B5 numbers are for reference and imply no build order.",
    siteFoot:
      "The section, B1–B5, the English labels and the site / RF / power / offset groups are for scanning only: positions are not to real scale, and this is not a wiring or construction diagram; the words are scan aids only.",
    siteRowsAria: "Five build elements",
    maintTitle: "02 MAINTENANCE",
    maintMeta: "4 items · Test / Log / Lightning / Compliance",
    maintIntro:
      "Four parallel points: only M1 says “periodically” and M3 says “before the thunderstorm season”; the other two give no interval. They imply no priority or order.",
    maintFoot:
      "The card tags, excerpts and small figures are for scanning only, and imply no priority, order, interval or owner. This page has no ticking, check-in, reminders or logging.",
    maintAria: "Four maintenance points",
    maintTags: ["Test", "Log", "Lightning", "Compliance"],
    maintTexts: [
      "Check output power, SWR and receive sensitivity periodically.",
      "Keep records of the log and of faults, for traceability and troubleshooting.",
      "Provide lightning protection and grounding, with a thorough check before the thunderstorm season.",
      "Observe frequency coordination and licence requirements to avoid interfering with other stations.",
    ],
    maintObjects: [
      ["Output power", "SWR", "Receiver sensitivity"],
      ["Logbook", "Faults", "Traceability & troubleshooting"],
      ["Grounding & lightning", "Before storm season", "Key inspection"],
      ["Frequency Coordination", "Licence requirements", "Avoid interference with other stations"],
    ],
  },
  "es": {
    title: "Construcción de repetidoras",
    kicker: "REFERENCIA / SITIO REPETIDOR",
    suffix: "CONSTRUCCIÓN",
    count: "5 elementos de construcción · 4 puntos de mantenimiento · 3 temas relacionados",
    subtitle: "Elección del emplazamiento · duplexores · cobertura · mantenimiento",
    scope:
      "Solo consulta rápida: los cinco elementos de construcción —emplazamiento, duplexor, antena, alimentación y frecuencia— más cuatro puntos de mantenimiento —prueba, registro, rayos y cumplimiento—. La consulta de repetidores, el montaje de antenas y la protección contra rayos están en Repetidores y pasarelas, Instalación de antenas y Toma de tierra y rayos.",
    readpathLabel: "RUTA DE LECTURA",
    readpathAria: "Orden de lectura de la página",
    readpathItems: ["Ver sección", "Leer cinco filas", "Mantenimiento"],
    plateHead: "Placa de estación / STATION PLATE",
    plateTitle: "Repetidor",
    plateTitleEn: "SITIO DEL REPETIDOR",
    iso: "≥ 80 dB",
    isoLabel: "Aislamiento TX/RX · normalmente",
    isoSub: "Duplexor",
    offset: "±5 MHz",
    offsetLabel: "Desviación · ejemplo",
    offsetSub: "Entrada / salida",
    plateFoot: ["5 Elementos de construcción", "4 Notas de mantenimiento"],
    plateNote:
      "Ambos valores proceden del texto original («normalmente ≥ 80 dB», «p. ej. ±5 MHz»); no son mediciones de esta estación.",
    plateAria:
      "Placa de estación repetidora: 5 elementos de construcción, 4 puntos de mantenimiento; aislamiento TX/RX del duplexor normalmente de al menos 80 dB, ejemplo de desviación ±5 MHz",
    figTitle: "Sección de estación / SECTION",
    figScaleNote: "Esquema · no a escala",
    figAria:
      "Sección de estación esquemática: a la izquierda, un punto alto es el emplazamiento; a la derecha, la antena corona el mástil con arcos de cobertura alrededor; en el armario de abajo, el estante superior es el duplexor, que separa emisión y recepción con un aislamiento típico de ≥ 80 dB; el estante inferior es la alimentación, marcada SAI + baterías; arriba a la izquierda está la escala de desviación entre entrada y salida, con un ejemplo de ±5 MHz. El esquema no está a escala y no es un diagrama de cableado ni de obra.",
    figLegendAria: "Cinco elementos de construcción en la sección",
    figNote:
      "La sección solo muestra la posición esquemática de los cinco elementos; no indica orden de obra, escala real ni cableado.",
    figLabels: [
      "Desviación",
      "p. ej. ±5 MHz",
      "Entrada",
      "Salida",
      "Punto alto",
      "Antena",
      "Cobertura",
      "Emite",
      "Recibe",
      "Duplexor",
      "≥ 80 dB",
      "Energía",
      "SAI + baterías",
    ],
    terms: [
      "Elección del emplazamiento",
      "Duplexor",
      "Antenas",
      "Fuentes de alimentación",
      "Frecuencia",
    ],
    rowTexts: [
      "Elija un lugar alto para ampliar la cobertura, considerando alimentación, antena y línea.",
      "Emisión y recepción comparten antena, con aislamiento suficiente entre ambas (normalmente ≥ 80 dB).",
      "Antena omnidireccional o direccional de alta ganancia, con poca pérdida en la línea.",
      "SAI y baterías para seguir funcionando si falta la red.",
      "Fije el desplazamiento entrada/salida según la coordinación local de frecuencias (p. ej. ±5 MHz).",
    ],
    rowSubs: [
      "SITE · Emplazamiento",
      "DUPLEXER · RF",
      "ANTENNA · RF",
      "POWER · Alimentación",
      "OFFSET · Desviación",
    ],
    words: [
      ["Punto alto", "Ampliar cobertura", "Alimentación / antena / línea"],
      ["Antena compartida", "aislamiento TX/RX", "Normalmente ≥ 80 dB"],
      ["Alta ganancia", "Omnidireccional o direccional", "Poca pérdida en la línea"],
      ["SAI + baterías", "Sigue trabajando sin red"],
      ["Coordinación de frecuencias", "Entrada/salida", "p. ej. ±5 MHz"],
    ],
    siteTitle: "01 SECCIÓN DE ESTACIÓN",
    siteMeta: "5 elementos · B1–B5",
    siteIntro:
      "La sección de la izquierda solo muestra posiciones esquemáticas de los cinco elementos y cada fila de la derecha da el enunciado; los números B1–B5 son solo de referencia y no indican orden de obra.",
    siteFoot:
      "La sección, B1–B5, las etiquetas en inglés y los grupos emplazamiento / RF / alimentación / desviación son solo para hojear: las posiciones no están a escala real y no es un diagrama de cableado ni de obra; las palabras son solo ayudas de lectura.",
    siteRowsAria: "Cinco elementos de construcción",
    maintTitle: "02 MANTENIMIENTO",
    maintMeta: "4 entradas · Prueba / Registro / Rayos / Cumplimiento",
    maintIntro:
      "Cuatro puntos en paralelo: solo M1 dice «periódicamente» y M3 «antes de la temporada de tormentas»; los otros dos no dan intervalo. No implican prioridad ni orden.",
    maintFoot:
      "Las etiquetas, extractos y figuras son solo para hojear y no indican prioridad, orden, intervalo ni responsable. Esta página no tiene marcas, registro ni recordatorios.",
    maintAria: "Cuatro puntos de mantenimiento",
    maintTags: ["Prueba", "Registro", "Rayos", "Cumplimiento"],
    maintTexts: [
      "Compruebe periódicamente la potencia de salida, la ROE y la sensibilidad.",
      "Registre los contactos y las averías para poder rastrearlas y resolverlas.",
      "Cuide la protección contra rayos y la toma de tierra, revisándolas antes de la temporada de tormentas.",
      "Cumpla la coordinación de frecuencias y los requisitos de la licencia para no interferir a otras estaciones.",
    ],
    maintObjects: [
      ["Potencia de salida", "ROE", "Sensibilidad del receptor"],
      ["Registro", "Averías", "Trazabilidad y diagnóstico"],
      ["Toma de tierra y rayos", "Antes de tormentas", "Revisión clave"],
      ["Coordinación de frecuencias", "Requisitos de licencia", "Evitar interferir a otras estaciones"],
    ],
  },
} as const;

type Locale = keyof typeof COPY;

const BUILD = [
  { no: "B1", key: "site", tone: "accent" },
  { no: "B2", key: "duplexer", tone: "blue" },
  { no: "B3", key: "antenna", tone: "green" },
  { no: "B4", key: "power", tone: "gold" },
  { no: "B5", key: "offset", tone: "violet" },
];

const MAINT = [
  { no: "M1", key: "test", en: "TEST", tone: "accent" },
  { no: "M2", key: "log", en: "LOG", tone: "blue" },
  { no: "M3", key: "ground", en: "GROUND", tone: "green" },
  { no: "M4", key: "comply", en: "COMPLY", tone: "gold" },
];

async function openPage(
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
  await page.goto("/repeater-build");
  await expect(page.locator(".md-rpb-page")).toBeVisible();
  await expect(page.locator(".md-rpb-row").first()).toBeVisible();
  await expect(page.locator(".md-rpb-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-rpb-row-term").first().textContent(), {
        message: `${locale} 术语译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealMaint(page: Page) {
  const panel = page.locator("#md-rpb-maint");
  await expect(panel).toHaveCount(1, { timeout: 10_000 });
  await panel.scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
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

test("现代风中继台建设与维护：页头铭牌、台站剖面、五行要素与维护四则", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 范围说明 / 三步读法 / 台站铭牌。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-rpb-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-rpb-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-rpb-scope")).toHaveText(copy.scope);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
  ]);
  const headOrder = await page.evaluate(() => {
    const scope = document.querySelector(".md-rpb-scope")!.getBoundingClientRect();
    const readpath = document.querySelector(".md-readpath")!.getBoundingClientRect();
    const side = document.querySelector(".md-rpb-head-side")!.getBoundingClientRect();
    return {
      scopeBottom: Math.round(scope.bottom),
      readpathTop: Math.round(readpath.top),
      readpathRight: Math.round(readpath.right),
      sideLeft: Math.round(side.left),
      sideW: Math.round(side.width),
    };
  });
  expect(headOrder.readpathTop, "范围说明排在读法索引之前").toBeGreaterThanOrEqual(
    headOrder.scopeBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（铭牌）在范围说明右侧").toBeGreaterThan(
    headOrder.readpathRight,
  );
  expect(headOrder.sideW, "铭牌 300px 宽").toBe(300);

  // 台站铭牌：两枚原文数值 / 计数 / 脚注 / 无障碍名；四角铆钉装饰。
  const plate = page.locator(".md-rpb-plate");
  await expect(plate).toHaveAttribute("role", "group");
  await expect(plate).toHaveAttribute("aria-label", copy.plateAria);
  await expect(plate.locator(".md-rpb-plate-head span")).toHaveText(copy.plateHead);
  await expect(plate.locator(".md-rpb-plate-title b")).toHaveText(copy.plateTitle);
  await expect(plate.locator(".md-rpb-plate-title i")).toHaveText(copy.plateTitleEn);
  await expect(plate.locator(".md-rpb-plate-spec b")).toHaveText([copy.iso, copy.offset]);
  await expect(plate.locator(".md-rpb-plate-spec span")).toHaveText([
    copy.isoLabel,
    copy.offsetLabel,
  ]);
  await expect(plate.locator(".md-rpb-plate-spec i")).toHaveText([copy.isoSub, copy.offsetSub]);
  await expect(plate.locator(".md-rpb-plate-foot span")).toHaveText([...copy.plateFoot]);
  await expect(plate.locator(".md-rpb-plate-note")).toHaveText(copy.plateNote);
  await expect(plate.locator(".md-rpb-rivet")).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    await expect(plate.locator(".md-rpb-rivet").nth(i)).toHaveAttribute("aria-hidden", "true");
  }

  // 01 台站剖面与五要素：剖面卡片 + B1–B5 五行。
  const site = page.locator("#md-rpb-site");
  await expect(site.locator(".md-panel-head-title")).toHaveText(copy.siteTitle);
  await expect(site.locator(".md-panel-head-meta")).toHaveText(copy.siteMeta);
  await expect(site.locator(".md-rpb-intro")).toHaveText(copy.siteIntro);
  await expect(site.locator(".md-rpb-figure-head span")).toHaveText([
    copy.figTitle,
    copy.figScaleNote,
  ]);
  await expect(site.locator(".md-rpb-figure-body")).toHaveAttribute("role", "img");
  await expect(site.locator(".md-rpb-figure-body")).toHaveAttribute("aria-label", copy.figAria);
  await expect(site.locator(".md-rpb-figure-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(site.locator(".md-rpb-figure-svg")).toHaveAttribute("viewBox", /^0 0 \d+(\.\d+)? 300$/);
  await expect(site.locator(".md-rpb-figure-svg")).not.toHaveAttribute(
    "preserveAspectRatio",
    /.*/,
  );
  await expect(site.locator(".md-rpb-svg-labels text")).toHaveText([...copy.figLabels]);
  await expect(site.locator(".md-rpb-figure-svg circle")).toHaveCount(3);
  await expect(site.locator(".md-rpb-figure-legend")).toHaveAttribute("role", "list");
  await expect(site.locator(".md-rpb-figure-legend")).toHaveAttribute(
    "aria-label",
    copy.figLegendAria,
  );
  await expect(site.locator(".md-rpb-legend")).toHaveText(
    copy.terms.map((term, i) => `${BUILD[i].no}${term}`),
  );
  await expect(site.locator(".md-rpb-figure-note")).toHaveText(copy.figNote);
  await expect(site.locator(".md-rpb-figure-body .md-rpb-legend")).toHaveCount(0);
  await expect(site.locator(".md-rpb-rows")).toHaveAttribute("role", "list");
  await expect(site.locator(".md-rpb-rows")).toHaveAttribute("aria-label", copy.siteRowsAria);
  await expect(site.locator(".md-rpb-row")).toHaveCount(5);
  for (const [index, row] of BUILD.entries()) {
    const el = page.locator(`.md-rpb-row[data-tone='${row.tone}']`);
    await expect(el).toHaveAttribute("id", `md-rpb-row-${row.key}`);
    await expect(el).toHaveAttribute("role", "listitem");
    await expect(el.locator(".md-rpb-row-no b")).toHaveText(row.no);
    await expect(el.locator(".md-rpb-row-rule")).toHaveAttribute("aria-hidden", "true");
    await expect(el.locator(".md-rpb-row-term")).toHaveText(copy.terms[index]);
    await expect(el.locator(".md-rpb-row-name i")).toHaveText(copy.rowSubs[index]);
    await expect(el.locator(".md-rpb-row-text")).toHaveText(copy.rowTexts[index]);
    await expect(el.locator(".md-rpb-key")).toHaveText([...copy.words[index]]);
  }
  const inkTokens: Record<string, string> = {
    accent: "--md-accent-ink",
    blue: "--md-blue-ink",
    green: "--md-green-ink",
    gold: "--md-gold-ink",
    violet: "--md-violet-ink",
  };
  for (const row of BUILD) {
    const el = page.locator(`.md-rpb-row[data-tone='${row.tone}']`);
    await expect(el.locator(".md-rpb-row-no b")).toHaveCSS(
      "color",
      await tokenColor(page, inkTokens[row.tone]),
    );
  }
  await expect(site.locator(".md-panel-foot")).toHaveText(copy.siteFoot);

  // 02 维护四则：M1–M4 2 × 2 卡片 + 54px 小图。
  await revealMaint(page);
  const maint = page.locator("#md-rpb-maint");
  await expect(maint.locator(".md-panel-head-title")).toHaveText(copy.maintTitle);
  await expect(maint.locator(".md-panel-head-meta")).toHaveText(copy.maintMeta);
  await expect(maint.locator(".md-rpb-intro")).toHaveText(copy.maintIntro);
  await expect(maint.locator(".md-rpb-maint-grid")).toHaveAttribute("role", "list");
  await expect(maint.locator(".md-rpb-maint-grid")).toHaveAttribute("aria-label", copy.maintAria);
  await expect(maint.locator(".md-rpb-maint")).toHaveCount(4);
  for (const [index, card] of MAINT.entries()) {
    const el = page.locator(`.md-rpb-maint[data-tone='${card.tone}']`);
    await expect(el).toHaveAttribute("id", `md-rpb-maint-${card.key}`);
    await expect(el).toHaveAttribute("role", "listitem");
    await expect(el.locator(".md-rpb-maint-no")).toHaveText(card.no);
    await expect(el.locator(".md-rpb-maint-tag")).toHaveText(copy.maintTags[index]);
    await expect(el.locator(".md-rpb-maint-en")).toHaveText(card.en);
    await expect(el.locator(".md-rpb-maint-text p")).toHaveText(copy.maintTexts[index]);
    await expect(el.locator(".md-rpb-key")).toHaveText([...copy.maintObjects[index]]);
    await expect(el.locator(".md-rpb-maint-fig")).toHaveAttribute("aria-hidden", "true");
    await expect(el.locator(".md-rpb-maint-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(el.locator(".md-rpb-maint-svg")).toHaveAttribute("viewBox", "0 0 56 56");
    await expect(el.locator(".md-rpb-maint-fig")).toHaveCSS(
      "color",
      await tokenColor(page, `--md-${card.tone}`),
    );
  }
  await expect(maint.locator(".md-panel-foot")).toHaveText(copy.maintFoot);

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-rpb-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "NO INPUT",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不写 URL",
    "外壳追加",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-rpb-page")).not.toContainText("{}");
  await expect(page.locator(".md-rpb-page")).not.toContainText("undefined");
  await expect(page.locator(".md-rpb-page h1")).toHaveCount(1);
  await expect(page.locator(".md-rpb-page h2")).toHaveCount(2);
  await expect(page.locator(".md-rpb-page h3")).toHaveCount(9);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风中继台建设与维护：剖面铺满并按盒子宽高比重绘、图例铺满且不拉伸", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);
  for (const width of [1440, 1024, 1023, 1020, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const data = await page.evaluate(() => {
      const svg = document.querySelector(".md-rpb-figure-svg") as SVGSVGElement;
      const body = document.querySelector(".md-rpb-figure-body") as HTMLElement;
      const box = svg.getBoundingClientRect();
      const bodyBox = body.getBoundingClientRect();
      const bodyCs = getComputedStyle(body);
      const ctm = svg.getScreenCTM()!;
      const legend = document.querySelector(".md-rpb-figure-legend")!.getBoundingClientRect();
      const figure = document.querySelector(".md-rpb-figure")!;
      const cs = getComputedStyle(figure);
      const items = Array.from(document.querySelectorAll(".md-rpb-legend")).map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top };
      });
      const circles = Array.from(svg.querySelectorAll("circle")).map((c) =>
        Number(c.getAttribute("r")),
      );
      const vb = (svg.getAttribute("viewBox") ?? "").split(" ").map(Number);
      return {
        boxW: box.width,
        boxH: box.height,
        bodyInnerW:
          bodyBox.width -
          parseFloat(bodyCs.borderLeftWidth) -
          parseFloat(bodyCs.borderRightWidth),
        bodyInnerH:
          bodyBox.height -
          parseFloat(bodyCs.borderTopWidth) -
          parseFloat(bodyCs.borderBottomWidth),
        vbW: vb[2],
        vbH: vb[3],
        scaleX: Math.hypot(ctm.a, ctm.b),
        scaleY: Math.hypot(ctm.c, ctm.d),
        legendW: legend.width,
        legendLeft: legend.left,
        legendRight: legend.right,
        innerW: figure.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
        items,
        circles,
      };
    });
    const tag = `@ ${width}`;
    // 剖面 SVG 铺满剖面区的整个盒子，按盒子宽高比重绘：viewBox 高恒为 300，宽 = 300 × 盒宽 / 盒高。
    expect(data.boxW, `${tag} 剖面铺满盒子宽`).toBeCloseTo(data.bodyInnerW, 0);
    expect(data.boxH, `${tag} 剖面铺满盒子高`).toBeCloseTo(data.bodyInnerH, 0);
    expect(data.vbH, `${tag} viewBox 高保持 300`).toBe(300);
    expect(data.vbW, `${tag} viewBox 宽跟随盒子宽高比`).toBeCloseTo(
      (300 * data.boxW) / data.boxH,
      0,
    );
    expect(Math.abs(data.scaleX - data.scaleY), `${tag} 不拉伸`).toBeLessThan(0.01);
    expect(data.circles, `${tag} 覆盖环半径不变`).toEqual([26, 42, 58]);
    if (width === 1440) {
      // 桌面 320px 列内盒 292 × 261.4：viewBox 缩到 335 左右，说明桌面也按盒子重绘（不是原 360）。
      expect(data.vbW, `${tag} 桌面也按盒子重绘`).toBeLessThan(350);
    }
    if (width >= 721 && width < 1024) {
      // 单列剖面卡铺满整宽（不再居中限宽 460px）：1023px 下盒 917 × 243，viewBox 展开到 1132 左右。
      expect(data.vbW, `${tag} 平板整宽展开`).toBeGreaterThan(700);
    }
    // 图例铺满：容器与剖面内容同宽，单行时首尾贴两侧内沿（2px 内距）。
    expect(data.legendW, `${tag} 图例铺满卡片`).toBeCloseTo(data.innerW, 0);
    const rows = new Set(data.items.map((item) => Math.round(item.top)));
    if (rows.size === 1) {
      expect(data.items[0].left - data.legendLeft, `${tag} 图例首项贴左`).toBeCloseTo(2, 0);
      expect(data.legendRight - data.items[data.items.length - 1].right, `${tag} 图例末项贴右`).toBeCloseTo(
        2,
        0,
      );
    }
    for (const item of data.items) {
      expect(item.right, `${tag} 图例项不越出容器`).toBeLessThanOrEqual(data.legendRight + 0.5);
      expect(item.left, `${tag} 图例项不越出左沿`).toBeGreaterThanOrEqual(data.legendLeft - 0.5);
    }
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风中继台建设与维护：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPage(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-rpb-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-rpb-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-rpb-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-rpb-plate")).toHaveAttribute("aria-label", copy.plateAria);
    await expect(page.locator(".md-rpb-plate-note")).toHaveText(copy.plateNote);
    await expect(page.locator(".md-rpb-figure-body")).toHaveAttribute("aria-label", copy.figAria);
    await expect(page.locator(".md-rpb-svg-labels text")).toHaveText([...copy.figLabels]);
    await expect(page.locator(".md-rpb-figure-note")).toHaveText(copy.figNote);
    await expect(page.locator("#md-rpb-site .md-panel-head-title")).toHaveText(copy.siteTitle);
    await expect(page.locator("#md-rpb-site .md-panel-head-meta")).toHaveText(copy.siteMeta);
    await expect(page.locator("#md-rpb-site .md-panel-foot")).toHaveText(copy.siteFoot);
    await expect(page.locator(".md-rpb-row-term")).toHaveText([...copy.terms]);
    await expect(page.locator(".md-rpb-legend")).toHaveText(
      copy.terms.map((term, i) => `${BUILD[i].no}${term}`),
    );

    await revealMaint(page);
    await expect(page.locator("#md-rpb-maint .md-panel-head-title")).toHaveText(copy.maintTitle);
    await expect(page.locator("#md-rpb-maint .md-panel-head-meta")).toHaveText(copy.maintMeta);
    await expect(page.locator("#md-rpb-maint .md-panel-foot")).toHaveText(copy.maintFoot);
    await expect(page.locator(".md-rpb-maint-tag")).toHaveText([...copy.maintTags]);

    if (locale !== "zh") {
      const text = await page.locator(".md-rpb-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const svgText = await page.locator(".md-rpb-figure-svg").innerHTML();
      expect(svgText, `${locale} 剖面图内不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 1020, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(
          document.querySelectorAll(
            ".md-rpb-scope, .md-rpb-plate-head span, .md-rpb-plate-note, .md-rpb-plate-spec span, .md-rpb-plate-spec i, .md-rpb-plate-foot span, .md-rpb-figure-head span, .md-rpb-figure-note, .md-rpb-legend, .md-rpb-key, .md-rpb-row-term, .md-rpb-row-text, .md-rpb-row-name i, .md-rpb-intro, .md-panel-head-meta, .md-panel-head-title, .md-rpb-maint-tag, .md-rpb-maint-text p, .md-panel-foot, .md-readpath > [role='listitem']",
          ),
        );
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-rpb-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const scope = q(".md-rpb-scope").getBoundingClientRect();
        const figure = q(".md-rpb-figure").getBoundingClientRect();
        const siteBodyW = q(".md-rpb-site-body").getBoundingClientRect().width;
        const svg = q(".md-rpb-figure-svg");
        const svgRect = svg.getBoundingClientRect();
        const ctm = (svg as unknown as SVGGraphicsElement).getScreenCTM()!;
        const rowCols = getComputedStyle(q(".md-rpb-row")).gridTemplateColumns.split(" ");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          siteCols: cols(".md-rpb-site-body"),
          rowCols: rowCols.length,
          rowNoW: Math.round(parseFloat(rowCols[0] ?? "0")),
          maintCols: cols(".md-rpb-maint-grid"),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          scopeBottom: Math.round(scope.bottom),
          figureW: figure.width,
          siteBodyW,
          svgW: svgRect.width,
          svgH: svgRect.height,
          svgVbW: parseFloat((svg.getAttribute("viewBox") ?? "").split(" ")[2] ?? "0"),
          svgScaleX: Math.hypot(ctm.a, ctm.b),
          svgScaleY: Math.hypot(ctm.c, ctm.d),
          titleSize: cs(".md-rpb-page .md-article-title").fontSize,
          plateTitleSize: cs(".md-rpb-plate-title b").fontSize,
          plateSpecSize: cs(".md-rpb-plate-spec b").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-rpb-site .md-panel-head-title"), "::before")
            .content,
          maintFigW: Math.round(q(".md-rpb-maint-fig").getBoundingClientRect().width),
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.siteCols, `${tag} 剖面 + 行排列`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.rowCols, `${tag} 要素行列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.rowNoW, `${tag} 编号列宽`).toBe(width >= 1024 ? 44 : 40);
      expect(layout.maintCols, `${tag} 维护卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.maintFigW, `${tag} 小图宽`).toBe(54);
      expect(layout.svgH, `${tag} 剖面高度`).toBeGreaterThan(200);
      expect(layout.svgH, `${tag} 剖面高度`).toBeLessThanOrEqual(270);
      expect(layout.svgVbW / 300, `${tag} 剖面 viewBox 宽高比跟随盒子`).toBeCloseTo(
        layout.svgW / layout.svgH,
        1,
      );
      expect(Math.abs(layout.svgScaleX - layout.svgScaleY), `${tag} 剖面不拉伸`).toBeLessThan(
        0.01,
      );
      const expectedTitle =
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px";
      expect(layout.titleSize, `${tag} 标题字号`).toBe(expectedTitle);
      expect(layout.plateTitleSize, `${tag} 铭牌标题字号`).toBe(
        width < 480 ? "28px" : "32px",
      );
      expect(layout.plateSpecSize, `${tag} 铭牌读数字号`).toBe(width < 480 ? "20px" : "22px");
      expect(layout.panelPadding, `${tag} 面板四向内距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(300);
        expect(layout.figureW, `${tag} 剖面列宽`).toBe(320);
      } else {
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 铭牌排在范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
        expect(layout.figureW, `${tag} 剖面卡铺满父元素宽度`).toBeCloseTo(layout.siteBodyW, 0);
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风中继台建设与维护：首帧挂页头与 01，02 分批挂载且占位不高于实高", async ({
  page,
}) => {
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
      ".md-rpb-page .md-page-head",
      "#md-rpb-site .md-rpb-row",
      "#md-rpb-maint .md-rpb-maint",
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
            root.querySelectorAll<HTMLElement>(".md-rpb-page > [aria-hidden='true']"),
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
      link.href = "/repeater-build";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、台站剖面与维护四则应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "01 台站剖面应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "02 维护四则不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toHaveLength(1);
  expect(placeholders[0], "02 维护四则首帧应有占位").toBe(352);
  // 占位取三语全宽度最低实高下限：22rem ≤ 366px。
  await expect(page.locator("#md-rpb-maint")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(() => document.getElementById("md-rpb-maint")!.offsetHeight);
    expect(height, `@ ${width} 维护四则挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风中继台建设与维护：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPage(page, { theme, locale });
    await revealMaint(page);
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

test("像素风中继台建设与维护：保留旧版建设要素与维护要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/repeater-build");
  await expect(page.locator(".md-rpb-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("中继台建设与维护");
  expect(mainText).toContain("建设要素");
  expect(mainText).toContain("维护要点");
  expect(mainText).toContain("选高处以扩大覆盖");
  expect(mainText).toContain("定期检测输出功率、驻波比与接收灵敏度。");
});
