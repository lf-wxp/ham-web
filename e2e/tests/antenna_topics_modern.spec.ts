
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线补充专题（`/antenna-topics`，S9 天线现场记录 ANTENNA FIELD NOTES）。
 *
 * 覆盖：页头派生计数（4 专题 · 30 概念 · 14 要点 · 74 段文字）、四档读法索引、
 * `SCOPE` 范围说明与 360px 四题索引；4 项读数；01 垂直天线与地网（效率双读数 /
 * 下垂地网 / 根数尺 + 8 概念 + 4 要点）；02 天线陷阱（谐振曲线 + 四种做法 + 6 概念 +
 * 4 要点）；03 LPDA（楔形 + 8 格算例 + LPDA / 八木对照 + 模型条 + 7 概念 + 3 要点）；
 * 04 增益口径（双刻度 + 功率口径 + 地面反射条 + 三张测量卡 + 9 概念 + 3 要点）；
 * `.nec` 模板一次性交接；三语 × 13 档版式与不溢出、SVG 重绘不拉伸；Deferred 分批挂载
 * 与占位；深浅色 axe 扫描；像素风保留旧版八块。
 */

const COPY = {
  "zh": {
    "title": "天线补充专题",
    "kicker": "ANTENNAS / FIELD NOTES",
    "suffix": "ANTENNA FIELD NOTES",
    "count": "4 专题 · 30 概念 · 14 要点 · 74 段文字",
    "subtitle": "垂直天线与地网 · 天线陷阱 · 对数周期天线 · dBi 与 dBd 的增益口径",
    "intro": "四个常被跳过的天线题：先把垂直天线的地网与效率读清楚，再看陷阱怎么隔开波段、LPDA 怎么把带宽摊平，最后统一增益的参照。",
    "scope": "只读速查 · 不含天线设计 / 计算 / 测量，也不联网取器件参数；唯一的动作是把现成 LPDA 模型交给求解器。",
    "readpathLabel": "读法索引",
    "readpathAria": "本页读法顺序",
    "readpathItems": [
      "读地网",
      "拆陷阱",
      "算 LPDA",
      "对增益"
    ],
    "indexAria": "四个专题索引",
    "indexNote": "键读数只摘概念里的数字或公式，仅作扫读入口。",
    "indexNames": [
      "垂直与地网",
      "天线陷阱",
      "对数周期天线",
      "增益口径"
    ],
    "indexHints": [
      "镜像 · 地网 · 地损",
      "并联谐振 · 外段",
      "算例 14–28 MHz",
      "参照 · 实现增益"
    ],
    "indexKeys": [
      "36.0 Ω / 5.15 dBi",
      "f₀ = 1 ÷ (2π√(LC))",
      "α 8.9° · 12 根",
      "dBi = dBd + 2.15"
    ],
    "readoutValues": [
      "30",
      "14",
      "74",
      "1"
    ],
    "readoutUnits": [
      "条",
      "条",
      "段文字",
      "个"
    ],
    "readoutLabels": [
      "核心概念",
      "操作要点",
      "文字总量",
      "可载入模型"
    ],
    "readoutSubs": [
      "8 / 6 / 7 / 9 · 按专题",
      "4 / 4 / 3 / 3 · 按专题",
      "60 概念字段 + 14 要点",
      "lpda-14-28mhz · 一次性交接"
    ],
    "panelTitles": [
      "垂直天线与地网",
      "天线陷阱（Trap）",
      "对数周期天线（LPDA）",
      "dBi 与 dBd：增益的口径"
    ],
    "panelMetas": [
      "8 概念 · 4 要点 · 2 组",
      "6 概念 · 4 要点 · 2 组",
      "7 概念 · 3 要点 · 1 个模型",
      "9 概念 · 3 要点 · 3 组"
    ],
    "tipsTitles": [
      "垂直天线要点",
      "陷阱要点",
      "对数周期天线要点",
      "增益口径要点"
    ],
    "groupNames": [
      "地网与效率",
      "架设与电流",
      "器件怎么工作",
      "代价与替代",
      "结构与馈电",
      "设计与取舍",
      "口径与换算",
      "地面与实现",
      "测量与误差"
    ],
    "groupHints": [
      "地面是另一半",
      "抬高、扼流、缩短",
      "随频率变化的绝缘子",
      "变短 ≠ 变好",
      "等比缩放 + 交叉馈电",
      "带宽、臂长、与八木",
      "先问参照",
      "标称值含不含地面",
      "怎么量、在哪量"
    ],
    "choiceNames": [
      "陷阱偶极",
      "扇形偶极",
      "跳线偶极",
      "天调 + 开线馈线"
    ],
    "trapGroupA": [
      "并联谐振 LC",
      "双波段偶极子怎么工作",
      "杂散电容",
      "非谐振陷阱"
    ],
    "trapGroupB": [
      "代价",
      "替代方案"
    ],
    "trapTerms": [
      "并联谐振 LC",
      "双波段偶极子怎么工作",
      "杂散电容",
      "非谐振陷阱",
      "代价",
      "替代方案"
    ],
    "trapKeys": [
      "f₀ = 1 ÷ (2π√(LC)) · 低感 · 高阻 · 高容",
      "内段取高波段半波 · 低波段陷阱呈感性",
      "杂散电容与陷阱并联 · 谐振点往低处拉",
      "低波段感抗 · 高波段容抗 · 带宽不会变宽",
      "损耗 · 带宽窄 · 重量 / 风阻 · 造价 / 维护",
      "扇形偶极 · 跳线偶极 · 天调 + 开线馈线"
    ],
    "methodNames": [
      "替代法（比较法）",
      "三天线法",
      "远场与误差"
    ],
    "methodTags": [
      "A · SUBSTITUTION",
      "B · THREE ANTENNAS",
      "C · FAR FIELD"
    ],
    "modelHead": "MODEL / lpda-14-28mhz",
    "modelTag": "12 根 · 11 条交叉线",
    "modelName": "对数周期偶极阵（14–28 MHz，12 根）",
    "modelNoteStart": "求解器侧名称。14.2–28.5 MHz 的 5 个频点",
    "linkText": "在求解器中打开",
    "openAriaPrefix": "在求解器中打开：",
    "effTitle": "效率 / EFFICIENCY",
    "droopTitle": "下垂地网 / DROOP",
    "radialTitle": "地网根数 / RADIALS",
    "droopMeta": "4 × ¼λ",
    "radialMeta": "FCC AM",
    "droopLabels": [
      "0° · 水平",
      "30°",
      "45°",
      "60°"
    ],
    "droopOhms": [
      "约 23 Ω",
      "约 43 Ω",
      "约 53 Ω",
      "约 60 Ω"
    ],
    "radialGood": "≥ 90 根",
    "radialBest": "120 根",
    "trapTitle": "阻抗 / REACTANCE",
    "choicesTitle": "替代做法 / ALTERNATIVES",
    "choiceCount": "4 种做法",
    "wedgeTitle": "楔形 / GEOMETRY",
    "wedgeMeta": "τ 0.90 · σ 0.16 · 12 根",
    "lpdaTitle": "算例 / WORKED EXAMPLE",
    "lpdaCellValues": [
      "6.40",
      "8.9°",
      "1.59",
      "3.19",
      "12.0 → 12",
      "10.7 m",
      "23.5 m",
      "6.4 m"
    ],
    "lpdaAlt": [
      "σ = 0.05",
      "cot α = 2.0",
      "臂长缩到 6.4 m",
      "N = 9.7，取 10 根"
    ],
    "gainTitle": "双刻度 / REFERENCE",
    "gainBridge": "半波偶极子 = 2.15 dBi；同一副天线，dBi 总比 dBd 大 2.15",
    "gainNote": "天线是无源器件：增益只是把能量集中到某些方向；8 dBi 的方向天线，在别的方向一定比点源弱。",
    "reflTitle": "地面反射增益 / GROUND",
    "reflFree": "自由空间",
    "reflFreeValue": "基准",
    "reflIdeal": "理想大地",
    "reflAverage": "平均大地",
    "reflValues": [
      "+4.8–6.9 dB",
      "+3.2–5.6 dB"
    ],
    "powerPoint": "相对点源",
    "powerDipole": "相对半波偶极",
    "gainPowerRatios": [
      "6.5×",
      "4.0×"
    ],
    "gainPowerRefs": [
      "8.15 dBi",
      "6 dBd"
    ],
    "effWarn": "驻波比好 ≠ 效率高：地损把馈点电阻凑成了 50 Ω。"
  },
  "en": {
    "title": "Antenna Topics",
    "kicker": "ANTENNAS / FIELD NOTES",
    "suffix": "ANTENNA FIELD NOTES",
    "count": "4 topics · 30 concepts · 14 notes · 74 text blocks",
    "subtitle": "Vertical antennas and radials · antenna traps · log-periodic arrays · the gain basis behind dBi and dBd",
    "intro": "Four antenna topics that are easy to skip: first read how radials and efficiency work on a vertical, then how traps separate bands, how an LPDA spreads bandwidth, and finally how gain references are defined.",
    "scope": "Read-only quick reference · no antenna design, calculation or measurement, and no online device data; the only action hands an existing LPDA model to the solver.",
    "readpathLabel": "READ PATH",
    "readpathAria": "Reading order for this page",
    "readpathItems": [
      "Read radials",
      "Break down traps",
      "Work the LPDA",
      "Match gain"
    ],
    "indexAria": "Index of the four topics",
    "indexNote": "Key readings quote only numbers or formulas from the concepts; they are for scanning only.",
    "indexNames": [
      "Vertical & radials",
      "Traps",
      "LPDA",
      "Gain basis"
    ],
    "indexHints": [
      "Image · radials · ground loss",
      "Parallel resonance · outer section",
      "Example 14–28 MHz",
      "Reference · realised gain"
    ],
    "indexKeys": [
      "36.0 Ω / 5.15 dBi",
      "f₀ = 1 ÷ (2π√(LC))",
      "α 8.9° · 12 elements",
      "dBi = dBd + 2.15"
    ],
    "readoutValues": [
      "30",
      "14",
      "74",
      "1"
    ],
    "readoutUnits": [
      "items",
      "items",
      "text blocks",
      ""
    ],
    "readoutLabels": [
      "Key concepts",
      "Operating tips",
      "Total text",
      "Loadable models"
    ],
    "readoutSubs": [
      "8 / 6 / 7 / 9 · by topic",
      "4 / 4 / 3 / 3 · by topic",
      "Concept fields 60 + notes 14",
      "lpda-14-28mhz · one-time handoff"
    ],
    "panelTitles": [
      "Vertical antennas and radials",
      "Antenna traps",
      "Log-periodic dipole arrays (LPDA)",
      "dBi and dBd: the basis of a gain figure"
    ],
    "panelMetas": [
      "8 concepts · 4 notes · 2 groups",
      "6 concepts · 4 notes · 2 groups",
      "7 concepts · 3 notes · models: 1",
      "9 concepts · 3 notes · 3 groups"
    ],
    "tipsTitles": [
      "Vertical antenna notes",
      "Trap notes",
      "LPDA notes",
      "Gain-basis notes"
    ],
    "groupNames": [
      "Radials and efficiency",
      "Installation and current",
      "How the part works",
      "Cost and alternatives",
      "Structure and feed",
      "Design and trade-offs",
      "Reference and conversion",
      "Ground and realised",
      "Measurement and error"
    ],
    "groupHints": [
      "The ground is the other half",
      "Raise, choke, shorten",
      "An insulator that varies with frequency",
      "Shorter ≠ better",
      "Geometric scaling + crossed feed",
      "Bandwidth, boom, vs Yagi",
      "Ask for the reference first",
      "Does the rating include ground?",
      "How and where to measure"
    ],
    "choiceNames": [
      "Trapped dipole",
      "Fan dipole",
      "Linked dipole",
      "ATU + open-wire feeder"
    ],
    "trapGroupA": [
      "Parallel resonant LC",
      "How a two-band trap dipole works",
      "Stray capacitance",
      "Non-resonant traps"
    ],
    "trapGroupB": [
      "The price",
      "Alternatives"
    ],
    "trapTerms": [
      "Parallel resonant LC",
      "How a two-band trap dipole works",
      "Stray capacitance",
      "Non-resonant traps",
      "The price",
      "Alternatives"
    ],
    "trapKeys": [
      "f₀ = 1 ÷ (2π√(LC)) · inductive below · high Z · capacitive above",
      "Inner section is a half-wave on the high band · the trap is inductive on the low band",
      "Stray capacitance is in parallel with the trap · pulls resonance lower",
      "Inductive reactance low, capacitive high · bandwidth does not widen",
      "Loss · narrow bandwidth · weight / wind load · cost / maintenance",
      "Fan dipole · linked dipole · ATU + open-wire feeder"
    ],
    "methodNames": [
      "Substitution (comparison) method",
      "Three-antenna method",
      "Far field and errors"
    ],
    "methodTags": [
      "A · SUBSTITUTION",
      "B · THREE ANTENNAS",
      "C · FAR FIELD"
    ],
    "modelHead": "MODEL / lpda-14-28mhz",
    "modelTag": "12 elements · crossed lines 11",
    "modelName": "Log-periodic dipole array (14–28 MHz, 12 elements)",
    "modelNoteStart": "Solver-side name. Over five ",
    "linkText": "Open in the solver",
    "openAriaPrefix": "Open in the solver: ",
    "effTitle": "Efficiency",
    "droopTitle": "Droop",
    "radialTitle": "Radials",
    "droopMeta": "4 × ¼λ",
    "radialMeta": "FCC AM",
    "droopLabels": [
      "0° · horizontal",
      "30°",
      "45°",
      "60°"
    ],
    "droopOhms": [
      "≈ 23 Ω",
      "≈ 43 Ω",
      "≈ 53 Ω",
      "≈ 60 Ω"
    ],
    "radialGood": "≥ 90 radials",
    "radialBest": "120 radials",
    "trapTitle": "Reactance",
    "choicesTitle": "Alternatives",
    "choiceCount": "4 approaches",
    "wedgeTitle": "Geometry",
    "wedgeMeta": "τ 0.90 · σ 0.16 · 12 elements",
    "lpdaTitle": "Worked example",
    "lpdaCellValues": [
      "6.40",
      "8.9°",
      "1.59",
      "3.19",
      "12.0 → 12",
      "10.7 m",
      "23.5 m",
      "6.4 m"
    ],
    "lpdaAlt": [
      "σ = 0.05",
      "cot α = 2.0",
      "Boom shrinks to 6.4 m",
      "N = 9.7, rounded to 10 elements"
    ],
    "gainTitle": "Reference scale",
    "gainBridge": "A half-wave dipole = 2.15 dBi; for the same antenna dBi is always 2.15 higher than dBd",
    "gainNote": "An antenna is a passive device: gain only concentrates energy in some directions; an 8 dBi directional antenna is always weaker than a point source in other directions.",
    "reflTitle": "Ground reflection gain",
    "reflFree": "Free space",
    "reflFreeValue": "Baseline",
    "reflIdeal": "Perfect ground",
    "reflAverage": "Average ground",
    "reflValues": [
      "+4.8–6.9 dB",
      "+3.2–5.6 dB"
    ],
    "powerPoint": "Relative to a point source",
    "powerDipole": "Relative to a half-wave dipole",
    "gainPowerRatios": [
      "6.5×",
      "4.0×"
    ],
    "gainPowerRefs": [
      "8.15 dBi",
      "6 dBd"
    ],
    "effWarn": "Good SWR ≠ high efficiency: ground loss makes the feed-point resistance add up to 50 Ω."
  },
  "es": {
    "title": "Temas de antenas",
    "kicker": "ANTENAS / NOTAS DE CAMPO",
    "suffix": "NOTAS DE CAMPO DE ANTENAS",
    "count": "4 temas · 30 conceptos · 14 notas · 74 bloques de texto",
    "subtitle": "Antenas verticales y radiales · trampas de antena · arreglos log-periódicos · la referencia detrás de dBi y dBd",
    "intro": "Cuatro temas de antena que suelen pasarse por alto: primero la red de radiales y la eficiencia de una vertical, después cómo las trampas separan bandas, cómo una LPDA reparte el ancho de banda y, por último, las referencias de ganancia.",
    "scope": "Consulta rápida de solo lectura · sin diseño, cálculo ni medición de antenas, ni datos de componentes en línea; la única acción entrega un modelo LPDA ya listo al solucionador.",
    "readpathLabel": "RUTA DE LECTURA",
    "readpathAria": "Orden de lectura de la página",
    "readpathItems": [
      "Leer radiales",
      "Ver trampas",
      "Calcular la LPDA",
      "Ajustar ganancia"
    ],
    "indexAria": "Índice de los cuatro temas",
    "indexNote": "Las lecturas clave solo citan números o fórmulas de los conceptos; son solo para hojear.",
    "indexNames": [
      "Vertical y radiales",
      "Trampas",
      "LPDA",
      "Referencia de ganancia"
    ],
    "indexHints": [
      "Imagen · radiales · pérdida de tierra",
      "Resonancia paralela · tramo exterior",
      "Ejemplo 14–28 MHz",
      "Referencia · ganancia realizada"
    ],
    "indexKeys": [
      "36.0 Ω / 5.15 dBi",
      "f₀ = 1 ÷ (2π√(LC))",
      "α 8.9° · 12 elementos",
      "dBi = dBd + 2.15"
    ],
    "readoutValues": [
      "30",
      "14",
      "74",
      "1"
    ],
    "readoutUnits": [
      "entradas",
      "entradas",
      "bloques de texto",
      ""
    ],
    "readoutLabels": [
      "Conceptos clave",
      "Consejos de operación",
      "Texto total",
      "Modelos cargables"
    ],
    "readoutSubs": [
      "8 / 6 / 7 / 9 · por tema",
      "4 / 4 / 3 / 3 · por tema",
      "Campos de concepto 60 + notas 14",
      "lpda-14-28mhz · entrega única"
    ],
    "panelTitles": [
      "Antenas verticales y radiales",
      "Trampas de antena",
      "Arreglos de dipolos log-periódicos (LPDA)",
      "dBi y dBd: la referencia de una cifra de ganancia"
    ],
    "panelMetas": [
      "8 conceptos · 4 notas · 2 grupos",
      "6 conceptos · 4 notas · 2 grupos",
      "7 conceptos · 3 notas · modelos: 1",
      "9 conceptos · 3 notas · 3 grupos"
    ],
    "tipsTitles": [
      "Notas sobre antenas verticales",
      "Notas sobre trampas",
      "Notas sobre LPDA",
      "Notas sobre la referencia de ganancia"
    ],
    "groupNames": [
      "Radiales y eficiencia",
      "Montaje y corriente",
      "Cómo funciona la pieza",
      "Coste y alternativas",
      "Estructura y alimentación",
      "Diseño y compromisos",
      "Referencia y conversión",
      "Suelo y realizada",
      "Medición y error"
    ],
    "groupHints": [
      "El suelo es la otra mitad",
      "Elevar, bloquear, acortar",
      "Un aislante que varía con la frecuencia",
      "Más corta ≠ mejor",
      "Escalado geométrico + alimentación cruzada",
      "Ancho de banda, brazo y Yagi",
      "Pregunta primero la referencia",
      "¿La cifra incluye el suelo?",
      "Cómo y dónde medir"
    ],
    "choiceNames": [
      "Dipolo con trampa",
      "Dipolo en abanico",
      "Dipolo con puentes",
      "ATU + línea abierta"
    ],
    "trapGroupA": [
      "LC resonante en paralelo",
      "Cómo funciona un dipolo de trampas de dos bandas",
      "Capacidad parásita",
      "Trampas no resonantes"
    ],
    "trapGroupB": [
      "El precio",
      "Alternativas"
    ],
    "trapTerms": [
      "LC resonante en paralelo",
      "Cómo funciona un dipolo de trampas de dos bandas",
      "Capacidad parásita",
      "Trampas no resonantes",
      "El precio",
      "Alternativas"
    ],
    "trapKeys": [
      "f₀ = 1 ÷ (2π√(LC)) · inductiva abajo · alta Z · capacitiva arriba",
      "El tramo interior es media onda en la banda alta · la trampa es inductiva en la baja",
      "La capacidad parásita va en paralelo con la trampa · baja la resonancia",
      "Reactancia inductiva en baja, capacitiva en alta · el ancho de banda no aumenta",
      "Pérdidas · banda estrecha · peso / viento · coste / mantenimiento",
      "Dipolo en abanico · dipolo con puentes · ATU + línea abierta"
    ],
    "methodNames": [
      "Método de sustitución (comparación)",
      "Método de tres antenas",
      "Campo lejano y errores"
    ],
    "methodTags": [
      "A · SUSTITUCIÓN",
      "B · TRES ANTENAS",
      "C · CAMPO LEJANO"
    ],
    "modelHead": "MODELO / lpda-14-28mhz",
    "modelTag": "12 elementos · líneas cruzadas 11",
    "modelName": "Matriz de dipolos log-periódica (14–28 MHz, 12 elementos)",
    "modelNoteStart": "Nombre del solucionador. En ",
    "linkText": "Abrir en el solucionador",
    "openAriaPrefix": "Abrir en el solucionador: ",
    "effTitle": "Eficiencia",
    "droopTitle": "Caída de radiales",
    "radialTitle": "Número de radiales",
    "droopMeta": "4 × ¼λ",
    "radialMeta": "FCC AM",
    "droopLabels": [
      "0° · horizontal",
      "30°",
      "45°",
      "60°"
    ],
    "droopOhms": [
      "≈ 23 Ω",
      "≈ 43 Ω",
      "≈ 53 Ω",
      "≈ 60 Ω"
    ],
    "radialGood": "≥ 90 radiales",
    "radialBest": "120 radiales",
    "trapTitle": "Reactancia",
    "choicesTitle": "Alternativas",
    "choiceCount": "4 enfoques",
    "wedgeTitle": "Geometría",
    "wedgeMeta": "τ 0.90 · σ 0.16 · 12 elementos",
    "lpdaTitle": "Ejemplo resuelto",
    "lpdaCellValues": [
      "6.40",
      "8.9°",
      "1.59",
      "3.19",
      "12.0 → 12",
      "10.7 m",
      "23.5 m",
      "6.4 m"
    ],
    "lpdaAlt": [
      "σ = 0.05",
      "cot α = 2.0",
      "El brazo se reduce a 6.4 m",
      "N = 9.7, redondeado a 10 elementos"
    ],
    "gainTitle": "Escala de referencia",
    "gainBridge": "Un dipolo de media onda = 2.15 dBi; para la misma antena, dBi siempre es 2.15 mayor que dBd",
    "gainNote": "Una antena es un dispositivo pasivo: la ganancia solo concentra energía en ciertas direcciones; una antena direccional de 8 dBi siempre es más débil que una fuente puntual en las demás direcciones.",
    "reflTitle": "Ganancia por reflexión en el suelo",
    "reflFree": "Espacio libre",
    "reflFreeValue": "Referencia",
    "reflIdeal": "Suelo perfecto",
    "reflAverage": "Suelo medio",
    "reflValues": [
      "+4.8–6.9 dB",
      "+3.2–5.6 dB"
    ],
    "powerPoint": "Respecto a una fuente puntual",
    "powerDipole": "Respecto a un dipolo de media onda",
    "gainPowerRatios": [
      "6.5×",
      "4.0×"
    ],
    "gainPowerRefs": [
      "8.15 dBi",
      "6 dBd"
    ],
    "effWarn": "Buena ROE ≠ alta eficiencia: la pérdida de tierra completa los 50 Ω del punto de alimentación."
  }
} as const;

type Locale = keyof typeof COPY;

const PANEL_IDS = ["md-atp-vertical", "md-atp-trap", "md-atp-lpda", "md-atp-gain"] as const;

const ZH_FORBIDDEN = [
  "版式状态 / LAYOUT",
  "数据契约 / DATA CONTRACT",
  "族级参考",
  "页尾 / AFTER",
  "STATIC ·",
  "SIG ·",
  "逐字照录",
  "原文",
  "原文顺序",
  "呈现派生",
  "分组、读图",
  "逐条保留",
  "算式复述",
  "与概念正文一致",
  "取自 core",
  "crates/",
  "路由外壳",
  "不写 URL",
  "空态策略",
];

const LATIN_FORBIDDEN = [
  "verbatim",
  "core",
  "static",
  "sig ·",
  "data contract",
  "layout state",
  "family reference",
  "derived from",
  "source order",
  "route shell",
  "url",
  "restates arithmetic",
  "definition and note is kept",
  "agrupa, dibuja",
  "match the concept text",
  "coinciden con el texto",
];

async function openTopics(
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
  await page.goto("/antenna-topics");
  await expect(page.locator(".md-atp-page")).toBeVisible();
  await expect(page.locator(".md-atp-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-atp-concept h3").first().textContent(), {
        message: `${locale} 概念正文译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const id of PANEL_IDS.slice(1)) {
    const panel = page.locator(`#${id}`);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风天线补充专题：页头、四题索引、四项读数与四块现场记录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTopics(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 读法索引 / 范围说明 / 四题索引。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-atp-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-atp-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-atp-head-main .md-atp-intro")).toHaveText(copy.intro);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
    `04${copy.readpathItems[3]}`,
  ]);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveCount(4);
  await expect(page.locator(".md-atp-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-atp-scope-text")).toHaveText(copy.scope);

  const index = page.locator(".md-atp-index");
  await expect(index).toHaveAttribute("role", "list");
  await expect(index).toHaveAttribute("aria-label", copy.indexAria);
  await expect(index.locator(".md-atp-index-row")).toHaveCount(4);
  await expect(index.locator(".md-atp-index-row[role='listitem']")).toHaveCount(4);
  expect(
    await index.locator(".md-atp-index-row").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["blue", "gold", "green", "accent"]);
  await expect(index.locator(".md-atp-index-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(index.locator(".md-atp-index-main b")).toHaveText([...copy.indexNames]);
  await expect(index.locator(".md-atp-index-main i")).toHaveText([...copy.indexHints]);
  await expect(index.locator(".md-atp-index-key")).toHaveText([...copy.indexKeys]);
  await expect(page.locator(".md-atp-index-note")).toHaveText(copy.indexNote);

  const headOrder = await page.evaluate(() => {
    const intro = document.querySelector(".md-atp-head-main .md-atp-intro")!.getBoundingClientRect();
    const readpath = document.querySelector(".md-readpath")!.getBoundingClientRect();
    const scope = document.querySelector(".md-atp-scope")!.getBoundingClientRect();
    const side = document.querySelector(".md-atp-head-side")!.getBoundingClientRect();
    return {
      introBottom: Math.round(intro.bottom),
      readpathTop: Math.round(readpath.top),
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
      sideWidth: Math.round(side.width),
    };
  });
  expect(headOrder.readpathTop, "导语在读法索引之前").toBeGreaterThanOrEqual(headOrder.introBottom);
  expect(headOrder.scopeTop, "读法索引在范围说明之前").toBeGreaterThanOrEqual(headOrder.readpathBottom);
  expect(headOrder.sideLeft, "桌面四题索引在范围说明右侧").toBeGreaterThan(headOrder.scopeRight);
  expect(headOrder.sideWidth, "桌面四题索引 360px").toBe(360);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 四块面板标题 / 口径 / 脚注。
  await revealAll(page);
  for (const [i, id] of PANEL_IDS.entries()) {
    const panel = page.locator(`#${id}`);
    await expect(panel.locator(".md-panel-head-title")).toHaveText(copy.panelTitles[i]);
    await expect(panel.locator(".md-panel-head-meta")).toHaveText(copy.panelMetas[i]);
    await expect(panel.locator(".md-atp-intro")).not.toHaveText("");
    await expect(panel.locator(".md-panel-foot")).not.toHaveText("");
  }
  await expect(page.locator("#md-atp-vertical .md-panel-foot")).toContainText("效率条、下垂条与根数尺只复述概念里的数字");
  await expect(page.locator("#md-atp-trap .md-panel-foot")).toContainText("谐振曲线只画三段走势");
  await expect(page.locator("#md-atp-lpda .md-panel-foot")).toContainText("活动区只作示意");
  await expect(page.locator("#md-atp-gain .md-panel-foot")).toContainText("双刻度只画 0 dBd ↔ 2.15 dBi");

  // ---------- 01 垂直天线与地网 ----------
  const vertical = page.locator("#md-atp-vertical");
  await expect(vertical.locator(".md-atp-rig-cell")).toHaveCount(3);
  await expect(vertical.locator(".md-atp-rig-head > span:first-child")).toHaveText([
    copy.effTitle,
    copy.droopTitle,
    copy.radialTitle,
  ]);
  await expect(vertical.locator(".md-atp-rig-head > .md-mono")).toHaveText([
    "R_r ÷ (R_r + R_g)",
    copy.droopMeta,
    copy.radialMeta,
  ]);
  const eff = vertical.locator(".md-atp-eff-row");
  await expect(eff).toHaveCount(2);
  await expect(eff.nth(0)).toHaveAttribute("data-tone", "red");
  await expect(eff.nth(1)).toHaveAttribute("data-tone", "gold");
  await expect(eff.locator(".md-atp-eff-top span")).toHaveText(["36 + 36 Ω", "36 + 14 Ω"]);
  await expect(eff.locator(".md-atp-eff-top b")).toHaveText(["50%", "72%"]);
  await expect(eff.nth(0).locator(".md-atp-eff-track i")).toHaveAttribute("style", /width:\s*50%/);
  await expect(eff.nth(1).locator(".md-atp-eff-track i")).toHaveAttribute("style", /width:\s*72%/);
  await expect(eff.locator(".md-atp-eff-foot span")).toHaveText([
    "辐射 36 Ω + 地损 36 Ω",
    "馈点 50 Ω · 驻波比 1.00",
  ]);
  await expect(eff.locator(".md-atp-eff-foot em")).toHaveText(["−3 dB", "效率仍只有 72%"]);
  await expect(vertical.locator(".md-atp-warn")).toHaveText(copy.effWarn);
  const droop = vertical.locator(".md-atp-droop-row");
  await expect(droop).toHaveCount(4);
  await expect(droop.locator(".md-atp-droop-deg")).toHaveText([...copy.droopLabels]);
  await expect(droop.locator(".md-atp-droop-ohm")).toHaveText([...copy.droopOhms]);
  for (const [i, width] of ["38.3%", "71.7%", "88.3%", "100%"].entries()) {
    await expect(droop.nth(i).locator(".md-atp-droop-track b")).toHaveAttribute(
      "style",
      new RegExp(`width:\\s*${width.replace(".", "\\.")}`),
    );
  }
  await expect(vertical.locator(".md-atp-radial-fill")).toHaveAttribute("style", /width:\s*75%/);
  await expect(vertical.locator(".md-atp-radial-ext")).toHaveAttribute("style", /left:\s*75%/);
  await expect(vertical.locator(".md-atp-radial-mark")).toHaveAttribute("style", /left:\s*75%/);
  await expect(vertical.locator(".md-atp-radial-axis span").nth(1)).toHaveText("90");
  await expect(vertical.locator(".md-atp-radial-axis span").nth(1)).toHaveAttribute("style", /left:\s*75%/);
  await expect(vertical.locator(".md-atp-radial-legend b")).toHaveText([
    copy.radialGood,
    copy.radialBest,
  ]);
  await expect(vertical.locator(".md-atp-radial-legend i")).toHaveText([
    "≥ ¼ 波长 · 等间隔",
    "0.35–0.4 波长 · 极好",
  ]);
  await expect(vertical.locator(".md-atp-rig-note")).toHaveCount(2);

  // 概念组与要点（8 概念分 2 组，4 要点）。
  await expect(vertical.locator(".md-atp-grp")).toHaveCount(2);
  await expect(vertical.locator(".md-atp-concept")).toHaveCount(8);
  await expect(vertical.locator(".md-atp-concept-no")).toHaveText([
    "01", "02", "03", "04", "05", "06", "07", "08",
  ]);
  await expect(vertical.locator(".md-atp-concept h3").first()).toHaveText("镜像原理");
  await expect(vertical.locator(".md-atp-key")).toHaveCount(8);
  await expect(vertical.locator(".md-atp-key").first()).toContainText("KEY");
  await expect(vertical.locator(".md-atp-key").first()).toContainText(
    "72.1 Ω / 2.14 dBi ↔ 36.0 Ω / 5.15 dBi · 0.500 · +3.01 dB",
  );
  await expect(vertical.locator(".md-atp-tips-head h3")).toHaveText(copy.tipsTitles[0]);
  await expect(vertical.locator(".md-atp-tips-head .md-mono")).toHaveText("4 条");
  await expect(vertical.locator(".md-atp-tip")).toHaveCount(4);
  await expect(vertical.locator(".md-atp-tip-no")).toHaveText(["01", "02", "03", "04"]);

  // ---------- 02 天线陷阱 ----------
  const trap = page.locator("#md-atp-trap");
  const trapfig = trap.locator(".md-atp-trapfig");
  await expect(trapfig.locator(".md-atp-rig-head > span:first-child")).toHaveText(copy.trapTitle);
  const trapImg = trapfig.locator("[role='img']");
  await expect(trapImg).toHaveCount(1);
  await expect(trapImg).toHaveAttribute("aria-label", /不是元件实测/);
  const trapSvg = trapImg.locator("svg.md-atp-trap-svg");
  await expect(trapSvg).toHaveAttribute("aria-hidden", "true");
  await expect(trapSvg).toHaveAttribute("viewBox", /^0 0 [\d.]+ 150$/);
  await expect(trapSvg.locator(".md-atp-trap-curve")).toHaveCount(1);
  await expect(trapSvg.locator(".md-atp-trap-label")).toHaveCount(3);
  await expect(trapSvg.locator(".md-atp-trap-label")).toHaveText([
    "LOW · INDUCTIVE",
    "f0 · HIGH Z",
    "HIGH · CAPACITIVE",
  ]);
  const trapBox = await trapSvg.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
    return { w: r.width, h: r.height, vbW: vb[2], vbH: vb[3] };
  });
  expect(Math.round(trapBox.w)).toBeGreaterThan(320);
  expect(Math.round(trapBox.h)).toBeLessThanOrEqual(150);
  expect(Math.round(trapBox.vbW)).toBeGreaterThan(320);
  expect(trapBox.vbH).toBe(150);
  await expect(trap.locator(".md-atp-choices > .md-atp-choice")).toHaveCount(4);
  await expect(trap.locator(".md-atp-choice-tag")).toHaveText(["TRAP", "FAN", "LINK", "TUNER"]);
  await expect(trap.locator(".md-atp-choice h3")).toHaveText([...copy.choiceNames]);
  const trapChoiceHead = trap.locator(".md-atp-rig--two .md-atp-rig-cell").nth(1).locator(".md-atp-rig-head");
  await expect(trapChoiceHead.locator("span:first-child")).toHaveText(copy.choicesTitle);
  await expect(trapChoiceHead.locator(".md-mono")).toHaveText(copy.choiceCount);
  await expect(trap.locator(".md-atp-grp")).toHaveCount(2);
  await expect(trap.locator(".md-atp-concept")).toHaveCount(6);
  await expect(trap.locator(".md-atp-concept-no")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  await expect(trap.locator(".md-atp-grp").nth(0).locator(".md-atp-concept h3")).toHaveText([
    ...copy.trapGroupA,
  ]);
  await expect(trap.locator(".md-atp-grp").nth(1).locator(".md-atp-concept h3")).toHaveText([
    ...copy.trapGroupB,
  ]);
  await expect(trap.locator(".md-atp-concept h3")).toHaveText([...copy.trapTerms]);
  await expect(trap.locator(".md-atp-key i")).toHaveText([...copy.trapKeys]);
  await expect(trap.locator(".md-atp-tips-head h3")).toHaveText(copy.tipsTitles[1]);
  await expect(trap.locator(".md-atp-tip")).toHaveCount(4);

  // ---------- 03 对数周期天线（LPDA） ----------
  const lpda = page.locator("#md-atp-lpda");
  const wedge = lpda.locator(".md-atp-wedge");
  await expect(wedge.locator(".md-atp-wedge-head span")).toHaveText([
    copy.wedgeTitle,
    copy.wedgeMeta,
  ]);
  const wedgeImg = wedge.locator("[role='img']");
  await expect(wedgeImg).toHaveCount(1);
  await expect(wedgeImg).toHaveAttribute("aria-label", /活动区.*不代入频率|not tied to a frequency/);
  const wedgeSvg = wedgeImg.locator("svg.md-atp-wedge-svg");
  await expect(wedgeSvg).toHaveAttribute("aria-hidden", "true");
  await expect(wedgeSvg).toHaveAttribute("viewBox", /^0 0 [\d.]+ 270$/);
  await expect(wedgeSvg.locator("line.md-atp-wedge-el")).toHaveCount(12);
  await expect(wedgeSvg.locator(".md-atp-wedge-el-active")).toHaveCount(3);
  await expect(wedgeSvg.locator(".md-atp-wedge-feed")).toHaveCount(1);
  await expect(wedge.locator(".md-atp-wedge-legend span")).toHaveCount(3);
  await expect(wedge.locator(".md-atp-wedge-label").first()).toBeVisible();
  const wedgeBox = await wedgeSvg.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
    return { w: r.width, h: r.height, vbW: vb[2], vbH: vb[3] };
  });
  expect(Math.round(wedgeBox.h)).toBeLessThanOrEqual(270);
  expect(wedgeBox.vbH).toBe(270);
  expect(Math.round(wedgeBox.vbW)).toBeGreaterThanOrEqual(460);

  const lpdaRight = lpda.locator(".md-atp-rig--lpda > .md-atp-rig-cell").nth(1);
  await expect(lpdaRight.locator(".md-atp-rig-head > span:first-child")).toHaveText(copy.lpdaTitle);
  await expect(lpdaRight.locator(".md-atp-rig-head > .md-mono")).toHaveText("14–28 MHz");
  const cells = lpda.locator(".md-atp-lpda-cell");
  await expect(cells).toHaveCount(8);
  await expect(lpda.locator(".md-atp-lpda-read")).toHaveAttribute("role", "list");
  await expect(cells.locator("b")).toHaveText([...copy.lpdaCellValues]);
  await expect(cells.nth(0).locator("span")).toHaveText("cot α");
  await expect(cells.nth(0).locator("i")).toHaveText("4σ ÷ (1 − τ)");
  await expect(cells.nth(4).locator("i")).toHaveText("取整后 12 根");
  await expect(cells.nth(7).locator("span")).toHaveText("σ 0.05");
  await expect(lpda.locator(".md-atp-lpda-alt span")).toHaveText([...copy.lpdaAlt]);
  await expect(lpda.locator(".md-atp-vs-cell")).toHaveCount(2);
  await expect(lpda.locator(".md-atp-vs-cell").nth(0)).toHaveAttribute("data-tone", "green");
  await expect(lpda.locator(".md-atp-vs-cell").nth(1)).toHaveAttribute("data-tone", "gold");
  await expect(lpda.locator(".md-atp-vs-cell b")).toHaveText([
    "整个频带内增益与驻波比平稳",
    "窄带内增益与前后比更好",
  ]);

  // 模型条：模板 id / 12 根 · 11 条交叉线 / 求解器侧名称 / 一次性交接链接。
  const model = lpda.locator(".md-atp-model");
  await expect(model.locator(".md-atp-model-head .md-mono")).toHaveText([
    copy.modelHead,
    copy.modelTag,
  ]);
  await expect(model.locator(".md-atp-model-main b")).toHaveText(copy.modelName);
  await expect(model.locator(".md-atp-model-main p")).toContainText(copy.modelNoteStart);
  const open = model.locator("a.md-atp-open");
  await expect(open).toHaveCount(1);
  await expect(open).toHaveAttribute("href", "/nec");
  await expect(open).toContainText(copy.linkText);
  await expect(open).toHaveAttribute("aria-label", `${copy.openAriaPrefix}${copy.modelName}`);
  await open.focus();
  const openFocus = await open.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineOffset: style.outlineOffset,
    };
  });
  expect(openFocus.outlineStyle, "求解器入口焦点环为虚线").toBe("dashed");
  expect(openFocus.outlineWidth, "求解器入口焦点环 2px").toBe("2px");
  expect(openFocus.outlineOffset, "求解器入口焦点环 offset 2px").toBe("2px");
  await open.hover();
  const openHover = await open.evaluate((el) => {
    const style = getComputedStyle(el);
    return { backgroundImage: style.backgroundImage, backgroundSize: style.backgroundSize };
  });
  expect(openHover.backgroundImage, "求解器入口悬停不应出现阅读签名下划线擦出").toBe("none");
  await expect(lpda.locator(".md-atp-grp")).toHaveCount(2);
  await expect(lpda.locator(".md-atp-concept")).toHaveCount(7);
  await expect(lpda.locator(".md-atp-concept-no")).toHaveText([
    "01", "02", "03", "04", "05", "06", "07",
  ]);
  await expect(lpda.locator(".md-atp-tips-head h3")).toHaveText(copy.tipsTitles[2]);
  await expect(lpda.locator(".md-atp-tip")).toHaveCount(3);

  // ---------- 04 增益口径 ----------
  const gain = page.locator("#md-atp-gain");
  const gainfig = gain.locator(".md-atp-gainfig");
  await expect(gainfig.locator(".md-atp-rig-head > span:first-child")).toHaveText(copy.gainTitle);
  await expect(gainfig.locator(".md-atp-rig-head > .md-mono")).toHaveText("dBi = dBd + 2.15");
  const gainImg = gainfig.locator("[role='img']");
  await expect(gainImg).toHaveCount(1);
  await expect(gainImg).toHaveAttribute("aria-label", /dBi.*dBd/);
  const gainRows = gainImg.locator(".md-atp-gain-row");
  await expect(gainRows).toHaveCount(2);
  await expect(gainRows.locator(".md-atp-gain-label")).toHaveText(["dBd", "dBi"]);
  await expect(gainRows.nth(0).locator(".md-atp-gain-tick")).toHaveText(["0", "6"]);
  await expect(gainRows.nth(1).locator(".md-atp-gain-tick")).toHaveText(["2.15", "8.15"]);
  expect(
    await gainRows.nth(0).locator(".md-atp-gain-tick").evaluateAll((els) => els.map((el) => el.getAttribute("style"))),
  ).toEqual(["left:18%", "left:78%"]);
  expect(
    await gainRows.nth(0).locator(".md-atp-gain-fill").evaluate((el) => (el.getAttribute("style") ?? "").replace(/\s+/g, "")),
  ).toBe("left:18%;width:60%");
  await expect(gainImg.locator(".md-atp-gain-bridge .md-mono")).toHaveText("+2.15 dB");
  await expect(gainImg.locator(".md-atp-gain-bridge")).toContainText(copy.gainBridge);
  const powerCells = gain.locator(".md-atp-gain-power > div");
  await expect(powerCells).toHaveCount(2);
  await expect(powerCells.nth(0).locator("span")).toHaveText(copy.powerPoint);
  await expect(powerCells.nth(0).locator("b")).toHaveText("6.5×");
  await expect(powerCells.nth(0).locator("i")).toHaveText("8.15 dBi");
  await expect(powerCells.nth(1).locator("span")).toHaveText(copy.powerDipole);
  await expect(powerCells.nth(1).locator("b")).toHaveText("4.0×");
  await expect(powerCells.nth(1).locator("i")).toHaveText("6 dBd");
  await expect(gain.locator(".md-atp-gain-eq")).toHaveText("EIRP = ERP × 1.64");
  await expect(gainfig.locator(".md-atp-rig-note")).toHaveText(copy.gainNote);

  const refl = gain.locator(".md-atp-refl");
  await expect(refl.locator(".md-atp-rig-head > span:first-child")).toHaveText(copy.reflTitle);
  await expect(refl.locator(".md-atp-rig-head > .md-mono")).toHaveText("14.2 MHz · 0.125–1λ");
  const reflRows = refl.locator(".md-atp-refl-row");
  await expect(reflRows).toHaveCount(3);
  await expect(reflRows.locator("> span:first-child")).toHaveText([
    copy.reflFree,
    copy.reflIdeal,
    copy.reflAverage,
  ]);
  await expect(reflRows.locator(".md-atp-refl-val")).toHaveText([
    copy.reflFreeValue,
    copy.reflValues[0],
    copy.reflValues[1],
  ]);
  expect(
    await reflRows.nth(1).locator(".md-atp-refl-track b").evaluate((el) => (el.getAttribute("style") ?? "").replace(/\s+/g, "")),
  ).toBe("left:68.6%;width:30%");
  expect(
    await reflRows.nth(2).locator(".md-atp-refl-track b").evaluate((el) => (el.getAttribute("style") ?? "").replace(/\s+/g, "")),
  ).toBe("left:45.7%;width:34.3%");
  await expect(refl.locator(".md-atp-refl-axis span")).toHaveText(["0", "7 dB"]);

  const methods = gain.locator(".md-atp-method");
  await expect(methods).toHaveCount(3);
  await expect(methods.locator("> span")).toHaveText([...copy.methodTags]);
  await expect(methods.locator("h3")).toHaveText([...copy.methodNames]);
  await expect(methods.nth(2).locator(".md-atp-mchips span")).toHaveText([
    "S11 失配修正",
    "馈线损耗 · 电缆晃动",
    "极化失配（线对圆 3 dB）",
    "地面反射 · 周围物体",
    "读数量化",
  ]);
  await expect(gain.locator(".md-atp-grp")).toHaveCount(3);
  await expect(gain.locator(".md-atp-concept")).toHaveCount(9);
  await expect(gain.locator(".md-atp-concept-no")).toHaveText([
    "01", "02", "03", "04", "05", "06", "07", "08", "09",
  ]);
  await expect(gain.locator(".md-atp-tips-head h3")).toHaveText(copy.tipsTitles[3]);
  await expect(gain.locator(".md-atp-tip")).toHaveCount(3);

  // 全页 9 组组头（A / B / C 分组与原文语义对应）。
  await expect(page.locator(".md-atp-grp-head > .md-mono")).toHaveText([
    "A", "B", "A", "B", "A", "B", "A", "B", "C",
  ]);
  await expect(page.locator(".md-atp-grp-head b")).toHaveText([...copy.groupNames]);
  await expect(page.locator(".md-atp-grp-head i")).toHaveText([...copy.groupHints]);
  await expect(page.locator(".md-atp-concept")).toHaveCount(30);
  await expect(page.locator(".md-atp-tip")).toHaveCount(14);
  await expect(page.locator(".md-atp-key")).toHaveCount(30);

  // 标题层级与设计期说明清理。
  await expect(page.locator(".md-atp-page h1")).toHaveCount(1);
  await expect(page.locator(".md-atp-page h2")).toHaveCount(4);
  await expect(page.locator(".md-atp-page h3")).toHaveCount(41);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
  const panelTitles = page.locator(".md-atp-page h2.md-panel-head-title");
  await expect(panelTitles).toHaveCount(4);
  expect(
    await panelTitles.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none"]);
  const pageText = await page.locator(".md-atp-page").innerText();
  for (const forbidden of ZH_FORBIDDEN) {
    expect(pageText, `页面不应出现设计期说明「${forbidden}」`).not.toContain(forbidden);
  }
  await expect(page.locator(".md-atp-page")).not.toContainText("{}");
  await expect(page.locator(".md-atp-page")).not.toContainText("undefined");
});

test("现代风天线补充专题：从模型条把 LPDA 模板交接进求解器（一次性写入并取走）", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTopics(page);
  const open = page.locator(".md-atp-open");
  await expect(open).toHaveCount(1);
  await revealAll(page);
  await open.click();
  await expect(page).toHaveURL(/\/nec/);
  await expect(page.getByText(/已加载方案库模板：对数周期偶极阵/)).toBeVisible();
  const lines = page.locator('[data-slot="nec-lines"]');
  // 12 根振子之间 11 条交叉线（Z0 取负 = 180° 反相）。
  await expect(lines.locator('input[aria-label="特性阻抗 Z0 1"]')).toHaveValue("-150");
  await expect(lines.locator('input[aria-label="特性阻抗 Z0 11"]')).toHaveValue("-150");
  await expect(lines.locator('input[aria-label^="特性阻抗 Z0"]')).toHaveCount(11);
  const left = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.toLowerCase().includes("nec")),
  );
  expect(left).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线补充专题：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTopics(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-atp-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-atp-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-atp-head-main .md-atp-intro")).toHaveText(copy.intro);
    await expect(page.locator(".md-atp-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-atp-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
    await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
      `04${copy.readpathItems[3]}`,
    ]);
    await expect(page.locator(".md-atp-index")).toHaveAttribute("aria-label", copy.indexAria);
    await expect(page.locator(".md-atp-index-main b")).toHaveText([...copy.indexNames]);
    await expect(page.locator(".md-atp-index-main i")).toHaveText([...copy.indexHints]);
    await expect(page.locator(".md-atp-index-key")).toHaveText([...copy.indexKeys]);
    await expect(page.locator(".md-atp-index-note")).toHaveText(copy.indexNote);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

    await revealAll(page);
    for (const [i, id] of PANEL_IDS.entries()) {
      await expect(page.locator(`#${id} .md-panel-head-title`)).toHaveText(copy.panelTitles[i]);
      await expect(page.locator(`#${id} .md-panel-head-meta`)).toHaveText(copy.panelMetas[i]);
    }
    await expect(page.locator(".md-atp-grp-head b")).toHaveText([...copy.groupNames]);
    await expect(page.locator(".md-atp-grp-head i")).toHaveText([...copy.groupHints]);
    const trap = page.locator("#md-atp-trap");
    await expect(trap.locator(".md-atp-grp").nth(0).locator(".md-atp-concept h3")).toHaveText([
      ...copy.trapGroupA,
    ]);
    await expect(trap.locator(".md-atp-grp").nth(1).locator(".md-atp-concept h3")).toHaveText([
      ...copy.trapGroupB,
    ]);
    await expect(trap.locator(".md-atp-concept h3")).toHaveText([...copy.trapTerms]);
    await expect(trap.locator(".md-atp-key i")).toHaveText([...copy.trapKeys]);
    await expect(page.locator(".md-atp-tips-head h3")).toHaveText([...copy.tipsTitles]);
    await expect(page.locator(".md-atp-choice h3")).toHaveText([...copy.choiceNames]);
    await expect(page.locator(".md-atp-method h3")).toHaveText([...copy.methodNames]);
    await expect(page.locator(".md-atp-method > span")).toHaveText([...copy.methodTags]);
    await expect(page.locator(".md-atp-droop-deg")).toHaveText([...copy.droopLabels]);
    await expect(page.locator(".md-atp-droop-ohm")).toHaveText([...copy.droopOhms]);
    await expect(page.locator(".md-atp-radial-legend b")).toHaveText([
      copy.radialGood,
      copy.radialBest,
    ]);
    await expect(page.locator(".md-atp-lpda-cell b")).toHaveText([...copy.lpdaCellValues]);
    await expect(page.locator(".md-atp-lpda-alt span")).toHaveText([...copy.lpdaAlt]);
    await expect(page.locator(".md-atp-model-head .md-mono")).toHaveText([
      copy.modelHead,
      copy.modelTag,
    ]);
    await expect(page.locator(".md-atp-model-main b")).toHaveText(copy.modelName);
    await expect(page.locator(".md-atp-model-main p")).toContainText(copy.modelNoteStart);
    await expect(page.locator(".md-atp-open")).toContainText(copy.linkText);
    await expect(page.locator(".md-atp-open")).toHaveAttribute(
      "aria-label",
      `${copy.openAriaPrefix}${copy.modelName}`,
    );
    await expect(page.locator(".md-atp-gain-bridge")).toContainText(copy.gainBridge);
    await expect(page.locator(".md-atp-gainfig .md-atp-rig-note")).toHaveText(copy.gainNote);
    await expect(page.locator(".md-atp-refl-row > span:first-child")).toHaveText([
      copy.reflFree,
      copy.reflIdeal,
      copy.reflAverage,
    ]);
    await expect(page.locator(".md-atp-refl-val")).toHaveText([
      copy.reflFreeValue,
      copy.reflValues[0],
      copy.reflValues[1],
    ]);
    await expect(page.locator(".md-atp-gain-power > div").nth(0).locator("span")).toHaveText(
      copy.powerPoint,
    );
    await expect(page.locator(".md-atp-gain-power > div").nth(1).locator("span")).toHaveText(
      copy.powerDipole,
    );
    await expect(page.locator(".md-atp-warn")).toHaveText(copy.effWarn);

    if (locale !== "zh") {
      const text = await page.locator(".md-atp-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const lowered = text.toLowerCase();
      for (const forbidden of LATIN_FORBIDDEN) {
        expect(lowered, `${locale} 页面不应出现设计期说明「${forbidden}」`).not.toContain(
          forbidden,
        );
      }
    } else {
      const text = await page.locator(".md-atp-page").innerText();
      for (const forbidden of ZH_FORBIDDEN) {
        expect(text, `zh 页面不应出现设计期说明「${forbidden}」`).not.toContain(forbidden);
      }
    }
    await expect(page.locator(".md-atp-page")).not.toContainText("{}");
    await expect(page.locator(".md-atp-page")).not.toContainText("undefined");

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
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const labelSelectors = [
          ".md-atp-head-main .md-atp-intro",
          ".md-atp-scope-text",
          ".md-atp-index-main b",
          ".md-atp-index-main i",
          ".md-atp-index-note",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-atp-rig-head span",
          ".md-atp-rig-note",
          ".md-atp-eff-foot span",
          ".md-atp-eff-foot em",
          ".md-atp-warn",
          ".md-atp-droop-deg",
          ".md-atp-droop-ohm",
          ".md-atp-radial-legend b",
          ".md-atp-radial-legend i",
          ".md-atp-choice h3",
          ".md-atp-choice p",
          ".md-atp-choice i",
          ".md-atp-lpda-cell span",
          ".md-atp-lpda-cell i",
          ".md-atp-lpda-alt span",
          ".md-atp-vs-cell b",
          ".md-atp-vs-cell i",
          ".md-atp-model-main b",
          ".md-atp-model-main p",
          ".md-atp-open",
          ".md-atp-method h3",
          ".md-atp-method p",
          ".md-atp-mchips span",
          ".md-atp-grp-head b",
          ".md-atp-grp-head i",
          ".md-atp-concept h3",
          ".md-atp-concept p",
          ".md-atp-key i",
          ".md-atp-tips-head h3",
          ".md-atp-tip p",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-panel-foot",
        ];
        const labels = labelSelectors.flatMap((sel) => Array.from(document.querySelectorAll(sel)));
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const svgInfo = (sel: string) => {
          const el = q(sel) as unknown as SVGSVGElement;
          const r = el.getBoundingClientRect();
          const ctm = el.getScreenCTM();
          const vb = (el.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
          return {
            vbW: vb[2],
            vbH: vb[3],
            w: r.width,
            h: r.height,
            sx: ctm ? ctm.a : 0,
            sy: ctm ? ctm.d : 0,
            par: el.getAttribute("preserveAspectRatio"),
          };
        };
        const headSide = rect(".md-atp-head-side");
        const headW = rect(".md-page-head").width;
        const readpath = rect(".md-readpath");
        const scope = rect(".md-atp-scope");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-readout-band"),
          rig3Cols: cols(".md-atp-vertical .md-atp-rig--three"),
          rig2Cols: cols("#md-atp-trap .md-atp-rig--two"),
          rigLpdaCols: cols("#md-atp-lpda .md-atp-rig--lpda"),
          grpCols: cols(".md-atp-grp-items"),
          tipsCols: cols(".md-atp-tips"),
          choicesCols: cols(".md-atp-choices"),
          methodsCols: cols(".md-atp-methods"),
          lpdaReadCols: cols(".md-atp-lpda-read"),
          vsCols: cols(".md-atp-vs"),
          powerCols: cols(".md-atp-gain-power"),
          indexCols: cols(".md-atp-index-row"),
          modelDir: cs("#md-atp-lpda .md-atp-model").flexDirection,
          titleSize: parseFloat(cs(".md-atp-page .md-article-title").fontSize),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          scopeBottom: Math.round(scope.bottom),
          scopeRight: Math.round(scope.right),
          headSideLeft: Math.round(headSide.left),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          panelPadding: cs("#md-atp-vertical .md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-atp-vertical .md-panel-head-title"), "::before").content,
          trapSvg: svgInfo("svg.md-atp-trap-svg"),
          wedgeSvg: svgInfo("svg.md-atp-wedge-svg"),
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize))),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.rig3Cols, `${tag} 三栏仪器列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.rig2Cols, `${tag} 两栏仪器列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.rigLpdaCols, `${tag} LPDA 仪器列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.grpCols, `${tag} 概念组列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.tipsCols, `${tag} 要点列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.choicesCols, `${tag} 替代做法列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.methodsCols, `${tag} 测量卡列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.lpdaReadCols, `${tag} 算例格列数`).toBe(width >= 640 ? 2 : 1);
      expect(layout.vsCols, `${tag} LPDA / 八木列数`).toBe(width >= 640 ? 2 : 1);
      expect(layout.powerCols, `${tag} 功率口径列数`).toBe(width >= 720 ? 3 : 1);
      expect(layout.indexCols, `${tag} 索引行布局`).toBe(width >= 480 ? 3 : 2);
      expect(layout.modelDir, `${tag} 模型条方向`).toBe(width >= 720 ? "row" : "column");
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? 30 : width >= 480 ? 26 : 24,
      );
      expect(layout.panelPadding, `${tag} 面板内距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      if (width >= 1024) {
        expect(Math.round(layout.headSideW), `${tag} 页头右栏定宽`).toBe(360);
        expect(layout.headSideLeft, `${tag} 右栏在范围说明右侧`).toBeGreaterThan(layout.scopeRight);
      } else {
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 右栏排在范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
      }

      // 两张面板 SVG 按容器宽度横向重绘：高度封顶、viewBox 宽高比跟随盒子、不拉伸。
      const trap = layout.trapSvg;
      expect(trap.vbH, `${tag} 曲线 viewBox 高度`).toBe(150);
      expect(Math.round(trap.h), `${tag} 曲线高度封顶`).toBeLessThanOrEqual(150);
      expect(trap.vbW, `${tag} 曲线 viewBox 宽度不缩水`).toBeGreaterThanOrEqual(320);
      expect(Math.abs(trap.sx - trap.sy), `${tag} 曲线不拉伸`).toBeLessThan(0.05);
      expect(trap.par, `${tag} 曲线无 preserveAspectRatio`).toBeNull();
      expect(Math.abs(trap.vbW / trap.vbH - trap.w / trap.h), `${tag} 曲线盒与 viewBox 同比例`).toBeLessThan(0.02);
      const wedge = layout.wedgeSvg;
      expect(wedge.vbH, `${tag} 楔形 viewBox 高度`).toBe(270);
      expect(Math.round(wedge.h), `${tag} 楔形高度封顶`).toBeLessThanOrEqual(270);
      expect(wedge.vbW, `${tag} 楔形 viewBox 宽度不缩水`).toBeGreaterThanOrEqual(460);
      expect(Math.abs(wedge.sx - wedge.sy), `${tag} 楔形不拉伸`).toBeLessThan(0.05);
      expect(wedge.par, `${tag} 楔形无 preserveAspectRatio`).toBeNull();
      expect(Math.abs(wedge.vbW / wedge.vbH - wedge.w / wedge.h), `${tag} 楔形盒与 viewBox 同比例`).toBeLessThan(0.02);

      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线补充专题：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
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
      ".md-atp-page .md-page-head",
      "#md-atp-vertical .md-atp-concept",
      "#md-atp-trap .md-atp-trapfig",
      "#md-atp-lpda .md-atp-model",
      "#md-atp-gain .md-atp-methods",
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
            root.querySelectorAll<HTMLElement>(".md-atp-page > [aria-hidden='true']"),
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
      link.href = "/antenna-topics";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02–04 都应挂载").not.toContain(0);
  expect(batches[1], "01 垂直天线与地网应与页头同步出现").toEqual(batches[0]);
  for (const [index, name] of ["02 陷阱", "03 LPDA", "04 增益"].entries()) {
    expect(batches[index + 2], `${name}不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(new Set(batches.slice(2)).size, "三块应各自分批挂载").toBe(3);
  expect(placeholders).toHaveLength(3);
  expect(placeholders[0], "02 陷阱首帧应有占位").toBe(1088);
  expect(placeholders[1], "03 LPDA 首帧应有占位").toBe(1600);
  expect(placeholders[2], "04 增益首帧应有占位").toBe(1552);
  // 占位取三语全宽度最低实高下限：68rem ≤ 1099px、100rem ≤ 1603px、97rem ≤ 1564px。
  for (const id of PANEL_IDS.slice(1)) {
    await expect(page.locator(`#${id}`)).toHaveCount(1, { timeout: 10_000 });
  }
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() => ({
      trap: document.getElementById("md-atp-trap")!.offsetHeight,
      lpda: document.getElementById("md-atp-lpda")!.offsetHeight,
      gain: document.getElementById("md-atp-gain")!.offsetHeight,
    }));
    expect(heights.trap, `@ ${width} 陷阱挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
    expect(heights.lpda, `@ ${width} LPDA 挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[1]);
    expect(heights.gain, `@ ${width} 增益挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[2]);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线补充专题：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openTopics(page, { theme, locale });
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

test("像素风天线补充专题：保留旧版八块（概念网格与项目符号交替）", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-topics");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("天线补充专题");
  for (const title of [
    "垂直天线与地网",
    "垂直天线要点",
    "天线陷阱（Trap）",
    "陷阱要点",
    "对数周期天线（LPDA）",
    "对数周期天线要点",
    "dBi 与 dBd：增益的口径",
    "增益口径要点",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name: title, exact: true })).toBeVisible();
  }
  await expect(page.locator(".md-atp-page")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "在求解器中打开" })).toHaveCount(1);
  const mainText = await page.locator("#route-content").innerText();
  for (const needle of [
    "47 CFR §73.189(b)(4)",
    "效率却只有 72%",
    "cot α = 4σ ÷ (1 − τ) = 6.40",
    "4.8–6.9 dB",
  ]) {
    expect(mainText, `缺 ${needle}`).toContain(needle);
  }
});
