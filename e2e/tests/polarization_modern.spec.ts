import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线极化（`/polarization`，S9 极化对表台 POLARIZATION ALIGNMENT BENCH）。
 *
 * 覆盖：页头派生计数与 340px 波前平面仪（`<720` 换成 2 × 2 四形态速览；`<1024` 铺满整宽
 * 并按自身宽度重绘、高度封顶 180px）/ 01 四类极化四张极化板（编号、英文、波前字形、
 * 原文、读法键）/ 02 极化匹配（正交对表 + 四行要点）/ 03 判断四问（四张检查卡）；
 * 三语 × 13 档宽度版式与溢出、图示比例与画布、深浅色 axe 扫描；像素风保留旧版两段列表。
 */

const COPY = {
  "zh": {
    "title": "天线极化",
    "kicker": "ANTENNAS / POLARIZATION",
    "suffix": "POLARIZATION",
    "count": "4 类型 · 4 条要点 · 12 段文字",
    "subtitle": "水平 · 垂直 · 圆极化",
    "scope": "只做速查：电场方向怎样分出 4 种极化、收发极化对不上会怎样，以及 4 条选择与匹配要点。天线型式、匹配与馈线、天线阵列分别属于 /antennas、/feedline、/antenna-array。",
    "readpath": {
      "label": "读法索引",
      "aria": "本页判断四问索引",
      "items": [
        "Q1极化一致",
        "Q2频段",
        "Q3旋向",
        "Q4台型"
      ]
    },
    "wave": {
      "title": "波前平面 / WAVEFRONT",
      "flag": "4 形态",
      "legendAria": "四类极化",
      "legend": ["水平", "垂直", "圆", "椭圆"],
      "note": "示意：只看电场在波前平面上的轨迹，不是场强或轴比读数。",
      "liteAria": "四类极化速览",
      "lite": [
        "水平与地面平行",
        "垂直垂直地面",
        "圆RHCP / LHCP",
        "椭圆介于两者之间"
      ]
    },
    "types": {
      "title": "01 四类极化 / TYPES",
      "meta": "4 类极化",
      "foot": "卡面字形只画电场在波前平面上的轨迹，不代表场强、轴比或增益。",
      "ens": ["HORIZONTAL", "VERTICAL", "CIRCULAR", "ELLIPTICAL"],
      "names": ["水平极化", "垂直极化", "圆极化", "椭圆极化"],
      "descs": [
        "电场方向与地面平行，HF 偶极、八木常用。",
        "电场方向垂直地面，车载天线、手持机常用。",
        "电场矢量旋转，用于卫星通信（RHCP / LHCP）。",
        "介于线极化与圆极化之间的一般情况。"
      ],
      "readLabels": ["电场", "电场", "旋向", "位置"],
      "reads": ["与地面平行", "垂直地面", "RHCP / LHCP", "介于线极化与圆极化之间"]
    },
    "align": {
      "title": "02 极化匹配 / ALIGNMENT",
      "meta": "4 条",
      "head": "对表 / ALIGNMENT",
      "flag": "ORTHOGONAL",
      "k": "正交 · 线极化",
      "fail": "理论上完全失配",
      "keepK": "实际 · 去极化",
      "keep": "20dB 以上隔离",
      "note": "示意：两种线极化的电场方向互相垂直。20dB 以上隔离见第 1 条要点。",
      "tags": ["失配", "频段", "卫星", "移动台"],
      "keys": ["20dB 以上", "HF 较小 · VHF/UHF 显著", "RHCP / LHCP", "垂直 × 水平"],
      "texts": [
        "收发极化不一致会产生极化损耗：正交线极化理论上完全失配，实际因去极化通常仍有 20dB 以上隔离。",
        "HF 天波经电离层旋转，极化影响较小；VHF / UHF 视距影响显著。",
        "卫星通信多用圆极化，需注意左右旋（RHCP / LHCP）匹配。",
        "移动台多为垂直极化，与基地水平极化天线通联会有损耗。"
      ],
      "foot": "第 1 条同时给出「理论完全失配」与「实际 20dB 以上隔离」两个口径，对表仪只画前者，后者以正文为准。"
    },
    "chain": {
      "title": "03 判断四问 / FIELD CHECK",
      "meta": "4 问",
      "ens": ["POLARITY", "BAND", "SENSE", "STATION"],
      "titles": [
        "收发是否同极化？",
        "工作在 HF 还是 VHF / UHF？",
        "卫星链路用哪种旋向？",
        "一端是移动台吗？"
      ],
      "judges": ["不一致", "HF 天波 / 视距", "圆极化", "垂直 × 水平"],
      "reads": ["极化损耗", "影响较小 / 显著", "RHCP / LHCP 需匹配", "通联会有损耗"],
      "details": [
        "正交线极化理论上完全失配，实际通常仍有 20dB 以上隔离。",
        "HF 天波经电离层旋转；VHF / UHF 视距影响显著。",
        "卫星通信多用圆极化，需注意左右旋匹配。",
        "移动台多为垂直极化，与基地水平极化天线通联会有损耗。"
      ],
      "foot": "四问按「极化一致 → 频段 → 旋向 → 台型」排列，完整说明见 02 极化匹配。"
    }
  },
  "en": {
    "title": "Polarization",
    "kicker": "ANTENNAS / POLARIZATION",
    "suffix": "POLARIZATION",
    "count": "4 types · 4 tips · 12 text blocks",
    "subtitle": "Horizontal · vertical · circular polarisation",
    "scope": "Quick reference: how the field direction yields 4 polarisations, what happens when transmit and receive polarisation do not match, and 4 selection and matching points. Antenna types, feedline and antenna arrays live at /antennas, /feedline and /antenna-array.",
    "readpath": {
      "label": "READ PATH",
      "aria": "Index of the four check questions",
      "items": [
        "Q1Polarisation match",
        "Q2Band",
        "Q3Sense",
        "Q4Station type"
      ]
    },
    "wave": {
      "title": "WAVEFRONT",
      "flag": "4 forms",
      "legendAria": "Four polarisations",
      "legend": ["Horizontal", "Vertical", "Circular", "Elliptical"],
      "note": "Illustration: traces of the electric field on the wavefront plane only — not a field-strength or axial-ratio reading.",
      "liteAria": "Polarisation quick view",
      "lite": [
        "HorizontalParallel to ground",
        "VerticalPerpendicular to ground",
        "CircularRHCP / LHCP",
        "EllipticalBetween linear and circular"
      ]
    },
    "types": {
      "title": "01 FOUR TYPES",
      "meta": "4 polarisation types",
      "foot": "The card glyphs only show the field trace on the wavefront plane; they are not field strength, axial ratio or gain.",
      "ens": ["HORIZONTAL", "VERTICAL", "CIRCULAR", "ELLIPTICAL"],
      "names": [
        "Horizontal polarisation",
        "Vertical polarisation",
        "Circular polarisation",
        "Elliptical polarisation"
      ],
      "descs": [
        "The electric field is parallel to the ground; common for HF dipoles and Yagis.",
        "The electric field is perpendicular to the ground; common for mobile antennas and handhelds.",
        "The electric field vector rotates; used for satellite communication (RHCP / LHCP).",
        "The general case between linear and circular polarisation."
      ],
      "readLabels": ["Field", "Field", "Sense", "Position"],
      "reads": [
        "Parallel to ground",
        "Perpendicular to ground",
        "RHCP / LHCP",
        "Between linear and circular"
      ]
    },
    "align": {
      "title": "02 POLARISATION MATCHING",
      "meta": "4 items",
      "head": "ALIGNMENT",
      "flag": "ORTHOGONAL",
      "k": "Orthogonal · linear",
      "fail": "Theoretically a complete mismatch",
      "keepK": "In practice · depolarisation",
      "keep": "20 dB or more isolation",
      "note": "The diagram shows two linearly polarised fields at right angles. See point 1 for isolation of 20 dB or more.",
      "tags": ["Mismatch", "Band", "Satellite", "Mobile station"],
      "keys": ["20 dB or more", "HF less · VHF/UHF more", "RHCP / LHCP", "Vertical × horizontal"],
      "texts": [
        "Mismatched polarisation causes polarisation loss: orthogonal linear polarisations are theoretically a complete mismatch, though in practice depolarisation usually leaves 20 dB or more of isolation.",
        "HF sky waves are rotated by the ionosphere, so polarisation matters less; on VHF / UHF line of sight it matters a great deal.",
        "Satellite communication mostly uses circular polarisation, so mind the sense (RHCP / LHCP).",
        "Mobile stations are usually vertically polarised, so working a horizontal base antenna involves loss."
      ],
      "foot": "Point 1 gives both the theoretical complete mismatch and the practical 20 dB+ isolation; the alignment figure draws only the former, while the latter follows the text."
    },
    "chain": {
      "title": "03 FIELD CHECK",
      "meta": "4 questions",
      "ens": ["POLARITY", "BAND", "SENSE", "STATION"],
      "titles": [
        "Do transmit and receive match?",
        "Is it HF or VHF / UHF?",
        "Which sense does the satellite link use?",
        "Is one end a mobile station?"
      ],
      "judges": ["Mismatch", "HF sky wave / line of sight", "Circular polarisation", "Vertical × horizontal"],
      "reads": [
        "Polarisation loss",
        "Less / significant effect",
        "Match RHCP / LHCP",
        "The contact loses signal"
      ],
      "details": [
        "Orthogonal linear polarisations are theoretically a complete mismatch, though in practice 20 dB or more isolation usually remains.",
        "HF sky waves are rotated by the ionosphere; VHF / UHF line of sight is strongly affected.",
        "Satellite communication mostly uses circular polarisation; mind the sense match.",
        "Mobile stations are usually vertically polarised, so working a horizontal base antenna involves loss."
      ],
      "foot": "The four questions run match → band → sense → station type; full statements are in 02 Polarisation matching."
    }
  },
  "es": {
    "title": "Polarización",
    "kicker": "ANTENAS / POLARIZACIÓN",
    "suffix": "POLARIZACIÓN",
    "count": "4 tipos · 4 consejos · 12 bloques de texto",
    "subtitle": "Horizontal · vertical · polarización circular",
    "scope": "Consulta rápida: cómo la dirección del campo da 4 polarizaciones, qué ocurre cuando la polarización de emisor y receptor no coincide y 4 puntos de selección y ajuste. Los tipos de antena, la línea de alimentación y los arreglos de antena están en /antennas, /feedline y /antenna-array.",
    "readpath": {
      "label": "RUTA DE LECTURA",
      "aria": "Índice de las cuatro preguntas de comprobación",
      "items": [
        "Q1Coincidencia de polarización",
        "Q2Banda",
        "Q3Sentido",
        "Q4Tipo de estación"
      ]
    },
    "wave": {
      "title": "FRENTE DE ONDA",
      "flag": "4 formas",
      "legendAria": "Cuatro polarizaciones",
      "legend": ["Horizontal", "Vertical", "Circular", "Elíptica"],
      "note": "Esquema: solo la trayectoria del campo eléctrico en el plano de onda; no es una lectura de intensidad de campo ni de relación axial.",
      "liteAria": "Vista rápida de polarizaciones",
      "lite": [
        "HorizontalParalela al suelo",
        "VerticalPerpendicular al suelo",
        "CircularRHCP / LHCP",
        "ElípticaEntre lineal y circular"
      ]
    },
    "types": {
      "title": "01 CUATRO TIPOS / TYPES",
      "meta": "4 tipos de polarización",
      "foot": "Los glifos de las tarjetas solo muestran la traza del campo en el plano de onda; no son intensidad de campo, relación axial ni ganancia.",
      "ens": ["HORIZONTAL", "VERTICAL", "CIRCULAR", "ELÍPTICA"],
      "names": [
        "Polarización horizontal",
        "Polarización vertical",
        "Polarización circular",
        "Polarización elíptica"
      ],
      "descs": [
        "El campo eléctrico es paralelo al suelo; habitual en dipolos y Yagis de HF.",
        "El campo eléctrico es perpendicular al suelo; habitual en antenas de vehículo y portátiles.",
        "El vector del campo eléctrico gira; se usa en comunicaciones por satélite (RHCP / LHCP).",
        "El caso general entre la polarización lineal y la circular."
      ],
      "readLabels": ["Campo", "Campo", "Sentido", "Posición"],
      "reads": [
        "Paralela al suelo",
        "Perpendicular al suelo",
        "RHCP / LHCP",
        "Entre lineal y circular"
      ]
    },
    "align": {
      "title": "02 AJUSTE DE POLARIZACIÓN / ALIGNMENT",
      "meta": "4 entradas",
      "head": "ALINEACIÓN",
      "flag": "ORTOGONAL",
      "k": "Ortogonal · lineal",
      "fail": "En teoría, desajuste total",
      "keepK": "En la práctica · despolarización",
      "keep": "20 dB o más de aislamiento",
      "note": "El esquema muestra dos campos de polarización lineal perpendiculares entre sí. Para un aislamiento de 20 dB o más, consulta el punto 1.",
      "tags": ["Desajuste", "Banda", "Satélite", "Estación móvil"],
      "keys": ["20 dB o más", "HF menos · VHF/UHF mucho", "RHCP / LHCP", "Vertical × horizontal"],
      "texts": [
        "La polarización distinta entre emisor y receptor causa pérdida: las lineales ortogonales son en teoría un desajuste total, aunque en la práctica la despolarización suele dejar 20 dB o más de aislamiento.",
        "Las ondas ionosféricas de HF giran en la ionosfera, así que la polarización influye menos; en VHF / UHF en línea de visión influye mucho.",
        "Las comunicaciones por satélite usan sobre todo polarización circular: cuide el sentido (RHCP / LHCP).",
        "Las estaciones móviles suelen ser de polarización vertical, por lo que contactar con una antena de base horizontal supone pérdida."
      ],
      "foot": "El punto 1 da dos lecturas: el desajuste total teórico y el aislamiento real de 20 dB o más; la figura de alineación solo dibuja la primera y la segunda se lee en el texto."
    },
    "chain": {
      "title": "03 COMPROBACIÓN / FIELD CHECK",
      "meta": "4 preguntas",
      "ens": ["POLARIDAD", "BANDA", "SENTIDO", "ESTACIÓN"],
      "titles": [
        "¿Emisor y receptor comparten polarización?",
        "¿Se trabaja en HF o en VHF / UHF?",
        "¿Qué sentido usa el enlace satelital?",
        "¿Un extremo es una estación móvil?"
      ],
      "judges": ["No coincide", "Onda ionosférica HF / línea de visión", "Polarización circular", "Vertical × horizontal"],
      "reads": [
        "Pérdida por polarización",
        "Influye menos / mucho",
        "RHCP / LHCP deben coincidir",
        "El contacto tendrá pérdida"
      ],
      "details": [
        "Las lineales ortogonales son en teoría un desajuste total, aunque en la práctica suele quedar un aislamiento de 20 dB o más.",
        "Las ondas ionosféricas de HF giran en la ionosfera; en VHF / UHF en línea de visión influye mucho.",
        "Las comunicaciones por satélite usan sobre todo polarización circular: cuide que coincida el sentido.",
        "Las estaciones móviles suelen ser de polarización vertical, por lo que contactar con una antena de base horizontal supone pérdida."
      ],
      "foot": "Las cuatro preguntas siguen coincidencia → banda → sentido → tipo de estación; el texto completo está en 02 Ajuste de polarización."
    }
  }
} as const;

type Locale = keyof typeof COPY;

const TYPE_KINDS = ["horizontal", "vertical", "circular", "elliptical"];
const TYPE_TONES = ["accent", "blue", "green", "gold"];
const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];

async function openPolarizationPage(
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
  await page.goto("/polarization");
  await expect(page.locator(".md-pol-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  expect(await page.locator("html").evaluate((el) => el.classList.contains("dark"))).toBe(theme === "dark");
  await expect(page.locator(".md-pol-type").first()).toBeVisible();
  await expect(page.locator(".md-pol-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(
        () => page.locator(".md-pol-type h3").first().textContent(),
        { message: `${locale} 极化译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-pol-align", "#md-pol-chain"]) {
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

async function expectReadPath(page: Page, locale: Locale) {
  const { readpath } = COPY[locale];
  const path = page.locator(".md-readpath");
  await expect(path).toHaveAttribute("aria-label", readpath.aria);
  await expect(path.locator(".md-readpath-label")).toHaveText(readpath.label);
  await expect(path.locator("[role='listitem']")).toHaveText([...readpath.items]);
  await expect(page.locator(".md-domain-tag")).toHaveText(["RHCP / LHCP"]);
}

test("现代风天线极化：页头波前仪、四类极化、极化匹配与判断四问", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPolarizationPage(page);
  const copy = COPY.zh;

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: copy.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-pol-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-pol-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-pol-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  const scope = page.locator(".md-pol-scope");
  await expect(scope).toHaveText(copy.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "POLARIZATION_TYPES", "派生", "静态"]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 四问读法索引：只作顺序带，不可点。
  await expectReadPath(page, "zh");
  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAccessibleName(copy.readpath.aria);
  await expect(readpath.locator(".md-readpath-label")).toHaveAttribute("aria-hidden", "true");
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(TYPE_TONES);

  // 页头右栏：340px 波前平面仪 + 领域标签 + 四形态图例。
  const headSide = page.locator(".md-pol-head-side");
  expect(Math.round((await headSide.boundingBox())!.width)).toBe(340);
  const wave = page.locator(".md-pol-wave");
  await expect(wave.locator(".md-pol-wave-title")).toHaveText(copy.wave.title);
  await expect(wave.locator(".md-pol-wave-flag")).toHaveText(copy.wave.flag);
  const waveSvg = wave.locator(".md-pol-wave-svg");
  await expect(waveSvg).toHaveAttribute("aria-hidden", "true");
  await expect(waveSvg).not.toHaveAttribute("preserveAspectRatio", "none");
  await expect(wave.locator(".md-pol-s-ring")).toHaveAttribute("r", "64");
  await expect(wave.locator(".md-pol-s-ellipse")).toHaveAttribute("rx", "57");
  await expect(wave.locator(".md-pol-s-ellipse")).toHaveAttribute("ry", "22");
  await expect(wave.locator(".md-pol-s-circle")).toHaveAttribute("r", "40");
  await expect(wave.locator(".md-pol-s-h")).toHaveAttribute("d", / 90h136$/);
  await expect(wave.locator(".md-pol-s-v")).toHaveAttribute("d", / 26v128$/);
  await expect(wave.locator(".md-pol-s-label")).toHaveText(["H", "V"]);
  const waveBox = (await waveSvg.boundingBox())!;
  expect(waveBox.height).toBeLessThanOrEqual(180.5);
  const waveScales = await waveSvg.evaluate((el) => {
    const m = (el as SVGSVGElement).getScreenCTM()!;
    return [m.a, m.d];
  });
  expect(Math.abs(waveScales[0] - waveScales[1])).toBeLessThan(0.02);
  const legend = wave.locator(".md-pol-wave-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", copy.wave.legendAria);
  await expect(legend.locator("[role='listitem']")).toHaveText([...copy.wave.legend]);
  expect(
    await legend
      .locator("[role='listitem']")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(TYPE_TONES);
  await expect(wave.locator(".md-pol-wave-note")).toHaveText(copy.wave.note);
  const lite = page.locator(".md-pol-wave-lite");
  await expect(lite).toBeHidden();
  await expect(lite).toHaveAttribute("role", "group");
  await expect(lite).toHaveAttribute("aria-label", copy.wave.liteAria);
  await expect(lite.locator("span")).toHaveText([...copy.wave.lite]);

  // 面板标题自带 01/02/03，不被 read 签名再加章节编号。
  const panelBefore = await page
    .locator(".md-pol-page .md-panel-head-title")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content));
  expect(panelBefore, "面板标题不应被自动加章节编号").toEqual(["none", "none", "none"]);

  // 01 四类极化。
  const types = page.locator("#md-pol-types");
  await expect(types.locator(".md-panel-head-title")).toHaveText(copy.types.title);
  await expect(types.locator(".md-panel-head-meta")).toHaveText(copy.types.meta);
  await expect(types.locator(".md-panel-foot")).toHaveText(copy.types.foot);
  await expect(types.locator(".md-pol-type")).toHaveCount(4);
  expect(
    await types
      .locator(".md-pol-type")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-kind"))),
  ).toEqual(TYPE_KINDS);
  expect(
    await types
      .locator(".md-pol-type")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(TYPE_TONES);
  await expect(types.locator(".md-pol-type-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(types.locator(".md-pol-type-en")).toHaveText([...copy.types.ens]);
  await expect(types.locator(".md-pol-type h3")).toHaveText([...copy.types.names]);
  await expect(types.locator(".md-pol-type p")).toHaveText([...copy.types.descs]);
  await expect(types.locator(".md-pol-type-read-k")).toHaveText([...copy.types.readLabels]);
  await expect(types.locator(".md-pol-type-read b")).toHaveText([...copy.types.reads]);
  await expect(types.locator(".md-pol-g-svg")).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    const glyph = types.locator(".md-pol-g-svg").nth(i);
    await expect(glyph).toHaveAttribute("viewBox", "0 0 64 64");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph.locator(".md-pol-g-vector")).toHaveCount(1);
    const box = (await glyph.boundingBox())!;
    expect(Math.round(box.width)).toBe(58);
    expect(Math.round(box.height)).toBe(58);
  }
  await expect(types.locator(".md-pol-type[data-kind='circular'] .md-pol-g-vector")).toHaveAttribute(
    "r",
    "17",
  );
  await expect(types.locator(".md-pol-type[data-kind='elliptical'] .md-pol-g-vector")).toHaveAttribute(
    "rx",
    "22",
  );
  await expect(types.locator(".md-pol-type-tag")).toHaveCount(0);
  await expect(types.locator(".md-pol-type[data-tone='accent']")).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-accent"),
  );
  await expect(types.locator(".md-pol-type[data-tone='blue']")).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(types.locator(".md-pol-type[data-tone='green']")).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-green"),
  );
  await expect(types.locator(".md-pol-type[data-tone='gold']")).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-gold"),
  );

  // 02 极化匹配。
  await revealAll(page);
  const align = page.locator("#md-pol-align");
  await expect(align.locator(".md-panel-head-title")).toHaveText(copy.align.title);
  await expect(align.locator(".md-panel-head-meta")).toHaveText(copy.align.meta);
  await expect(align.locator(".md-panel-foot")).toHaveText(copy.align.foot);
  const instrument = align.locator(".md-pol-align");
  await expect(instrument.locator(".md-pol-align-title")).toHaveText(copy.align.head);
  await expect(instrument.locator(".md-pol-align-flag")).toHaveText(copy.align.flag);
  const alignSvg = instrument.locator(".md-pol-align-svg");
  await expect(alignSvg).toHaveAttribute("viewBox", "0 0 260 140");
  await expect(alignSvg).toHaveAttribute("aria-hidden", "true");
  await expect(alignSvg.locator("text")).toHaveText(["H", "V"]);
  await expect(alignSvg.locator(".md-pol-a-h")).toHaveCount(1);
  await expect(alignSvg.locator(".md-pol-a-v")).toHaveCount(1);
  await expect(alignSvg.locator(".md-pol-a-arc")).toHaveCount(1);
  await expect(alignSvg.locator(".md-pol-a-corner")).toHaveCount(1);
  const alignBox = (await alignSvg.boundingBox())!;
  expect(alignBox.width).toBeLessThanOrEqual(260.5);
  expect(Math.abs(alignBox.height - (alignBox.width * 140) / 260)).toBeLessThan(1);
  const alignScales = await alignSvg.evaluate((el) => {
    const m = (el as SVGSVGElement).getScreenCTM()!;
    return [m.a, m.d];
  });
  expect(Math.abs(alignScales[0] - alignScales[1])).toBeLessThan(0.02);
  await expect(instrument.locator(".md-pol-align-k")).toHaveText(copy.align.k);
  await expect(instrument.locator(".md-pol-align-fail")).toHaveText(copy.align.fail);
  await expect(instrument.locator(".md-pol-align-keep i")).toHaveText(copy.align.keepK);
  await expect(instrument.locator(".md-pol-align-keep b")).toHaveText(copy.align.keep);
  await expect(instrument.locator(".md-pol-align-note")).toHaveText(copy.align.note);
  await expect(align.locator(".md-pol-align input, .md-pol-align button")).toHaveCount(0);

  await expect(align.locator(".md-pol-tip")).toHaveCount(4);
  await expect(align.locator(".md-pol-tip-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(align.locator(".md-pol-tip-tag")).toHaveText([...copy.align.tags]);
  await expect(align.locator(".md-pol-tip p")).toHaveText([...copy.align.texts]);
  await expect(align.locator(".md-pol-tip-key")).toHaveText([...copy.align.keys]);
  expect(
    await align
      .locator(".md-pol-tip")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(TYPE_TONES);

  // 03 判断四问。
  const chain = page.locator("#md-pol-chain");
  await expect(chain.locator(".md-panel-head-title")).toHaveText(copy.chain.title);
  await expect(chain.locator(".md-panel-head-meta")).toHaveText(copy.chain.meta);
  await expect(chain.locator(".md-panel-foot")).toHaveText(copy.chain.foot);
  await expect(chain.locator(".md-pol-step")).toHaveCount(4);
  await expect(chain.locator(".md-pol-step-no")).toHaveText(["Q1", "Q2", "Q3", "Q4"]);
  await expect(chain.locator(".md-pol-step-en")).toHaveText([...copy.chain.ens]);
  await expect(chain.locator(".md-pol-step h3")).toHaveText([...copy.chain.titles]);
  await expect(chain.locator(".md-pol-step-judge-k")).toHaveText([...copy.chain.judges]);
  await expect(chain.locator(".md-pol-step-read")).toHaveText([...copy.chain.reads]);
  await expect(chain.locator(".md-pol-step p")).toHaveText([...copy.chain.details]);
  await expect(chain.locator(".md-pol-step-src")).toHaveCount(0);
  expect(
    await chain
      .locator(".md-pol-step")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(TYPE_TONES);

  // 设计期说明清理与结构。
  const pageText = await page.locator(".md-pol-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不是新数据",
    "要点 01",
    "POLARIZATION_TYPES",
    "POLARIZATION_TIPS",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-pol-page a")).toHaveCount(0);
  await expect(page.locator(".md-pol-page h1")).toHaveCount(1);
  await expect(page.locator(".md-pol-page h2")).toHaveCount(3);
  await expect(page.locator(".md-pol-page h3")).toHaveCount(8);
  await expect(page.locator(".md-pol-page")).not.toContainText("{}");
  await expect(page.locator(".md-pol-page")).not.toContainText("undefined");
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风天线极化：波前与对表图形按宽度重绘、比例锁定", async ({ page }) => {
  await openPolarizationPage(page);
  await revealAll(page);
  const wideWave = await page.locator(".md-pol-wave-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    const m = svg.getScreenCTM()!;
    return { box: box.toJSON(), vb, scale: [m.a, m.d] };
  });
  expect(wideWave.box.height).toBeLessThanOrEqual(180.5);
  expect(wideWave.vb[2]).toBeGreaterThanOrEqual(320);
  expect(Math.abs(wideWave.vb[2] - (180 * wideWave.box.width) / wideWave.box.height)).toBeLessThan(1.5);
  expect(Math.abs(wideWave.scale[0] - wideWave.scale[1])).toBeLessThan(0.02);

  // 扩宽到 1023px 后波前仪铺满整宽，viewBox 相应变宽且高度仍封顶 180px。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tabletWave = await page.locator(".md-pol-wave-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    const card = svg.closest(".md-pol-wave")!.getBoundingClientRect();
    const m = svg.getScreenCTM()!;
    const circle = svg.querySelector(".md-pol-s-circle")!;
    const ellipse = svg.querySelector(".md-pol-s-ellipse")!;
    return {
      box: box.toJSON(),
      cardWidth: card.width,
      vb,
      scale: [m.a, m.d],
      circleR: circle.getAttribute("r"),
      ellipseRx: ellipse.getAttribute("rx"),
      ellipseRy: ellipse.getAttribute("ry"),
      cx: ellipse.getAttribute("cx"),
    };
  });
  expect(tabletWave.box.width).toBeGreaterThan(wideWave.box.width + 200);
  expect(tabletWave.box.height).toBeLessThanOrEqual(180.5);
  expect(tabletWave.vb[2]).toBeGreaterThan(wideWave.vb[2]);
  expect(tabletWave.vb[3]).toBe(180);
  expect(Math.abs(tabletWave.vb[2] - (180 * tabletWave.box.width) / tabletWave.box.height)).toBeLessThan(1.5);
  expect(Math.abs(tabletWave.scale[0] - tabletWave.scale[1])).toBeLessThan(0.02);
  expect(tabletWave.circleR).toBe("40");
  expect(tabletWave.ellipseRx).toBe("57");
  expect(tabletWave.ellipseRy).toBe("22");
  expect(Math.abs(Number(tabletWave.cx) - tabletWave.vb[2] / 2)).toBeLessThan(0.01);
  expect(tabletWave.cardWidth).toBeGreaterThan(tabletWave.box.width);

  // 四张极化板的字形为固定比例小图：58px 见方（<640 收到 52px），不随卡片宽度拉伸。
  const glyphs = await page.locator(".md-pol-g-svg").evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect();
      const m = (el as SVGSVGElement).getScreenCTM()!;
      return { w: box.width, h: box.height, scale: [m.a, m.d] };
    }),
  );
  expect(glyphs).toHaveLength(4);
  for (const glyph of glyphs) {
    expect(glyph.w).toBeCloseTo(58, 0);
    expect(glyph.h).toBeCloseTo(58, 0);
    expect(Math.abs(glyph.scale[0] - glyph.scale[1])).toBeLessThan(0.02);
  }
});

// 每个主题用独立页面，避免多次 addInitScript 在同次导航上争写 theme。
for (const theme of ["dark", "light"] as const) {
  test(`现代风天线极化：${theme} 信息线与仪器底对比度至少 3:1`, async ({ page }) => {
    await openPolarizationPage(page, { theme });
    await revealAll(page);
    const lines = await page.locator(
      ".md-pol-s-h, .md-pol-s-hhead, .md-pol-s-v, .md-pol-s-vhead, .md-pol-s-ellipse, .md-pol-s-circle, .md-pol-s-spin, .md-pol-a-h, .md-pol-a-v, .md-pol-a-head, .md-pol-a-arc, .md-pol-a-corner, .md-pol-g-vector, .md-pol-g-head",
    ).evaluateAll((els) => els.map((el) => {
      const surface = el.closest(".md-pol-wave, .md-pol-align, .md-pol-type")!;
      const style = getComputedStyle(el);
      return {
        name: el.getAttribute("class"),
        stroke: style.stroke,
        opacity: Number(style.opacity) * Number(style.strokeOpacity),
        surface: getComputedStyle(surface).backgroundColor,
      };
    }));
    expect(lines.length).toBeGreaterThanOrEqual(20);
    const faint = lines.filter((line) =>
      line.opacity < 1 || diagramContrast(line.stroke, line.surface) < 3
    );
    expect(faint, `${theme} 信息线与仪器底对比度应至少为 3:1`).toEqual([]);
  });
}

test("现代风天线极化：窄屏原地切换语言时四问索引与无障碍名同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPolarizationPage(page);
  await expectReadPath(page, "zh");
  await expect(page.locator(".md-readpath")).toHaveAccessibleName(COPY.zh.readpath.aria);
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [["en", "English"], ["es", "Español"], ["zh", "中文"]] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectReadPath(page, locale);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线极化：${locale} 译文`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPolarizationPage(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-pol-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-pol-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-pol-scope")).toHaveText(copy.scope);
    await expectReadPath(page, locale);
    await expect(page.locator(".md-pol-wave-title")).toHaveText(copy.wave.title);
    await expect(page.locator(".md-pol-wave-flag")).toHaveText(copy.wave.flag);
    await expect(page.locator(".md-pol-wave-legend")).toHaveAttribute("aria-label", copy.wave.legendAria);
    await expect(page.locator(".md-pol-wave-legend [role='listitem']")).toHaveText([
      ...copy.wave.legend,
    ]);
    await expect(page.locator(".md-pol-wave-note")).toHaveText(copy.wave.note);
    await expect(page.locator(".md-pol-wave-lite")).toHaveAttribute("aria-label", copy.wave.liteAria);
    await expect(page.locator(".md-pol-wave-lite span")).toHaveText([...copy.wave.lite]);
    await expect(page.locator("#md-pol-types .md-panel-head-title")).toHaveText(copy.types.title);
    await expect(page.locator("#md-pol-types .md-panel-head-meta")).toHaveText(copy.types.meta);
    await expect(page.locator("#md-pol-types .md-panel-foot")).toHaveText(copy.types.foot);
    await expect(page.locator(".md-pol-type-en")).toHaveText([...copy.types.ens]);
    await expect(page.locator(".md-pol-type h3")).toHaveText([...copy.types.names]);
    await expect(page.locator(".md-pol-type p")).toHaveText([...copy.types.descs]);
    await expect(page.locator(".md-pol-type-read-k")).toHaveText([...copy.types.readLabels]);
    await expect(page.locator(".md-pol-type-read b")).toHaveText([...copy.types.reads]);

    await revealAll(page);
    await expect(page.locator("#md-pol-align .md-panel-head-title")).toHaveText(copy.align.title);
    await expect(page.locator("#md-pol-align .md-panel-head-meta")).toHaveText(copy.align.meta);
    await expect(page.locator("#md-pol-align .md-panel-foot")).toHaveText(copy.align.foot);
    await expect(page.locator(".md-pol-align-title")).toHaveText(copy.align.head);
    await expect(page.locator(".md-pol-align-flag")).toHaveText(copy.align.flag);
    await expect(page.locator(".md-pol-align-k")).toHaveText(copy.align.k);
    await expect(page.locator(".md-pol-align-fail")).toHaveText(copy.align.fail);
    await expect(page.locator(".md-pol-align-keep i")).toHaveText(copy.align.keepK);
    await expect(page.locator(".md-pol-align-keep b")).toHaveText(copy.align.keep);
    await expect(page.locator(".md-pol-align-note")).toHaveText(copy.align.note);
    await expect(page.locator(".md-pol-tip-tag")).toHaveText([...copy.align.tags]);
    await expect(page.locator(".md-pol-tip p")).toHaveText([...copy.align.texts]);
    await expect(page.locator(".md-pol-tip-key")).toHaveText([...copy.align.keys]);
    await expect(page.locator("#md-pol-chain .md-panel-head-title")).toHaveText(copy.chain.title);
    await expect(page.locator("#md-pol-chain .md-panel-head-meta")).toHaveText(copy.chain.meta);
    await expect(page.locator("#md-pol-chain .md-panel-foot")).toHaveText(copy.chain.foot);
    await expect(page.locator(".md-pol-step-en")).toHaveText([...copy.chain.ens]);
    await expect(page.locator(".md-pol-step h3")).toHaveText([...copy.chain.titles]);
    await expect(page.locator(".md-pol-step-judge-k")).toHaveText([...copy.chain.judges]);
    await expect(page.locator(".md-pol-step-read")).toHaveText([...copy.chain.reads]);
    await expect(page.locator(".md-pol-step p")).toHaveText([...copy.chain.details]);
    if (locale !== "zh") {
      const text = await page.locator(".md-pol-page").textContent();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }
  });

  test(`现代风天线极化：${locale} 各档版式与图示比例`, async ({ page }) => {
    await openPolarizationPage(page, { locale });
    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const leafLabels = Array.from(
          document.querySelectorAll(
            ".md-pol-scope, .md-readpath-label, .md-readpath [role='listitem'], .md-domain-tag, .md-pol-wave-title, .md-pol-wave-flag, .md-pol-wave-legend span, .md-pol-wave-note, .md-pol-wave-lite b, .md-pol-wave-lite i, .md-pol-type-no, .md-pol-type-en, .md-pol-type h3, .md-pol-type p, .md-pol-type-read-k, .md-pol-type-read b, .md-panel-foot, .md-pol-align-title, .md-pol-align-flag, .md-pol-align-k, .md-pol-align-fail, .md-pol-align-keep i, .md-pol-align-keep b, .md-pol-align-note, .md-pol-tip-no, .md-pol-tip-tag, .md-pol-tip p, .md-pol-tip-key, .md-pol-step-no, .md-pol-step-en, .md-pol-step h3, .md-pol-step-judge-k, .md-pol-step-read, .md-pol-step p",
          ),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-domain-tag, .md-pol-wave-legend span, .md-pol-type-read, .md-pol-tip-key, .md-pol-align-note, .md-pol-align-keep, .md-pol-step-judge",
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
        const wave = q(".md-pol-wave");
        const waveSvg = document.querySelector<SVGSVGElement>(".md-pol-wave-svg")!;
        const waveBox = waveSvg.getBoundingClientRect();
        const waveVb = waveSvg.getAttribute("viewBox")!.split(" ").map(Number);
        const waveCtm = waveSvg.getScreenCTM()!;
        const alignSvg = document.querySelector<SVGSVGElement>(".md-pol-align-svg")!;
        const alignBox = alignSvg.getBoundingClientRect();
        const alignFigure = alignSvg.parentElement!.getBoundingClientRect();
        const alignVb = alignSvg.getAttribute("viewBox")!.split(" ").map(Number);
        const alignCtm = alignSvg.getScreenCTM()!;
        const align = q(".md-pol-align");
        const tips = q(".md-pol-tips-body");
        const contentLeft = tips.getBoundingClientRect().left + tips.clientLeft
          + parseFloat(getComputedStyle(tips).paddingLeft);
        const glyph = document.querySelector<SVGSVGElement>(".md-pol-g-svg")!;
        const glyphBox = glyph.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-pol-head-side").width,
          headGap: Math.round(rect(".md-pol-head-main").top - rect(".md-page-head-actions").bottom),
          waveDisplay: cs(".md-pol-wave").display,
          liteDisplay: cs(".md-pol-wave-lite").display,
          liteCols: cols(".md-pol-wave-lite"),
          tagW: rect(".md-domain-tag").width,
          tagH: rect(".md-domain-tag").height,
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          typeCols: cols(".md-pol-type-grid"),
          typeTitleSize: cs(".md-pol-type h3").fontSize,
          stepCols: cols(".md-pol-chain"),
          stepTitleSize: cs(".md-pol-step h3").fontSize,
          tipsCols: cols(".md-pol-tips-body"),
          alignInset: align.getBoundingClientRect().left - contentLeft,
          alignWidth: align.getBoundingClientRect().width,
          tipKeyCol: cs(".md-pol-tip-key").gridColumn.split(" ")[0],
          tipKeyAlign: cs(".md-pol-tip-key").textAlign,
          waveShown: wave.getBoundingClientRect().height > 0 && cs(".md-pol-wave").display !== "none",
          waveW: waveBox.width,
          waveH: waveBox.height,
          waveVb,
          waveScale: [waveCtm.a, waveCtm.d],
          alignBox: alignBox.toJSON(),
          alignOffset: Math.abs(
            alignBox.left + alignBox.width / 2 - alignFigure.left - alignFigure.width / 2,
          ),
          alignRatioError: Math.abs(alignBox.height - (alignBox.width * alignVb[3]) / alignVb[2]),
          alignScale: [alignCtm.a, alignCtm.d],
          glyphSize: [glyphBox.width, glyphBox.height],
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或脚注裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(width < 720 ? 14 : 24);
      }
      expect(layout.waveDisplay, `${tag} 波前仪`).toBe(width >= 720 ? "block" : "none");
      expect(layout.liteDisplay, `${tag} 四形态速览`).toBe(width >= 720 ? "none" : "grid");
      expect(layout.tagW, `${tag} 领域标签不拉伸`).toBeLessThan(layout.sideW);
      expect(layout.tagH, `${tag} 领域标签`).toBe(24);
      if (width < 720) {
        expect(layout.liteCols, `${tag} 速览 2 × 2`).toBe(2);
        expect(layout.readpathDisplay, `${tag} 读法索引`).toBe("grid");
        expect(layout.readpathCols, `${tag} 读法索引 2 × 2`).toBe(2);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathDisplay, `${tag} 读法索引`).toBe("flex");
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.typeCols, tag).toBe(width >= 1024 ? 4 : width >= 480 ? 2 : 1);
      expect(layout.typeTitleSize, tag).toBe(width < 480 ? "17px" : "18px");
      expect(layout.stepCols, tag).toBe(width >= 1024 ? 4 : width >= 480 ? 2 : 1);
      expect(layout.stepTitleSize, tag).toBe(width < 480 ? "14px" : "15px");
      expect(layout.tipsCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.alignWidth, tag).toBeCloseTo(300, 0);
      } else {
        expect(layout.alignWidth, `${tag} 对表仪限宽`).toBeLessThanOrEqual(460.5);
        expect(Math.abs(layout.alignInset), `${tag} 对表仪与内容区左边缘对齐`).toBeLessThan(1);
        await expect(page.locator(".md-pol-align-note")).toHaveText(COPY[locale].align.note);
      }
      if (width < 640) {
        expect(layout.tipKeyCol, `${tag} 读法键落到正文下方`).toBe("2");
        expect(layout.tipKeyAlign, `${tag} 读法键左对齐`).toBe("left");
      } else {
        expect(layout.tipKeyAlign, `${tag} 读法键右对齐`).toBe("right");
      }
      expect(layout.glyphSize[0], `${tag} 字形`).toBeCloseTo(width < 640 ? 52 : 58, 0);
      expect(layout.glyphSize[1], `${tag} 字形`).toBeCloseTo(width < 640 ? 52 : 58, 0);
      expect(layout.alignRatioError, `${tag} 对表仪比例`).toBeLessThan(1);
      expect(layout.alignBox.width, `${tag} 对表仪宽度上限`).toBeLessThanOrEqual(260.5);
      expect(layout.alignOffset, `${tag} 对表仪居中`).toBeLessThan(1);
      expect(Math.abs(layout.alignScale[0] - layout.alignScale[1]), `${tag} 对表仪不拉伸`).toBeLessThan(
        0.02,
      );
      if (layout.waveShown) {
        expect(layout.waveH, `${tag} 波前仪高度上限`).toBeLessThanOrEqual(180.5);
        expect(layout.waveVb[3], tag).toBe(180);
        expect(layout.waveVb[2], `${tag} 波前仪按宽度重绘`).toBeGreaterThanOrEqual(320);
        expect(
          Math.abs(layout.waveVb[2] - (180 * layout.waveW) / layout.waveH),
          `${tag} 波前仪 viewBox 比例`,
        ).toBeLessThan(1.5);
        expect(Math.abs(layout.waveScale[0] - layout.waveScale[1]), `${tag} 波前仪不拉伸`).toBeLessThan(
          0.02,
        );
      }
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

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线极化：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPolarizationPage(page, { theme, locale });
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

test("像素风天线极化：保留旧版页头与两段列表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/polarization");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-pol-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("极化类型");
  expect(mainText).toContain("水平极化");
  expect(mainText).toContain("选择与匹配要点");
  expect(mainText).toContain("正交线极化理论上完全失配");
});
