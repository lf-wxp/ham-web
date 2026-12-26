import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线型式（`/antennas`，S9 天线型谱 ANTENNA TYPE ATLAS）。
 *
 * 覆盖：页头派生计数与 360px 增益量级尺 / 4 项读数 / 01 六族 21 型型式册
 * （96×64 简图屏框、同刻度增益轨、阵列相对增量不落尺）/ 02 四问用途索引与页内跳转
 * （1.6s 高亮 + 焦点）/ 03 六条理论要点与公式片段；三语 × 多档宽度版式与不溢出 /
 * 深浅色 axe 扫描；像素风保留旧版卡片与理论要点。
 */

const FAMILY_KEYS = ["dipole", "vertical", "directional", "loop", "travel", "ref"];
const FAMILY_COUNTS = [5, 3, 5, 3, 4, 1];
const RULER_ROW_BARS = [5, 4, 4, 3, 4, 1];
const CARD_IDS = [
  "an-dp",
  "an-folddp",
  "an-vdp",
  "an-inv-v",
  "an-efhw",
  "an-gp",
  "an-whip",
  "an-j-pole",
  "an-yagi",
  "an-lpda",
  "an-dish",
  "an-helix",
  "an-array",
  "an-loop",
  "an-magloop",
  "an-k9ay",
  "an-longwire",
  "an-t2fd",
  "an-rhombic",
  "an-beverage",
  "an-isotropic",
];
const ZH_FAMILY_NAMES = [
  "基础偶极类",
  "全向垂直类",
  "定向与高增益类",
  "环与接收类",
  "行波与长线类",
  "参考基准",
];
const ZH_CARD_NAMES = [
  "半波偶极天线",
  "折合偶极天线",
  "半波垂直偶极天线",
  "倒 V 天线",
  "端馈半波天线",
  "地网天线",
  "鞭状天线",
  "J 型天线",
  "八木天线",
  "对数周期天线",
  "抛物面天线",
  "螺旋天线",
  "天线阵列",
  "环形天线",
  "磁环天线",
  "K9AY 接收环",
  "长线天线",
  "行波天线（T2FD）",
  "菱形天线",
  "贝伐列奇天线",
  "各向同性天线",
];
const ZH_TERMS = [
  "近场与远场",
  "天线 Q 与带宽",
  "效率与增益",
  "有效面积",
  "噪声温度与 G/T",
  "互耦与阵列",
];

const COPY = {
  "zh": {
    "title": "天线型式",
    "kicker": "ANTENNA / TYPE ATLAS",
    "suffix": "ANTENNA TYPES",
    "count": "21 型式 · 6 族 · 6 条理论要点",
    "subtitle": "常见业余天线 · 示意简图 · 简要说明",
    "scope": "只做型式速查：列出 21 种常见业余天线型式的示意简图、增益参考、典型用途与简述，加 6 条天线理论要点。型式按 6 族（5 / 3 / 5 / 3 / 4 / 1）排列；增益以每条原文为准，尺上的区间只是把文本中的量级画在同一条 -25…+30 dBi 轴上。极化、馈线、阵列与天线理论分别属于 /polarization、/feedline、/antenna-array、/antenna-theory。",
    "rulerTitle": "增益量级 / GAIN",
    "rulerRange": "-25 … +30 dBi",
    "rulerFoot": "条 = 增益区间 · 点 = 单值 · 阵列 +3 dB 为相对增量，不落尺",
    "rulerAria": "增益量级尺：横轴 -25 到 +30 dBi。基础偶极 5 型约 2–2.15 dBi；全向垂直 3 型约 -5–4 dBi；定向增益 5 型约 5–30 dBi；环与接收 3 型约 -25–3 dBi；行波长线 4 型约 -10–20 dBi；参考基准 1 型约 0 dBi。区间只表示增益量级，每条原文见下方卡片。天线阵列 +3 dB 是相对增量，不落尺。",
    "readoutValues": [
      "21",
      "6",
      "6",
      "55"
    ],
    "readoutUnits": [
      "型",
      "族",
      "条",
      "dB"
    ],
    "readoutLabels": [
      "天线型式",
      "族",
      "理论要点",
      "增益跨度"
    ],
    "readoutSubs": [
      "6 族 · 全表",
      "从基础偶极到参考基准",
      "读表口径",
      "-25…+30 dBi"
    ],
    "registerTitle": "01 型式册 / TYPE REGISTER",
    "registerMeta": "6 族 · 21 型 · 全部示意简图",
    "registerIntro": "型式按「从基础到专用」顺序分 6 族排列。示意图统一放进同一尺寸的屏框，不随卡片宽度拉伸；色与轨只用于扫读，增益以卡片上的原文为准。",
    "legendNote": "色 = 族 · 共用 -25…+30 dBi：条 = 区间 · 点 = 单值",
    "familyNames": [
      "基础偶极类",
      "全向垂直类",
      "定向与高增益类",
      "环与接收类",
      "行波与长线类",
      "参考基准"
    ],
    "familyShorts": [
      "基础偶极",
      "全向垂直",
      "定向增益",
      "环与接收",
      "行波长线",
      "参考基准"
    ],
    "familyEn": [
      "DIPOLE",
      "VERTICAL",
      "DIRECTIONAL",
      "LOOP & RX",
      "TRAVELING WAVE",
      "REFERENCE"
    ],
    "familyNotes": [
      "半波的五种变体：中心馈电、折合、垂直、倒 V、端馈；增益几乎落在同一条线上。",
      "单根垂直振子加地网或短路支节；全向、低仰角。手台与车台的数值不能同日而语。",
      "按单元数、反射面与螺旋绕法换方向性；从 5 dBi 一直到 30 dBi 以上。",
      "环的三种尺寸：全波环约 3 dBi、磁环 -10–0 dBi、K9AY -25–-15 dBi。",
      "不做谐振的长导线；终端吸收电阻换来带宽，代价是效率与占地。",
      "只作 dBi 的定义值，现实中并不存在。"
    ],
    "familyMetas": [
      "5 型 · 增益 2–2.15 dBi",
      "3 型 · 增益 -5–4 dBi",
      "5 型 · 增益 5–30 dBi",
      "3 型 · 增益 -25–3 dBi",
      "4 型 · 增益 -10–20 dBi",
      "1 型 · 增益 0 dBi"
    ],
    "pickerTitle": "02 用途索引 / BY USE",
    "pickerMeta": "4 问 · 16 个跳转入口",
    "pickerIntro": "四个常问的取舍各给一组已有型式，点名称跳到上面的卡片；只按常见取舍分组，不代表推荐顺序。",
    "pickQs": [
      "要定向增益？",
      "空间受限？",
      "要便携架设？",
      "只想接收？"
    ],
    "pickNotes": [
      "增益随单元数或反射面上升",
      "小型环、垂直架设或不占地网",
      "单杆、单线或野外简易",
      "低波段接收与测向"
    ],
    "jumpFirstAria": "跳到 八木天线 YAGI",
    "theoryTitle": "03 理论要点 / READING RULES",
    "theoryMeta": "6 条",
    "theoryIntro": "这 6 条不是按型式分组的选型建议，而是读上面那张表的口径：为什么增益不能直接当作效果比较、为什么小天线必然窄带、接收灵敏度还取决于噪声。",
    "formulas": [
      "r = 2D²/λ",
      "1/Q",
      "增益 = 方向性 × 效率",
      "Ae = G·λ² / (4π)",
      "dB/K",
      "0.5–1λ"
    ],
    "relativeRow": "+3 dB · 相对增量，不落尺"
  },
  "en": {
    "title": "Antenna Types",
    "kicker": "ANTENNA / TYPE ATLAS",
    "suffix": "ANTENNA TYPES",
    "count": "21 types · 6 families · 6 theory notes",
    "subtitle": "Common amateur antennas · diagrams · brief notes",
    "scope": "Quick reference only: sketches, gain reference, typical use and short descriptions for 21 common amateur antenna types, plus theory notes: 6. The types are arranged in groups: 6 in total, split 5 / 3 / 5 / 3 / 4 / 1; each gain is quoted as written, and the ranges on the ruler simply place the figures from that text on one -25…+30 dBi scale. Polarization, feedlines, arrays and antenna theory live on /polarization, /feedline, /antenna-array and /antenna-theory respectively.",
    "rulerTitle": "GAIN MAGNITUDE",
    "rulerRange": "-25 … +30 dBi",
    "rulerFoot": "Bar = gain range · dot = single value · the array's +3 dB is a relative increment, not on the scale",
    "rulerAria": "Gain magnitude ruler: horizontal axis -25 to +30 dBi. Dipole: 5 types, about 2–2.15 dBi; Vertical: 3 types, about -5–4 dBi; Directional: 5 types, about 5–30 dBi; Loop & RX: 3 types, about -25–3 dBi; Long wire: 4 types, about -10–20 dBi; Reference: 1 type, about 0 dBi. Ranges indicate magnitude only; each quoted gain appears on the card below. The antenna array's +3 dB is a relative increment and is not drawn on the scale.",
    "readoutValues": [
      "21",
      "6",
      "6",
      "55"
    ],
    "readoutUnits": [
      "types",
      "families",
      "items",
      "dB"
    ],
    "readoutLabels": [
      "Antenna Types",
      "Family",
      "Theory notes",
      "Gain span"
    ],
    "readoutSubs": [
      "6 families · full table",
      "Dipole → Reference",
      "How to read the table",
      "-25…+30 dBi"
    ],
    "registerTitle": "01 TYPE REGISTER",
    "registerMeta": "6 families · 21 types · all with sketches",
    "registerIntro": "The types are arranged from basic to specialized in 6 families. Sketches share a fixed-size frame and do not stretch with the card; colour and bars are only a reading aid — each gain is quoted as written.",
    "legendNote": "Colour = family · shared -25…+30 dBi scale: bar = range, dot = single value",
    "familyNames": [
      "Basic dipoles",
      "Omnidirectional verticals",
      "Directional & high gain",
      "Loops & receiving",
      "Traveling wave & long wire",
      "Reference"
    ],
    "familyShorts": [
      "Dipole",
      "Vertical",
      "Directional",
      "Loop & RX",
      "Long wire",
      "Reference"
    ],
    "familyEn": [
      "DIPOLE",
      "VERTICAL",
      "DIRECTIONAL",
      "LOOP & RX",
      "TRAVELING WAVE",
      "REFERENCE"
    ],
    "familyNotes": [
      "Five half-wave variants: centre-fed, folded, vertical, inverted V and end-fed; their gain sits almost on the same line.",
      "A single vertical element with radials or a shorted stub; omnidirectional and low-angle. Handheld and mobile figures are not in the same league.",
      "Directionality comes from element count, reflector or helical winding; from 5 dBi up to 30 dBi and beyond.",
      "Three loop sizes: full-wave loop about 3 dBi, magnetic loop -10–0 dBi, K9AY -25–-15 dBi.",
      "Non-resonant long wires; a terminating resistor buys bandwidth at the cost of efficiency and space.",
      "Only defines dBi; it does not exist in practice."
    ],
    "familyMetas": [
      "5 types · gain 2–2.15 dBi",
      "3 types · gain -5–4 dBi",
      "5 types · gain 5–30 dBi",
      "3 types · gain -25–3 dBi",
      "4 types · gain -10–20 dBi",
      "1 type · gain 0 dBi"
    ],
    "pickerTitle": "02 INDEX BY USE",
    "pickerMeta": "4 questions · 16 shortcuts",
    "pickerIntro": "Each of the four common trade-offs lists a few existing types; click a name to jump to its card above. The groups are a quick guide only and do not rank the antennas.",
    "pickQs": [
      "Want directional gain?",
      "Tight on space?",
      "Set up on the go?",
      "Receive only?"
    ],
    "pickNotes": [
      "Gain rises with element count or reflector size",
      "Small loops, verticals or antennas needing no radials",
      "One mast, one wire or simple field setups",
      "Low-band reception and direction finding"
    ],
    "jumpFirstAria": "Jump to Yagi antenna YAGI",
    "theoryTitle": "03 READING RULES",
    "theoryMeta": "6 items",
    "theoryIntro": "These 6 notes are not a selection guide grouped by antenna type; they are the key to reading the table above: why gain alone does not compare overall performance, why a small antenna is necessarily narrow-band, and why receive sensitivity also depends on noise.",
    "formulas": [
      "r = 2D²/λ",
      "1/Q",
      "Gain = directivity × efficiency",
      "Ae = G·λ² / (4π)",
      "dB/K",
      "0.5–1λ"
    ],
    "relativeRow": "+3 dB · relative increment, not on the scale"
  },
  "es": {
    "title": "Tipos de antena",
    "kicker": "ANTENAS / ATLAS DE TIPOS",
    "suffix": "TIPOS DE ANTENA",
    "count": "21 tipos · 6 familias · 6 notas teóricas",
    "subtitle": "Antenas amateur habituales · esquemas · notas breves",
    "scope": "Solo consulta rápida: esquemas, referencia de ganancia, uso típico y descripción breve de 21 antenas de radioaficionado habituales, más notas de teoría: 6. Los tipos se reparten en grupos: 6 en total, con reparto 5 / 3 / 5 / 3 / 4 / 1; cada ganancia se cita tal como figura y los rangos de la escala solo sitúan las cifras del texto en un mismo eje de -25…+30 dBi. La polarización, las líneas de alimentación, las agrupaciones y la teoría de antenas están en /polarization, /feedline, /antenna-array y /antenna-theory, respectivamente.",
    "rulerTitle": "MAGNITUD DE GANANCIA / GAIN",
    "rulerRange": "-25 … +30 dBi",
    "rulerFoot": "Barra = rango de ganancia · punto = valor único · el +3 dB de la agrupación es un incremento relativo, fuera de la escala",
    "rulerAria": "Escala de magnitud de ganancia: eje horizontal de -25 a +30 dBi. Dipolo: 5 tipos, aprox. 2–2.15 dBi; Vertical: 3 tipos, aprox. -5–4 dBi; Direccional: 5 tipos, aprox. 5–30 dBi; Bucle / RX: 3 tipos, aprox. -25–3 dBi; Línea larga: 4 tipos, aprox. -10–20 dBi; Referencia: 1 tipo, aprox. 0 dBi. Los rangos solo indican magnitud; cada ganancia citada aparece en la tarjeta de abajo. El +3 dB de la agrupación es un incremento relativo y no se representa en la escala.",
    "readoutValues": [
      "21",
      "6",
      "6",
      "55"
    ],
    "readoutUnits": [
      "tipos",
      "familias",
      "entradas",
      "dB"
    ],
    "readoutLabels": [
      "Tipos de antena",
      "Familia",
      "Notas de teoría",
      "Rango de ganancia"
    ],
    "readoutSubs": [
      "6 familias · tabla completa",
      "Dipolo → Referencia",
      "Cómo leer la tabla",
      "-25…+30 dBi"
    ],
    "registerTitle": "01 REGISTRO DE TIPOS / TYPE REGISTER",
    "registerMeta": "6 familias · 21 tipos · todas con esquema",
    "registerIntro": "Los tipos se ordenan de básicos a especializados en 6 familias. Los esquemas comparten un marco de tamaño fijo y no se estiran con la tarjeta; el color y las barras solo ayudan a la lectura: cada ganancia se cita tal como figura.",
    "legendNote": "Color = familia · escala común -25…+30 dBi: barra = rango, punto = valor único",
    "familyNames": [
      "Dipolos básicos",
      "Verticales omnidireccionales",
      "Direccionales y de alta ganancia",
      "Bucles y recepción",
      "Onda viajera y línea larga",
      "Referencia"
    ],
    "familyShorts": [
      "Dipolo",
      "Vertical",
      "Direccional",
      "Bucle / RX",
      "Línea larga",
      "Referencia"
    ],
    "familyEn": [
      "DIPOLO",
      "VERTICAL",
      "DIRECCIONAL",
      "BUCLE Y RECEPCIÓN",
      "ONDA VIAJERA",
      "REFERENCIA"
    ],
    "familyNotes": [
      "Cinco variantes del dipolo de media onda: alimentado al centro, plegado, vertical, en V invertida y alimentado en el extremo; la ganancia cae casi en la misma línea.",
      "Un solo elemento vertical con plano de tierra o talón en cortocircuito; omnidireccional y de ángulo bajo. Los valores de portátil y móvil no son comparables.",
      "La direccionalidad cambia con el número de elementos, el reflector o el bobinado helicoidal; de 5 dBi hasta más de 30 dBi.",
      "Tres tamaños de bucle: bucle de onda completa unos 3 dBi, bucle magnético -10–0 dBi, K9AY -25–-15 dBi.",
      "Hilos largos sin resonancia; una resistencia de absorción en el extremo gana ancho de banda a costa de eficiencia y espacio.",
      "Solo define el dBi; no existe en la práctica."
    ],
    "familyMetas": [
      "5 tipos · ganancia 2–2.15 dBi",
      "3 tipos · ganancia -5–4 dBi",
      "5 tipos · ganancia 5–30 dBi",
      "3 tipos · ganancia -25–3 dBi",
      "4 tipos · ganancia -10–20 dBi",
      "1 tipo · ganancia 0 dBi"
    ],
    "pickerTitle": "02 ÍNDICE POR USO / BY USE",
    "pickerMeta": "4 preguntas · 16 accesos directos",
    "pickerIntro": "Cada una de las cuatro disyuntivas habituales propone unos tipos existentes; pulsa un nombre para saltar a su tarjeta de arriba. Los grupos solo orientan y no establecen un orden de recomendación.",
    "pickQs": [
      "¿Ganancia direccional?",
      "¿Poco espacio?",
      "¿Para llevar y montar?",
      "¿Solo recepción?"
    ],
    "pickNotes": [
      "La ganancia sube con más elementos o un reflector mayor",
      "Bucles pequeños, verticales o sin plano de tierra",
      "Un mástil, un hilo o montaje sencillo de campo",
      "Recepción en bandas bajas y radiogoniometría"
    ],
    "jumpFirstAria": "Ir a Antena Yagi YAGI",
    "theoryTitle": "03 NOTAS DE LECTURA / READING RULES",
    "theoryMeta": "6 entradas",
    "theoryIntro": "Estas 6 notas no son una guía de selección agrupada por tipo de antena, sino la clave para leer la tabla de arriba: por qué la ganancia sola no permite comparar el rendimiento, por qué una antena pequeña es forzosamente de banda estrecha y por qué la sensibilidad de recepción también depende del ruido.",
    "formulas": [
      "r = 2D²/λ",
      "1/Q",
      "Ganancia = directividad × eficiencia",
      "Ae = G·λ² / (4π)",
      "dB/K",
      "0.5–1λ"
    ],
    "relativeRow": "+3 dB · incremento relativo, fuera de la escala"
  }
} as const;

type Locale = keyof typeof COPY;

async function openAntennas(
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
  await page.goto("/antennas");
  await expect(page.locator(".md-an-page")).toBeVisible();
  await expect(page.locator(".md-an-card").first()).toBeVisible();
  await expect(page.locator(".md-an-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(
        () => page.locator(".md-an-card .md-an-name").first().textContent(),
        { message: `${locale} 型式译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-an-picker", "#md-an-theory"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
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

test("现代风天线型式：页头、量级尺、读数、型式册、用途索引与理论要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAntennas(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-an-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-an-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-an-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  const scope = page.locator(".md-an-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "ANTENNAS", "派生"]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 增益量级尺：role=img + 完整读屏名、6 行族轨、零线与刻度。
  const ruler = page.locator(".md-an-ruler");
  await expect(ruler).toHaveAttribute("role", "img");
  await expect(ruler).toHaveAttribute("aria-label", COPY.zh.rulerAria);
  expect(Math.round((await page.locator(".md-an-head-side").boundingBox())!.width)).toBe(360);
  await expect(ruler.locator(".md-an-ruler-head span")).toHaveText([
    COPY.zh.rulerTitle,
    COPY.zh.rulerRange,
  ]);
  await expect(ruler.locator(".md-an-rlabel")).toHaveText([...COPY.zh.familyShorts]);
  await expect(ruler.locator(".md-an-rcount")).toHaveText(
    FAMILY_COUNTS.map((n) => `×${n}`),
  );
  expect(
    await ruler
      .locator(".md-an-rrow")
      .evaluateAll((rows) => rows.map((row) => row.querySelectorAll(".md-an-bar").length)),
  ).toEqual(RULER_ROW_BARS);
  await expect(ruler.locator(".md-an-rrow")).toHaveCount(6);
  expect(
    await ruler.locator(".md-an-rrow").evaluateAll((rows) => rows.map((r) => r.getAttribute("data-fam"))),
  ).toEqual(FAMILY_KEYS);
  await expect(ruler.locator(".md-an-tick b")).toHaveText(["-20", "-10", "0", "10", "20", "30"]);
  await expect(ruler.locator(".md-an-ruler-foot")).toHaveText(COPY.zh.rulerFoot);
  await expect(page.locator(".md-an-page")).toHaveAttribute("style", /--an-zero:45\.45%/);
  await expect(ruler.locator(".md-an-bar[data-dot='1']").first()).toHaveAttribute(
    "style",
    "left:49.36%",
  );
  await expect(
    ruler.locator(".md-an-rrow[data-fam='vertical'] .md-an-bar").nth(1),
  ).toHaveAttribute("style", "left:49.09%;width:3.64%");
  await expect(ruler.locator(".md-an-bar[data-open='1']")).toHaveAttribute(
    "style",
    "left:72.73%;width:27.27%",
  );
  await expect(ruler.locator(".md-an-zero").first()).toHaveAttribute("aria-hidden", "true");

  // 4 项读数。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...COPY.zh.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...COPY.zh.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...COPY.zh.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...COPY.zh.readoutSubs]);

  // read 签名的自动章节编号必须排除本页：面板标题自带 01/02/03。
  const panelBefore = await page
    .locator(".md-an-page .md-panel-head-title")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content));
  expect(panelBefore, "面板标题不应被 read 签名自动加章节编号").toEqual([
    "none",
    "none",
    "none",
  ]);

  // 01 型式册：图例 + 6 族 21 卡。
  const register = page.locator("#md-an-register");
  await expect(register.locator(".md-panel-head-title")).toHaveText(COPY.zh.registerTitle);
  await expect(register.locator(".md-panel-head-meta")).toHaveText(COPY.zh.registerMeta);
  await expect(register.locator(".md-an-intro")).toHaveText(COPY.zh.registerIntro);
  await expect(register.locator(".md-an-legitem")).toHaveCount(6);
  await expect(register.locator(".md-an-legitem b")).toHaveText(
    FAMILY_COUNTS.map(String),
  );
  await expect(register.locator(".md-an-legnote")).toHaveText(COPY.zh.legendNote);
  const swatches: Record<string, string> = {
    dipole: await tokenColor(page, "--md-accent"),
    vertical: await tokenColor(page, "--md-green"),
    directional: await tokenColor(page, "--md-blue"),
    loop: await tokenColor(page, "--md-violet"),
    travel: await tokenColor(page, "--md-gold"),
    ref: await tokenColor(page, "--md-fg-muted"),
  };
  for (const [fam, color] of Object.entries(swatches)) {
    await expect(register.locator(`.md-an-legitem[data-fam='${fam}'] i`)).toHaveCSS(
      "background-color",
      color,
    );
  }
  await expect(register.locator(".md-an-family")).toHaveCount(6);
  expect(
    await register.locator(".md-an-family").evaluateAll((els) => els.map((e) => e.getAttribute("data-fam"))),
  ).toEqual(FAMILY_KEYS);
  await expect(register.locator(".md-an-fno")).toHaveText(["F1", "F2", "F3", "F4", "F5", "F6"]);
  await expect(register.locator(".md-an-fname")).toHaveText(ZH_FAMILY_NAMES);
  await expect(register.locator(".md-an-fen")).toHaveText([
    "DIPOLE",
    "VERTICAL",
    "DIRECTIONAL",
    "LOOP & RX",
    "TRAVELING WAVE",
    "REFERENCE",
  ]);
  await expect(register.locator(".md-an-fmeta")).toHaveText([...COPY.zh.familyMetas]);
  await expect(register.locator(".md-an-fnote")).toHaveText([...COPY.zh.familyNotes]);
  await expect(register.locator(".md-an-card")).toHaveCount(21);
  expect(
    await register.locator(".md-an-card").evaluateAll((els) => els.map((e) => e.id)),
  ).toEqual(CARD_IDS);
  await expect(register.locator(".md-an-name")).toHaveText(ZH_CARD_NAMES);
  for (const name of ZH_CARD_NAMES) {
    await expect(page.getByRole("article", { name, exact: true })).toBeVisible();
  }
  const dp = page.getByRole("article", { name: "半波偶极天线", exact: true });
  await expect(dp).toHaveAttribute("aria-labelledby", "an-dp-name");
  await expect(dp.locator(".md-an-abbr")).toHaveText("DP");
  await expect(dp.locator(".md-an-use")).toContainText("适用");
  await expect(dp.locator(".md-an-use")).toContainText("HF 远距离基础天线");
  await expect(dp.locator(".md-an-gain-text")).toHaveText("约 2.15 dBi");
  await expect(dp.locator(".md-an-desc")).toHaveText(
    "总长约半个波长、从中间馈电的基础天线，输入阻抗约 73Ω。",
  );
  const dpSvg = dp.locator(".md-an-svg");
  await expect(dpSvg).toHaveAttribute("role", "img");
  await expect(dpSvg).toHaveAttribute("aria-label", "半波偶极天线示意简图");
  const svgBox = (await dpSvg.boundingBox())!;
  expect(Math.round(svgBox.width)).toBe(96);
  expect(Math.round(svgBox.height)).toBe(64);
  await expect(dpSvg.locator("svg")).toHaveAttribute("viewBox", "0 0 100 60");
  await expect(dpSvg.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(dp.locator(".md-an-gbar")).toHaveAttribute("aria-hidden", "true");
  await expect(dp.locator(".md-an-gbar .md-an-bar")).toHaveCount(1);
  await expect(dp.locator(".md-an-gbar .md-an-bar")).toHaveAttribute("style", "left:49.36%");
  await expect(dp.locator(".md-an-gbar .md-an-bar")).toHaveAttribute("data-dot", "1");
  const whip = page.locator('[data-an-card="Whip"]');
  await expect(whip.locator(".md-an-gain-text")).toHaveText(
    "车台 2–4 dBi；手台橡胶天线约 -5~0 dBi",
  );
  await expect(whip.locator(".md-an-gbar .md-an-bar")).toHaveCount(2);
  await expect(whip.locator(".md-an-gbar .md-an-bar").first()).toHaveAttribute(
    "style",
    "left:49.09%;width:3.64%",
  );
  await expect(whip.locator(".md-an-gbar .md-an-bar").nth(1)).toHaveAttribute(
    "style",
    "left:36.36%;width:9.09%",
  );
  const loop = page.locator('[data-an-card="Loop"]');
  await expect(loop.locator(".md-an-gain-text")).toHaveText(
    "全波环（周长约 1λ）约 3 dBi；测向用小环远低于 0 dBi",
  );
  await expect(loop.locator(".md-an-gbar .md-an-bar")).toHaveCount(1);
  await expect(loop.locator(".md-an-gbar .md-an-bar")).toHaveAttribute(
    "style",
    "left:50.91%",
  );
  const array = page.locator('[data-an-card="Array"]');
  await expect(array).toHaveAttribute("data-relative", "true");
  await expect(array.locator(".md-an-gbar")).toHaveCount(0);
  await expect(array.locator(".md-an-relrow")).toHaveText(COPY.zh.relativeRow);
  await expect(page.locator(".md-an-gbar")).toHaveCount(20);
  await expect(page.locator(".md-an-gbar .md-an-zero")).toHaveCount(20);
  await expect(page.locator(".md-an-card[data-relative='true']")).toHaveCount(1);
  // 族色只染线条与轨：各族的卡片轨道取对应 token。
  const cardFam: [string, string][] = [
    ["DP", "--md-accent"],
    ["Whip", "--md-green"],
    ["YAGI", "--md-blue"],
    ["Loop", "--md-violet"],
    ["T2FD", "--md-gold"],
    ["Isotropic", "--md-fg-muted"],
  ];
  for (const [abbr, token] of cardFam) {
    await expect(
      page.locator(`[data-an-card="${abbr}"] .md-an-gbar .md-an-bar`).first(),
    ).toHaveCSS("background-color", await tokenColor(page, token));
  }

  // 02 用途索引与页内跳转。
  await revealAll(page);
  const picker = page.locator("#md-an-picker");
  await expect(picker.locator(".md-panel-head-title")).toHaveText(COPY.zh.pickerTitle);
  await expect(picker.locator(".md-panel-head-meta")).toHaveText(COPY.zh.pickerMeta);
  await expect(picker.locator(".md-an-intro")).toHaveText(COPY.zh.pickerIntro);
  await expect(picker.locator(".md-an-pickrow")).toHaveCount(4);
  await expect(picker.locator(".md-an-pickq h3")).toHaveText([...COPY.zh.pickQs]);
  await expect(picker.locator(".md-an-pickq span")).toHaveText([...COPY.zh.pickNotes]);
  await expect(picker.locator(".md-an-pickchips button")).toHaveCount(16);
  const firstJump = picker.getByRole("button", { name: COPY.zh.jumpFirstAria });
  await expect(firstJump).toBeVisible();
  await expect(firstJump).toContainText("八木天线");
  await expect(firstJump).toContainText("YAGI");
  await firstJump.click();
  const yagi = page.locator('[data-an-card="YAGI"]');
  await expect(yagi).toHaveAttribute("data-hit", "1");
  await expect(yagi).toBeFocused();
  await expect(yagi).toBeInViewport();
  // 平滑滚动结束后，应在导航以下的可见区域居中，而不是整屏居中。
  await expect.poll(() => yagi.evaluate((el) => {
    const nav = document.querySelector(".md-nav")!.getBoundingClientRect();
    const { top, bottom } = el.getBoundingClientRect();
    return Math.abs((top + bottom - nav.bottom - innerHeight) / 2);
  })).toBeLessThan(1);
  await expect.poll(() => yagi.getAttribute("data-hit"), { timeout: 3000 }).toBe("0");

  // 03 理论要点。
  const theory = page.locator("#md-an-theory");
  await expect(theory.locator(".md-panel-head-title")).toHaveText(COPY.zh.theoryTitle);
  await expect(theory.locator(".md-panel-head-meta")).toHaveText(COPY.zh.theoryMeta);
  await expect(theory.locator(".md-an-intro")).toHaveText(COPY.zh.theoryIntro);
  await expect(theory.locator(".md-an-titem")).toHaveCount(6);
  await expect(theory.locator(".md-an-tno")).toHaveText(["T1", "T2", "T3", "T4", "T5", "T6"]);
  await expect(theory.locator(".md-an-formula")).toHaveText([...COPY.zh.formulas]);
  await expect(theory.locator(".md-an-formula").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  for (let i = 0; i < ZH_TERMS.length; i += 1) {
    await expect(theory.locator(".md-an-tbody h3").nth(i)).toContainText(ZH_TERMS[i]);
  }
  await expect(theory.locator(".md-an-tbody p").first()).toHaveText(
    "天线近场边界约 r = 2D²/λ（D 为天线最大尺寸）。近场能量尚未完全形成辐射波，方向图与增益必须在远场测量才准确。",
  );

  // 设计期说明清理与结构。
  const pageText = await page.locator(".md-an-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "逐字照录",
    "原文顺序",
    "取自 core",
    "crates/core",
    "ANTENNAS",
    "路由外壳",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-an-page a")).toHaveCount(0);
  await expect(page.locator(".md-an-page h1")).toHaveCount(1);
  await expect(page.locator(".md-an-page h2")).toHaveCount(3);
  await expect(page.locator(".md-an-page h3")).toHaveCount(16);
  await expect(page.locator(".md-an-page h4")).toHaveCount(21);
  await expect(page.locator(".md-an-page")).not.toContainText("{}");
  await expect(page.locator(".md-an-page")).not.toContainText("undefined");
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风天线型式：横屏跳转后标题不被吸顶导航或底栏盖住", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 320 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openAntennas(page, { locale: "es" });
  await revealAll(page);
  const jump = page.getByRole("button", { name: COPY.es.jumpFirstAria, exact: true });
  await jump.press("Enter");
  const card = page.locator("#an-yagi");
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("data-hit", "1");
  await settleFrames(page);
  const bounds = await card.locator(".md-an-name").evaluate((title) => {
    const nav = document.querySelector(".md-nav")!.getBoundingClientRect();
    const dock = document.querySelector(".md-dock")!.getBoundingClientRect();
    const { top, bottom } = title.getBoundingClientRect();
    return { top, bottom, navBottom: nav.bottom, dockTop: dock.top };
  });
  expect(bounds.navBottom).toBeGreaterThan(0);
  expect(bounds.top).toBeGreaterThanOrEqual(bounds.navBottom);
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.dockTop);
  expect(new URL(page.url()).hash).toBe("");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线型式：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAntennas(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-an-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-an-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-an-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-an-ruler")).toHaveAttribute("aria-label", copy.rulerAria);
    await expect(page.locator(".md-an-ruler-head span")).toHaveText([
      copy.rulerTitle,
      copy.rulerRange,
    ]);
    await expect(page.locator(".md-an-rlabel")).toHaveText([...copy.familyShorts]);
    await expect(page.locator(".md-an-ruler-foot")).toHaveText(copy.rulerFoot);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-an-register .md-panel-head-title")).toHaveText(
      copy.registerTitle,
    );
    await expect(page.locator("#md-an-register .md-panel-head-meta")).toHaveText(
      copy.registerMeta,
    );
    await expect(page.locator("#md-an-register .md-an-intro")).toHaveText(copy.registerIntro);
    await expect(page.locator(".md-an-legnote")).toHaveText(copy.legendNote);
    await expect(page.locator(".md-an-fname")).toHaveText([...copy.familyNames]);
    await expect(page.locator(".md-an-fen")).toHaveText([...copy.familyEn]);
    await expect(page.locator(".md-an-fmeta")).toHaveText([...copy.familyMetas]);
    await expect(page.locator(".md-an-fnote")).toHaveText([...copy.familyNotes]);

    await revealAll(page);
    await expect(page.locator("#md-an-picker .md-panel-head-title")).toHaveText(copy.pickerTitle);
    const pickerMeta = page.locator("#md-an-picker .md-panel-head-meta");
    await expect(pickerMeta).toHaveText(copy.pickerMeta);
    const entries = await page.locator(".md-an-pickchips").evaluateAll((rows) =>
      rows.map((row) => row.querySelectorAll("button").length),
    );
    expect(entries).toEqual([5, 4, 4, 3]);
    await expect(pickerMeta).toContainText(`· ${entries.reduce((n, count) => n + count, 0)} `);
    await expect(page.locator("#md-an-picker .md-an-intro")).toHaveText(copy.pickerIntro);
    await expect(page.locator(".md-an-pickq h3")).toHaveText([...copy.pickQs]);
    await expect(page.locator(".md-an-pickq span")).toHaveText([...copy.pickNotes]);
    await expect(page.locator(".md-an-pickchips button").first()).toHaveAttribute(
      "aria-label",
      copy.jumpFirstAria,
    );
    await expect(page.locator("#md-an-theory .md-panel-head-title")).toHaveText(copy.theoryTitle);
    await expect(page.locator("#md-an-theory .md-panel-head-meta")).toHaveText(copy.theoryMeta);
    await expect(page.locator("#md-an-theory .md-an-intro")).toHaveText(copy.theoryIntro);
    await expect(page.locator(".md-an-formula")).toHaveText([...copy.formulas]);
    const formulas = await page.locator(".md-an-formula").allTextContents();
    const bodies = await page.locator("#md-an-theory .md-an-tbody p").allTextContents();
    expect(formulas, `${locale} 公式数量`).toHaveLength(copy.formulas.length);
    expect(bodies, `${locale} 要点正文数量`).toHaveLength(copy.formulas.length);
    for (const [index, formula] of formulas.entries()) {
      expect(bodies[index], `${locale} 公式「${formula}」应为正文子串`).toContain(formula);
    }

    if (locale !== "zh") {
      for (const text of await page.locator(".md-an-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(
          document.querySelectorAll(
            ".md-an-scope, .md-an-count, .md-an-ruler-head span, .md-an-rlabel, .md-an-ruler-foot, .md-readout-band-label, .md-readout-band i, .md-an-intro, .md-an-legend, .md-an-legitem, .md-an-legnote, .md-an-fname, .md-an-fen, .md-an-fmeta, .md-an-fnote, .md-an-name, .md-an-abbr, .md-an-use, .md-an-gain-text, .md-an-relrow, .md-an-desc, .md-an-pickq h3, .md-an-pickq span, .md-an-formula, .md-an-tbody h3, .md-an-tbody p",
          ),
        );
        // 中文界面只要求含汉字的小字抬到 12px；纯拉丁 / 数字微标签保持设计字号。
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-an-head-side").getBoundingClientRect();
        const scope = q(".md-an-scope").getBoundingClientRect();
        // 面板会裁切越界内容，整页 scrollWidth 正常也可能看不全按钮和公式。
        const boxes = Array.from(
          document.querySelectorAll(".md-an-pickchips button, .md-an-formula"),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return {
              text: el.textContent,
              overflow: Math.max(
                parent.left - box.left,
                box.right - parent.right,
                el.scrollWidth - el.clientWidth,
                el.scrollHeight - el.clientHeight,
              ),
            };
          },
        );
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const center = (sel: string) => {
          const box = rect(sel);
          return box.left + box.width / 2;
        };
        const track = rect(".md-an-rtrack");
        const ticks = Array.from(document.querySelectorAll(".md-an-tick"), (tick) => {
          const mark = tick.querySelector("i")!.getBoundingClientRect();
          return mark.left + mark.width / 2;
        });
        const axis = q(".md-an-axis");
        const dish = q("#an-dish .md-an-gbar");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          axisOverflow: axis.scrollWidth - axis.clientWidth,
          dishOverflow: dish.scrollWidth - dish.clientWidth,
          openFill: cs("#an-dish .md-an-bar[data-open='1']").backgroundImage,
          boxes,
          ticks,
          trackLeft: track.left,
          trackWidth: track.width,
          zero: center(".md-an-rtrack .md-an-zero"),
          cardZero: center("#an-isotropic .md-an-zero"),
          cardDot: center("#an-isotropic .md-an-bar[data-dot='1']"),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: q(".md-page-head").getBoundingClientRect().width,
          sideW: headSide.width,
          rulerW: q(".md-an-ruler").getBoundingClientRect().width,
          rulerAboveScope: headSide.top < scope.top,
          gridCols: cols(".md-an-grid"),
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band-value b").fontSize,
          readoutPadding: cs(".md-readout-band > div").padding,
          pickCols: cols(".md-an-pickrow"),
          tgridCols: cols(".md-an-tgrid"),
          cardTopCols: cols(".md-an-card-top"),
          svgW: q(".md-an-svg").getBoundingClientRect().width,
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize))),
          latinSizes: {
            fno: cs(".md-an-fno").fontSize,
            fen: cs(".md-an-fen").fontSize,
            abbr: cs(".md-an-abbr").fontSize,
            rcount: cs(".md-an-rcount").fontSize,
            tno: cs(".md-an-tno").fontSize,
            pickAbbr: cs(".md-an-pick-abbr").fontSize,
          },
          panelBefore: Array.from(
            document.querySelectorAll(".md-an-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes, tag).toHaveLength(16 + 6);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 按钮或公式裁切`).toEqual([]);
      expect(layout.axisOverflow, `${tag} 末端刻度越界`).toBeLessThanOrEqual(1);
      expect(layout.dishOverflow, `${tag} 开口渐变越界`).toBeLessThanOrEqual(1);
      expect(layout.openFill, `${tag} 保留开口渐变`).toContain("linear-gradient");
      expect(layout.trackWidth, tag).toBeGreaterThan(0);
      expect(layout.ticks, tag).toHaveLength(6);
      for (const [i, dbi] of [-20, -10, 0, 10, 20, 30].entries()) {
        const x = layout.trackLeft + (layout.trackWidth * (dbi + 25)) / 55;
        expect(Math.abs(layout.ticks[i] - x), `${tag} ${dbi} dBi 刻度`).toBeLessThan(1);
      }
      expect(Math.abs(layout.zero - layout.ticks[2]), `${tag} 零线`).toBeLessThan(1);
      expect(Math.abs(layout.cardDot - layout.cardZero), `${tag} 参考基准点`).toBeLessThan(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(360, 0);
        expect(layout.rulerW, tag).toBeCloseTo(360, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.rulerW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.rulerAboveScope, `${tag} 量级尺在范围说明之前`).toBe(true);
      }
      expect(layout.gridCols, tag).toBe(width >= 1024 ? 3 : width >= 720 ? 2 : 1);
      expect(layout.readoutCols, tag).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, tag).toBe(width < 480 ? "22px" : "26px");
      expect(layout.readoutPadding, tag).toBe("10px 14px");
      expect(layout.pickCols, tag).toBe(width >= 900 ? 2 : 1);
      expect(layout.tgridCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.cardTopCols, tag).toBe(2);
      expect(layout.svgW, tag).toBeCloseTo(width < 480 ? 84 : 96, 0);
      expect(layout.latinSizes, `${tag} 纯拉丁微标签保持设计字号`).toEqual({
        fno: "10px",
        fen: "10px",
        abbr: "10.5px",
        rcount: "10px",
        tno: "10px",
        pickAbbr: "10px",
      });
      expect(layout.panelBefore, `${tag} 面板标题不应自动编号`).toEqual([
        "none",
        "none",
        "none",
      ]);
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风天线型式：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAntennas(page, { theme, locale });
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

test("像素风天线型式：保留旧版页头、卡片与理论要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antennas");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-an-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("半波偶极天线");
  expect(mainText).toContain("总长约半个波长、从中间馈电的基础天线");
  expect(mainText).toContain("天线理论要点");
  expect(mainText).toContain("近场与远场");
  await expect(page.locator("main article")).toHaveCount(21);
});
