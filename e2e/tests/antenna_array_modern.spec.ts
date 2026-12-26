import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线阵列与相控阵（`/antenna-array`，S9 阵列孔径台 ARRAY BENCH）。
 *
 * 覆盖：页头派生计数与 420px 6×4 相控阵孔径示意（窄屏按自身宽度重绘、高度封顶 262px）/
 * 4 项读数 / 01 原理链（4 条概念微图 + 原文 + 读法）/ 02 五型图谱（排布 / 原文 + 标签 /
 * 波束）/ 03 设计要点（间距门、四路馈电、移相链与频段条、倍增梯）；三语 × 13 档宽度版式、
 * 越界与不溢出 / 深浅色 axe 扫描；像素风保留旧版三个区块。
 */

const COPY = {
  "zh": {
    "title": "天线阵列与相控阵",
    "kicker": "ANTENNA / ARRAY BENCH",
    "suffix": "ARRAY & PHASED ARRAY",
    "count": "4 概念 · 5 型式 · 4 条要点",
    "subtitle": "堆叠增益 · 波束成形 · 常见阵列",
    "scope": "阵列速查：4 个核心概念、5 种常见阵列、4 条设计要点。天线型式见 /antennas，天线极化见 /polarization，天线建模见 /antenna-modeling。",
    "map": [
      "原理链",
      "五型图谱",
      "设计要点"
    ],
    "heroLabels": [
      "排布",
      "波束",
      "边界"
    ],
    "heroValues": [
      "上下 / 串联 / 并排 / 轴向",
      "变窄 / 全向压缩 / 电扫 / 垂直 / 沿轴",
      "0.5–1λ · 等幅同相 · 移相 · 每倍 +3 dB"
    ],
    "aperture": {
      "title": "APERTURE / 孔径示意",
      "flag": "示意 · 非实测",
      "aria": "相控阵孔径示意：六列单元等幅馈电，经移相器形成相位梯度，主瓣向右上方偏转。",
      "lobe": "主瓣",
      "footLabels": [
        "间距",
        "馈电",
        "控相"
      ],
      "feedValue": "等幅同相",
      "scanValue": "Δφ → 扫描",
      "cap": "相邻单元的相位差会改变主瓣指向。图中的单元数、偏转角和相位值仅作示意。"
    },
    "readouts": {
      "values": [
        "4",
        "5",
        "4",
        "+3"
      ],
      "units": [
        "条",
        "型",
        "条",
        "dB"
      ],
      "labels": [
        "核心概念",
        "常见阵列",
        "设计要点",
        "每倍增益"
      ],
      "subs": [
        "排列 → 叠加 → 增益 → 控相",
        "八木堆叠 → 端射阵",
        "间距 / 馈电 / 移相 / 堆叠",
        "单元数每翻一倍 · 需满足间距与同相馈电"
      ]
    },
    "primer": {
      "title": "01 原理链 / PRINCIPLE CHAIN",
      "meta": "4 条概念",
      "intro": "阵列中各单元的信号按矢量叠加，形成定向波束。间距合适且同相馈电时，单元数每翻一倍，理论增益约增加 3 dB。调整单元间的相位差，就能改变主瓣指向。",
      "foot": "四张卡按因果关系排列，不代表操作步骤。",
      "terms": [
        "天线阵",
        "阵列因子",
        "增益叠加",
        "波束成形"
      ],
      "descs": [
        "多个单元按一定间距与相位排列，合成定向波束。",
        "阵列中各单元信号的矢量叠加，决定波束方向与旁瓣。",
        "单元数加倍时理论增益约 +3 dB（需满足间距与同相馈电）。",
        "通过调整各单元相位，使主瓣指向特定方向。"
      ],
      "ens": [
        "GEOMETRY",
        "ARRAY FACTOR",
        "STACKING",
        "BEAMFORMING"
      ],
      "reads": [
        "间距 + 相位 → 定向波束",
        "矢量叠加 → 主瓣与旁瓣",
        "单元 ×2 → 约 +3 dB",
        "相位差 → 主瓣指向"
      ],
      "artAria": [
        "天线阵示意",
        "阵列因子示意",
        "增益叠加示意",
        "波束成形示意"
      ]
    },
    "atlas": {
      "title": "02 五型图谱 / ARRAY ATLAS",
      "meta": "5 种型式",
      "intro": "比较五种阵列时，左图看单元排布，右图看波束的形状和方向。",
      "foot": "波束图仅作示意，并非实测方向图。五种阵列不分推荐先后。",
      "noc": [
        "排布",
        "波束"
      ],
      "names": [
        "八木堆叠",
        "共线阵 Collinear",
        "相控阵",
        "宽边阵 Broadside",
        "端射阵 End-fire"
      ],
      "descs": [
        "多个八木上下/左右并列，增益提高、波束变窄。",
        "垂直方向串联半波单元，水平全向、垂直压缩。",
        "电控相位，波束可快速扫描，无需机械转动。",
        "单元并排，主瓣垂直于阵列平面。",
        "单元轴向排列，主瓣沿阵列轴线方向。"
      ],
      "tags": [
        "排布 · 上下 / 左右并列",
        "波束 · 增益提高 · 波束变窄",
        "排布 · 垂直串联半波",
        "波束 · 水平全向 · 垂直压缩",
        "排布 · 电控相位",
        "波束 · 快速扫描 · 无需机械转动",
        "排布 · 单元并排",
        "波束 · 主瓣与阵列平面垂直",
        "排布 · 单元轴向排列",
        "波束 · 主瓣沿阵列轴线"
      ],
      "layoutAria": [
        "八木堆叠排布示意图",
        "共线阵排布示意图",
        "相控阵排布示意图",
        "宽边阵排布示意图",
        "端射阵排布示意图"
      ],
      "beamAria": [
        "八木堆叠波束示意图",
        "共线阵波束示意图",
        "相控阵波束示意图",
        "宽边阵波束示意图",
        "端射阵波束示意图"
      ]
    },
    "alignment": {
      "title": "03 设计要点 / ALIGNMENT",
      "meta": "4 条",
      "intro": "这四项是架设时的检查要点，不是操作步骤。可用来核对单元间距、馈电和移相条件，了解堆叠的近似增益。",
      "foot": "图示仅供参考，本页不提供计算。具体设计参数请通过建模或实测确定。",
      "titles": [
        "间距",
        "馈电",
        "移相",
        "堆叠"
      ],
      "ens": [
        "SPACING",
        "FEED",
        "PHASE",
        "STACKING"
      ],
      "flags": [
        "边界",
        "条件",
        "频段",
        "近似"
      ],
      "texts": [
        "单元间距通常取 0.5–1 个波长，过近耦合强、过远产生栅瓣。",
        "各单元需等幅同相馈电，用功分器或匹配网络保证一致性。",
        "相控阵用移相器控制波束，适合 VHF/UHF 及以上频段。",
        "堆叠单元数每加倍，增益约 +3 dB，同时主瓣变窄。"
      ],
      "rulerNear": "过近 · 耦合强",
      "rulerSafe": "推荐 0.5–1λ",
      "rulerFar": "过远 · 栅瓣",
      "rulerWarn": "高亮区间表示推荐间距，两端并非强耦合或栅瓣出现的精确阈值。",
      "feedAria": "四路等幅同相馈电示意：功分器把一路信号等分到四个单元",
      "phaseAria": "移相器控制波束示意：四路相位 φ0–φ3 依次递增，主瓣随之偏转",
      "freqUp": "及以上 ↑",
      "ladderFoot": "相对 1 单元 · 近似 · 需满足间距与同相馈电"
    }
  },
  "en": {
    "title": "Antenna Arrays",
    "kicker": "ANTENNA / ARRAY BENCH",
    "suffix": "ARRAY & PHASED ARRAY",
    "count": "4 concepts · 5 types · 4 tips",
    "subtitle": "Stacking gain · beamforming · common arrays",
    "scope": "Array quick reference: key concepts (4), common array types (5) and design tips (4). See /antennas for antenna types, /polarization for polarization and /antenna-modeling for antenna modeling.",
    "map": [
      "Principle chain",
      "Array atlas",
      "Design notes"
    ],
    "heroLabels": [
      "Layout",
      "Beam",
      "Boundary"
    ],
    "heroValues": [
      "Stacked / collinear / side by side / along axis",
      "Narrower / omnidirectional-compressed / electronic scan / broadside / end-fire",
      "0.5–1λ · equal amplitude and phase · phase shift · +3 dB per doubling"
    ],
    "aperture": {
      "title": "APERTURE / ARRAY SCHEMATIC",
      "flag": "Schematic · not measured",
      "aria": "Phased-array aperture schematic: six columns of elements fed equally, phase shifters set a phase gradient, and the main lobe steers to the upper right.",
      "lobe": "Main lobe",
      "footLabels": [
        "Spacing",
        "Feed",
        "Phase control"
      ],
      "feedValue": "Equal amplitude, same phase",
      "scanValue": "Δφ → scan",
      "cap": "Phase differences between adjacent elements steer the main lobe. The element count, steering angle and phase values are examples."
    },
    "readouts": {
      "values": [
        "4",
        "5",
        "4",
        "+3"
      ],
      "units": [
        "items",
        "types",
        "items",
        "dB"
      ],
      "labels": [
        "Key concepts",
        "Array types",
        "Design notes",
        "Gain per doubling"
      ],
      "subs": [
        "Arrange → combine → gain → steer phase",
        "Stacked Yagis → End-fire array",
        "Spacing / feed / phase / stacking",
        "Each time the element count doubles · with spacing and in-phase feed met"
      ]
    },
    "primer": {
      "title": "01 PRINCIPLE CHAIN",
      "meta": "4 concepts",
      "intro": "Signals from the elements add as vectors to form a directional beam. With suitable spacing and in-phase feeding, doubling the element count increases theoretical gain by about 3 dB. Adjusting the phase differences between elements steers the main lobe.",
      "foot": "The four cards are arranged by cause and effect, not as a sequence of operating steps.",
      "terms": [
        "Antenna array",
        "Array factor",
        "Gain stacking",
        "Beamforming"
      ],
      "descs": [
        "Several elements arranged with a set spacing and phase, forming a directional beam.",
        "The vector sum of the element signals, which sets the beam direction and sidelobes.",
        "Doubling the number of elements gives about +3 dB theoretical gain (provided the spacing and in-phase feeding are right).",
        "Adjusting the phase of each element so the main lobe points in a chosen direction."
      ],
      "ens": [
        "GEOMETRY",
        "ARRAY FACTOR",
        "STACKING",
        "BEAMFORMING"
      ],
      "reads": [
        "Spacing + phase → directional beam",
        "Vector sum → main and side lobes",
        "Elements ×2 → about +3 dB",
        "Phase difference → main-lobe direction"
      ],
      "artAria": [
        "Antenna array diagram",
        "Array factor diagram",
        "Gain stacking diagram",
        "Beamforming diagram"
      ]
    },
    "atlas": {
      "title": "02 ARRAY ATLAS",
      "meta": "5 types",
      "intro": "Compare the five arrays by looking at the element layout on the left and the beam shape and direction on the right.",
      "foot": "The beam diagrams are sketches, not measured radiation patterns. The order of the arrays does not indicate preference.",
      "noc": [
        "Layout",
        "Beam"
      ],
      "names": [
        "Stacked Yagis",
        "Collinear array",
        "Phased array",
        "Broadside array",
        "End-fire array"
      ],
      "descs": [
        "Several Yagis placed one above another or side by side: gain rises and the beam narrows.",
        "Half-wave elements stacked vertically: omnidirectional in azimuth with a compressed vertical pattern.",
        "Electronically controlled phase lets the beam scan rapidly with no mechanical rotation.",
        "Elements side by side, with the main lobe perpendicular to the plane of the array.",
        "Elements arranged along the axis, with the main lobe along the array axis."
      ],
      "tags": [
        "Layout · Stacked vertically or side by side",
        "Beam · Higher gain · narrower beam",
        "Layout · Half-wave elements stacked vertically",
        "Beam · Omnidirectional horizontally · compressed vertically",
        "Layout · Electronically controlled phase",
        "Beam · Rapid scanning · no mechanical rotation",
        "Layout · Elements side by side",
        "Beam · Main lobe perpendicular to the array plane",
        "Layout · Elements arranged along the axis",
        "Beam · Main lobe along the array axis"
      ],
      "layoutAria": [
        "Stacked Yagis layout diagram",
        "Collinear array layout diagram",
        "Phased array layout diagram",
        "Broadside array layout diagram",
        "End-fire array layout diagram"
      ],
      "beamAria": [
        "Stacked Yagis beam diagram",
        "Collinear array beam diagram",
        "Phased array beam diagram",
        "Broadside array beam diagram",
        "End-fire array beam diagram"
      ]
    },
    "alignment": {
      "title": "03 ALIGNMENT",
      "meta": "4 items",
      "intro": "Use these notes as a checklist, not a procedure. Check element spacing, feed and phase shift, and note the approximate gain from stacking.",
      "foot": "The diagrams are a guide only. This page does not calculate design parameters. Use modeling or measurements to determine them.",
      "titles": [
        "Spacing",
        "Feed",
        "Phase shift",
        "Stacking"
      ],
      "ens": [
        "SPACING",
        "FEED",
        "PHASE",
        "STACKING"
      ],
      "flags": [
        "Boundary",
        "Condition",
        "Band",
        "Approximate"
      ],
      "texts": [
        "Element spacing is usually 0.5–1 wavelength: too close gives strong coupling, too far produces grating lobes.",
        "All elements must be fed with equal amplitude and phase, using splitters or matching networks for consistency.",
        "Phased arrays use phase shifters to steer the beam and suit VHF/UHF and above.",
        "Each doubling of stacked elements gives about +3 dB of gain while the main lobe narrows."
      ],
      "rulerNear": "Too close · strong coupling",
      "rulerSafe": "Rec. 0.5–1λ",
      "rulerFar": "Too far · grating lobes",
      "rulerWarn": "The highlighted range shows the recommended spacing, not exact thresholds for strong coupling or grating lobes.",
      "feedAria": "Equal-amplitude, in-phase feed schematic: a splitter divides one signal equally among four elements",
      "phaseAria": "Phase-shifter beam control schematic: phases φ0–φ3 step up across four paths and the main lobe steers",
      "freqUp": "and above ↑",
      "ladderFoot": "Relative to 1 element · approximate · with spacing and in-phase feed met"
    }
  },
  "es": {
    "title": "Arrays de antenas",
    "kicker": "ANTENAS / BANCO DE AGRUPACIONES",
    "suffix": "AGRUPACIÓN Y FASE",
    "count": "4 conceptos · 5 tipos · 4 consejos",
    "subtitle": "Ganancia de apilamiento · conformación de haz · arrays habituales",
    "scope": "Guía rápida de arreglos: conceptos básicos (4), tipos habituales (5) y consejos de diseño (4). Consulta los tipos de antena en /antennas, la polarización en /polarization y el modelado en /antenna-modeling.",
    "map": [
      "Cadena de principio",
      "Atlas de tipos",
      "Notas de diseño"
    ],
    "heroLabels": [
      "Disposición",
      "Haz",
      "Límite"
    ],
    "heroValues": [
      "Apilado / colineal / en paralelo / en eje",
      "Más estrecho / omnidireccional comprimido / barrido electrónico / perpendicular / en eje",
      "0.5–1λ · igual amplitud y fase · desfase · +3 dB por duplicar"
    ],
    "aperture": {
      "title": "APERTURE / ESQUEMA DE APERTURA",
      "flag": "Esquema · sin mediciones",
      "aria": "Esquema de apertura en fase: seis columnas de elementos alimentadas por igual, desfasadores que fijan un gradiente de fase y el lóbulo principal orientado hacia arriba a la derecha.",
      "lobe": "Lóbulo principal",
      "footLabels": [
        "Separación",
        "Alim.",
        "Control de fase"
      ],
      "feedValue": "Igual amplitud y fase",
      "scanValue": "Δφ → barrido",
      "cap": "El desfase entre elementos adyacentes orienta el lóbulo principal. El número de elementos, el ángulo de desviación y los valores de fase son ilustrativos."
    },
    "readouts": {
      "values": [
        "4",
        "5",
        "4",
        "+3"
      ],
      "units": [
        "entradas",
        "tipos",
        "entradas",
        "dB"
      ],
      "labels": [
        "Conceptos clave",
        "Tipos de arreglo",
        "Notas de diseño",
        "Ganancia por duplicar"
      ],
      "subs": [
        "Disponer → sumar → ganancia → control de fase",
        "Yagis apiladas → Arreglo end-fire",
        "Separación / alimentación / desfase / apilado",
        "Cada vez que se duplica el número de elementos · con separación y alimentación en fase"
      ]
    },
    "primer": {
      "title": "01 CADENA DE PRINCIPIO / PRINCIPLE CHAIN",
      "meta": "4 conceptos",
      "intro": "Las señales de los elementos se suman como vectores y forman un haz direccional. Con una separación adecuada y alimentación en fase, duplicar el número de elementos aumenta la ganancia teórica en unos 3 dB. El desfase entre elementos permite orientar el lóbulo principal.",
      "foot": "Las cuatro tarjetas siguen una relación de causa y efecto; no son pasos de un procedimiento.",
      "terms": [
        "Arreglo de antenas",
        "Factor de arreglo",
        "Suma de ganancia",
        "Conformación de haz"
      ],
      "descs": [
        "Varios elementos dispuestos con una separación y fase determinadas, que forman un haz direccional.",
        "La suma vectorial de las señales de los elementos, que determina la dirección del haz y los lóbulos secundarios.",
        "Al duplicar el número de elementos la ganancia teórica sube unos +3 dB (siempre que se cumplan la separación y la alimentación en fase).",
        "Ajustar la fase de cada elemento para que el lóbulo principal apunte en una dirección concreta."
      ],
      "ens": [
        "GEOMETRÍA",
        "FACTOR DE ARREGLO",
        "APILAMIENTO",
        "CONFORMACIÓN DE HAZ"
      ],
      "reads": [
        "Separación + fase → haz direccional",
        "Suma vectorial → lóbulo principal y secundarios",
        "Elementos ×2 → unos +3 dB",
        "Diferencia de fase → dirección del lóbulo principal"
      ],
      "artAria": [
        "Arreglo de antenas esquema",
        "Factor de arreglo esquema",
        "Suma de ganancia esquema",
        "Conformación de haz esquema"
      ]
    },
    "atlas": {
      "title": "02 ATLAS DE TIPOS / ARRAY ATLAS",
      "meta": "5 tipos",
      "intro": "Compara los cinco arreglos: a la izquierda se muestra la disposición de los elementos y a la derecha, la forma y la dirección del haz.",
      "foot": "Los haces son esquemáticos, no diagramas de radiación medidos. El orden de los arreglos no indica preferencia.",
      "noc": [
        "Disposición",
        "Haz"
      ],
      "names": [
        "Yagis apiladas",
        "Arreglo colineal",
        "Arreglo en fase",
        "Arreglo broadside",
        "Arreglo end-fire"
      ],
      "descs": [
        "Varias Yagis colocadas en vertical o en horizontal: aumenta la ganancia y el haz se estrecha.",
        "Elementos de media onda apilados en vertical: omnidireccional en horizontal y con el diagrama vertical comprimido.",
        "Fase controlada electrónicamente: el haz explora rápidamente sin rotación mecánica.",
        "Elementos en paralelo, con el lóbulo principal perpendicular al plano del arreglo.",
        "Elementos dispuestos en el eje, con el lóbulo principal a lo largo del eje del arreglo."
      ],
      "tags": [
        "Disposición · Apiladas en vertical o en paralelo",
        "Haz · Más ganancia · haz más estrecho",
        "Disposición · Semiondas apiladas en vertical",
        "Haz · Omnidireccional en horizontal · comprimido en vertical",
        "Disposición · Fase controlada electrónicamente",
        "Haz · Barrido rápido · sin rotación mecánica",
        "Disposición · Elementos en paralelo",
        "Haz · Lóbulo principal perpendicular al plano del arreglo",
        "Disposición · Elementos dispuestos en el eje",
        "Haz · Lóbulo principal a lo largo del eje del arreglo"
      ],
      "layoutAria": [
        "Yagis apiladas esquema de disposición",
        "Arreglo colineal esquema de disposición",
        "Arreglo en fase esquema de disposición",
        "Arreglo broadside esquema de disposición",
        "Arreglo end-fire esquema de disposición"
      ],
      "beamAria": [
        "Yagis apiladas esquema de haz",
        "Arreglo colineal esquema de haz",
        "Arreglo en fase esquema de haz",
        "Arreglo broadside esquema de haz",
        "Arreglo end-fire esquema de haz"
      ]
    },
    "alignment": {
      "title": "03 NOTAS DE DISEÑO / ALIGNMENT",
      "meta": "4 entradas",
      "intro": "Usa esta lista para comprobar el montaje, no como una secuencia de pasos. Revisa la separación, la alimentación y el desfase, y ten en cuenta la ganancia aproximada del apilado.",
      "foot": "Los esquemas son orientativos. Esta página no calcula los parámetros de diseño. Para determinarlos, recurre al modelado o a mediciones.",
      "titles": [
        "Separación",
        "Alim.",
        "Desfase",
        "Apilado"
      ],
      "ens": [
        "ESPACIADO",
        "ALIMENTACIÓN",
        "FASE",
        "APILAMIENTO"
      ],
      "flags": [
        "Límite",
        "Condición",
        "Banda",
        "Aproximado"
      ],
      "texts": [
        "La separación entre elementos suele ser de 0,5–1 longitud de onda: demasiado cerca hay acoplamiento fuerte y demasiado lejos aparecen lóbulos de rejilla.",
        "Todos los elementos deben alimentarse con igual amplitud y fase, usando divisores o redes de adaptación para garantizarlo.",
        "Los arreglos en fase usan desfasadores para dirigir el haz y son adecuados en VHF/UHF y superiores.",
        "Cada vez que se duplican los elementos apilados, la ganancia sube unos +3 dB y el lóbulo principal se estrecha."
      ],
      "rulerNear": "Muy cerca · acoplamiento fuerte",
      "rulerSafe": "Rec. 0,5–1λ",
      "rulerFar": "Muy lejos · lóbulos de rejilla",
      "rulerWarn": "La franja indica la separación recomendada, no los umbrales exactos de acoplamiento fuerte o de aparición de lóbulos de rejilla.",
      "feedAria": "Esquema de alimentación de igual amplitud y fase: un divisor reparte una señal por igual entre cuatro elementos",
      "phaseAria": "Esquema de control del haz con desfasadores: las fases φ0–φ3 aumentan en cuatro vías y el lóbulo principal se orienta",
      "freqUp": "y superiores ↑",
      "ladderFoot": "Relativo a 1 elemento · aproximado · con separación y alimentación en fase"
    }
  }
} as const;

type Locale = keyof typeof COPY;

const TYPE_KINDS = ["stack", "collinear", "phased", "broadside", "endfire"];
const TIP_KEYS = ["spacing", "feed", "phase", "stack"];
const WIDTHS = [1440, 1024, 1023, 1000, 900, 899, 720, 719, 480, 479, 390, 360, 320];

async function openArrayPage(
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
  await page.goto("/antenna-array");
  await expect(page.locator(".md-aa-page")).toBeVisible();
  await expect(page.locator(".md-aa-cstep").first()).toBeVisible();
  await expect(page.locator(".md-aa-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(
        () => page.locator(".md-aa-cterm").first().textContent(),
        { message: `${locale} 概念译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-aa-atlas", "#md-aa-alignment"]) {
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

test("现代风天线阵列与相控阵：页头孔径、读数、原理链、五型图谱与设计要点", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openArrayPage(page);
  const copy = COPY.zh;

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "tools");
  const title = page.getByRole("heading", { level: 1, name: copy.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-aa-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-aa-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-aa-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  const scope = page.locator(".md-aa-scope");
  await expect(scope).toHaveText(copy.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "ARRAY_CONCEPTS", "派生"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  await expect(page.locator(".md-aa-map span")).toHaveText([
    `01${copy.map[0]}`,
    `02${copy.map[1]}`,
    `03${copy.map[2]}`,
  ]);
  await expect(page.locator(".md-aa-hero-notes .md-label")).toHaveText([...copy.heroLabels]);
  await expect(page.locator(".md-aa-hero-notes > span:nth-child(even)")).toHaveText([
    ...copy.heroValues,
  ]);

  // 页头右栏孔径示意：420px、role=img + 完整读屏名、6 × 4 单元与每列一个移相器。
  const aperture = page.locator(".md-aa-aperture");
  const headSide = page.locator(".md-aa-head-side");
  expect(Math.round((await headSide.boundingBox())!.width)).toBe(420);
  await expect(aperture.locator(".md-aa-aperture-title")).toHaveText(copy.aperture.title);
  await expect(aperture.locator(".md-aa-aperture-flag")).toHaveText(copy.aperture.flag);
  const art = aperture.locator(".md-aa-aperture-art");
  await expect(art).toHaveAttribute("role", "img");
  await expect(art).toHaveAttribute("aria-label", copy.aperture.aria);
  const apertureSvg = art.locator("svg");
  await expect(apertureSvg).toHaveAttribute("viewBox", "0 0 380 250");
  await expect(apertureSvg).toHaveAttribute("aria-hidden", "true");
  await expect(apertureSvg).not.toHaveAttribute("preserveAspectRatio", "none");
  await expect(aperture.locator(".md-aa-el")).toHaveCount(24);
  await expect(aperture.locator(".md-aa-ps")).toHaveCount(6);
  await expect(apertureSvg.locator("text").last()).toHaveText("Δφ · PHASE GRADIENT");
  await expect(art.locator(".md-aa-aperture-lobe")).toHaveText(copy.aperture.lobe);
  const svgBox = (await apertureSvg.boundingBox())!;
  expect(svgBox.height).toBeLessThanOrEqual(263);
  const scales = await apertureSvg.evaluate((el) => {
    const m = (el as SVGSVGElement).getScreenCTM()!;
    return [m.a, m.d];
  });
  expect(Math.abs(scales[0] - scales[1])).toBeLessThan(0.01);
  await expect(aperture.locator(".md-aa-afoot .md-label")).toHaveText([
    ...copy.aperture.footLabels,
  ]);
  await expect(aperture.locator(".md-aa-afoot b")).toHaveText([
    "0.5–1λ",
    copy.aperture.feedValue,
    copy.aperture.scanValue,
  ]);
  await expect(aperture.locator(".md-aa-aperture-cap")).toHaveText(copy.aperture.cap);

  // 4 项读数。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readouts.values]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readouts.units]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readouts.labels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readouts.subs]);

  // 面板标题自带 01/02/03，不被其他签名加章节编号。
  const panelBefore = await page
    .locator(".md-aa-page .md-panel-head-title")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content));
  expect(panelBefore, "面板标题不应被自动加章节编号").toEqual(["none", "none", "none"]);

  // 01 原理链。
  const primer = page.locator("#md-aa-primer");
  await expect(primer.locator(".md-panel-head-title")).toHaveText(copy.primer.title);
  await expect(primer.locator(".md-panel-head-meta")).toHaveText(copy.primer.meta);
  await expect(primer.locator(".md-aa-intro")).toHaveText(copy.primer.intro);
  await expect(primer.locator(".md-panel-foot")).toHaveText(copy.primer.foot);
  await expect(primer.locator(".md-aa-cstep")).toHaveCount(4);
  await expect(primer.locator(".md-aa-cno")).toHaveText(["C1", "C2", "C3", "C4"]);
  await expect(primer.locator(".md-aa-cen")).toHaveText([...copy.primer.ens]);
  await expect(primer.locator(".md-aa-cterm")).toHaveText([...copy.primer.terms]);
  await expect(primer.locator(".md-aa-cdesc")).toHaveText([...copy.primer.descs]);
  const conceptArts = primer.locator(".md-aa-cart .md-aa-art");
  await expect(conceptArts).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    await expect(conceptArts.nth(i)).toHaveAttribute("role", "img");
    await expect(conceptArts.nth(i)).toHaveAttribute("aria-label", copy.primer.artAria[i]);
    await expect(conceptArts.nth(i).locator("svg")).toHaveAttribute("viewBox", "0 0 120 76");
    await expect(conceptArts.nth(i).locator("svg")).toHaveAttribute("aria-hidden", "true");
  }
  for (let i = 0; i < 4; i += 1) {
    await expect(primer.locator(".md-aa-cread").nth(i)).toContainText(copy.primer.reads[i]);
  }
  await expect(primer.locator(".md-aa-cread .md-label").first()).toBeVisible();

  // 02 五型图谱：排布 / 原文 + 标签 / 波束。
  await revealAll(page);
  const atlas = page.locator("#md-aa-atlas");
  await expect(atlas.locator(".md-panel-head-title")).toHaveText(copy.atlas.title);
  await expect(atlas.locator(".md-panel-head-meta")).toHaveText(copy.atlas.meta);
  await expect(atlas.locator(".md-aa-intro")).toHaveText(copy.atlas.intro);
  await expect(atlas.locator(".md-panel-foot")).toHaveText(copy.atlas.foot);
  await expect(atlas.locator(".md-aa-type")).toHaveCount(5);
  expect(
    await atlas
      .locator(".md-aa-type")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-kind"))),
  ).toEqual(TYPE_KINDS);
  await expect(atlas.locator(".md-aa-type-no")).toHaveText(["A1", "A2", "A3", "A4", "A5"]);
  for (let i = 0; i < 5; i += 1) {
    const row = atlas.locator(".md-aa-type").nth(i);
    const heading = row.locator("h3");
    await expect(heading).toHaveText(copy.atlas.names[i]);
    await expect(heading).toHaveAttribute("aria-label", copy.atlas.names[i]);
    await expect(row.locator(".md-aa-type-main p")).toHaveText(copy.atlas.descs[i]);
    await expect(row.locator(".md-aa-tag")).toHaveText([
      copy.atlas.tags[i * 2],
      copy.atlas.tags[i * 2 + 1],
    ]);
    await expect(row.locator(".md-aa-artcap")).toHaveText([...copy.atlas.noc]);
    const layoutArt = row.locator(".md-aa-type-id .md-aa-art");
    const beamArt = row.locator(".md-aa-type-beam .md-aa-art");
    await expect(layoutArt).toHaveAttribute("aria-label", copy.atlas.layoutAria[i]);
    await expect(layoutArt.locator("svg")).toHaveAttribute("viewBox", "0 0 140 86");
    await expect(beamArt).toHaveAttribute("aria-label", copy.atlas.beamAria[i]);
    await expect(beamArt.locator("svg")).toHaveAttribute("viewBox", "0 0 120 76");
  }
  // 中文界面把 3 个核心名称后的英文小字单独排印；英 / 西语整名只有一段。
  await expect(atlas.locator(".md-aa-type-en")).toHaveText([
    "Collinear",
    "Broadside",
    "End-fire",
  ]);
  await expect(atlas.locator(".md-aa-type-en").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-green-ink"),
  );
  await expect(atlas.locator(".md-aa-tag[data-tone='accent']").first()).toHaveCSS(
    "border-color",
    await tokenColor(page, "--md-accent"),
  );
  await expect(atlas.locator(".md-aa-tag[data-tone='blue']").first()).toHaveCSS(
    "border-color",
    await tokenColor(page, "--md-blue"),
  );
  const tagStyle = await atlas.locator(".md-aa-tag").first().evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      radius: style.borderRadius,
      size: style.fontSize,
      transform: style.textTransform,
    };
  });
  expect(tagStyle, "型式标签与设计板 .s9-tag 同口径").toEqual({
    radius: "4px",
    size: "12px",
    transform: "uppercase",
  });

  // 03 设计要点：间距门 / 四路馈电 / 移相链与频段条 / 倍增梯。
  const alignment = page.locator("#md-aa-alignment");
  await expect(alignment.locator(".md-panel-head-title")).toHaveText(copy.alignment.title);
  await expect(alignment.locator(".md-panel-head-meta")).toHaveText(copy.alignment.meta);
  await expect(alignment.locator(".md-aa-intro")).toHaveText(copy.alignment.intro);
  await expect(alignment.locator(".md-panel-foot")).toHaveText(copy.alignment.foot);
  await expect(alignment.locator(".md-aa-tip")).toHaveCount(4);
  expect(
    await alignment
      .locator(".md-aa-tip")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tip"))),
  ).toEqual(TIP_KEYS);
  await expect(alignment.locator(".md-aa-tip-no")).toHaveText(["T1", "T2", "T3", "T4"]);
  await expect(alignment.locator(".md-aa-tip-head h3")).toHaveText([
    ...copy.alignment.titles,
  ]);
  await expect(alignment.locator(".md-aa-tip-en")).toHaveText([...copy.alignment.ens]);
  await expect(alignment.locator(".md-aa-tip-flag")).toHaveText([...copy.alignment.flags]);
  await expect(alignment.locator(".md-aa-tip-text")).toHaveText([...copy.alignment.texts]);

  const spacing = alignment.locator("[data-tip='spacing']");
  await expect(spacing.locator(".md-aa-ruler-track")).toHaveAttribute(
    "style",
    "--aa-safe-left:33.33%;--aa-safe-right:66.67%",
  );
  await expect(spacing.locator(".md-aa-ruler-tick b")).toHaveText(["0", "0.5λ", "1λ", "1.5λ"]);
  expect(
    await spacing
      .locator(".md-aa-ruler-tick")
      .evaluateAll((els) => els.map((e) => e.getAttribute("style"))),
  ).toEqual(["left:0.00%", "left:33.33%", "left:66.67%", "left:100.00%"]);
  await expect(spacing.locator(".md-aa-ruler-notes span")).toHaveText([
    copy.alignment.rulerNear,
    copy.alignment.rulerSafe,
    copy.alignment.rulerFar,
  ]);
  await expect(spacing.locator(".md-aa-ruler-warn")).toHaveText(copy.alignment.rulerWarn);

  const feed = alignment.locator("[data-tip='feed']");
  await expect(feed.locator(".md-aa-art")).toHaveAttribute("role", "img");
  await expect(feed.locator(".md-aa-art")).toHaveAttribute("aria-label", copy.alignment.feedAria);
  await expect(feed.locator("svg")).toHaveAttribute("viewBox", "0 0 220 90");

  const phase = alignment.locator("[data-tip='phase']");
  await expect(phase.locator(".md-aa-art")).toHaveAttribute("aria-label", copy.alignment.phaseAria);
  await expect(phase.locator("svg")).toHaveAttribute("viewBox", "0 0 220 96");
  await expect(phase.locator(".md-aa-freq span")).toHaveText([
    "HF",
    "VHF",
    "UHF",
    copy.alignment.freqUp,
  ]);
  expect(
    await phase
      .locator(".md-aa-freq span")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-on"))),
  ).toEqual(["0", "1", "1", "1"]);

  const stack = alignment.locator("[data-tip='stack']");
  await expect(stack.locator(".md-aa-ladder-gain")).toHaveText([
    "0 dB",
    "+3 dB",
    "+6 dB",
    "+9 dB",
  ]);
  await expect(stack.locator(".md-aa-ladder-n")).toHaveText(["×1", "×2", "×4", "×8"]);
  await expect(stack.locator(".md-aa-ladder-bar")).toHaveCount(4);
  expect(
    await stack
      .locator(".md-aa-ladder-bar")
      .evaluateAll((els) => els.map((e) => e.getAttribute("style"))),
  ).toEqual(["height:16%", "height:36%", "height:58%", "height:80%"]);
  await expect(stack.locator(".md-aa-ladder-foot")).toHaveText(copy.alignment.ladderFoot);

  // 设计期说明清理与结构。
  const pageText = await page.locator(".md-aa-page").innerText();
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
    "ARRAY_CONCEPTS",
    "ARRAY_TYPES",
    "ARRAY_TIPS",
    "路由外壳",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-aa-page a")).toHaveCount(0);
  await expect(page.locator(".md-aa-page h1")).toHaveCount(1);
  await expect(page.locator(".md-aa-page h2")).toHaveCount(3);
  await expect(page.locator(".md-aa-page h3")).toHaveCount(13);
  await expect(page.locator(".md-aa-page")).not.toContainText("{}");
  await expect(page.locator(".md-aa-page")).not.toContainText("undefined");
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风天线阵列与相控阵：波束方向、画布边界与仪器字体", async ({ page }) => {
  await openArrayPage(page);
  await revealAll(page);
  const beam = page.locator("[data-kind='collinear'] .md-aa-type-beam");
  await expect(beam.locator("text")).toHaveText(["AZ", "EL"]);
  const elevation = await beam.locator("ellipse").evaluate((el) => el.getBoundingClientRect().toJSON());
  expect.soft(elevation.width, "侧视波束应垂直压缩").toBeGreaterThan(elevation.height);
  const broadside = page.locator("[data-kind='broadside'] .md-aa-type-beam");
  await expect(broadside.locator(".md-aa-beam")).toHaveCount(2);
  const figures = page.locator(".md-aa-art svg");
  await expect(figures).toHaveCount(16);
  // SVG 自身等比且没有文档溢出，仍可能把内部文字或路径切掉。
  const clipped = await figures.evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const svg = node as SVGSVGElement;
      const box = svg.getBBox();
      const vb = svg.viewBox.baseVal;
      const fits =
        box.width > 0 && box.height > 0 &&
        box.x >= vb.x && box.y >= vb.y &&
        box.x + box.width <= vb.x + vb.width && box.y + box.height <= vb.y + vb.height;
      return fits ? [] : [svg.parentElement!.getAttribute("aria-label")];
    }),
  );
  expect.soft(clipped, "微图需完整落在画布内").toEqual([]);
  const mono = await page.locator(".md-aa-type-no").first()
    .evaluate((el) => getComputedStyle(el).fontFamily);
  const labels = page.locator(".md-readout-band-value span, .md-aa-aperture-flag, .md-aa-tip-flag");
  await expect(labels).toHaveCount(9);
  const fonts = await labels.evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFamily));
  expect(new Set(fonts)).toEqual(new Set([mono]));
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线阵列与相控阵：${locale} 译文`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openArrayPage(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-aa-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-aa-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-aa-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-aa-aperture-art")).toHaveAttribute(
      "aria-label",
      copy.aperture.aria,
    );
    await expect(page.locator(".md-aa-aperture-lobe")).toHaveText(copy.aperture.lobe);
    await expect(page.locator(".md-aa-aperture-flag")).toHaveText(copy.aperture.flag);
    await expect(page.locator(".md-aa-afoot b")).toHaveText([
      "0.5–1λ",
      copy.aperture.feedValue,
      copy.aperture.scanValue,
    ]);
    await expect(page.locator(".md-aa-aperture-cap")).toHaveText(copy.aperture.cap);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readouts.values]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readouts.units]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readouts.labels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readouts.subs]);
    await expect(page.locator("#md-aa-primer .md-panel-head-title")).toHaveText(
      copy.primer.title,
    );
    await expect(page.locator("#md-aa-primer .md-panel-head-meta")).toHaveText(
      copy.primer.meta,
    );
    await expect(page.locator("#md-aa-primer .md-aa-intro")).toHaveText(copy.primer.intro);
    await expect(page.locator("#md-aa-primer .md-panel-foot")).toHaveText(copy.primer.foot);
    await expect(page.locator(".md-aa-cdesc")).toHaveText([...copy.primer.descs]);
    await expect(page.locator(".md-aa-cread").first()).toContainText(copy.primer.reads[0]);

    await revealAll(page);
    await expect(page.locator("#md-aa-atlas .md-panel-head-title")).toHaveText(
      copy.atlas.title,
    );
    await expect(page.locator("#md-aa-atlas .md-panel-head-meta")).toHaveText(copy.atlas.meta);
    await expect(page.locator("#md-aa-atlas .md-aa-intro")).toHaveText(copy.atlas.intro);
    await expect(page.locator("#md-aa-atlas .md-panel-foot")).toHaveText(copy.atlas.foot);
    await expect(page.locator(".md-aa-type-main h3")).toHaveText([...copy.atlas.names]);
    await expect(page.locator(".md-aa-type-main p")).toHaveText([...copy.atlas.descs]);
    await expect(page.locator(".md-aa-tag")).toHaveText([...copy.atlas.tags]);
    await expect(page.locator(".md-aa-type-en")).toHaveCount(locale === "zh" ? 3 : 0);
    await expect(page.locator("#md-aa-alignment .md-panel-head-title")).toHaveText(
      copy.alignment.title,
    );
    await expect(page.locator("#md-aa-alignment .md-panel-head-meta")).toHaveText(
      copy.alignment.meta,
    );
    await expect(page.locator("#md-aa-alignment .md-aa-intro")).toHaveText(
      copy.alignment.intro,
    );
    await expect(page.locator("#md-aa-alignment .md-panel-foot")).toHaveText(copy.alignment.foot);
    await expect(page.locator(".md-aa-ruler-notes span")).toHaveText([
      copy.alignment.rulerNear, copy.alignment.rulerSafe, copy.alignment.rulerFar,
    ]);
    await expect(page.locator(".md-aa-ruler-warn")).toHaveText(copy.alignment.rulerWarn);
    await expect(page.locator(".md-aa-tip-head h3")).toHaveText([...copy.alignment.titles]);
    await expect(page.locator(".md-aa-tip-flag")).toHaveText([...copy.alignment.flags]);
    await expect(page.locator(".md-aa-tip-text")).toHaveText([...copy.alignment.texts]);
    await expect(page.locator(".md-aa-freq span")).toHaveText([
      "HF",
      "VHF",
      "UHF",
      copy.alignment.freqUp,
    ]);
    if (locale !== "zh") {
      const text = await page.locator(".md-aa-page").textContent();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }
  });

  test(`现代风天线阵列与相控阵：${locale} 各档版式与尺面对应`, async ({ page }) => {
    await openArrayPage(page, { locale });
    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((lobeText) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const leafLabels = Array.from(
          document.querySelectorAll(
            ".md-aa-scope, .md-aa-map, .md-aa-hero-notes, .md-aa-aperture-title, .md-aa-aperture-flag, .md-aa-afoot .md-label, .md-aa-afoot b, .md-aa-aperture-cap, .md-readout-band-label, .md-readout-band i, .md-aa-intro, .md-panel-foot, .md-aa-cno, .md-aa-cen, .md-aa-cterm, .md-aa-cdesc, .md-aa-cread, .md-aa-type-no, .md-aa-type-en, .md-aa-artcap, .md-aa-type-main h3, .md-aa-type-main p, .md-aa-tag, .md-aa-tip-no, .md-aa-tip-head h3, .md-aa-tip-en, .md-aa-tip-flag, .md-aa-tip-text, .md-aa-ruler-notes span, .md-aa-ruler-warn, .md-aa-ladder-gain, .md-aa-ladder-n, .md-aa-ladder-foot, .md-aa-freq span",
          ),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        // 面板会裁切越界内容，整页 scrollWidth 正常也可能看不全标签。
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-aa-tag, .md-aa-ruler-notes span, .md-aa-freq span, .md-aa-aperture-cap, .md-aa-cread, .md-aa-tip-flag",
          ),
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
        const typeArts = Array.from(document.querySelectorAll(".md-aa-type"), (row) => {
          const layout = row.querySelector(".md-aa-type-id .md-aa-type-art")!.getBoundingClientRect();
          const beam = row.querySelector(".md-aa-type-beam .md-aa-type-art")!.getBoundingClientRect();
          return { top: Math.abs(layout.top - beam.top), height: Math.abs(layout.height - beam.height) };
        });
        const track = rect(".md-aa-ruler-track");
        const notes = Array.from(document.querySelectorAll(".md-aa-ruler-notes span"), (el) => {
          const b = el.getBoundingClientRect();
          return (b.left + b.width / 2 - track.left) / track.width;
        });
        const ticks = Array.from(document.querySelectorAll(".md-aa-ruler-tick b"), (el) => {
          const b = el.getBoundingClientRect();
          return Math.max(track.left - b.left, b.right - track.right);
        });
        const illustrations = Array.from(document.querySelectorAll<SVGSVGElement>(".md-aa-art svg"), (el) => {
          const box = el.getBoundingClientRect();
          const parent = el.parentElement!.getBoundingClientRect();
          const vb = el.viewBox.baseVal;
          const m = el.getScreenCTM()!;
          const limit = el.closest(".md-aa-tip-art")
            ? 275
            : el.closest(".md-aa-cart")
              ? 150
              : el.closest(".md-aa-type-beam") ? 138 : 142;
          return {
            label: el.parentElement!.getAttribute("aria-label"),
            width: box.width,
            limit: Math.min(parent.width, limit),
            offset: Math.abs(box.left + box.width / 2 - parent.left - parent.width / 2),
            ratioError: Math.abs(box.height - box.width * vb.height / vb.width),
            stretch: Math.abs(m.a - m.d),
          };
        });
        // 如果以后又把文字放回 SVG，仍要按实际显示比例而非声明字号验收。
        const label = Array.from(document.querySelectorAll(".md-aa-aperture-art :is(text, span)"))
          .find((el) => el.textContent === lobeText)!;
        const lobe = label.getBoundingClientRect();
        const scale = label instanceof SVGGraphicsElement ? label.getScreenCTM()!.d : 1;
        const tip = rect(".md-aa-aperture .md-aa-beam-head");
        const svg = document.querySelector<SVGSVGElement>(".md-aa-aperture-svg")!;
        const svgRect = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM()!;
        const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          notes,
          ticks,
          illustrations,
          lobeSize: parseFloat(getComputedStyle(label).fontSize) * scale,
          lobeHeight: lobe.height,
          lobeGap: tip.top - lobe.bottom,
          lobeOffset: Math.abs(tip.right - lobe.right),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-aa-head-side").width,
          heroShown: cs(".md-aa-hero-notes").display !== "none",
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band-value b").fontSize,
          readoutPadding: cs(".md-readout-band > div").padding,
          chainCols: cols(".md-aa-chain"),
          typeCols: cols(".md-aa-type"),
          typeAreas: cs(".md-aa-type").gridTemplateAreas,
          typeArtTopDiff: Math.max(...typeArts.map((a) => a.top)),
          typeArtHeightDiff: Math.max(...typeArts.map((a) => a.height)),
          tipsCols: cols(".md-aa-tips"),
          svgW: svgRect.width,
          svgH: svgRect.height,
          vb,
          svgScale: [ctm.a, ctm.d],
          svgAriaHidden: svg.getAttribute("aria-hidden"),
          panelBefore: Array.from(
            document.querySelectorAll(".md-aa-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
          latinSizes: {
            cno: cs(".md-aa-cno").fontSize,
            cen: cs(".md-aa-cen").fontSize,
            typeNo: cs(".md-aa-type-no").fontSize,
            tipNo: cs(".md-aa-tip-no").fontSize,
            tipEn: cs(".md-aa-tip-en").fontSize,
            ladderN: cs(".md-aa-ladder-n").fontSize,
          },
          tagStyle: (() => {
            const style = cs(".md-aa-tag");
            return {
              radius: style.borderRadius,
              size: style.fontSize,
              transform: style.textTransform,
            };
          })(),
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      }, COPY[locale].aperture.lobe);
      const tag = `${locale} @ ${width}`;
      expect(layout.notes, tag).toHaveLength(3);
      layout.notes.forEach((center, i) => {
        expect(center, `${tag} 第 ${i + 1} 条注记应在对应区间中央`).toBeCloseTo((i + 0.5) / 3, 1);
      });
      expect(layout.ticks, tag).toHaveLength(4);
      expect(Math.max(...layout.ticks), `${tag} 刻度文字不能伸出轨道`).toBeLessThanOrEqual(1);
      expect(layout.illustrations, tag).toHaveLength(16);
      expect(layout.illustrations.filter((a) =>
        a.width <= 0 || Math.abs(a.width - a.limit) > 1 || a.offset > 1 ||
        a.ratioError > 1 || a.stretch > 0.01
      ), `${tag} 插图限宽、等比、居中`).toEqual([]);
      expect(layout.lobeGap, `${tag} 主瓣标注在箭尖上方`).toBeGreaterThanOrEqual(0);
      expect(layout.lobeOffset, `${tag} 主瓣标注贴近箭尖`).toBeLessThan(5);
      expect(layout.lobeHeight, `${tag} 主瓣标注实际高度`).toBeGreaterThanOrEqual(12);
      if (locale === "zh") expect(layout.lobeSize, `${tag} 主瓣字号`).toBeGreaterThanOrEqual(12);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或脚注裁切`).toEqual(
        [],
      );
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(420, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
      }
      expect(layout.heroShown, `${tag} 读法三行`).toBe(width >= 720);
      expect(layout.readoutCols, tag).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, tag).toBe(width < 480 ? "22px" : "26px");
      expect(layout.readoutPadding, tag).toBe("10px 14px");
      expect(layout.chainCols, tag).toBe(width >= 1024 ? 4 : width >= 720 ? 2 : 1);
      expect(layout.typeCols, tag).toBe(width >= 720 ? 3 : 2);
      if (width < 720) {
        expect(layout.typeAreas, `${tag} 窄屏型式行`).toContain("main main");
      } else {
        expect(layout.typeAreas, `${tag} 型式行保持排布 / 正文 / 波束三列`).toContain(
          "id main beam",
        );
      }
      expect(layout.typeArtTopDiff, `${tag} 排布与波束图例上边对齐`).toBeLessThan(1);
      expect(layout.typeArtHeightDiff, `${tag} 排布与波束图例等高`).toBeLessThan(1);
      expect(layout.tipsCols, tag).toBe(width >= 900 ? 2 : 1);
      expect(layout.vb[1], tag).toBe(0);
      expect(layout.vb[3], tag).toBe(250);
      expect(layout.svgW, tag).toBeGreaterThan(0);
      if ((layout.svgW * 250) / 380 <= 262) {
        expect(layout.vb[2], `${tag} 未超过高度上限时保持原始 viewBox`).toBe(380);
      } else {
        expect(layout.vb[2], `${tag} 超过高度上限时横向拉开孔径`).toBeGreaterThan(380);
      }
      expect(layout.svgH, `${tag} 孔径高度上限`).toBeLessThanOrEqual(263);
      expect(Math.abs(layout.svgW - (layout.svgH * layout.vb[2]) / layout.vb[3])).toBeLessThan(
        1.5,
      );
      expect(Math.abs(layout.svgScale[0] - layout.svgScale[1]), `${tag} 孔径不拉伸`).toBeLessThan(
        0.02,
      );
      expect(layout.svgAriaHidden, tag).toBe("true");
      expect(layout.panelBefore, `${tag} 面板标题不应自动编号`).toEqual([
        "none",
        "none",
        "none",
      ]);
      expect(layout.latinSizes, `${tag} 纯拉丁微标签保持设计字号`).toEqual({
        cno: "10px",
        cen: "10px",
        typeNo: "10px",
        tipNo: "10px",
        tipEn: "10px",
        ladderN: "10px",
      });
      expect(layout.tagStyle, `${tag} 型式标签对齐设计 .s9-tag`).toEqual({
        radius: "4px",
        size: "12px",
        transform: "uppercase",
      });
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

function diagramContrast(stroke: string, surface: string) {
  const luminance = (rgb: string) => {
    const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(rgb);
    if (!match) throw new Error(`预期不透明 RGB 颜色：${rgb}`);
    const [r, g, b] = match.slice(1).map((v) => {
      const c = Number(v) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = luminance(stroke);
  const b = luminance(surface);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test("现代风天线阵列与相控阵：对比度能区分装饰边框和信息线", () => {
  const screen = "rgb(231, 237, 247)";
  expect(diagramContrast("rgb(188, 199, 214)", screen)).toBeCloseTo(1.45, 2);
  expect(diagramContrast("rgb(91, 101, 115)", screen)).toBeGreaterThan(3);
  expect(diagramContrast("rgb(58, 68, 96)", "rgb(2, 3, 6)")).toBeCloseTo(2.14, 2);
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线阵列与相控阵：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openArrayPage(page, { theme, locale });
    await revealAll(page);
    await waitSettled(page);
    // axe 不检查网格底上的 SVG 描边。扫到分组本身，避免漏掉整组被降低的不透明度。
    const lines = await page.locator(
      ".md-aa-el, .md-aa-feed, .md-aa-stroke, .md-aa-beam, .md-aa-ps, .md-aa-wave, .md-aa-dash",
    ).evaluateAll((els) => els.map((el) => {
      const screen = el.closest(".md-aa-aperture-art, .md-aa-cart, .md-aa-type-art, .md-aa-tip-art")!;
      const style = getComputedStyle(el);
      return {
        name: el.getAttribute("class"),
        stroke: style.stroke,
        opacity: Number(style.opacity) * Number(style.strokeOpacity),
        surface: getComputedStyle(screen).backgroundColor,
      };
    }));
    expect(lines.filter((line) => line.name === "md-aa-el")).toHaveLength(24);
    const faint = lines.filter((line) =>
      line.opacity < 1 || diagramContrast(line.stroke, line.surface) < 3
    );
    expect([...new Set(faint.map((line) => line.name))],
      `${theme} 信息线与仪器底对比度应至少为 3:1`).toEqual([]);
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

test("像素风天线阵列与相控阵：保留旧版页头与三个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-array");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-aa-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("天线阵");
  expect(mainText).toContain("常见阵列类型");
  expect(mainText).toContain("单元间距通常取 0.5–1 个波长");
  expect(mainText).toContain("设计要点");
});
