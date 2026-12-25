import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风气象卫星接收（`/weather-sat`，S9 过境台 PASS DECK）。
 *
 * 覆盖：页头派生计数 / 两频段索引 / 292px 过境窗与示意注 / APT 解码台（唯一实心动作，
 * 悬停只换底色）/ 过境序列 5 步与三相位 / 卫星架两段 6 行与频点尺（位置、区间条、历史参考、
 * 信号色）/ 术语 2×2 + 接收条件 4 行 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版五块版式，只做冒烟。
 */

const SATELLITES = [
  {
    signal: "apt",
    legacy: false,
    name: "NOAA-19",
    freq: "137.100 MHz",
    marks: ["left:10.00%"],
    zhNote: "自动图像传输，信号稳定，入门首选。",
  },
  {
    signal: "apt",
    legacy: false,
    name: "NOAA-15",
    freq: "137.620 MHz",
    marks: ["left:62.00%"],
    zhNote: "在轨较久，APT 信号间歇、时有时无，接收需耐心。",
  },
  {
    signal: "apt",
    legacy: true,
    name: "NOAA-18",
    freq: "137.9125 MHz",
    marks: ["left:91.25%"],
    zhNote: "已于 2025 年 6 月 6 日退役，仅作历史参考。",
  },
  {
    signal: "lrpt",
    legacy: false,
    name: "METEOR-M2-3 / M2-4",
    freq: "137.900 / 137.100 MHz",
    marks: ["left:10.00%", "left:90.00%"],
    zhNote: "俄罗斯卫星，LRPT 高分辨率彩色图像，现役主力。",
  },
  {
    signal: "hrpt",
    legacy: false,
    name: "NOAA / METEOR HRPT",
    freq: "1698–1707 MHz",
    marks: ["left:40.00%;width:45.00%"],
    zhNote: "L 波段高分辨率图像，需定向高增益天线与下变频。",
  },
  {
    signal: "hrit",
    legacy: false,
    name: "GOES 系列",
    freq: "1694 MHz",
    marks: ["left:20.00%"],
    zhNote: "静止气象卫星，需抛物面天线接收。",
  },
] as const;

const CONCEPTS = [
  {
    glyph: "apt",
    tone: "accent",
    zhName: "APT",
    zhDesc: "Automatic Picture Transmission，模拟图像，普通 SDR 即可接收。",
  },
  {
    glyph: "lrpt",
    tone: "blue",
    zhName: "LRPT",
    zhDesc: "Low Rate Picture Transmission，数字高分辨率图像。",
  },
  {
    glyph: "wefax",
    tone: "gold",
    zhName: "WEFAX",
    zhDesc: "短波气象传真，用 SSB 接收各地气象台的气象图。",
  },
  {
    glyph: "qfh",
    tone: "green",
    zhName: "QFH 天线",
    zhDesc: "四臂螺旋天线，气象卫星接收的优选全向天线。",
  },
] as const;

const DOMAINS = ["rig", "software", "timing", "site"] as const;
const STEP_NODES = ["①", "②", "③", "④", "⑤"] as const;

const COPY = {
  zh: {
    title: "气象卫星接收",
    subtitle: "NOAA APT · METEOR LRPT · RTL-SDR 收图",
    kicker: "MODES / WEATHER SAT",
    suffix: "WEATHER SATELLITE RX",
    count: "6 颗卫星 · 5 步上手 · 4 概念 · 4 条要点",
    scope:
      "只做气象卫星的卫星 / 频点 / 上手速查：6 颗卫星、5 步接收流程、4 概念，以及 4 条接收要点。设备与软件归 SDR，过境预报与多普勒归 卫星过境，录音解码归 APT 云图解码；本页不复制它们的表，也不预测真实过境。",
    scopeLinks: [
      ["SDR", "/sdr"],
      ["卫星过境", "/satellites"],
      ["APT 云图解码", "/apt-decoder"],
    ],
    monitorLabel: "过境窗 / PASS WINDOW",
    monitorTag: "示意 · 非预报",
    monitorNote: "弧线与窗口只是示意：不预测真实过境时间、仰角或轨迹。",
    passLabel: "PASS · 10–15 MIN",
    index: [
      ["137 MHz", "APT / LRPT · 简易天线"],
      ["1.7 GHz", "HRPT / HRIT · 定向天线"],
    ],
    dockTitle: "有 APT 录音？试试在浏览器本地解码",
    dockDesc: "上传 WAV，本地解调 2400 Hz 副载波并重建可见光 / 红外云图",
    dockFlag: "LOCAL WAV → IMAGE",
    dockBtn: "打开 APT 解码器",
    sequenceTitle: "过境序列 / PASS SEQUENCE",
    sequenceMeta: "5 步上手 · 10–15 分钟窗口",
    stepPhases: ["准备 / PREP", "准备 / PREP", "准备 / PREP", "守听 / LISTEN", "录制 / CAPTURE"],
    stepNames: ["准备设备", "制作天线", "安装软件", "等待过境", "录制并解码"],
    stepDescs: [
      "RTL-SDR 接收棒 + 电脑即可接收 137 MHz 气象卫星，无需执照。",
      "V 形偶极：两臂各约 53 cm、夹角约 120°，水平架设、开口朝南。",
      "SDR# / GQRX / SatDump，设为 WFM 模式、带宽 40 kHz。",
      "查 NOAA 15/19 过境时间，开启 APT 录制提醒（提前几分钟通知）。",
      "过境时录制 10–15 分钟 WAV，上传到 APT 解码器本地重建云图。",
    ],
    stepGo: "前往",
    rackTitle: "卫星架 / SAT RACK",
    rackMeta: "6 颗 · 2 个频段",
    bandTitles: ["APT / LRPT · 简易天线", "HRPT / HRIT · 定向天线"],
    bandHints: [
      "RTL-SDR + V 型偶极 / QFH 天线即可入门",
      "HRPT 需定向高增益天线与下变频；GOES 需抛物面天线",
    ],
    bandCounts: ["4 颗", "2 颗"],
    legacy: "历史参考",
    rackFoot: "频点位置只表示在对应频段内的相对位置，不代表带宽、占用、信号强度或可用性。",
    termsTitle: "术语 / TERMS",
    termsMeta: "4 概念",
    termNames: ["APT", "LRPT", "WEFAX", "QFH 天线"],
    termTags: ["模拟 / ANALOG", "数字 / DIGITAL", "短波 / HF", "天线 / ANTENNA"],
    termDescs: [
      "Automatic Picture Transmission，模拟图像，普通 SDR 即可接收。",
      "Low Rate Picture Transmission，数字高分辨率图像。",
      "短波气象传真，用 SSB 接收各地气象台的气象图。",
      "四臂螺旋天线，气象卫星接收的优选全向天线。",
    ],
    termsFoot: "图示只表达概念形态，不表示真实带宽、速率或天线尺寸。",
    conditionsTitle: "接收条件 / RX CONDITIONS",
    conditionsMeta: "4 条 · 设备 / 软件 / 时机 / 场地",
    tipTags: ["设备", "软件", "时机", "场地"],
    tipKeys: ["RTL-SDR", "SatDump", "10–15 min", "开阔地"],
    tips: [
      "用 RTL-SDR（数十元）+ V 型偶极或 QFH 天线即可入门。",
      "解码软件：SatDump、WXtoIMG（APT）；配合 Gpredict 预报过境。",
      "卫星每次过境仅约 10–15 分钟，需提前查过境时间并守听。",
      "接收时选开阔地、避开高楼遮挡，天线朝向卫星来向。",
    ],
    conditionsFoot: "域标签与关键词仅用于扫读，不表示优先级或操作步骤。",
    satNames: SATELLITES.map((s) => s.name),
    satNotes: SATELLITES.map((s) => s.zhNote),
    conceptNames: CONCEPTS.map((c) => c.zhName),
    conceptDescs: CONCEPTS.map((c) => c.zhDesc),
  },
  en: {
    title: "Weather Satellites",
    subtitle: "NOAA APT · METEOR LRPT · RTL-SDR image reception",
    kicker: "MODES / WEATHER SAT",
    suffix: "WEATHER SATELLITE RX",
    count: "6 satellites · 5 steps · 4 concepts · 4 tips",
    scope:
      "Quick reference for weather-satellite reception only: 6 satellites, 5 reception steps, 4 concepts and 4 receiving tips. Hardware and software are covered under SDR, pass prediction and Doppler under satellite passes, and recording decoding under APT image decoding; this page does not duplicate their tables or predict real passes.",
    scopeLinks: [
      ["SDR", "/sdr"],
      ["satellite passes", "/satellites"],
      ["APT image decoding", "/apt-decoder"],
    ],
    monitorLabel: "PASS WINDOW",
    monitorTag: "Illustrative · not a forecast",
    monitorNote:
      "The arc and window are illustrative only: they do not predict real pass times, elevation or tracks.",
    passLabel: "PASS · 10–15 MIN",
    index: [
      ["137 MHz", "APT / LRPT · simple antenna"],
      ["1.7 GHz", "HRPT / HRIT · directional antenna"],
    ],
    dockTitle: "Got an APT recording? Try decoding it locally in the browser",
    dockDesc:
      "Upload a WAV to demodulate the 2400 Hz subcarrier locally and rebuild visible / infrared imagery",
    dockFlag: "LOCAL WAV → IMAGE",
    dockBtn: "Open the APT decoder",
    sequenceTitle: "PASS SEQUENCE",
    sequenceMeta: "5 steps · 10–15 minute window",
    stepPhases: ["PREP", "PREP", "PREP", "LISTEN", "CAPTURE"],
    stepNames: [
      "Prepare the equipment",
      "Build the antenna",
      "Install the software",
      "Wait for the pass",
      "Record and decode",
    ],
    stepDescs: [
      "An RTL-SDR dongle plus a computer is enough to receive the 137 MHz weather satellites — no licence required.",
      "V-dipole: two arms of about 53 cm each at an angle of about 120°, mounted horizontally with the opening facing south.",
      "SDR# / GQRX / SatDump, set to WFM mode with 40 kHz bandwidth.",
      "Look up the NOAA 15/19 pass times and turn on the APT recording reminder (which notifies you a few minutes early).",
      "Record 10–15 minutes of WAV during the pass and upload it to the APT decoder to rebuild the cloud image locally.",
    ],
    stepGo: "Go to",
    rackTitle: "SAT RACK",
    rackMeta: "6 satellites · 2 bands",
    bandTitles: ["APT / LRPT · simple antenna", "HRPT / HRIT · directional antenna"],
    bandHints: [
      "An RTL-SDR with a V-dipole or QFH antenna is enough to get started",
      "HRPT needs a directional high-gain antenna and a down-converter; GOES needs a parabolic dish",
    ],
    bandCounts: ["4 satellites", "2 satellites"],
    legacy: "Historical reference",
    rackFoot:
      "The frequency position only shows where a reading sits within its band; it does not represent bandwidth, occupancy, signal strength or availability.",
    termsTitle: "TERMS",
    termsMeta: "4 concepts",
    termNames: ["APT", "LRPT", "WEFAX", "QFH antenna"],
    termTags: ["ANALOG", "DIGITAL", "HF", "ANTENNA"],
    termDescs: [
      "Automatic Picture Transmission: analogue images that any ordinary SDR can receive.",
      "Low Rate Picture Transmission: digital high-resolution images.",
      "Shortwave weather facsimile: weather charts from weather services received on SSB.",
      "A quadrifilar helix antenna — the omnidirectional antenna of choice for weather satellite reception.",
    ],
    termsFoot:
      "The diagrams only convey the shape of each concept and do not represent real bandwidth, data rates or antenna dimensions.",
    conditionsTitle: "RX CONDITIONS",
    conditionsMeta: "4 items · Rig / Software / Timing / Site",
    tipTags: ["Rig", "Software", "Timing", "Site"],
    tipKeys: ["RTL-SDR", "SatDump", "10–15 min", "Open ground"],
    tips: [
      "You can get started with an RTL-SDR (a few tens of yuan) plus a V-dipole or QFH antenna.",
      "Decoding software: SatDump and WXtoIMG (APT), with Gpredict for pass predictions.",
      "Each pass lasts only about 10–15 minutes, so look up the pass time in advance and listen out for it.",
      "Receive from open ground, clear of obstruction by tall buildings, with the antenna facing the direction the satellite arrives from.",
    ],
    conditionsFoot:
      "Domain and keyword tags are for quick reference only and do not imply priority or a checklist.",
    satNames: ["NOAA-19", "NOAA-15", "NOAA-18", "METEOR-M2-3 / M2-4", "NOAA / METEOR HRPT", "GOES series"],
    satNotes: [
      "Automatic picture transmission with a stable signal — the first choice for beginners.",
      "Long in orbit, with an intermittent APT signal that comes and goes; reception takes patience.",
      "Retired on 6 June 2025; kept for historical reference only.",
      "Russian satellites providing high-resolution colour images by LRPT — the current mainstay.",
      "L-band high-resolution images, requiring a directional high-gain antenna and a down-converter.",
      "Geostationary weather satellites, received with a parabolic dish.",
    ],
    conceptNames: ["APT", "LRPT", "WEFAX", "QFH antenna"],
    conceptDescs: [
      "Automatic Picture Transmission: analogue images that any ordinary SDR can receive.",
      "Low Rate Picture Transmission: digital high-resolution images.",
      "Shortwave weather facsimile: weather charts from weather services received on SSB.",
      "A quadrifilar helix antenna — the omnidirectional antenna of choice for weather satellite reception.",
    ],
  },
  es: {
    title: "Satélites meteorológicos",
    subtitle: "NOAA APT · METEOR LRPT · recepción de imágenes con RTL-SDR",
    kicker: "MODOS / SATÉLITE METEOROLÓGICO",
    suffix: "RECEPCIÓN DE SATÉLITES METEOROLÓGICOS",
    count: "6 satélites · 5 pasos · 4 conceptos · 4 consejos",
    scope:
      "Solo consulta rápida de recepción de satélites meteorológicos: 6 satélites, 5 pasos de recepción, 4 conceptos y 4 consejos de recepción. El equipo y el software están en SDR, la predicción de pasos y el Doppler en pasos de satélite, y la decodificación de grabaciones en Decodificación de imágenes APT; esta página no duplica sus tablas ni predice pasos reales.",
    scopeLinks: [
      ["SDR", "/sdr"],
      ["pasos de satélite", "/satellites"],
      ["Decodificación de imágenes APT", "/apt-decoder"],
    ],
    monitorLabel: "VENTANA DE PASO",
    monitorTag: "Ilustrativo · no es pronóstico",
    monitorNote:
      "El arco y la ventana son solo ilustrativos: no predicen horas de paso, elevación ni trayectorias reales.",
    passLabel: "PASO · 10–15 MIN",
    index: [
      ["137 MHz", "APT / LRPT · antena sencilla"],
      ["1.7 GHz", "HRPT / HRIT · antena direccional"],
    ],
    dockTitle: "¿Tienes una grabación APT? Prueba a decodificarla en el navegador",
    dockDesc:
      "Sube un WAV para demodular la subportadora de 2400 Hz en local y reconstruir la imagen visible / infrarroja",
    dockFlag: "WAV LOCAL → IMAGEN",
    dockBtn: "Abrir el decodificador APT",
    sequenceTitle: "SECUENCIA DE PASO",
    sequenceMeta: "5 pasos · ventana de 10–15 minutos",
    stepPhases: ["PREPARACIÓN", "PREPARACIÓN", "PREPARACIÓN", "ESCUCHA", "GRABACIÓN"],
    stepNames: [
      "Preparar el equipo",
      "Construir la antena",
      "Instalar el software",
      "Esperar el paso",
      "Grabar y decodificar",
    ],
    stepDescs: [
      "Con un RTL-SDR y un ordenador basta para recibir los satélites meteorológicos de 137 MHz; no hace falta licencia.",
      "Dipolo en V: dos brazos de unos 53 cm cada uno con un ángulo de unos 120°, montado en horizontal y con la apertura hacia el sur.",
      "SDR# / GQRX / SatDump, configurados en modo WFM con 40 kHz de ancho de banda.",
      "Consulte las horas de paso de NOAA 15/19 y active el aviso de grabación APT (avisa unos minutos antes).",
      "Durante el paso, grabe 10–15 minutos en WAV y cárguelo en el decodificador APT para reconstruir la imagen de nubes localmente.",
    ],
    stepGo: "Ir a",
    rackTitle: "ESTANTE DE SATÉLITES",
    rackMeta: "6 satélites · 2 bandas",
    bandTitles: ["APT / LRPT · antena sencilla", "HRPT / HRIT · antena direccional"],
    bandHints: [
      "Basta un RTL-SDR con un dipolo en V o una antena QFH para empezar",
      "HRPT necesita una antena direccional de alta ganancia y un convertidor descendente; GOES necesita una parabólica",
    ],
    bandCounts: ["4 satélites", "2 satélites"],
    legacy: "Referencia histórica",
    rackFoot:
      "La posición del punto solo indica su lugar dentro de la banda; no representa ancho de banda, ocupación, intensidad de señal ni disponibilidad.",
    termsTitle: "TÉRMINOS",
    termsMeta: "4 conceptos",
    termNames: ["APT", "LRPT", "WEFAX", "Antena QFH"],
    termTags: ["ANALÓGICO", "DIGITAL", "ONDA CORTA", "ANTENA"],
    termDescs: [
      "Automatic Picture Transmission: imágenes analógicas que puede recibir cualquier SDR corriente.",
      "Low Rate Picture Transmission: imágenes digitales de alta resolución.",
      "Facsimil meteorológico en onda corta: cartas meteorológicas de distintos servicios recibidas en SSB.",
      "Antena helicoidal cuadrifilar: la antena omnidireccional preferida para recibir satélites meteorológicos.",
    ],
    termsFoot:
      "Los esquemas solo expresan la forma del concepto y no representan ancho de banda, velocidades de datos ni dimensiones reales de antena.",
    conditionsTitle: "CONDICIONES DE RECEPCIÓN",
    conditionsMeta: "4 entradas · Equipo / Software / Momento / Lugar",
    tipTags: ["Equipo", "Software", "Momento", "Lugar"],
    tipKeys: ["RTL-SDR", "SatDump", "10–15 min", "Campo abierto"],
    tips: [
      "Puede empezar con un RTL-SDR (unas decenas de yuanes) más un dipolo en V o una antena QFH.",
      "Software de decodificación: SatDump y WXtoIMG (APT), con Gpredict para predecir los pasos.",
      "Cada paso dura solo unos 10–15 minutos: consulte la hora del paso de antemano y esté a la escucha.",
      "Reciba en un lugar abierto, sin obstáculos de edificios altos, y oriente la antena hacia la dirección de llegada del satélite.",
    ],
    conditionsFoot:
      "Las etiquetas de dominio y las palabras clave solo sirven de referencia rápida y no implican prioridad ni una lista de tareas.",
    satNames: ["NOAA-19", "NOAA-15", "NOAA-18", "METEOR-M2-3 / M2-4", "NOAA / METEOR HRPT", "Serie GOES"],
    satNotes: [
      "Transmisión automática de imágenes con señal estable: la primera opción para empezar.",
      "Lleva mucho tiempo en órbita y su señal APT es intermitente: recibirla exige paciencia.",
      "Retirado del servicio el 6 de junio de 2025; solo a efectos históricos.",
      "Satélites rusos que ofrecen imágenes en color de alta resolución por LRPT: los principales en servicio.",
      "Imágenes de alta resolución en banda L; requieren antena direccional de alta ganancia y convertidor descendente.",
      "Satélites meteorológicos geoestacionarios, que se reciben con antena parabólica.",
    ],
    conceptNames: ["APT", "LRPT", "WEFAX", "Antena QFH"],
    conceptDescs: [
      "Automatic Picture Transmission: imágenes analógicas que puede recibir cualquier SDR corriente.",
      "Low Rate Picture Transmission: imágenes digitales de alta resolución.",
      "Facsimil meteorológico en onda corta: cartas meteorológicas de distintos servicios recibidas en SSB.",
      "Antena helicoidal cuadrifilar: la antena omnidireccional preferida para recibir satélites meteorológicos.",
    ],
  },
} as const;

const PANELS = [".md-ws-sequence", ".md-ws-rack", ".md-ws-terms", ".md-ws-conds"];

async function openWeatherSat(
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
  await page.goto("/weather-sat");
  await expect(page.locator(".md-ws-page")).toBeVisible();
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-ws-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(() => page.locator(".md-ws-step-desc").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 步骤描述译文`,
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

test("现代风气象卫星：页头过境窗、两频段索引与范围说明", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWeatherSat(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "lab");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-ws-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-ws-title-en")).toHaveCSS("color", await tokenColor(page, "--md-accent-ink"));
  await expect(page.locator(".md-ws-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);

  // 范围说明：三段站内链接 + 派生条数，不带设计期说明。
  const scope = page.locator(".md-ws-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  await expect(scope.locator("a")).toHaveCount(3);
  for (const [i, [label, href]] of COPY.zh.scopeLinks.entries()) {
    await expect(scope.locator("a").nth(i)).toHaveText(label);
    await expect(scope.locator("a").nth(i)).toHaveAttribute("href", href);
  }
  await expect(scope).not.toContainText("页尾");
  await expect(scope).not.toContainText("路由外壳");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 两频段索引：整块 aria-hidden，只做总览。
  const index = page.locator(".md-ws-index");
  await expect(index).toHaveAttribute("aria-hidden", "true");
  await expect(index.locator(".md-ws-index-item")).toHaveCount(2);
  await expect(index.locator(".md-ws-index-tag")).toHaveText(COPY.zh.index.map(([tag]) => tag));
  await expect(index.locator(".md-ws-index-name")).toHaveText(COPY.zh.index.map(([, name]) => name));
  const indexGap = await page.evaluate(() => {
    const scopeTop = document.querySelector(".md-ws-scope")!.getBoundingClientRect();
    const indexRect = document.querySelector(".md-ws-index")!.getBoundingClientRect();
    return Math.round(indexRect.top - scopeTop.bottom);
  });
  expect(indexGap, "范围说明与两频段索引间距").toBeGreaterThanOrEqual(8);
  expect(indexGap, "范围说明与两频段索引间距").toBeLessThanOrEqual(16);

  // 过境窗：整块装饰，读屏跳过；10–15 分钟来自要点原文。
  const monitor = page.locator(".md-ws-monitor");
  await expect(monitor).toHaveAttribute("aria-hidden", "true");
  expect(Math.round((await monitor.boundingBox())!.width)).toBe(292);
  await expect(monitor.locator(".md-ws-monitor-head span")).toHaveText([
    COPY.zh.monitorLabel,
    COPY.zh.monitorTag,
  ]);
  const passSvg = monitor.locator(".md-ws-pass-svg");
  await expect(passSvg).toHaveAttribute("viewBox", "0 0 280 156");
  await expect(passSvg).toHaveAttribute("aria-hidden", "true");
  await expect(passSvg.locator("text")).toHaveText(["AOS", "TCA", "LOS", COPY.zh.passLabel]);
  await expect(page.locator(".md-ws-monitor-note")).toHaveText(COPY.zh.monitorNote);
  await expect(page.locator(".md-ws-monitor-note")).not.toContainText("取自");

  // 设计板专用面板不进产品页；页面只有 7 个站内出口（3 + 1 + 3）。
  const pageText = await page.locator(".md-ws-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-ws-page").locator("a")).toHaveCount(7);
  await expect(page.locator(".md-ws-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 解码台 h2 → 4 个面板 h2 → 步骤 / 频段 / 术语 h3 → 卫星 h4。
  await expect(page.locator(".md-ws-page h1")).toHaveCount(1);
  await expect(page.locator(".md-ws-page h2")).toHaveCount(5);
  await expect(page.locator(".md-ws-page h3")).toHaveCount(11);
  await expect(page.locator(".md-ws-page h4")).toHaveCount(6);
});

test("现代风气象卫星：APT 解码台是唯一实心动作", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWeatherSat(page);

  const dock = page.locator(".md-ws-dock");
  await expect(dock).toHaveAttribute("role", "region");
  await expect(dock).toHaveAttribute("aria-labelledby", "md-ws-dock-title");
  await expect(dock.locator(".md-ws-dock-ico")).toHaveAttribute("aria-hidden", "true");
  const cloud = dock.locator(".md-ws-dock-ico svg");
  await expect(cloud).toHaveAttribute("viewBox", "0 0 24 24");
  await expect(cloud).toHaveAttribute("aria-hidden", "true");
  await expect(cloud).toHaveCSS("width", "26px");
  await expect(dock.locator(".md-ws-dock-title")).toHaveJSProperty("tagName", "H2");
  await expect(dock.locator(".md-ws-dock-title")).toHaveText(COPY.zh.dockTitle);
  await expect(dock.locator(".md-ws-dock-body p")).toHaveText(COPY.zh.dockDesc);
  await expect(dock.locator(".md-ws-dock-flag")).toHaveText(COPY.zh.dockFlag);
  const button = dock.locator(".md-ws-dock-btn");
  await expect(button).toHaveAttribute("href", "/apt-decoder");
  await expect(button).toContainText(COPY.zh.dockBtn);
  await expect(button.locator("span").last()).toHaveAttribute("aria-hidden", "true");

  const geometry = await page.evaluate(() => {
    const dock = document.querySelector(".md-ws-dock") as HTMLElement;
    const button = document.querySelector(".md-ws-dock-btn") as HTMLElement;
    const style = getComputedStyle(dock);
    const buttonStyle = getComputedStyle(button);
    return {
      height: Math.round(dock.getBoundingClientRect().height),
      columns: style.gridTemplateColumns.split(" ").length,
      leftBorder: style.borderLeftWidth,
      buttonHeight: Math.round(button.getBoundingClientRect().height),
      buttonTransition: buttonStyle.transitionProperty,
    };
  });
  expect(geometry.height).toBe(70);
  expect(geometry.columns).toBe(4);
  expect(geometry.leftBorder).toBe("2px");
  expect(geometry.buttonHeight).toBe(34);
  expect(geometry.buttonTransition).toContain("background-color");
  await expect(button).toHaveCSS("background-color", await tokenColor(page, "--md-accent"));
  await expect(button).toHaveCSS("color", await tokenColor(page, "--md-accent-fg"));
});

for (const theme of ["dark", "light"] as const) {
  test(`现代风气象卫星：解码台按钮悬停只换底色（${theme}），不改布局`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWeatherSat(page, { theme });
    const button = page.locator(".md-ws-dock-btn");
    const before = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    const expected = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = "color-mix(in srgb, var(--md-accent) 88%, var(--md-fg))";
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    expect(expected, `${theme} 悬停向前景色混 12%`).not.toBe(before);
    const height = await button.evaluate((el) => getComputedStyle(el).height);
    await button.hover();
    await expect(button).toHaveCSS("background-color", expected);
    expect(await button.evaluate((el) => getComputedStyle(el).height)).toBe(height);
    expect(await button.evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
  });
}

test("现代风气象卫星：过境序列 5 步与三相位", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWeatherSat(page);

  const panel = page.locator(".md-ws-sequence");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText(COPY.zh.sequenceTitle);
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.sequenceMeta);
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);

  const steps = panel.getByRole("list");
  await expect(steps).toHaveJSProperty("tagName", "OL");
  const cards = steps.getByRole("listitem");
  await expect(cards).toHaveCount(5);
  const phases = ["prep", "prep", "prep", "listen", "capture"];
  const links: (string | null)[] = [null, null, "/sdr", "/satellites", "/apt-decoder"];
  for (const [i, card] of (await cards.all()).entries()) {
    const step = card;
    await expect(step).toHaveAttribute("data-phase", phases[i]);
    await expect(step).toHaveAttribute("aria-labelledby", `md-ws-step-${i + 1}`);
    await expect(step.locator(".md-ws-step-node")).toHaveText(STEP_NODES[i]);
    await expect(step.locator(".md-ws-step-node")).toHaveAttribute("aria-hidden", "true");
    await expect(step.locator(".md-ws-step-phase")).toHaveText(COPY.zh.stepPhases[i]);
    await expect(step.locator(".md-ws-step-title")).toHaveJSProperty("tagName", "H3");
    await expect(step.locator(".md-ws-step-title")).toHaveText(COPY.zh.stepNames[i]);
    await expect(step.locator(".md-ws-step-title")).toHaveAttribute("id", `md-ws-step-${i + 1}`);
    await expect(step.locator(".md-ws-step-desc")).toHaveText(COPY.zh.stepDescs[i]);
    if (links[i]) {
      const link = step.locator(".md-ws-step-link");
      await expect(link).toHaveAttribute("href", links[i]!);
      await expect(link).toContainText(COPY.zh.stepGo);
      await expect(link).toContainText(links[i]!);
      await expect(link.locator("span").last()).toHaveAttribute("aria-hidden", "true");
    } else {
      await expect(step.locator("a")).toHaveCount(0);
    }
  }

  // 几何：桌面 5 列等宽、卡高一致；相位色只作辅助（同时有文字标签）。
  const geometry = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".md-ws-step")] as HTMLElement[];
    const style = (el: Element) => getComputedStyle(el);
    return {
      widths: cards.map((card) => Math.round(card.getBoundingClientRect().width)),
      heights: cards.map((card) => Math.round(card.getBoundingClientRect().height)),
      listenBorder: style(cards[3]).borderTopColor,
      prepBorder: style(cards[0]).borderTopColor,
      listenNodeColor: style(cards[3].querySelector(".md-ws-step-node")!).color,
      captureNodeBg: style(cards[4].querySelector(".md-ws-step-node")!).backgroundColor,
      captureBg: style(cards[4]).backgroundColor,
      prepBg: style(cards[0]).backgroundColor,
      trackCols: style(cards[0]).gridTemplateColumns.split(" ").map(parseFloat),
      stepsBottom: cards[4].closest(".md-panel-body")!.getBoundingClientRect().bottom
        - cards[4].getBoundingClientRect().bottom,
    };
  });
  expect(geometry.widths.every((w) => Math.abs(w - geometry.widths[0]) <= 1)).toBe(true);
  expect(new Set(geometry.heights).size).toBe(1);
  expect(geometry.listenBorder).not.toBe(geometry.prepBorder);
  expect(geometry.listenNodeColor).toBe(await tokenColor(page, "--md-gold-ink"));
  expect(geometry.captureNodeBg).toBe(await tokenColor(page, "--md-accent"));
  expect(geometry.captureBg).not.toBe(geometry.prepBg);
  expect(geometry.trackCols).toHaveLength(2);
  expect(geometry.stepsBottom, "过境序列到底边只留一层面板内距").toBeCloseTo(14, 0);
});

test("现代风气象卫星：卫星架两频段、频点尺与 6 颗卫星", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWeatherSat(page);

  const panel = page.locator(".md-ws-rack");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText(COPY.zh.rackTitle);
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.rackMeta);

  const bands = panel.locator(".md-ws-band");
  await expect(bands).toHaveCount(2);
  for (const [i, band] of (await bands.all()).entries()) {
    const section = band;
    const bandKey = i === 0 ? "vhf" : "lband";
    await expect(section).toHaveAttribute("data-band", bandKey);
    await expect(section).toHaveAttribute("aria-labelledby", `md-ws-band-${bandKey}`);
    await expect(section.locator(".md-ws-band-tag")).toHaveText(i === 0 ? "137 MHz" : "1.7 GHz");
    await expect(section.locator(".md-ws-band-title h3")).toHaveText(COPY.zh.bandTitles[i]);
    await expect(section.locator(".md-ws-band-title p")).toHaveText(COPY.zh.bandHints[i]);
    await expect(section.locator(".md-ws-band-count")).toHaveText(COPY.zh.bandCounts[i]);
    const axis = section.locator(".md-ws-axis-row");
    await expect(axis).toHaveAttribute("aria-hidden", "true");
    await expect(axis.locator(".md-ws-axis-tick span")).toHaveText(
      i === 0 ? ["137.000", "137.500", "138.000"] : ["1690", "1700", "1710"],
    );
    const positions = await axis.locator(".md-ws-axis-tick").evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).style.left),
    );
    expect(positions).toEqual(["0%", "50%", "100%"]);
    for (const track of await section.locator(".md-ws-track").all()) {
      const grid = await track.locator(".md-ws-grid").evaluateAll((els) =>
        els.map((el) => (el as HTMLElement).style.left),
      );
      expect(grid, `${bandKey} 轨道与刻度尺对齐`).toEqual(positions);
    }
  }

  const rows = panel.locator(".md-ws-sat");
  await expect(rows).toHaveCount(6);
  for (const [i, row] of (await rows.all()).entries()) {
    const sat = SATELLITES[i];
    await expect(row).toHaveAttribute("data-signal", sat.signal);
    await expect(row).toHaveAttribute("data-legacy", sat.legacy ? "1" : "0");
    await expect(row).toHaveAttribute("aria-labelledby", `md-ws-sat-${i + 1}`);
    await expect(row.locator(".md-ws-sat-name")).toHaveJSProperty("tagName", "H4");
    await expect(row.locator(".md-ws-sat-name")).toHaveText(sat.name);
    await expect(row.locator(".md-ws-sat-signal")).toHaveText(sat.signal.toUpperCase());
    await expect(row.locator(".md-ws-sat-flag")).toHaveCount(sat.legacy ? 1 : 0);
    if (sat.legacy) {
      await expect(row.locator(".md-ws-sat-flag")).toHaveText(COPY.zh.legacy);
    }
    await expect(row.locator(".md-ws-sat-freq")).toHaveText(sat.freq);
    await expect(row.locator(".md-ws-sat-note")).toHaveText(sat.zhNote);
    await expect(row.locator(".md-ws-track")).toHaveAttribute("aria-hidden", "true");
    const marks = row.locator(".md-ws-mark");
    await expect(marks).toHaveCount(sat.marks.length);
    expect(await marks.evaluateAll((els) => els.map((el) => el.getAttribute("style")))).toEqual([
      ...sat.marks,
    ]);
  }

  await expect(panel.locator(".md-ws-mark--range")).toHaveCount(1);
  await expect(panel.locator(".md-panel-foot")).toHaveText(COPY.zh.rackFoot);
  await expect(panel.locator(".md-panel-foot")).not.toContainText("逐字照录");
  await expect(panel.locator(".md-panel-foot")).not.toContainText("core");

  // 信号色：APT 橙、LRPT 蓝、HRPT 紫、HRIT 绿；tag 文字走 -ink，NOAA-18 的标记退到线色、名称变次要。
  await expect(rows.nth(0).locator(".md-ws-sat-signal")).toHaveCSS("color", await tokenColor(page, "--md-accent-ink"));
  await expect(rows.nth(3).locator(".md-ws-sat-signal")).toHaveCSS("color", await tokenColor(page, "--md-blue-ink"));
  await expect(rows.nth(4).locator(".md-ws-sat-signal")).toHaveCSS("color", await tokenColor(page, "--md-violet-ink"));
  await expect(rows.nth(5).locator(".md-ws-sat-signal")).toHaveCSS("color", await tokenColor(page, "--md-green-ink"));
  await expect(rows.nth(2).locator(".md-ws-mark")).toHaveCSS("background-color", await tokenColor(page, "--md-border-strong"));
  await expect(rows.nth(2).locator(".md-ws-sat-name")).toHaveCSS("color", await tokenColor(page, "--md-fg-muted"));
  const rangeFill = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "color-mix(in srgb, var(--md-violet) 45%, transparent)";
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  await expect(rows.nth(4).locator(".md-ws-mark--range")).toHaveCSS("background-color", rangeFill);

  // 几何：桌面 210 / 300 / 1fr，轴与轨道同宽 300。
  const geometry = await page.evaluate(() => {
    const cols = getComputedStyle(document.querySelector(".md-ws-sat")!).gridTemplateColumns.split(" ").map(parseFloat);
    const rowHeights = [...document.querySelectorAll(".md-ws-sat")].map((el) => Math.round(el.getBoundingClientRect().height));
    const trackWidths = [...document.querySelectorAll(".md-ws-track")].map((el) => Math.round(el.getBoundingClientRect().width));
    const axisWidths = [...document.querySelectorAll(".md-ws-axis")].map((el) => Math.round(el.getBoundingClientRect().width));
    const trackHeight = document.querySelector(".md-ws-track")!.getBoundingClientRect().height;
    return { cols, rowHeights, trackWidths, axisWidths, trackHeight };
  });
  expect(geometry.cols).toHaveLength(3);
  expect(geometry.cols[0]).toBeCloseTo(210, 0);
  expect(geometry.cols[1]).toBeCloseTo(300, 0);
  expect(geometry.trackHeight).toBe(10);
  for (const [i, height] of geometry.rowHeights.entries()) {
    expect(height, `第 ${i + 1} 行高度`).toBeGreaterThanOrEqual(53);
    expect(height, `第 ${i + 1} 行高度`).toBeLessThanOrEqual(56);
  }
  expect(geometry.trackWidths).toEqual([300, 300, 300, 300, 300, 300]);
  expect(geometry.axisWidths).toEqual([300, 300]);
});

test("现代风气象卫星：术语 2×2 与接收条件 4 行", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWeatherSat(page);

  const terms = page.locator(".md-ws-terms");
  await expect(terms.locator(".md-panel-head-title")).toHaveText(COPY.zh.termsTitle);
  await expect(terms.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(terms.locator(".md-panel-head-meta")).toHaveText(COPY.zh.termsMeta);
  const cards = terms.locator(".md-ws-term");
  await expect(cards).toHaveCount(4);
  for (const [i, card] of (await cards.all()).entries()) {
    const concept = CONCEPTS[i];
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card).toHaveAttribute("aria-labelledby", `md-ws-term-${i + 1}`);
    await expect(card.locator(".md-ws-term-glyph")).toHaveAttribute("aria-hidden", "true");
    const glyph = card.locator(".md-ws-glyph");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 64 48");
    // 校验画出来的图元；只看画布和色相无法发现四张卡都回退为 APT。
    switch (concept.glyph) {
      case "apt":
        await expect(glyph.locator('rect[width="50"][height="32"]')).toHaveCount(1);
        await expect(glyph.locator('path[d^="M7 16h50"]')).toHaveCount(1);
        break;
      case "lrpt":
        await expect(glyph.locator('rect[height="24"]')).toHaveCount(4);
        await expect(glyph.locator('rect[height="14"]')).toHaveCount(4);
        break;
      case "wefax":
        await expect(glyph.locator('rect[width="30"][height="38"]')).toHaveCount(1);
        await expect(glyph.locator('path[d^="M45 32c"]')).toHaveCount(1);
        break;
      case "qfh":
        await expect(glyph.locator('path[d="M32 44V30"]')).toHaveCount(1);
        await expect(glyph.locator('path[d^="M18 30c"]')).toHaveCount(1);
        break;
    }
    await expect(card.locator(".md-ws-term-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-ws-term-name")).toHaveText(COPY.zh.termNames[i]);
    await expect(card.locator(".md-ws-term-tag")).toHaveText(COPY.zh.termTags[i]);
    await expect(card.locator(".md-ws-term-desc")).toHaveText(COPY.zh.termDescs[i]);
    const expectedTone =
      concept.tone === "accent"
        ? "--md-accent"
        : concept.tone === "blue"
          ? "--md-blue"
          : concept.tone === "gold"
            ? "--md-gold"
            : "--md-green";
    await expect(glyph).toHaveCSS("color", await tokenColor(page, expectedTone));
  }
  await expect(terms.locator(".md-panel-foot")).toHaveText(COPY.zh.termsFoot);

  const conditions = page.locator(".md-ws-conds");
  await expect(conditions.locator(".md-panel-head-title")).toHaveText(COPY.zh.conditionsTitle);
  await expect(conditions.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(conditions.locator(".md-panel-head-meta")).toHaveText(COPY.zh.conditionsMeta);
  const rows = conditions.locator(".md-ws-cond");
  await expect(rows).toHaveCount(4);
  for (const [i, row] of (await rows.all()).entries()) {
    await expect(row).toHaveAttribute("data-domain", DOMAINS[i]);
    await expect(row.locator(".md-ws-cond-no")).toHaveText(`0${i + 1}`);
    await expect(row.locator(".md-ws-cond-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-ws-cond-tag")).toHaveText(COPY.zh.tipTags[i]);
    await expect(row.locator(".md-ws-cond-key")).toHaveText(COPY.zh.tipKeys[i]);
    await expect(row.locator(".md-ws-cond-body p")).toHaveText(COPY.zh.tips[i]);
  }
  await expect(conditions.locator(".md-panel-foot")).toHaveText(COPY.zh.conditionsFoot);
  await expect(conditions.locator(".md-panel-foot")).not.toContainText("勾选");
  await expect(conditions.locator("input, [role='checkbox']")).toHaveCount(0);

  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const deckCols = getComputedStyle(document.querySelector(".md-ws-deck")!).gridTemplateColumns.split(" ").map(parseFloat);
    const termCols = getComputedStyle(document.querySelector(".md-ws-term-grid")!).gridTemplateColumns.split(" ").length;
    const borders = [...document.querySelectorAll(".md-ws-cond")].map((row) => {
      const style = getComputedStyle(row);
      return { width: style.borderLeftWidth, color: style.borderLeftColor };
    });
    const tags = [...document.querySelectorAll(".md-ws-cond-tag")].map((el) => getComputedStyle(el).color);
    return {
      deckCols,
      termCols,
      borders,
      tags,
      termsTop: Math.round(rect(document.querySelector(".md-ws-terms")!).top),
      condsTop: Math.round(rect(document.querySelector(".md-ws-conds")!).top),
    };
  });
  expect(geometry.deckCols).toHaveLength(2);
  expect(geometry.deckCols[0] / geometry.deckCols[1]).toBeGreaterThan(1.25);
  expect(geometry.deckCols[0] / geometry.deckCols[1]).toBeLessThan(1.4);
  expect(geometry.termCols).toBe(2);
  expect(geometry.termsTop).toBe(geometry.condsTop);
  expect(geometry.borders.map((b) => b.width)).toEqual(["2px", "2px", "2px", "2px"]);
  expect(new Set(geometry.borders.map((b) => b.color)).size).toBe(4);
  expect(geometry.tags, "域标签文字色走 -ink token").toEqual([
    await tokenColor(page, "--md-accent-ink"),
    await tokenColor(page, "--md-blue-ink"),
    await tokenColor(page, "--md-gold-ink"),
    await tokenColor(page, "--md-green-ink"),
  ]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风气象卫星：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openWeatherSat(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-ws-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-ws-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-ws-scope")).toHaveText(copy.scope);
    for (const [i, [label, href]] of copy.scopeLinks.entries()) {
      await expect(page.locator(".md-ws-scope a").nth(i)).toHaveText(label);
      await expect(page.locator(".md-ws-scope a").nth(i)).toHaveAttribute("href", href);
    }
    await expect(page.locator(".md-ws-monitor-head span")).toHaveText([
      copy.monitorLabel,
      copy.monitorTag,
    ]);
    await expect(page.locator(".md-ws-pass-svg text").last()).toHaveText(copy.passLabel);
    await expect(page.locator(".md-ws-monitor-note")).toHaveText(copy.monitorNote);
    await expect(page.locator(".md-ws-index-tag")).toHaveText(copy.index.map(([tag]) => tag));
    await expect(page.locator(".md-ws-index-name")).toHaveText(copy.index.map(([, name]) => name));
    await expect(page.locator(".md-ws-dock-title")).toHaveText(copy.dockTitle);
    await expect(page.locator(".md-ws-dock-body p")).toHaveText(copy.dockDesc);
    await expect(page.locator(".md-ws-dock-flag")).toHaveText(copy.dockFlag);
    await expect(page.locator(".md-ws-dock-btn")).toContainText(copy.dockBtn);
    await expect(page.locator(".md-ws-sequence .md-panel-head-title")).toHaveText(copy.sequenceTitle);
    await expect(page.locator(".md-ws-sequence .md-panel-head-meta")).toHaveText(copy.sequenceMeta);
    await expect(page.locator(".md-ws-step-phase")).toHaveText([...copy.stepPhases]);
    await expect(page.locator(".md-ws-step-title")).toHaveText([...copy.stepNames]);
    for (const [i, name] of copy.stepNames.entries()) {
      await expect(page.locator(".md-ws-step-title").nth(i)).toHaveAccessibleName(`${STEP_NODES[i]} ${name}`);
    }
    await expect(page.locator(".md-ws-step-desc")).toHaveText([...copy.stepDescs]);
    await expect(page.locator(".md-ws-step-link")).toHaveCount(3);
    for (const [i, link] of (await page.locator(".md-ws-step-link").all()).entries()) {
      await expect(link).toContainText(copy.stepGo);
      await expect(link).toContainText(["/sdr", "/satellites", "/apt-decoder"][i]);
    }
    await expect(page.locator(".md-ws-rack .md-panel-head-title")).toHaveText(copy.rackTitle);
    await expect(page.locator(".md-ws-rack .md-panel-head-meta")).toHaveText(copy.rackMeta);
    await expect(page.locator(".md-ws-band-title h3")).toHaveText([...copy.bandTitles]);
    await expect(page.locator(".md-ws-band-title p")).toHaveText([...copy.bandHints]);
    await expect(page.locator(".md-ws-band-count")).toHaveText([...copy.bandCounts]);
    await expect(page.locator(".md-ws-sat-name")).toHaveText([...copy.satNames]);
    await expect(page.locator(".md-ws-sat-note")).toHaveText([...copy.satNotes]);
    await expect(page.locator(".md-ws-sat-flag")).toHaveText(copy.legacy);
    await expect(page.locator(".md-ws-rack .md-panel-foot")).toHaveText(copy.rackFoot);
    await expect(page.locator(".md-ws-terms .md-panel-head-title")).toHaveText(copy.termsTitle);
    await expect(page.locator(".md-ws-terms .md-panel-head-meta")).toHaveText(copy.termsMeta);
    await expect(page.locator(".md-ws-term-name")).toHaveText([...copy.termNames]);
    await expect(page.locator(".md-ws-term-tag")).toHaveText([...copy.termTags]);
    await expect(page.locator(".md-ws-term-desc")).toHaveText([...copy.termDescs]);
    await expect(page.locator(".md-ws-terms .md-panel-foot")).toHaveText(copy.termsFoot);
    await expect(page.locator(".md-ws-conds .md-panel-head-title")).toHaveText(copy.conditionsTitle);
    await expect(page.locator(".md-ws-conds .md-panel-head-meta")).toHaveText(copy.conditionsMeta);
    await expect(page.locator(".md-ws-cond-tag")).toHaveText([...copy.tipTags]);
    await expect(page.locator(".md-ws-cond-key")).toHaveText([...copy.tipKeys]);
    await expect(page.locator(".md-ws-cond-body p")).toHaveText([...copy.tips]);
    await expect(page.locator(".md-ws-conds .md-panel-foot")).toHaveText(copy.conditionsFoot);
    await expect(page.locator(".md-ws-page")).not.toContainText("{}");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-ws-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1080, 1024, 1023, 900, 720, 719, 640, 480, 390, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const metaInfo = (panel: string) => {
          const title = q(`${panel} .md-panel-head-title`).getBoundingClientRect();
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          const wrapped = rect.top >= title.bottom;
          return { panel, visible: getComputedStyle(meta).position === "static" && rect.width > 0, wrapped };
        };
        const axisWidths = [...document.querySelectorAll(".md-ws-axis")].map((el) => Math.round(el.getBoundingClientRect().width));
        const trackWidths = [...document.querySelectorAll(".md-ws-track")].map((el) => Math.round(el.getBoundingClientRect().width));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          monitorWidth: q(".md-ws-monitor").getBoundingClientRect().width,
          actionsWidth: q(".md-page-head-actions").getBoundingClientRect().width,
          monitorSvgViewWidth: Number(
            (document.querySelector(".md-ws-pass-svg")?.getAttribute("viewBox") ?? "0 0 280 156")
              .split(" ")[2],
          ),
          monitorSvgHeight: (document.querySelector(".md-ws-pass-svg") as SVGElement | null)
            ?.getBoundingClientRect().height ?? 0,
          indexGap: Math.round(
            q(".md-ws-index").getBoundingClientRect().top - q(".md-ws-scope").getBoundingClientRect().bottom,
          ),
          dockCols: cs(".md-ws-dock").gridTemplateColumns.split(" ").length,
          dockFlag: cs(".md-ws-dock-flag").display,
          dockBtnHeight: Math.round(q(".md-ws-dock-btn").getBoundingClientRect().height),
          stepCols: cs(".md-ws-steps").gridTemplateColumns.split(" ").length,
          stepsBottom: q(".md-ws-sequence .md-panel-body").getBoundingClientRect().bottom
            - q(".md-ws-steps .md-ws-step:last-child").getBoundingClientRect().bottom,
          footPadding: Array.from(document.querySelectorAll(".md-panel-foot"), (el) =>
            getComputedStyle(el).paddingInline,
          ),
          axisWidths,
          trackWidths,
          satColCols: cs(".md-ws-sat").gridTemplateColumns.split(" ").length,
          deckCols: cs(".md-ws-deck").gridTemplateColumns.split(" ").length,
          termGridCols: cs(".md-ws-term-grid").gridTemplateColumns.split(" ").length,
          termCols: cs(".md-ws-term").gridTemplateColumns.split(" ")[0],
          heads: [
            metaInfo(".md-ws-sequence"),
            metaInfo(".md-ws-rack"),
            metaInfo(".md-ws-terms"),
            metaInfo(".md-ws-conds"),
          ],
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-ws-scope, .md-ws-monitor-head span, .md-ws-monitor-note, .md-ws-index-tag, .md-ws-index-name, .md-ws-dock-body p, .md-ws-dock-flag, .md-ws-step-phase, .md-ws-step-desc, .md-ws-step-link, .md-ws-band-tag, .md-ws-band-title p, .md-ws-band-count, .md-ws-sat-signal, .md-ws-sat-flag, .md-ws-sat-freq, .md-ws-sat-note, .md-ws-axis-tick span, .md-ws-term-tag, .md-ws-term-desc, .md-ws-cond-no, .md-ws-cond-tag, .md-ws-cond-key, .md-ws-cond-body p, .md-panel-foot",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.monitorWidth, tag).toBeGreaterThan(200);
      expect(layout.monitorSvgViewWidth, `${tag} 过境窗 viewBox 宽度`).toBeGreaterThanOrEqual(280);
      expect(layout.monitorSvgHeight, `${tag} 过境窗高度不超过紧凑上限`).toBeLessThanOrEqual(166);
      expect(layout.indexGap, `${tag} 范围说明与索引间距`).toBeGreaterThanOrEqual(8);
      expect(layout.indexGap, `${tag} 范围说明与索引间距`).toBeLessThanOrEqual(16);
      expect(layout.stepsBottom, `${tag} 过境序列下内距`).toBeCloseTo(14, 0);
      expect(layout.axisWidths, `${tag} 轴与轨道同宽`).toHaveLength(2);
      expect(layout.trackWidths, `${tag} 轨道`).toHaveLength(6);
      for (const [i, axisWidth] of layout.axisWidths.entries()) {
        const sampleTrack = i === 0 ? layout.trackWidths[0] : layout.trackWidths[4];
        expect(Math.abs(axisWidth - sampleTrack), `${tag} 轴 ${i + 1} 与轨道同宽`).toBeLessThanOrEqual(1);
      }
      for (const head of layout.heads) {
        expect(head.visible, `${tag} ${head.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.monitorWidth, tag).toBeCloseTo(292, 0);
        expect(layout.monitorSvgViewWidth, `${tag} 桌面保持原比例`).toBe(280);
        expect(layout.dockCols, tag).toBe(4);
        expect(layout.dockFlag, tag).not.toBe("none");
        expect(layout.dockBtnHeight, tag).toBe(34);
        expect(layout.stepCols, tag).toBe(5);
        expect(layout.satColCols, tag).toBe(3);
        expect(layout.deckCols, tag).toBe(2);
        expect(layout.termGridCols, tag).toBe(2);
        expect(layout.termCols, tag).toBe("56px");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect(layout.monitorWidth, `${tag} 过境窗铺满页头`).toBeCloseTo(layout.actionsWidth, 0);
        expect(layout.monitorSvgViewWidth, `${tag} 过境窗按宽度重绘`).toBeGreaterThan(280);
        expect(layout.dockCols, tag).toBe(4);
        expect(layout.dockFlag, tag).not.toBe("none");
        expect(layout.dockBtnHeight, tag).toBe(34);
        expect(layout.stepCols, tag).toBe(1);
        expect(layout.satColCols, tag).toBe(2);
        expect(layout.deckCols, tag).toBe(1);
        expect(layout.termGridCols, tag).toBe(2);
        expect(layout.termCols, tag).toBe("56px");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect(layout.monitorWidth, `${tag} 过境窗铺满页头`).toBeCloseTo(layout.actionsWidth, 0);
        expect(layout.dockCols, tag).toBe(2);
        expect(layout.dockFlag, tag).toBe("none");
        expect(layout.dockBtnHeight, tag).toBe(40);
        expect(layout.footPadding, tag).toEqual(["14px", "14px", "14px"]);
        expect(layout.stepCols, tag).toBe(1);
        expect(layout.satColCols, tag).toBe(1);
        expect(layout.deckCols, tag).toBe(1);
        expect(layout.termGridCols, tag).toBe(1);
        expect(layout.termCols, tag).toBe("84px");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-ws-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

// axe 会跳过 aria-hidden 的装饰图。用浏览器合成 SVG 文字填色和屏幕底色，计入透明度。
async function passContrast(page: Page) {
  return page.locator(".md-ws-screen").evaluate((screen) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const luminance = () => {
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (value) => {
        const c = value / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return Array.from(screen.querySelectorAll("svg text"), (text) => {
      const style = getComputedStyle(text);
      if (style.fill === "none") return { label: text.textContent, ratio: 1 };
      ctx.globalAlpha = 1;
      ctx.fillStyle = getComputedStyle(screen).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      const bg = luminance();
      ctx.globalAlpha = Number(style.fillOpacity) * Number(style.opacity);
      ctx.fillStyle = style.fill;
      ctx.fillRect(0, 0, 1, 1);
      const fg = luminance();
      return { label: text.textContent, ratio: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05) };
    });
  });
}

test("现代风气象卫星：过境窗对比度检测能区分半透明旧字色与实色", async ({ page }) => {
  await page.setContent(`
    <div class="md-ws-screen" style="background: #e7edf7">
      <svg>
        <text fill="#c2410c" fill-opacity="0.62">旧</text>
        <text fill="#9a3412">新</text>
      </svg>
    </div>`);
  const [before, after] = await passContrast(page);
  expect(before.ratio).toBeCloseTo(2.53, 1);
  expect(after.ratio).toBeCloseTo(6.21, 1);
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风气象卫星：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openWeatherSat(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
    await revealAll(page);
    const readings = await passContrast(page);
    expect(readings).toHaveLength(4);
    for (const { label, ratio } of readings) {
      expect(ratio, `过境窗文字 ${label} 对比度`).toBeGreaterThanOrEqual(4.5);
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

test("像素风气象卫星：保留旧版五块版式与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/weather-sat");
  await expect(page.getByRole("heading", { name: "气象卫星接收" })).toBeVisible();
  await expect(page.locator(".md-ws-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("有 APT 录音？试试在浏览器本地解码");
  expect(mainText).toContain("RTL-SDR 接收棒 + 电脑即可接收 137 MHz 气象卫星，无需执照。");
  expect(mainText).toContain("自动图像传输，信号稳定，入门首选。");
  expect(mainText).toContain("四臂螺旋天线，气象卫星接收的优选全向天线。");
  expect(mainText).toContain("接收时选开阔地、避开高楼遮挡，天线朝向卫星来向。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText(
    "Automatic Picture Transmission: imágenes analógicas que puede recibir cualquier SDR corriente.",
  );
  await expect(page.locator(".md-ws-page")).toHaveCount(0);
});
