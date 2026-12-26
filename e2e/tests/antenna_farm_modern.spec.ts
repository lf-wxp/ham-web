import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线农场规划（`/antenna-farm`，S9 台站总图 SITE PLAN）。
 *
 * 覆盖：页头派生计数、三档读法索引、`SCOPE` 范围说明与 360px 台站总图（场地边界 /
 * 邻居与电力线 / 塔与四类天线 / 间距 / 馈线地网 / 旋转切换 / A1–A6 锚点；`<1024`
 * 落到导语 / 读法 / 范围说明之后铺满整宽并按自身宽度重绘）/ 4 项读数 /
 * 01 规划要素（三段台账 2 / 2 / 2，F1–F6 与 A1–A6 成对，原文摘录胶囊）/
 * 02 实践要点（T1–T4 四卡 + 58×40 不写读数的小图 + 对应要素）；三语 × 多档宽度与
 * 不溢出、Deferred 分批挂载与占位、深浅色 axe 扫描；像素风保留旧版页面。
 */

const COPY = {
  "zh": {
    title: "天线农场规划",
    kicker: "ANTENNAS / SITE PLAN",
    suffix: "ANTENNA FARM",
    count: "6 条规划要素 · 3 组 · 4 条实践要点 · 自测 3 题 + 3 条相关",
    subtitle: "多天线台站的布局 · 隔离 · 馈线管理",
    intro:
      "一张台站总平面先把 6 条规划要素放回同一块场地：边界与邻居、四类天线、间距、高度分层、馈线汇线与旋转 / 切换；再用 4 条实践要点补上正交布置、滤波隔离、读数台账与防雷接地。",
    readpathLabel: "读法索引",
    readpathAria: "本页读法顺序",
    readpathItems: ["看总图", "对要素", "记要点"],
    scope:
      "只读规划速查 · 不含场地测量、风载 / 载荷校核、天线选型计算与施工许可；总图示意不按比例，也不给间距与高度的数值。",
    figTitle: "台站总图 / SITE PLAN",
    figScaleNote: "示意 · 非比例",
    figAria:
      "台站总平面示意：虚线方框是场地边界，左上角外是邻居房屋与电力线；场内右侧一座塔，从上到下依次是八木、垂直天线与东西向 HF 偶极，左侧另有一副南北向偶极，两副偶极之间标出间距；各天线馈线沿塔集中走线到左下角地网；塔顶是旋转器、塔基是切换器。A1 到 A6 与下方规划要素一一对应，示意不按比例。",
    figLegendAria: "总图锚点图例",
    figLegend: [
      "A1场地评估",
      "A2天线清单",
      "A3间距与隔离",
      "A4高度分层",
      "A5馈线走向",
      "A6旋转器与切换",
    ],
    figNote: "A1–A6 对应下方六条规划要素；天线高度、间距与场地尺寸都不按真实比例。",
    readoutValues: ["6", "3", "4", "3+3"],
    readoutUnits: ["条", "组", "条", "项"],
    readoutLabels: ["规划要素", "规划顺序", "实践要点", "自测与相关"],
    readoutSubs: [
      "每条对应总图一个锚点",
      "场地 → 落位 → 布线",
      "布局 / 隔离 / 台账 / 接地",
      "自测 3 题 + 相关主题 3 条",
    ],
    ledgerTitle: "01 规划要素 / SITE LEDGER",
    ledgerMeta: "6 条 · 3 组",
    ledgerIntro:
      "6 条要素分成 3 组：先量场地、再列天线清单，然后排间距与高度，最后决定馈线怎么走、天线怎么切。F1–F6 与总图的 A1–A6 一一对应。",
    groupNames: ["场地与清单", "落位与隔离", "布线与切换"],
    groupEns: ["SURVEY & LIST", "PLACE & ISOLATE", "ROUTE & SWITCH"],
    groupNotes: ["先量场地，再列清单", "间距与高度决定互耦", "馈线怎么走、天线怎么切"],
    groupArias: [
      "场地与清单：2 条规划要素",
      "落位与隔离：2 条规划要素",
      "布线与切换：2 条规划要素",
    ],
    factors: [
      {
        no: "F1",
        anchor: "A1",
        anchorAria: "总图锚点 A1",
        term: "场地评估",
        en: "SITE",
        text: "记录可用面积、可架设高度、与邻居和电力线的距离。",
        chips: ["可用面积", "可架设高度", "与邻居和电力线的距离"],
      },
      {
        no: "F2",
        anchor: "A2",
        anchorAria: "总图锚点 A2",
        term: "天线清单",
        en: "INVENTORY",
        text: "列出所需波段与天线类型：HF 偶极、八木、垂直、VHF/UHF。",
        chips: ["HF 偶极", "八木", "垂直", "VHF/UHF"],
      },
      {
        no: "F3",
        anchor: "A3",
        anchorAria: "总图锚点 A3",
        term: "间距与隔离",
        en: "SPACING",
        text: "天线间保持足够间距，减小互耦与方向图畸变。",
        chips: ["足够间距", "减小互耦", "方向图畸变"],
      },
      {
        no: "F4",
        anchor: "A4",
        anchorAria: "总图锚点 A4",
        term: "高度分层",
        en: "HEIGHT",
        text: "不同波段天线错层架设，高频在上、低频在下。",
        chips: ["错层架设", "高频在上", "低频在下"],
      },
      {
        no: "F5",
        anchor: "A5",
        anchorAria: "总图锚点 A5",
        term: "馈线走向",
        en: "FEEDLINE",
        text: "馈线集中走线、就近接地，避免与天线平行耦合。",
        chips: ["集中走线", "就近接地", "避免与天线平行耦合"],
      },
      {
        no: "F6",
        anchor: "A6",
        anchorAria: "总图锚点 A6",
        term: "旋转器与切换",
        en: "ROTATOR",
        text: "多天线共用塔时配置旋转器与天线切换器、堆叠开关。",
        chips: ["旋转器", "天线切换器", "堆叠开关"],
      },
    ],
    tipsTitle: "02 实践要点 / FIELD NOTES",
    tipsMeta: "4 条",
    tipsIntro:
      "四条要点各补一类规划要素没覆盖的动作：正交布置减少互耦、带通滤波器隔离多机、记录谐振点与驻波比、塔与天线统一接地。每条底部标出对应要素，方便回到 01 与总图。",
    tipLinksLabel: "对应要素",
    tips: [
      {
        no: "T1",
        title: "偶极相互垂直",
        text: "HF 偶极相互垂直布置可显著减小相互影响。",
        glyphAria: "两副偶极在平面上相互垂直：一副东西向，一副南北向",
        links: ["F3间距与隔离", "F4高度分层"],
      },
      {
        no: "T2",
        title: "多部电台同时工作",
        text: "多部电台同时工作时，用带通滤波器隔离收发链路。",
        glyphAria: "发射机经带通滤波器接到天线，接收链路同样经滤波器隔离",
        links: ["F6旋转器与切换"],
      },
      {
        no: "T3",
        title: "记录每根天线的读数",
        text: "记录每根天线的谐振点与驻波比，便于快速定位故障。",
        glyphAria: "一本两天线两行读数的台账：每行一条谐振点与驻波比记录",
        links: ["F2天线清单"],
      },
      {
        no: "T4",
        title: "防雷与统一地网",
        text: "塔与天线做好防雷接地，统一接入地网。",
        glyphAria: "塔与天线共用的接地符号，三条递减横线表示同一地网",
        links: ["F5馈线走向"],
      },
    ],
  },
  "en": {
    title: "Antenna Farms",
    kicker: "ANTENNAS / SITE PLAN",
    suffix: "ANTENNA FARM",
    count: "6 planning elements · 3 groups · 4 practical notes · 3 quiz questions + 3 related",
    subtitle: "Multi-antenna layouts · isolation · feedline management",
    intro:
      "A site plan puts the 6 planning elements back on one site: boundary and neighbours, four antenna types, spacing, height layering, feedline routing and rotator / switching; 4 practical notes then add right-angle placement, filter isolation, a readings log and lightning grounding.",
    readpathLabel: "READ PATH",
    readpathAria: "Reading order for this page",
    readpathItems: ["Read the plan", "Match elements", "Note the tips"],
    scope:
      "Read-only planning reference · no site survey, wind or load checks, antenna selection calculations or construction permits; the site plan is schematic, not to scale, and gives no spacing or height figures.",
    figTitle: "Site plan / SITE PLAN",
    figScaleNote: "Schematic · not to scale",
    figAria:
      "Site plan schematic: the dashed box is the site boundary, with a neighbour's house and power lines outside its top-left corner; inside on the right is a tower carrying, from top to bottom, a Yagi, a vertical antenna and an east–west HF dipole, while a north–south dipole stands on the left with the spacing marked between the two dipoles; feedlines from all antennas run together down the tower to the ground system at bottom left; a rotator sits at the tower top and a switch at its base. A1 to A6 match the planning elements below; the schematic is not to scale.",
    figLegendAria: "Site-plan marker legend",
    figLegend: [
      "A1Site assessment",
      "A2Antenna list",
      "A3Spacing and isolation",
      "A4Height layering",
      "A5Feedline routing",
      "A6Rotators and switching",
    ],
    figNote:
      "A1–A6 match the six planning elements below; antenna heights, spacing and site dimensions are not to true scale.",
    readoutValues: ["6", "3", "4", "3+3"],
    readoutUnits: ["items", "groups", "items", "items"],
    readoutLabels: ["Planning elements", "Planning order", "Practical notes", "Quiz & related"],
    readoutSubs: [
      "One site-plan marker each",
      "Site → place → route",
      "Layout / isolation / log / ground",
      "3 quiz questions + 3 related topics",
    ],
    ledgerTitle: "01 SITE LEDGER",
    ledgerMeta: "6 items · 3 groups",
    ledgerIntro:
      "The 6 elements are split into groups (3 in total): measure the site first, then list the antennas, then set spacing and height layering, and finally decide how the feedline runs and how antennas switch. F1–F6 match A1–A6 on the site plan.",
    groupNames: ["Survey & list", "Place & isolate", "Route & switch"],
    groupEns: ["SURVEY & LIST", "PLACE & ISOLATE", "ROUTE & SWITCH"],
    groupNotes: ["Measure first, then list", "Spacing and height set coupling", "How the feedline runs and antennas switch"],
    groupArias: [
      "Survey & list: 2 planning elements",
      "Place & isolate: 2 planning elements",
      "Route & switch: 2 planning elements",
    ],
    factors: [
      {
        no: "F1",
        anchor: "A1",
        anchorAria: "Site-plan marker A1",
        term: "Site assessment",
        en: "SITE",
        text: "Record the available area, the height that can be erected, and the distances to neighbours and power lines.",
        chips: ["Usable area", "Erectable height", "Distance to neighbours and power lines"],
      },
      {
        no: "F2",
        anchor: "A2",
        anchorAria: "Site-plan marker A2",
        term: "Antenna list",
        en: "INVENTORY",
        text: "List the bands and antenna types required: HF dipole, Yagi, vertical, VHF/UHF.",
        chips: ["HF dipole", "Yagi", "Vertical", "VHF/UHF"],
      },
      {
        no: "F3",
        anchor: "A3",
        anchorAria: "Site-plan marker A3",
        term: "Spacing and isolation",
        en: "SPACING",
        text: "Keep sufficient spacing between antennas to reduce mutual coupling and pattern distortion.",
        chips: ["Sufficient spacing", "Less mutual coupling", "Pattern distortion"],
      },
      {
        no: "F4",
        anchor: "A4",
        anchorAria: "Site-plan marker A4",
        term: "Height layering",
        en: "HEIGHT",
        text: "Antennas for different bands are mounted at different levels: higher bands on top, lower bands below.",
        chips: ["Staggered mounting", "High bands on top", "Low bands below"],
      },
      {
        no: "F5",
        anchor: "A5",
        anchorAria: "Site-plan marker A5",
        term: "Feedline routing",
        en: "FEEDLINE",
        text: "Route feedlines together and ground them nearby, avoiding runs parallel to antennas.",
        chips: ["Grouped routing", "Ground nearby", "Avoid parallel coupling"],
      },
      {
        no: "F6",
        anchor: "A6",
        anchorAria: "Site-plan marker A6",
        term: "Rotators and switching",
        en: "ROTATOR",
        text: "When several antennas share a tower, provide a rotator, an antenna switch and a stacking switch.",
        chips: ["Rotator", "Antenna switch", "Stacking switch"],
      },
    ],
    tipsTitle: "02 FIELD NOTES",
    tipsMeta: "4 items",
    tipsIntro:
      "The four notes add actions the planning elements do not cover: right-angle placement to cut coupling, band-pass filters between rigs, a log of resonant points and SWR, and one ground for tower and antennas. Each card lists its related elements so you can return to 01 and the site plan.",
    tipLinksLabel: "Related elements",
    tips: [
      {
        no: "T1",
        title: "Dipoles at right angles",
        text: "Placing HF dipoles at right angles to one another markedly reduces their mutual interaction.",
        glyphAria: "Two dipoles at right angles in plan: one east–west, one north–south",
        links: ["F3Spacing and isolation", "F4Height layering"],
      },
      {
        no: "T2",
        title: "Several rigs at once",
        text: "When several rigs operate at the same time, isolate the transmit and receive paths with band-pass filters.",
        glyphAria:
          "The transmitter reaches the antenna through a band-pass filter, and the receive path is isolated by a filter too",
        links: ["F6Rotators and switching"],
      },
      {
        no: "T3",
        title: "Log every antenna's readings",
        text: "Record each antenna's resonant point and SWR, to locate faults quickly.",
        glyphAria: "A log with two rows for two antennas: one resonant point and SWR reading per row",
        links: ["F2Antenna list"],
      },
      {
        no: "T4",
        title: "Lightning protection and one ground",
        text: "Provide lightning protection and grounding for the tower and antennas, all tied into a single ground system.",
        glyphAria: "A shared ground symbol for tower and antennas, three shrinking bars for one ground system",
        links: ["F5Feedline routing"],
      },
    ],
  },
  "es": {
    title: "Granjas de antenas",
    kicker: "ANTENAS / PLANO DE EMPLAZAMIENTO",
    suffix: "GRANJA DE ANTENAS",
    count:
      "6 elementos de planificación · 3 grupos · 4 notas prácticas · 3 preguntas de autotest + 3 relacionadas",
    subtitle: "Disposición de varias antenas · aislamiento · gestión de líneas",
    intro:
      "Un plano del emplazamiento reúne los 6 elementos de planificación en un mismo terreno: lindero y vecinos, cuatro tipos de antena, separación, distribución por alturas, tendido de líneas y rotor / conmutación; las notas prácticas (4 en total) añaden colocación en ángulo recto, aislamiento con filtros, registro de lecturas y puesta a tierra contra rayos.",
    readpathLabel: "RUTA DE LECTURA",
    readpathAria: "Orden de lectura de la página",
    readpathItems: ["Ver el plano", "Cotejar elementos", "Anotar consejos"],
    scope:
      "Consulta de planificación de solo lectura · sin medición del terreno, comprobaciones de viento o carga, cálculos de selección de antena ni permisos de obra; el plano es esquemático, no está a escala y no da cifras de separación ni altura.",
    figTitle: "Plano del emplazamiento / SITE PLAN",
    figScaleNote: "Esquema · no a escala",
    figAria:
      "Plano del emplazamiento esquemático: el recuadro discontinuo es el lindero del terreno y, fuera de su esquina superior izquierda, hay una casa vecina y líneas eléctricas; dentro, a la derecha, se alza una torre con una Yagi, una antena vertical y un dipolo HF este–oeste de arriba abajo, mientras a la izquierda hay un dipolo norte–sur con la separación marcada entre ambos dipolos; las líneas de todas las antenas bajan juntas por la torre hasta la red de tierra de la esquina inferior izquierda; arriba de la torre va el rotor y en la base el conmutador. A1 a A6 corresponden a los elementos de planificación de abajo; el esquema no está a escala.",
    figLegendAria: "Leyenda de marcadores del plano",
    figLegend: [
      "A1Evaluación del emplazamiento",
      "A2Lista de antenas",
      "A3Separación y aislamiento",
      "A4Distribución por alturas",
      "A5Trazado de las líneas",
      "A6Rotores y conmutación",
    ],
    figNote:
      "A1–A6 corresponden a los seis elementos de planificación de abajo; las alturas, separaciones y dimensiones del terreno no están a escala real.",
    readoutValues: ["6", "3", "4", "3+3"],
    readoutUnits: ["entradas", "grupos", "entradas", "elementos"],
    readoutLabels: [
      "Elementos de planificación",
      "Orden de planificación",
      "Notas prácticas",
      "Autotest y relacionados",
    ],
    readoutSubs: [
      "Uno por marcador del plano",
      "Terreno → colocación → tendido",
      "Disposición / aislamiento / registro / tierra",
      "3 preguntas de autotest + temas relacionados (3)",
    ],
    ledgerTitle: "01 REGISTRO DEL EMPLAZAMIENTO",
    ledgerMeta: "6 entradas · 3 grupos",
    ledgerIntro:
      "Los 6 elementos se reparten en grupos (3 en total): primero medir el terreno, luego listar las antenas, después fijar separación y alturas y, por último, decidir el tendido de líneas y la conmutación. F1–F6 corresponden a A1–A6 del plano.",
    groupNames: ["Terreno y lista", "Colocación y aislamiento", "Tendido y conmutación"],
    groupEns: ["TERRENO Y LISTA", "COLOCACIÓN Y AISLAMIENTO", "TENDIDO Y CONMUTACIÓN"],
    groupNotes: [
      "Primero medir, luego listar",
      "Separación y altura fijan el acoplamiento",
      "Cómo va la línea y cómo se conmuta",
    ],
    groupArias: [
      "Terreno y lista: 2 elementos de planificación",
      "Colocación y aislamiento: 2 elementos de planificación",
      "Tendido y conmutación: 2 elementos de planificación",
    ],
    factors: [
      {
        no: "F1",
        anchor: "A1",
        anchorAria: "Marcador del plano A1",
        term: "Evaluación del emplazamiento",
        en: "EMPLAZAMIENTO",
        text: "Registre la superficie disponible, la altura posible de instalación y las distancias a vecinos y líneas eléctricas.",
        chips: ["Superficie disponible", "Altura de instalación", "Distancia a vecinos y líneas eléctricas"],
      },
      {
        no: "F2",
        anchor: "A2",
        anchorAria: "Marcador del plano A2",
        term: "Lista de antenas",
        en: "INVENTARIO",
        text: "Enumere las bandas y los tipos de antena necesarios: dipolo HF, Yagi, vertical y VHF/UHF.",
        chips: ["Dipolo HF", "Yagi", "Vertical", "VHF/UHF"],
      },
      {
        no: "F3",
        anchor: "A3",
        anchorAria: "Marcador del plano A3",
        term: "Separación y aislamiento",
        en: "ESPACIADO",
        text: "Mantenga separación suficiente entre antenas para reducir el acoplamiento mutuo y la distorsión del diagrama.",
        chips: ["Separación suficiente", "Menos acoplamiento mutuo", "Distorsión del diagrama"],
      },
      {
        no: "F4",
        anchor: "A4",
        anchorAria: "Marcador del plano A4",
        term: "Distribución por alturas",
        en: "ALTURA",
        text: "Las antenas de distintas bandas se montan a distinta altura: las bandas altas arriba y las bajas abajo.",
        chips: ["Montaje escalonado", "Bandas altas arriba", "Bandas bajas abajo"],
      },
      {
        no: "F5",
        anchor: "A5",
        anchorAria: "Marcador del plano A5",
        term: "Trazado de las líneas",
        en: "ALIMENTADOR",
        text: "Tienda las líneas agrupadas y conéctelas a tierra cerca, evitando trazos paralelos a las antenas.",
        chips: ["Tendido agrupado", "Toma de tierra cercana", "Evitar acoplamiento paralelo"],
      },
      {
        no: "F6",
        anchor: "A6",
        anchorAria: "Marcador del plano A6",
        term: "Rotores y conmutación",
        en: "ROTOR",
        text: "Cuando varias antenas compartan torre, disponga rotor, conmutador de antenas y conmutador de apilado.",
        chips: ["Rotor", "Conmutador de antenas", "Conmutador de apilado"],
      },
    ],
    tipsTitle: "02 NOTAS DE CAMPO",
    tipsMeta: "4 entradas",
    tipsIntro:
      "Las cuatro notas añaden acciones que los elementos de planificación no cubren: montaje en ángulo recto para reducir el acoplamiento, filtros paso banda entre equipos, registro de resonancia y ROE, y una sola tierra para torre y antenas. Cada tarjeta indica sus elementos relacionados para volver a 01 y al plano.",
    tipLinksLabel: "Elementos relacionados",
    tips: [
      {
        no: "T1",
        title: "Dipolos perpendiculares",
        text: "Colocar los dipolos de HF en perpendicular reduce notablemente su interacción mutua.",
        glyphAria: "Dos dipolos perpendiculares en planta: uno este–oeste y otro norte–sur",
        links: ["F3Separación y aislamiento", "F4Distribución por alturas"],
      },
      {
        no: "T2",
        title: "Varios equipos a la vez",
        text: "Con varios equipos operando a la vez, aísle las cadenas de emisión y recepción con filtros paso banda.",
        glyphAria:
          "El transmisor llega a la antena a través de un filtro paso banda y la cadena de recepción también se aísla con un filtro",
        links: ["F6Rotores y conmutación"],
      },
      {
        no: "T3",
        title: "Anotar las lecturas de cada antena",
        text: "Anote la resonancia y la ROE de cada antena para localizar averías con rapidez.",
        glyphAria: "Un registro de dos filas para dos antenas: una lectura de resonancia y ROE por fila",
        links: ["F2Lista de antenas"],
      },
      {
        no: "T4",
        title: "Pararrayos y una sola tierra",
        text: "Proteja contra rayos y conecte a tierra la torre y las antenas, integradas en una única red de tierra.",
        glyphAria: "Símbolo de tierra compartido por torre y antenas; tres barras decrecientes indican una misma red de tierra",
        links: ["F5Trazado de las líneas"],
      },
    ],
  },
} as const;

type Locale = keyof typeof COPY;

const GROUPS = [
  { no: "01", key: "survey", tone: "accent" },
  { no: "02", key: "layout", tone: "green" },
  { no: "03", key: "route", tone: "blue" },
];

const FACTORS = [
  { no: "F1", key: "site", anchor: "A1", tone: "accent", group: "survey" },
  { no: "F2", key: "list", anchor: "A2", tone: "blue", group: "survey" },
  { no: "F3", key: "spacing", anchor: "A3", tone: "green", group: "layout" },
  { no: "F4", key: "height", anchor: "A4", tone: "gold", group: "layout" },
  { no: "F5", key: "feedline", anchor: "A5", tone: "green", group: "route" },
  { no: "F6", key: "switch", anchor: "A6", tone: "blue", group: "route" },
];

const TIPS = [
  { no: "T1", key: "orthogonal", tone: "accent", glyph: "cross", links: ["F3", "F4"] },
  { no: "T2", key: "filter", tone: "blue", glyph: "bpf", links: ["F6"] },
  { no: "T3", key: "record", tone: "green", glyph: "ledger", links: ["F2"] },
  { no: "T4", key: "ground", tone: "gold", glyph: "ground", links: ["F5"] },
];

async function openFarm(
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
  await page.goto("/antenna-farm");
  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "tools");
  await expect(page.locator(".md-af-page")).toBeVisible();
  await expect(page.locator(".md-af-item").first()).toBeVisible();
  await expect(page.locator(".md-af-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-af-item-head h3").first().textContent(), {
        message: `${locale} 规划要素译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const panel = page.locator("#md-af-tips");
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

const INK_TOKENS: Record<string, string> = {
  accent: "--md-accent-ink",
  blue: "--md-blue-ink",
  green: "--md-green-ink",
  gold: "--md-gold-ink",
};

const TONE_TOKENS: Record<string, string> = {
  accent: "--md-accent",
  blue: "--md-blue",
  green: "--md-green",
  gold: "--md-gold",
};

test("现代风天线农场规划：页头总图、读数、三段规划台账与四张实践要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFarm(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 导语 / 三档读法 / 范围说明 / 台站总图。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-af-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-af-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-af-intro")).toHaveText(copy.intro);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
  ]);
  await expect(page.locator(".md-af-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-af-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const intro = box(".md-af-intro");
    const readpath = box(".md-readpath");
    const scope = box(".md-af-scope");
    const side = box(".md-af-head-side");
    return {
      introBottom: Math.round(intro.bottom),
      readpathTop: Math.round(readpath.top),
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
    };
  });
  expect(headOrder.readpathTop, "导语排在读法索引之前").toBeGreaterThanOrEqual(
    headOrder.introBottom,
  );
  expect(headOrder.scopeTop, "读法索引排在范围说明之前").toBeGreaterThanOrEqual(
    headOrder.readpathBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（总图）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );

  // 台站总图：只有 SVG 区是 role="img"；图例与读图注在它外面。
  await expect(page.locator(".md-af-figure")).not.toHaveAttribute("role", "img");
  await expect(page.locator(".md-af-figure-body")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-af-figure-body")).toHaveAttribute("aria-label", copy.figAria);
  await expect(page.locator(".md-af-figure-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-af-figure-svg")).toHaveAttribute("viewBox", "0 0 320 250");
  await expect(page.locator(".md-af-figure-head span")).toHaveText([
    copy.figTitle,
    copy.figScaleNote,
  ]);
  await expect(page.locator(".md-af-figure-legend")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-af-figure-legend")).toHaveAttribute(
    "aria-label",
    copy.figLegendAria,
  );
  await expect(page.locator(".md-af-figure-legend span")).toHaveText([...copy.figLegend]);
  await expect(page.locator(".md-af-figure-note")).toHaveText(copy.figNote);
  await expect(page.locator(".md-af-figure-body .md-af-figure-legend")).toHaveCount(0);
  await expect(page.locator(".md-af-figure-body .md-af-figure-note")).toHaveCount(0);
  // 六个锚点 A1–A6 与字母小标都在总图里；中文说明在图例里。
  await expect(page.locator(".md-af-svg-key")).toHaveCount(6);
  await expect(page.locator(".md-af-svg-key text")).toHaveText([
    "A1",
    "A2",
    "A3",
    "A4",
    "A5",
    "A6",
  ]);
  await expect(page.locator(".md-af-svg-mark")).toHaveText(["HIGH", "LOW", "SPACING", "GROUND"]);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 规划要素：三段台账（2 / 2 / 2），F1–F6 与 A1–A6 成对，原文整句 + 摘录胶囊。
  const ledger = page.locator("#md-af-ledger");
  await expect(ledger.locator(".md-panel-head-title")).toHaveText(copy.ledgerTitle);
  await expect(ledger.locator(".md-panel-head-meta")).toHaveText(copy.ledgerMeta);
  await expect(ledger.locator(".md-af-panel-intro")).toHaveText(copy.ledgerIntro);
  await expect(ledger.locator(".md-af-group")).toHaveCount(3);
  await expect(ledger.locator(".md-af-item")).toHaveCount(6);
  for (const [index, group] of GROUPS.entries()) {
    const block = ledger.locator(".md-af-group").nth(index);
    await expect(block).toHaveAttribute("data-tone", group.tone);
    await expect(block.locator(".md-af-group-no")).toHaveText(group.no);
    await expect(block.locator(".md-af-group-name")).toHaveText(copy.groupNames[index]);
    await expect(block.locator(".md-af-group-en")).toHaveText(copy.groupEns[index]);
    await expect(block.locator(".md-af-group-meta")).toHaveText(copy.groupNotes[index]);
    const list = block.locator("ol.md-af-items");
    await expect(list).toHaveAttribute("aria-label", copy.groupArias[index]);
    await expect(list.locator("li.md-af-item")).toHaveCount(2);
    const groupFactors = FACTORS.filter((factor) => factor.group === group.key);
    for (const [offset, factor] of groupFactors.entries()) {
      const factorCopy = copy.factors[FACTORS.indexOf(factor)];
      await expect(block.locator(".md-af-item").nth(offset)).toHaveAttribute(
        "id",
        `md-af-${factor.key}`,
      );
      await expect(block.locator(".md-af-item").nth(offset)).toHaveAttribute(
        "data-tone",
        factor.tone,
      );
      const row = block.locator(".md-af-item").nth(offset);
      await expect(row.locator(".md-af-item-no b")).toHaveText(factor.no);
      const anchor = row.locator(".md-af-anchor");
      await expect(anchor).toHaveText(factor.anchor);
      await expect(anchor).toHaveAttribute("role", "img");
      await expect(anchor).toHaveAttribute("aria-label", factorCopy.anchorAria);
      await expect(row.locator(".md-af-item-head h3")).toHaveText(factorCopy.term);
      await expect(row.locator(".md-af-item-en")).toHaveText(factorCopy.en);
      await expect(row.locator(".md-af-item-text")).toHaveText(factorCopy.text);
      await expect(row.locator(".md-af-chips span")).toHaveText([...factorCopy.chips]);
    }
  }
  for (const factor of FACTORS) {
    const ink = await tokenColor(page, INK_TOKENS[factor.tone]);
    const row = page.locator(`#md-af-${factor.key}`);
    await expect(row.locator(".md-af-item-no b")).toHaveCSS("color", ink);
    await expect(row.locator(".md-af-anchor")).toHaveCSS("color", ink);
    await expect(row.locator(".md-af-anchor")).toHaveCSS("border-top-color", await tokenColor(
      page,
      TONE_TOKENS[factor.tone],
    ));
    await expect(row.locator(".md-af-item-head h3")).toHaveCSS("font-family", /sans/i);
  }

  // 02 实践要点：T1–T4 四卡 + 不写读数的小图 + 对应要素。
  await revealAll(page);
  const tips = page.locator("#md-af-tips");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(copy.tipsTitle);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(copy.tipsMeta);
  await expect(tips.locator(".md-af-panel-intro")).toHaveText(copy.tipsIntro);
  await expect(tips.locator(".md-af-tip")).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const tipCopy = copy.tips[index];
    const card = page.locator(`#md-af-tip-${tip.key}`);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-af-tip-no")).toHaveText(tip.no);
    await expect(card.locator("h3")).toHaveText(tipCopy.title);
    await expect(card.locator(".md-af-tip-text")).toHaveText(tipCopy.text);
    const glyph = card.locator(".md-af-tip-glyph");
    await expect(glyph).toHaveAttribute("role", "img");
    await expect(glyph).toHaveAttribute("aria-label", tipCopy.glyphAria);
    await expect(glyph.locator(".md-af-glyph-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(glyph.locator(".md-af-glyph-svg")).toHaveAttribute("viewBox", "0 0 64 46");
    await expect(card.locator(".md-af-tip-links-label")).toHaveText(copy.tipLinksLabel);
    await expect(card.locator(".md-af-link-chip")).toHaveText([...tipCopy.links]);
    await expect(card.locator(".md-af-link-chip b")).toHaveText([...tip.links]);
    await expect(card.locator(".md-af-tip-no")).toHaveCSS(
      "color",
      await tokenColor(page, INK_TOKENS[tip.tone]),
    );
    await expect(glyph).toHaveCSS("color", await tokenColor(page, TONE_TOKENS[tip.tone]));
  }

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-af-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "页尾",
    "STATIC ·",
    "SIG ·",
    "NO CALC",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不写 URL",
    "外壳追加",
    "全量上页",
    "按 core 原顺序",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-af-page")).not.toContainText("{}");
  await expect(page.locator(".md-af-page")).not.toContainText("undefined");
  await expect(page.locator(".md-af-page h1")).toHaveCount(1);
  await expect(page.locator(".md-af-page h2")).toHaveCount(2);
  await expect(page.locator(".md-af-page h3")).toHaveCount(10);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线农场规划：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openFarm(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-af-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-af-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-af-intro")).toHaveText(copy.intro);
    await expect(page.locator(".md-af-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-af-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
    ]);
    await expect(page.locator(".md-af-figure-head span")).toHaveText([
      copy.figTitle,
      copy.figScaleNote,
    ]);
    await expect(page.locator(".md-af-figure-body")).toHaveAttribute("aria-label", copy.figAria);
    await expect(page.locator(".md-af-figure-legend")).toHaveAttribute(
      "aria-label",
      copy.figLegendAria,
    );
    await expect(page.locator(".md-af-figure-legend span")).toHaveText([...copy.figLegend]);
    await expect(page.locator(".md-af-figure-note")).toHaveText(copy.figNote);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-af-ledger .md-panel-head-title")).toHaveText(
      copy.ledgerTitle,
    );
    await expect(page.locator("#md-af-ledger .md-panel-head-meta")).toHaveText(copy.ledgerMeta);
    await expect(page.locator("#md-af-ledger .md-af-panel-intro")).toHaveText(copy.ledgerIntro);
    await expect(page.locator("#md-af-ledger .md-af-group-name")).toHaveText([...copy.groupNames]);
    await expect(page.locator("#md-af-ledger .md-af-group-en")).toHaveText([...copy.groupEns]);
    await expect(page.locator("#md-af-ledger .md-af-group-meta")).toHaveText([...copy.groupNotes]);
    await expect(page.locator("#md-af-ledger .md-af-items")).toHaveCount(3);
    for (const [index] of GROUPS.entries()) {
      await expect(page.locator("#md-af-ledger .md-af-items").nth(index)).toHaveAttribute(
        "aria-label",
        copy.groupArias[index],
      );
    }
    await expect(page.locator("#md-af-ledger .md-af-item-head h3")).toHaveText(
      copy.factors.map((factor) => factor.term),
    );
    await expect(page.locator("#md-af-ledger .md-af-item-en")).toHaveText(
      copy.factors.map((factor) => factor.en),
    );
    await expect(page.locator("#md-af-ledger .md-af-item-text")).toHaveText(
      copy.factors.map((factor) => factor.text),
    );
    for (const [index, factor] of FACTORS.entries()) {
      const row = page.locator(`#md-af-${factor.key}`);
      await expect(row.locator(".md-af-anchor")).toHaveAttribute(
        "aria-label",
        copy.factors[index].anchorAria,
      );
      await expect(row.locator(".md-af-chips span")).toHaveText([...copy.factors[index].chips]);
    }

    await revealAll(page);
    await expect(page.locator("#md-af-tips .md-panel-head-title")).toHaveText(copy.tipsTitle);
    await expect(page.locator("#md-af-tips .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator("#md-af-tips .md-af-panel-intro")).toHaveText(copy.tipsIntro);
    await expect(page.locator("#md-af-tips .md-af-tip h3")).toHaveText(
      copy.tips.map((tip) => tip.title),
    );
    await expect(page.locator("#md-af-tips .md-af-tip-text")).toHaveText(
      copy.tips.map((tip) => tip.text),
    );
    await expect(page.locator("#md-af-tips .md-af-tip-links-label")).toHaveText([
      copy.tipLinksLabel,
      copy.tipLinksLabel,
      copy.tipLinksLabel,
      copy.tipLinksLabel,
    ]);
    for (const [index, tip] of TIPS.entries()) {
      const card = page.locator(`#md-af-tip-${tip.key}`);
      await expect(card.locator(".md-af-tip-glyph")).toHaveAttribute(
        "aria-label",
        copy.tips[index].glyphAria,
      );
      await expect(card.locator(".md-af-link-chip")).toHaveText([...copy.tips[index].links]);
    }

    if (locale !== "zh") {
      const text = await page.locator(".md-af-page").innerText();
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
        const labels = Array.from(
          document.querySelectorAll(
            ".md-af-intro, .md-af-scope-text, .md-af-figure-head span, .md-af-figure-legend span, .md-af-figure-note, .md-readout-band-value span, .md-readout-band-label, .md-readout-band i, .md-af-panel-intro, .md-af-group-name, .md-af-group-meta, .md-af-item-head h3, .md-af-item-text, .md-af-chips span, .md-af-tip h3, .md-af-tip-text, .md-af-tip-links-label, .md-af-link-chip",
          ),
        );
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-af-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = q(".md-readpath").getBoundingClientRect();
        const intro = q(".md-af-intro").getBoundingClientRect();
        const scope = q(".md-af-scope").getBoundingClientRect();
        const figure = q(".md-af-figure").getBoundingClientRect();
        const svg = q(".md-af-figure-svg") as unknown as SVGGraphicsElement;
        const svgRect = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM();
        const glyph = q(".md-af-tip-glyph").getBoundingClientRect();
        const a3 = svg.querySelector(".md-af-svg-key[data-tone='green'] circle");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-readout-band"),
          itemsCols: cols(".md-af-items"),
          tipsCols: cols(".md-af-tips"),
          legendCols: cols(".md-af-figure-legend"),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          headSideLeft: Math.round(headSide.left),
          introBottom: Math.round(intro.bottom),
          readpathTop: Math.round(readpath.top),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          scopeBottom: Math.round(scope.bottom),
          scopeRight: Math.round(scope.right),
          figureW: figure.width,
          svgViewBox: svg.getAttribute("viewBox") ?? "",
          svgViewBoxW: parseFloat((svg.getAttribute("viewBox") ?? "").split(" ")[2] ?? "0"),
          a3cx: parseFloat(a3?.getAttribute("cx") ?? "0"),
          svgH: svgRect.height,
          svgScaleX: ctm ? Math.hypot(ctm.a, ctm.b) : 1,
          svgScaleY: ctm ? Math.hypot(ctm.c, ctm.d) : 1,
          glyphW: Math.round(glyph.width),
          glyphH: Math.round(glyph.height),
          titleSize: cs(".md-af-page .md-article-title").fontSize,
          scopeLabelSize: cs(".md-af-scope-label").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-af-ledger .md-panel-head-title"), "::before")
            .content,
          groupMetaMargin: cs(".md-af-group-meta").marginLeft,
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.itemsCols, `${tag} 台账组内列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.tipsCols, `${tag} 要点卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.legendCols, `${tag} 图例列数`).toBe(width >= 480 ? 2 : 1);
      expect(layout.glyphW, `${tag} 要点小图宽`).toBe(58);
      expect(layout.glyphH, `${tag} 要点小图高`).toBe(40);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      // 纯拉丁标签按设计板保持 10px，不随 zh 的最小字号兜底抬到 12px。
      expect(layout.scopeLabelSize, `${tag} SCOPE 标签字号`).toBe("10px");
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.introBottom, `${tag} 导语排在读法索引之前`).toBeLessThanOrEqual(
        layout.readpathTop,
      );
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      if (width < 480) {
        expect(layout.groupMetaMargin, `${tag} 分组短注取消右侧推齐`).toBe("0px");
      } else {
        expect(layout.groupMetaMargin, `${tag} 分组短注靠右`).not.toBe("0px");
      }
      // 总图按自身宽度重绘：高度封顶 268px，横纵缩放一致（不拉伸），A3 锚点随加宽右移。
      expect(layout.svgViewBox.startsWith("0 0 "), `${tag} viewBox 起点`).toBe(true);
      expect(layout.svgViewBox.endsWith(" 250"), `${tag} viewBox 高度保持 250`).toBe(true);
      expect(layout.svgH, `${tag} 总图渲染高度`).toBeLessThanOrEqual(268.5);
      expect(Math.abs(layout.svgScaleX - layout.svgScaleY), `${tag} 总图不拉伸`).toBeLessThan(
        0.02,
      );
      expect(layout.svgViewBoxW, `${tag} viewBox 宽`).toBeGreaterThanOrEqual(320);
      expect(layout.a3cx, `${tag} A3 锚点位置`).toBeGreaterThanOrEqual(137);
      if (width >= 479 && width < 1024) {
        // 总图铺满页头整宽后按自身宽度重绘：viewBox 加宽、间距箭头与 A3 锚点右移。
        expect(layout.svgViewBoxW, `${tag} viewBox 应随宽度加宽`).toBeGreaterThan(320);
        expect(layout.a3cx, `${tag} A3 锚点应随宽度右移`).toBeGreaterThan(137);
      }
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(360);
        expect(layout.figureW, `${tag} 总图宽`).toBeCloseTo(360, 0);
        expect(layout.headSideLeft, `${tag} 桌面右栏在范围说明右侧`).toBeGreaterThan(
          layout.scopeRight,
        );
      } else {
        expect(layout.figureW, `${tag} 总图整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 总图排在导语 / 读法 / 范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线农场规划：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-af-page .md-page-head",
      "#md-af-ledger .md-af-item",
      "#md-af-tips .md-af-tip",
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
            root.querySelectorAll<HTMLElement>(".md-af-page > [aria-hidden='true']"),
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
      link.href = "/antenna-farm";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、规划台账与实践要点都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "规划台账应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "实践要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toHaveLength(1);
  expect(placeholders[0], "实践要点首帧应有占位").toBe(384);
  // 占位取三语全宽度最低实高下限：24rem = 384px ≤ 391px（中文 1440 / 1280）。
  await expect(page.locator("#md-af-tips")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.getElementById("md-af-tips")!.offsetHeight,
    );
    expect(height, `@ ${width} 实践要点挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线农场规划：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFarm(page, { theme, locale });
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

test("像素风天线农场规划：保留旧版页头、规划要素与实践要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-farm");
  await expect(page.locator(".md-af-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("天线农场规划");
  expect(mainText).toContain("规划要素");
  expect(mainText).toContain("场地评估");
  expect(mainText).toContain("记录可用面积、可架设高度、与邻居和电力线的距离。");
  expect(mainText).toContain("实践要点");
  expect(mainText).toContain("HF 偶极相互垂直布置可显著减小相互影响。");
});
