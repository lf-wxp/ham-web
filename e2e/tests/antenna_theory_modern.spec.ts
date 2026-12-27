import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线理论（`/antenna-theory`，S9 天线理论台 THEORY BENCH）。
 *
 * 覆盖：页头派生计数 `4 小节 · 11 公式 · 2 个实例`、四步读法索引、340px 理论台（四行符号关系 +
 * 窄屏 2 × 2 读数）、01–04 四节（每节左仪器 300 × 132 固定比例示意 + 右公式行 F1–F11：
 * 编号 / 名称 / FORMULA·EXAMPLE 徽标 / 17px 表达式带 data-tex / TeX 源 / 说明 / 实例两栏对照 /
 * 读法键）、KaTeX 渲染与 Unicode 回退、三语 × 多档宽度与不溢出、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版页面。
 */

const COPY = {
  "zh": {
    "title": "天线理论",
    "subtitle": "近远场边界 · Q 与带宽 · 噪声温度与 G/T · 互耦",
    "kicker": "ANTENNAS / ANTENNA THEORY",
    "suffix": "ANTENNA THEORY",
    "count": "4 小节 · 11 公式 · 2 个实例",
    "intro": "只做速查：四个量各给一条公式与一句说明——在哪测（远场边界 r = 2D²/λ）、有多宽（BW ≈ f₀/Q）、多弱能收（G/T）、隔多远（d ≥ λ/2）。天线型式、匹配与馈线、天线建模、测量实验室分别属于 /antennas、/feedline、/antenna-modeling、/measurement-lab。",
    "readpathLabel": "读法索引",
    "readpathAria": "本页读法顺序",
    "readLabels": [
      "在哪测",
      "有多宽",
      "多弱能收",
      "隔多远"
    ],
    "benchTitle": "理论台 / THEORY BENCH",
    "benchFlag": "4 QUANTITIES",
    "benchLiteAria": "四个量速览",
    "benchNote": "示意：四种量的关系图，不是计算器或读数；公式与说明在 01–04。",
    "benchVals": [
      "r = 2D²/λ",
      "BW ≈ f₀/Q",
      "G/T",
      "d ≥ λ/2"
    ],
    "secTitles": [
      "01 近场 / 远场边界 / NEAR–FAR",
      "02 天线 Q 与带宽 / Q & BANDWIDTH",
      "03 噪声温度与 G/T / NOISE & G/T",
      "04 互耦 / MUTUAL COUPLING"
    ],
    "secMetas": [
      "3 条 · 含实例",
      "3 条 · 含实例",
      "3 条",
      "2 条"
    ],
    "instTitles": [
      "距离轴 / RANGE",
      "谐振峰 / RESONANCE",
      "噪声温度 / NOISE",
      "单元间距 / SPACING"
    ],
    "instFlags": [
      "2 BOUNDARIES",
      "SAME f₀",
      "T sys",
      "d ≥ λ/2"
    ],
    "instReads": [
      [
        [
          "近侧",
          "储能场占主导"
        ],
        [
          "远侧",
          "方向图 / 增益"
        ]
      ],
      [
        [
          "Q 越高",
          "谐振越尖锐"
        ],
        [
          "带宽",
          "与 Q 成反比"
        ]
      ],
      [
        [
          "天线",
          "冷空：几十 K"
        ],
        [
          "指向",
          "地面 / 热源：接近室温"
        ]
      ],
      [
        [
          "太近",
          "输入阻抗漂移 · 方向图畸变"
        ],
        [
          "起步",
          "间距 ≥ λ/2"
        ]
      ]
    ],
    "instNotes": [
      "示意：一条距离轴上的两条边界；轴的间距不代表真实比例，数值以公式为准。",
      "示意：同一个 f₀ 上的两条响应曲线，只表达「Q 越高越尖锐」；不是实测曲线或读数。",
      "示意：天线温度随指向在「几十 K」与「接近室温」之间移动，接收机噪声叠加在上面；不是读数。",
      "示意：两根天线与它们的间距；d ≥ λ/2 是起步间距，阵列的单元间距正是有意利用互耦来成形。"
    ],
    "instReadsAria": [
      "近场 / 远场边界要点",
      "天线 Q 与带宽要点",
      "噪声温度与 G/T要点",
      "互耦要点"
    ],
    "readKeys": [
      "天线越大、频率越高，远场越远",
      "场地测量要在这条线之外",
      "2m → 4 m · 20m → 40 m",
      "Q 越高，谐振越尖锐",
      "Q 翻倍则带宽减半 · 短于 λ/10 天然高 Q",
      "带宽只有几十 kHz",
      "290 K ≈ −174 dBm/Hz",
      "冷空几十 K · 地面接近室温",
      "弱信号看增益与噪声的比",
      "靠太近会互相「看得到」",
      "d ≥ λ/2"
    ],
    "cmp": {
      "F3": [
        [
          "2m 波段",
          "D ≈ λ · 天线约 2 米",
          "r ≈ 4 m"
        ],
        [
          "20m 波段",
          "λ = 20 m · 天线约 20 米",
          "r ≈ 40 m"
        ]
      ],
      "F6": [
        [
          "7 MHz 谐振",
          "Q ≈ 100",
          "BW ≈ 1%"
        ],
        [
          "小环天线",
          "换频段要重调",
          "几十 kHz"
        ]
      ]
    },
    "names": [
      "远场边界（夫琅禾费距离）",
      "电抗近场边界",
      "实例 · 2m 波段八木",
      "Q 的定义",
      "带宽与 Q",
      "实例 · 磁环小环",
      "噪声温度",
      "系统噪声温度",
      "品质因数 G/T",
      "互耦是什么",
      "工程惯例"
    ],
    "desc1": "D 为天线最大尺寸，λ 为波长。超过这个距离才谈得上方向图与增益；天线越大、频率越高，远场越远。"
  },
  "en": {
    "title": "Antenna theory",
    "subtitle": "Near/far field, Q and bandwidth, noise temperature and G/T, mutual coupling",
    "kicker": "ANTENNAS / ANTENNA THEORY",
    "suffix": "ANTENNA THEORY",
    "count": "4 sections · 11 formulas · 2 examples",
    "intro": "Quick reference only: one formula and one line for each of the four quantities — where to measure (far-field boundary r = 2D²/λ), how wide (BW ≈ f₀/Q), how weak a signal can be received (G/T) and how far apart (d ≥ λ/2). Antenna types, matching and feedlines, antenna modelling and the measurement lab live on /antennas, /feedline, /antenna-modeling and /measurement-lab.",
    "readpathLabel": "READ PATH",
    "readpathAria": "Reading order for this page",
    "readLabels": [
      "Where to measure",
      "How wide",
      "How weak",
      "How far apart"
    ],
    "benchTitle": "Theory bench / THEORY BENCH",
    "benchFlag": "4 QUANTITIES",
    "benchLiteAria": "Four quantities at a glance",
    "benchNote": "Schematic: relationships between the four quantities, not a calculator or readings; formulas and notes are in 01–04.",
    "benchVals": [
      "r = 2D²/λ",
      "BW ≈ f₀/Q",
      "G/T",
      "d ≥ λ/2"
    ],
    "secTitles": [
      "01 Near / far field boundary / NEAR–FAR",
      "02 Antenna Q and bandwidth / Q & BANDWIDTH",
      "03 Noise temperature and G/T / NOISE & G/T",
      "04 Mutual coupling / MUTUAL COUPLING"
    ],
    "secMetas": [
      "3 items · with example",
      "3 items · with example",
      "3 items",
      "2 items"
    ],
    "instTitles": [
      "Range axis / RANGE",
      "Resonance peak / RESONANCE",
      "Noise temperature / NOISE",
      "Element spacing / SPACING"
    ],
    "instFlags": [
      "2 BOUNDARIES",
      "SAME f₀",
      "T sys",
      "d ≥ λ/2"
    ],
    "instReads": [
      [
        [
          "Near side",
          "Stored field dominates"
        ],
        [
          "Far side",
          "Pattern / gain"
        ]
      ],
      [
        [
          "Higher Q",
          "Sharper resonance"
        ],
        [
          "Bandwidth",
          "Inversely proportional to Q"
        ]
      ],
      [
        [
          "Antenna",
          "Cold sky: tens of K"
        ],
        [
          "Aiming",
          "Ground / heat source: near room temperature"
        ]
      ],
      [
        [
          "Too close",
          "Input impedance drifts · pattern distorts"
        ],
        [
          "Starting point",
          "Spacing ≥ λ/2"
        ]
      ]
    ],
    "instNotes": [
      "Schematic: two boundaries on one distance axis; the gaps on the axis are not to scale — take the values from the formulas.",
      "Schematic: two response curves at the same f₀, showing only that higher Q is sharper; not measured curves or readings.",
      "Schematic: antenna temperature moves between tens of K and near room temperature with where you point, with receiver noise added on top; not readings.",
      "Schematic: two antennas and the spacing between them; d ≥ λ/2 is a starting spacing, and array element spacing deliberately uses mutual coupling for beam shaping."
    ],
    "instReadsAria": [
      "Near / far field boundary key points",
      "Antenna Q and bandwidth key points",
      "Noise temperature and G/T key points",
      "Mutual coupling key points"
    ],
    "readKeys": [
      "Bigger antennas and higher frequencies push the far field further out",
      "Field tests must stay outside this line",
      "2m → 4 m · 20m → 40 m",
      "Higher Q, sharper resonance",
      "Double Q halves the bandwidth · shorter than λ/10 means inherently high Q",
      "Bandwidth of only tens of kHz",
      "290 K ≈ −174 dBm/Hz",
      "Cold sky tens of K · ground near room temperature",
      "Weak signals depend on the gain-to-noise ratio",
      "Too close and they \"see\" each other",
      "d ≥ λ/2"
    ],
    "cmp": {
      "F3": [
        [
          "2 m band",
          "D ≈ λ · antenna ~2 m",
          "r ≈ 4 m"
        ],
        [
          "20 m band",
          "λ = 20 m · antenna ~20 m",
          "r ≈ 40 m"
        ]
      ],
      "F6": [
        [
          "7 MHz resonance",
          "Q ≈ 100",
          "BW ≈ 1%"
        ],
        [
          "Small loop",
          "Retuned when changing bands",
          "Tens of kHz"
        ]
      ]
    },
    "names": [
      "Far-field boundary (Fraunhofer distance)",
      "Reactive near-field boundary",
      "Example · 2 m Yagi",
      "Definition of Q",
      "Bandwidth vs Q",
      "Example · magnetic loop",
      "Noise temperature",
      "System noise temperature",
      "Figure of merit G/T",
      "What mutual coupling is",
      "Engineering rule of thumb"
    ],
    "desc1": "D is the largest antenna dimension and λ the wavelength. Beyond this distance the pattern and gain are meaningful; bigger antennas and higher frequencies push the far field further out."
  },
  "es": {
    "title": "Teoría de antenas",
    "subtitle": "Campo cercano/lejano, Q y ancho de banda, temperatura de ruido y G/T, acoplamiento mutuo",
    "kicker": "ANTENAS / TEORÍA DE ANTENAS",
    "suffix": "TEORÍA DE ANTENAS",
    "count": "4 secciones · 11 fórmulas · 2 ejemplos",
    "intro": "Solo consulta rápida: una fórmula y una frase para cada una de las cuatro magnitudes — dónde medir (límite de campo lejano r = 2D²/λ), cuánto ancho (BW ≈ f₀/Q), qué señal débil se recibe (G/T) y a qué distancia (d ≥ λ/2). Tipos de antena, adaptación y líneas, modelado de antenas y laboratorio de medida están en /antennas, /feedline, /antenna-modeling y /measurement-lab.",
    "readpathLabel": "RUTA DE LECTURA",
    "readpathAria": "Orden de lectura de la página",
    "readLabels": [
      "Dónde medir",
      "Cuánto ancho",
      "Qué señal débil",
      "A qué distancia"
    ],
    "benchTitle": "Banco teórico / THEORY BENCH",
    "benchFlag": "4 QUANTITIES",
    "benchLiteAria": "Las cuatro magnitudes de un vistazo",
    "benchNote": "Esquema: relaciones entre las cuatro magnitudes, no una calculadora ni lecturas; las fórmulas y notas están en 01–04.",
    "benchVals": [
      "r = 2D²/λ",
      "BW ≈ f₀/Q",
      "G/T",
      "d ≥ λ/2"
    ],
    "secTitles": [
      "01 Límite de campo cercano / lejano / NEAR–FAR",
      "02 Q de la antena y ancho de banda / Q & BANDWIDTH",
      "03 Temperatura de ruido y G/T / NOISE & G/T",
      "04 Acoplamiento mutuo / MUTUAL COUPLING"
    ],
    "secMetas": [
      "3 entradas · con ejemplo",
      "3 entradas · con ejemplo",
      "3 entradas",
      "2 entradas"
    ],
    "instTitles": [
      "Eje de distancia / RANGE",
      "Pico de resonancia / RESONANCE",
      "Temperatura de ruido / NOISE",
      "Separación entre elementos / SPACING"
    ],
    "instFlags": [
      "2 BOUNDARIES",
      "SAME f₀",
      "T sys",
      "d ≥ λ/2"
    ],
    "instReads": [
      [
        [
          "Lado cercano",
          "Domina el campo almacenado"
        ],
        [
          "Lado lejano",
          "Diagrama / ganancia"
        ]
      ],
      [
        [
          "Mayor Q",
          "Resonancia más aguda"
        ],
        [
          "Ancho de banda",
          "Inversamente proporcional a Q"
        ]
      ],
      [
        [
          "Antena",
          "Cielo frío: decenas de K"
        ],
        [
          "Apuntado",
          "Suelo / fuente de calor: cerca de temperatura ambiente"
        ]
      ],
      [
        [
          "Demasiado cerca",
          "Deriva la impedancia de entrada · se distorsiona el diagrama"
        ],
        [
          "Punto de partida",
          "Separación ≥ λ/2"
        ]
      ]
    ],
    "instNotes": [
      "Esquema: dos límites sobre un eje de distancia; las distancias del eje no están a escala: los valores salen de las fórmulas.",
      "Esquema: dos curvas de respuesta sobre el mismo f₀, solo muestran que a mayor Q más aguda es la resonancia; no son curvas medidas ni lecturas.",
      "Esquema: la temperatura de antena se mueve entre decenas de K y cerca de temperatura ambiente según el apuntado, con el ruido del receptor sumado encima; no son lecturas.",
      "Esquema: dos antenas y su separación; d ≥ λ/2 es una separación de partida y la separación entre elementos de una agrupación aprovecha a propósito el acoplamiento mutuo para dar forma al haz."
    ],
    "instReadsAria": [
      "Límite de campo cercano / lejano: puntos clave",
      "Q de la antena y ancho de banda: puntos clave",
      "Temperatura de ruido y G/T: puntos clave",
      "Acoplamiento mutuo: puntos clave"
    ],
    "readKeys": [
      "Antenas más grandes y frecuencias más altas alejan el campo lejano",
      "Las mediciones de campo deben quedar fuera de esta línea",
      "2m → 4 m · 20m → 40 m",
      "A mayor Q, resonancia más aguda",
      "Duplicar Q reduce a la mitad el ancho de banda · más corta que λ/10 implica Q alto por naturaleza",
      "Ancho de banda de solo decenas de kHz",
      "290 K ≈ −174 dBm/Hz",
      "Cielo frío decenas de K · suelo cerca de temperatura ambiente",
      "Las señales débiles dependen de la relación ganancia-ruido",
      "Demasiado cerca y se «ven» entre sí",
      "d ≥ λ/2"
    ],
    "cmp": {
      "F3": [
        [
          "Banda de 2 m",
          "D ≈ λ · antena ~2 m",
          "r ≈ 4 m"
        ],
        [
          "Banda de 20 m",
          "λ = 20 m · antena ~20 m",
          "r ≈ 40 m"
        ]
      ],
      "F6": [
        [
          "Resonancia en 7 MHz",
          "Q ≈ 100",
          "BW ≈ 1%"
        ],
        [
          "Lazo pequeño",
          "Reajustar al cambiar de banda",
          "Decenas de kHz"
        ]
      ]
    },
    "names": [
      "Límite de campo lejano (distancia de Fraunhofer)",
      "Límite del campo cercano reactivo",
      "Ejemplo · Yagi de 2 m",
      "Definición de Q",
      "Ancho de banda frente a Q",
      "Ejemplo · bucle magnético",
      "Temperatura de ruido",
      "Temperatura de ruido del sistema",
      "Figura de mérito G/T",
      "Qué es el acoplamiento mutuo",
      "Regla práctica"
    ],
    "desc1": "D es la mayor dimensión de la antena y λ la longitud de onda. Más allá de esta distancia el diagrama y la ganancia tienen sentido; antenas mayores y frecuencias más altas alejan el campo lejano."
  }
} as const;

type Locale = keyof typeof COPY;

const SECTIONS = [
  {
    key: "range",
    no: "01",
    tone: "accent",
    rows: ["F1", "F2", "F3"],
    kinds: ["FORMULA", "FORMULA", "EXAMPLE"],
  },
  {
    key: "q",
    no: "02",
    tone: "blue",
    rows: ["F4", "F5", "F6"],
    kinds: ["FORMULA", "FORMULA", "EXAMPLE"],
  },
  {
    key: "noise",
    no: "03",
    tone: "green",
    rows: ["F7", "F8", "F9"],
    kinds: ["FORMULA", "FORMULA", "FORMULA"],
  },
  {
    key: "coupling",
    no: "04",
    tone: "gold",
    rows: ["F10", "F11"],
    kinds: ["FORMULA", "FORMULA"],
  },
] as const;

const ROW_IDS = SECTIONS.flatMap((section) => [...section.rows]);
const ROW_KINDS = SECTIONS.flatMap((section) => [...section.kinds]);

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

async function openTheory(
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
  await page.goto("/antenna-theory");
  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  await expect(page.locator(".md-ath-page")).toBeVisible();
  await expect(page.locator(".md-ath-row").first()).toBeVisible();
  await expect(page.locator(".md-ath-count")).toHaveText(COPY[locale].count);
  await expect(page.locator(".md-ath-expr .katex").first()).toBeVisible({ timeout: 15_000 });
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-ath-row-name").first().textContent(), {
        message: `${locale} 公式名称译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const last = page.locator("#md-ath-sec-coupling .md-ath-row");
  await expect(last.first()).toBeVisible({ timeout: 10_000 });
  await last.first().scrollIntoViewIfNeeded();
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

test("现代风天线理论：页头理论台、四节仪器与 F1–F11 公式行", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTheory(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 导语 / 四步读法索引 / 理论台。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-ath-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-ath-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-ath-intro")).toHaveText(copy.intro);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readLabels[0]}`,
    `02${copy.readLabels[1]}`,
    `03${copy.readLabels[2]}`,
    `04${copy.readLabels[3]}`,
  ]);
  const headOrder = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const intro = box(".md-ath-intro");
    const readpath = box(".md-readpath");
    const side = box(".md-ath-head-side");
    const bench = box(".md-ath-bench");
    return {
      introBottom: Math.round(intro.bottom),
      readpathTop: Math.round(readpath.top),
      readpathBottom: Math.round(readpath.bottom),
      introRight: Math.round(intro.right),
      sideLeft: Math.round(side.left),
      sideTop: Math.round(side.top),
      sideW: Math.round(side.width),
      benchW: Math.round(bench.width),
    };
  });
  expect(headOrder.readpathTop, "导语排在读法索引之前").toBeGreaterThanOrEqual(
    headOrder.introBottom,
  );
  expect(headOrder.sideLeft, "桌面理论台在页头左列右侧").toBeGreaterThan(headOrder.introRight);
  expect(headOrder.sideW, "桌面右栏定宽 340px").toBe(340);
  expect(headOrder.benchW, "理论台铺满右栏").toBe(340);
  expect(headOrder.sideTop, "理论台与页头顶部对齐").toBeLessThan(headOrder.readpathBottom);

  // 理论台：四行（微字形 / 01–04 / 读法名 / 符号关系）+ 窄屏 2 × 2 读数 + 读图注。
  await expect(page.locator(".md-ath-bench-head span")).toHaveText([
    copy.benchTitle,
    copy.benchFlag,
  ]);
  await expect(page.locator(".md-ath-bench-row")).toHaveCount(4);
  const glyphShapes: string[][] = [
    ["md-ath-bench-axis", "md-ath-bench-mark"],
    ["md-ath-bench-line", "md-ath-bench-peak"],
    ["md-ath-bench-axis", "md-ath-bench-mark", "md-ath-bench-peak", "md-ath-bench-line"],
    ["md-ath-bench-mark", "md-ath-bench-axis", "md-ath-bench-line"],
  ];
  for (const [index, section] of SECTIONS.entries()) {
    const row = page.locator(".md-ath-bench-row").nth(index);
    await expect(row).toHaveAttribute("data-tone", section.tone);
    await expect(row.locator(".md-ath-bench-no")).toHaveText(section.no);
    await expect(row.locator(".md-ath-bench-name")).toHaveText(copy.readLabels[index]);
    await expect(row.locator(".md-ath-bench-val")).toHaveText(copy.benchVals[index]);
    const svg = row.locator(".md-ath-bench-svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveAttribute("viewBox", "0 0 40 24");
    for (const cls of glyphShapes[index]) {
      await expect(svg.locator(`.${cls}`)).toHaveCount(1);
    }
    await expect(row.locator(".md-ath-bench-no")).toHaveCSS(
      "color",
      await tokenColor(page, INK_TOKENS[section.tone]),
    );
    await expect(row.locator(".md-ath-bench-glyph")).toHaveCSS(
      "color",
      await tokenColor(page, TONE_TOKENS[section.tone]),
    );
  }
  await expect(page.locator(".md-ath-bench-lite")).toHaveAttribute("role", "group");
  await expect(page.locator(".md-ath-bench-lite")).toHaveAttribute(
    "aria-label",
    copy.benchLiteAria,
  );
  await expect(page.locator(".md-ath-bench-lite b")).toHaveText([...copy.readLabels]);
  await expect(page.locator(".md-ath-bench-lite i")).toHaveText([...copy.benchVals]);
  await expect(page.locator(".md-ath-bench-note")).toHaveText(copy.benchNote);

  // 01–04 四节：面板头 / 左仪器 / 右公式行。
  await expect(page.locator(".md-ath-sec")).toHaveCount(4);
  for (const [index, section] of SECTIONS.entries()) {
    const panel = page.locator(`#md-ath-sec-${section.key}`);
    await expect(panel).toHaveCount(1);
    await expect(panel.locator(".md-panel-head-title")).toHaveText(copy.secTitles[index]);
    await expect(panel.locator(".md-panel-head-title")).toHaveAttribute(
      "id",
      `md-ath-sec-${section.key}-title`,
    );
    await expect(panel).toHaveAttribute("aria-labelledby", `md-ath-sec-${section.key}-title`);
    await expect(panel.locator(".md-panel-head-meta")).toHaveText(copy.secMetas[index]);
    await expect(panel.locator(".md-ath-body")).toHaveAttribute("data-tone", section.tone);

    const inst = panel.locator(".md-ath-inst");
    await expect(inst.locator(".md-ath-inst-head span")).toHaveText([
      copy.instTitles[index],
      copy.instFlags[index],
    ]);
    const svg = inst.locator(".md-ath-inst-svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveAttribute("viewBox", "0 0 300 132");
    await expect(inst.locator(".md-ath-inst-read")).toHaveAttribute("role", "list");
    await expect(inst.locator(".md-ath-inst-read")).toHaveAttribute(
      "aria-label",
      copy.instReadsAria[index],
    );
    await expect(inst.locator(".md-ath-inst-read [role='listitem'] i")).toHaveText(
      copy.instReads[index].map((pair) => pair[0]),
    );
    await expect(inst.locator(".md-ath-inst-read [role='listitem'] b")).toHaveText(
      copy.instReads[index].map((pair) => pair[1]),
    );
    await expect(inst.locator(".md-ath-inst-note")).toHaveText(copy.instNotes[index]);

    const rows = panel.locator(".md-ath-row");
    await expect(rows).toHaveCount(section.rows.length);
    for (const [rowIndex, id] of section.rows.entries()) {
      const row = page.locator(`.md-ath-row[data-id="${id}"]`);
      await expect(row).toHaveCount(1);
      await expect(row).toHaveAttribute("data-kind", section.kinds[rowIndex] === "EXAMPLE" ? "example" : "formula");
      await expect(row.locator(".md-ath-row-no")).toHaveText(id);
      await expect(row.locator(".md-ath-row-name")).toHaveText(copy.names[index * 3 + rowIndex]);
      await expect(row.locator(".md-ath-row-kind")).toHaveText(section.kinds[rowIndex]);
      await expect(row.locator(".md-ath-row-read")).toHaveText(copy.readKeys[index * 3 + rowIndex]);
      const expr = row.locator(".md-ath-expr");
      await expect(expr).toHaveAttribute("data-tex", /\S/);
      const tex = row.locator(".md-ath-tex");
      await expect(tex).toHaveAttribute("aria-hidden", "true");
      const texText = await tex.textContent();
      expect(texText ?? "", `${id} TeX 源与 data-tex 一致`).toBe(
        await expr.getAttribute("data-tex"),
      );
      expect((await row.locator("p").textContent())?.trim().length ?? 0, `${id} 说明`).toBeGreaterThan(0);
      await expect(row.locator(".md-ath-row-no")).toHaveCSS(
        "color",
        await tokenColor(page, INK_TOKENS[section.tone]),
      );
    }
  }
  await expect(page.locator(".md-ath-row p").first()).toHaveText(copy.desc1);

  // 实例两栏对照：只有 F3、F6 有。
  await expect(page.locator(".md-ath-cmp")).toHaveCount(2);
  for (const id of ["F3", "F6"] as const) {
    const cmp = page.locator(`.md-ath-row[data-id="${id}"] .md-ath-cmp`);
    await expect(cmp.locator(".md-ath-cmp-item")).toHaveCount(2);
    for (const [cellIndex, cell] of copy.cmp[id].entries()) {
      const item = cmp.locator(".md-ath-cmp-item").nth(cellIndex);
      await expect(item.locator("b")).toHaveText(cell[0]);
      await expect(item.locator("i")).toHaveText(cell[1]);
      await expect(item.locator("em")).toHaveText(cell[2]);
    }
  }
  await expect(page.locator('.md-ath-row[data-id="F1"] .md-ath-cmp')).toHaveCount(0);
  await expect(page.locator('.md-ath-row[data-id="F5"] .md-ath-cmp')).toHaveCount(0);

  // KaTeX：11 条表达式全部渲染，TeX 源小字与 data-tex 并置。
  await expect(page.locator(".md-ath-expr .katex")).toHaveCount(11);
  await expect(page.locator(".md-ath-expr[data-tex*='2D']")).toHaveCount(1);
  await expect(page.locator(".md-ath-tex")).toHaveCount(11);

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-ath-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "页尾",
    "STATIC",
    "SIG ·",
    "KATEX",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "路由外壳",
    "不写 URL",
    "外壳追加",
    "全量上页",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-ath-page")).not.toContainText("{}");
  await expect(page.locator(".md-ath-page")).not.toContainText("undefined");
  await expect(page.locator(".md-ath-page h1")).toHaveCount(1);
  await expect(page.locator(".md-ath-page h2")).toHaveCount(4);
  await expect(page.locator(".md-ath-row-name")).toHaveCount(11);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线理论：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheory(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-ath-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-ath-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-ath-intro")).toHaveText(copy.intro);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readLabels[0]}`,
      `02${copy.readLabels[1]}`,
      `03${copy.readLabels[2]}`,
      `04${copy.readLabels[3]}`,
    ]);
    await expect(page.locator(".md-ath-bench-head span")).toHaveText([
      copy.benchTitle,
      copy.benchFlag,
    ]);
    await expect(page.locator(".md-ath-bench-name")).toHaveText([...copy.readLabels]);
    await expect(page.locator(".md-ath-bench-val")).toHaveText([...copy.benchVals]);
    await expect(page.locator(".md-ath-bench-lite b")).toHaveText([...copy.readLabels]);
    await expect(page.locator(".md-ath-bench-lite i")).toHaveText([...copy.benchVals]);
    await expect(page.locator(".md-ath-bench-note")).toHaveText(copy.benchNote);
    await expect(page.locator(".md-ath-sec .md-panel-head-title")).toHaveText([...copy.secTitles]);
    await expect(page.locator(".md-ath-sec .md-panel-head-meta")).toHaveText([...copy.secMetas]);
    await expect(page.locator(".md-ath-inst-head span:nth-child(1)")).toHaveText([
      ...copy.instTitles,
    ]);
    await expect(page.locator(".md-ath-inst-head span:nth-child(2)")).toHaveText([
      ...copy.instFlags,
    ]);
    await expect(page.locator(".md-ath-inst-read [role='listitem'] i")).toHaveText(
      copy.instReads.flat().map((pair) => pair[0]),
    );
    await expect(page.locator(".md-ath-inst-read [role='listitem'] b")).toHaveText(
      copy.instReads.flat().map((pair) => pair[1]),
    );
    await expect(page.locator(".md-ath-inst-note")).toHaveText([...copy.instNotes]);
    await expect(page.locator(".md-ath-row")).toHaveCount(11);
    await expect(page.locator(".md-ath-row-name")).toHaveText([...copy.names]);
    await expect(page.locator(".md-ath-row-kind")).toHaveText([...ROW_KINDS]);
    await expect(page.locator(".md-ath-row-read")).toHaveText([...copy.readKeys]);
    await expect(page.locator(".md-ath-row-no")).toHaveText([...ROW_IDS]);
    await expect(page.locator(".md-ath-expr .katex")).toHaveCount(11);
    for (const id of ["F3", "F6"] as const) {
      const cmp = page.locator(`.md-ath-row[data-id="${id}"] .md-ath-cmp`);
      await expect(cmp.locator(".md-ath-cmp-item b")).toHaveText([
        copy.cmp[id][0][0],
        copy.cmp[id][1][0],
      ]);
      await expect(cmp.locator(".md-ath-cmp-item i")).toHaveText([
        copy.cmp[id][0][1],
        copy.cmp[id][1][1],
      ]);
      await expect(cmp.locator(".md-ath-cmp-item em")).toHaveText([
        copy.cmp[id][0][2],
        copy.cmp[id][1][2],
      ]);
    }

    if (locale !== "zh") {
      const text = await page.locator(".md-ath-page").innerText();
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
        const leafLabels = Array.from(
          document.querySelectorAll(
            ".md-ath-intro, .md-ath-bench-name, .md-ath-bench-note, .md-ath-bench-lite b, .md-readpath > [role='listitem'], .md-panel-head-title, .md-panel-head-meta, .md-ath-inst-head span:first-child, .md-ath-inst-read i, .md-ath-inst-read b, .md-ath-inst-note, .md-ath-row-name, .md-ath-row-read, .md-ath-row p, .md-ath-cmp-item b, .md-ath-cmp-item i",
          ),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-ath-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const intro = q(".md-ath-intro").getBoundingClientRect();
        const readpath = q(".md-readpath").getBoundingClientRect();
        const body = q(".md-ath-body");
        const bodyRect = body.getBoundingClientRect();
        const instRect = q(".md-ath-inst").getBoundingClientRect();
        const svg = q(".md-ath-inst-svg") as unknown as SVGGraphicsElement;
        const svgRect = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM();
        const panel = q("#md-ath-sec-range");
        const panelRect = panel.getBoundingClientRect();
        const innerLeft = panelRect.left + 1;
        const innerRight = panelRect.right - 1;
        const innerBottom = panelRect.bottom - 1;
        const rowsRect = q("#md-ath-sec-range .md-ath-rows").getBoundingClientRect();
        const example = q('#md-ath-sec-range .md-ath-row[data-kind="example"]');
        const exampleRect = example.getBoundingClientRect();
        const exampleStyle = getComputedStyle(example);
        const lastRow = q("#md-ath-sec-range .md-ath-row:last-child");
        const lastRowRect = lastRow.getBoundingClientRect();
        const lastRowStyle = getComputedStyle(lastRow);
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          rowsRightGap: Math.round(innerRight - rowsRect.right),
          rowsLeftGap: Math.round(rowsRect.left - innerLeft),
          exampleRightGap: Math.round(innerRight - exampleRect.right),
          exampleLeftGap: Math.round(exampleRect.left - innerLeft),
          exampleBottomGap: Math.round(innerBottom - exampleRect.bottom),
          examplePadRight: parseFloat(exampleStyle.paddingRight),
          examplePadBottom: parseFloat(exampleStyle.paddingBottom),
          lastBorderBottom: lastRowStyle.borderBottomWidth,
          lastPadBottom: parseFloat(lastRowStyle.paddingBottom),
          lastRowBottomGap: Math.round(innerBottom - lastRowRect.bottom),
          instLeftGap: Math.round(q("#md-ath-sec-range .md-ath-inst").getBoundingClientRect().left - innerLeft),
          instRightGap: Math.round(innerRight - q("#md-ath-sec-range .md-ath-inst").getBoundingClientRect().right),
          titleSize: cs(".md-ath-page .md-article-title").fontSize,
          panelTitleBefore: getComputedStyle(
            q("#md-ath-sec-q .md-panel-head-title"),
            "::before",
          ).content,
          bodyCols: cols(".md-ath-body"),
          rowCols: cols(".md-ath-row"),
          cmpCols: cols(".md-ath-cmp"),
          benchRows: cs(".md-ath-bench-rows").display,
          benchLite: cs(".md-ath-bench-lite").display,
          liteCols: cs(".md-ath-bench-lite").display === "grid" ? cols(".md-ath-bench-lite") : 0,
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cs(".md-readpath").display === "grid" ? cols(".md-readpath") : 0,
          readpathLabel: cs(".md-readpath-label").display,
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          headSideLeft: Math.round(headSide.left),
          introRight: Math.round(intro.right),
          readpathBottom: Math.round(readpath.bottom),
          bodyW: bodyRect.width,
          instW: instRect.width,
          svgViewBox: svg.getAttribute("viewBox") ?? "",
          svgW: svgRect.width,
          svgH: svgRect.height,
          svgScaleX: ctm ? Math.hypot(ctm.a, ctm.b) : 1,
          svgScaleY: ctm ? Math.hypot(ctm.c, ctm.d) : 1,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.panelTitleBefore, `${tag} 面板标题不应再自动加序号`).toBe("none");
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.bodyCols, `${tag} 分节栏数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.rowCols, `${tag} 公式行列数`).toBe(width >= 640 ? 3 : 2);
      expect(layout.cmpCols, `${tag} 实例两栏`).toBe(width >= 640 ? 2 : 1);
      expect(layout.benchRows, `${tag} 理论台四行`).toBe(width >= 720 ? "flex" : "none");
      expect(layout.benchLite, `${tag} 理论台窄屏读数`).toBe(width >= 720 ? "none" : "grid");
      if (width < 720) {
        expect(layout.liteCols, `${tag} 窄屏 2 × 2`).toBe(2);
      }
      // 背景块贴边判据：公式行分隔线与实例底色贴到面板内沿（文字仍留 14px）；
      // 单列时左侧分隔线也贴边，实例行左轨带自身 border 保持 14px；末行去底线、14px 贴底。
      expect(layout.rowsRightGap, `${tag} 公式行右侧贴边`).toBe(0);
      expect(layout.exampleRightGap, `${tag} 实例底色右侧贴边`).toBe(0);
      expect(layout.examplePadRight, `${tag} 实例底色右内距`).toBe(14);
      expect(layout.lastBorderBottom, `${tag} 末行不叠底线`).toBe("0px");
      expect(layout.lastPadBottom, `${tag} 末行 14px 贴底`).toBe(14);
      expect(layout.instLeftGap, `${tag} 仪器卡左内距 14px`).toBe(14);
      if (width >= 1024) {
        expect(layout.rowsLeftGap, `${tag} 桌面左栏由仪器隔开`).toBeGreaterThan(300);
        expect(layout.exampleBottomGap, `${tag} 实例行贴到面板底内沿`).toBe(0);
        expect(layout.lastRowBottomGap, `${tag} 末行贴底`).toBe(0);
      } else {
        expect(layout.rowsLeftGap, `${tag} 单列分隔线左侧贴边`).toBe(0);
        expect(layout.exampleLeftGap, `${tag} 实例行左轨保持 14px`).toBe(14);
        expect(layout.instRightGap, `${tag} 单列仪器卡右内距 14px`).toBe(14);
        expect(layout.exampleBottomGap, `${tag} 单列实例行贴到面板底内沿`).toBe(0);
        expect(layout.lastRowBottomGap, `${tag} 单列末行贴底`).toBe(0);
      }
      expect(layout.readpathDisplay, `${tag} 读法索引排法`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引两列`).toBe(2);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      // 仪器 SVG：固定比例小图，盒宽 ≤ 300px、高度 ≤ 132px、横纵缩放一致（不拉伸）。
      expect(layout.svgViewBox, `${tag} 仪器 viewBox`).toBe("0 0 300 132");
      expect(layout.svgW, `${tag} 仪器宽`).toBeLessThanOrEqual(300.5);
      expect(layout.svgH, `${tag} 仪器高`).toBeLessThanOrEqual(132.5);
      expect(Math.abs(layout.svgScaleX - layout.svgScaleY), `${tag} 仪器不拉伸`).toBeLessThan(
        0.02,
      );
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 桌面右栏定宽`).toBe(340);
        expect(layout.headSideLeft, `${tag} 桌面理论台在左列右侧`).toBeGreaterThan(
          layout.introRight,
        );
        expect(layout.instW, `${tag} 桌面仪器列 300px`).toBeCloseTo(300, 0);
      } else {
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 理论台排在导语 / 读法之后`).toBeGreaterThanOrEqual(
          layout.readpathBottom,
        );
        expect(layout.instW, `${tag} 仪器卡左右各留 14px`).toBeCloseTo(layout.bodyW - 28, 0);
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线理论：首帧挂页头 / 01，02–04 分批挂载且占位不高于实高", async ({ page }) => {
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
      ".md-ath-page .md-page-head",
      "#md-ath-sec-range .md-ath-row",
      "#md-ath-sec-q .md-ath-row",
      "#md-ath-sec-noise .md-ath-row",
      "#md-ath-sec-coupling .md-ath-row",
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
            root.querySelectorAll<HTMLElement>(".md-ath-page > [aria-hidden='true']"),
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
      link.href = "/antenna-theory";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头与 01–04 都应挂载").not.toContain(0);
  expect(batches[1], "01 应与页头同步出现").toBe(batches[0]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `0${index} 不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([464, 368, 320]);
  // 占位取三语全宽度最低实高下限：29rem = 464 ≤ 481、23rem = 368 ≤ 387、20rem = 320 ≤ 327。
  await expect(page.locator("#md-ath-sec-coupling .md-ath-row").first()).toBeVisible({
    timeout: 10_000,
  });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  const ids = ["md-ath-sec-q", "md-ath-sec-noise", "md-ath-sec-coupling"];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(
      (list) => list.map((id) => document.getElementById(id)!.offsetHeight),
      ids,
    );
    for (const [index, height] of heights.entries()) {
      expect(height, `@ ${width} ${ids[index]} 挂载后不应收缩`).toBeGreaterThanOrEqual(
        placeholders[index]!,
      );
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线理论：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openTheory(page, { theme, locale });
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

test("像素风天线理论：保留旧版页头、4 段公式卡与 KaTeX 回退", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-theory");
  await expect(page.locator(".md-ath-page")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "天线理论" })).toBeVisible();
  await expect(page.locator(".katex").first()).toBeVisible();
  await expect(page.locator('[data-tex*="2D"]').first()).toBeVisible();
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("近场 / 远场边界");
  expect(mainText).toContain("远场边界（夫琅禾费距离）");
  expect(mainText).toContain(
    "D 为天线最大尺寸，λ 为波长。超过这个距离才谈得上方向图与增益；天线越大、频率越高，远场越远。",
  );
  expect(mainText).toContain("互耦");
  expect(mainText).toContain("工程惯例");
});
