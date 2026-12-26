import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风波段规划（`/bandplan`，S9 波段规划台 SEGMENT REGISTER）。
 *
 * 覆盖：页头派生计数与 360px 波段架 / 4 项读数 / 01 7 条窗口轨（15m 保护带缺口）/
 * 02 5 条避让轨 / 03 4 组 15 波段 33 子段正册（构成轨、模式色、WARC 与话务摘要）/
 * 溯源行；三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版表格与卡片。
 */

const BANDS = [
  "2200m",
  "630m",
  "160m",
  "80m",
  "40m",
  "60m",
  "30m",
  "20m",
  "17m",
  "15m",
  "12m",
  "10m",
  "6m",
  "2m",
  "70cm",
];
const WINDOW_BANDS = ["40m", "20m", "17m", "15m", "12m", "10m", "10m"];
const WINDOW_MODES = ["LSB", "USB", "USB", "USB", "USB", "USB", "FM"];
const AVOID_BANDS = ["10m", "2m", "2m", "70cm", "70cm"];
const GROUP_TITLES = ["LF / MF 低频", "160m 与 HF 低段", "HF 高段", "VHF / UHF"];
const GROUP_TITLES_EN = ["LF / MF low bands", "160m and lower HF bands", "HF upper bands", "VHF / UHF"];
const GROUP_TITLES_ES = [
  "LF / MF bandas bajas",
  "160m y bandas bajas de HF",
  "HF banda alta",
  "VHF / UHF",
];
const GROUP_METAS = ["2 波段 · 2 子段", "5 波段 · 10 子段", "5 波段 · 10 子段", "3 波段 · 11 子段"];
const GROUP_METAS_EN = [
  "2 bands · 2 segments",
  "5 bands · 10 segments",
  "5 bands · 10 segments",
  "3 bands · 11 segments",
];
const GROUP_METAS_ES = [
  "2 bandas · 2 subbandas",
  "5 bandas · 10 subbandas",
  "5 bandas · 10 subbandas",
  "3 bandas · 11 subbandas",
];

const COPY = {
  zh: {
    title: "波段规划",
    kicker: "IARU REGION 3 / SEGMENT REGISTER",
    suffix: "BAND PLAN · MODE SEGMENTS",
    count: "15 波段 · 33 模式子段 · 7 题库窗口 · 5 避让段",
    subtitle: "IARU 三区 · 各波段模式子段（中国大陆口径）",
    scope:
      "这里列出 15 个业余波段的 33 条模式子段、7 条题库频率窗口和 5 条避让段。查 10m FM 的起点（29.510 MHz）看窗口，查 70cm 的弱信号优先段（431.9–432.24 MHz）看避让段。",
    rackTitle: "波段架 / BAND RACK",
    rackMeta: "15 波段",
    rackLegend: ["CW", "数据", "话务", "混排 = 同一子段"],
    rackNote: "条形按子段频率跨度等比；只表示构成，不是频率轴。",
    readoutValues: ["15", "33", "7", "5"],
    readoutLabels: ["波段", "模式子段", "题库窗口", "避让段"],
    readoutNotes: [
      "135.7 kHz – 440 MHz",
      "2200m – 70cm",
      "15m 已扣除信标保护带",
      "卫星 · 弱信号",
    ],
    windowsTitle: "01 题库频率窗口 / MODE WINDOWS",
    windowsMeta: "7 条 · 15m 已扣保护带",
    windowsIntro: "这 7 条窗口供答题参考。40m、20m 和 15m 的窗口起点低于正册中的话务段起点。电台护栏和日志体检按正册判断，不能仅凭题库窗口决定在哪个频率发射。",
    windowsFoot: "15m 窗口不包含 21.150 MHz 信标两侧各 500 Hz 的保护带（21.1495–21.1505 MHz）。红色缺口标出这段范围。",
    guardLabel: "15m USB 题库窗口 21.125–21.450 MHz（除去 21.1495–21.1505）；波段 21.0–21.45 MHz",
    avoidsTitle: "02 要让开哪 / AVOID RANGES",
    avoidsMeta: "5 条 · 卫星 / 弱信号",
    avoidsIntro:
      "与 01 相反：这些区段留给卫星业余业务或弱信号优先使用，话音与其他通信应主动避让。10m 的 29.3–29.51 正好解释了 01 里 SSB 上限 29.300 与 FM 下限 29.510 之间的空档。",
    registerTitle: "03 逐波段正册 / SEGMENT REGISTER",
    registerMeta: "15 波段 · 33 子段 · 按频率分组",
    registerIntro:
      "15 个波段按频率分成 4 组。每行是一条子段：左侧色条与构成轨只做模式扫读，窄段不在轨内加标签；完整说明以子段正文为准。",
    groupTitles: GROUP_TITLES,
    lowNote: "长波与中波",
    groupMetas: GROUP_METAS,
    phoneChip: "含话务",
    cwChip: "仅 CW / 数据",
    provenanceSource: "IARU 第三区波段计划（含各区域差异说明）",
    provenanceDate: "2026-10 核对",
  },
  en: {
    title: "Band Plan",
    kicker: "IARU REGION 3 / SEGMENT REGISTER",
    suffix: "BAND PLAN · MODE SEGMENTS",
    count: "15 bands · 33 mode segments · 7 exam ranges · 5 avoid ranges",
    subtitle: "IARU Region 3 · band mode segments (mainland China)",
    scope:
      "Compare mode segments across 15 amateur bands (33 in total). Exam ranges: 7. Ranges to avoid: 5. Look up the start of 10m FM (29.510 MHz) in the first list and the 70cm weak-signal segment (431.9–432.24 MHz) in the second.",
    rackTitle: "BAND RACK",
    rackMeta: "15 bands",
    rackLegend: ["CW", "Data", "Phone", "Mixed = one segment"],
    rackNote:
      "Bar widths scale with each segment's span; they show composition only, not a frequency axis.",
    readoutValues: ["15", "33", "7", "5"],
    readoutLabels: ["Band", "Mode segments", "Exam ranges", "Avoid ranges"],
    readoutNotes: [
      "135.7 kHz – 440 MHz",
      "2200m – 70cm",
      "15m beacon guard band excluded",
      "Satellite · weak signal",
    ],
    windowsTitle: "01 EXAM FREQUENCY RANGES",
    windowsMeta: "7 ranges · 15m guard band excluded",
    windowsIntro: "Use these 7 ranges for exam practice. On 40m, 20m and 15m they start below the phone segments in the register. The radio and logbook checks use the register. Do not rely on exam ranges alone to choose a transmit frequency.",
    windowsFoot:
      "The red notch marks the guard band excluded from the 15m range: 500 Hz on either side of the 21.150 MHz beacon (21.1495–21.1505 MHz).",
    guardLabel: "Exam range for 15m USB: 21.125–21.450 MHz (excluding 21.1495–21.1505); full band 21.0–21.45 MHz",
    avoidsTitle: "02 WHAT TO AVOID / AVOID RANGES",
    avoidsMeta: "5 items · satellite / weak signal",
    avoidsIntro:
      "The reverse of 01: these ranges are reserved for the amateur-satellite service or for weak-signal work, so phone and other communication should keep clear. On 10m, 29.3–29.51 explains the gap between the SSB upper edge 29.300 and the FM lower edge 29.510 in 01.",
    registerTitle: "03 SEGMENT REGISTER",
    registerMeta: "15 bands · 33 segments · grouped by frequency",
    registerIntro:
      "The 15 bands are grouped into 4 frequency ranges. Each row is one segment: the colour mark and bar are only a mode guide, narrow segments carry no rail label, and the segment text is the full description.",
    groupTitles: GROUP_TITLES_EN,
    lowNote: "Long and medium waves",
    groupMetas: GROUP_METAS_EN,
    phoneChip: "Includes phone",
    cwChip: "CW / data only",
    provenanceSource: "IARU Region 3 band plan (including regional variations)",
    provenanceDate: "checked 2026-10",
  },
  es: {
    title: "Plan de bandas",
    kicker: "REGIÓN 3 DE IARU / REGISTRO DE SUBBANDAS",
    suffix: "PLAN DE BANDAS · SUBBANDAS POR MODO",
    count: "15 bandas · 33 subbandas de modo · 7 rangos del examen · 5 rangos a evitar",
    subtitle: "Región 3 de IARU · subbandas por modo (China continental)",
    scope:
      "Compara las subbandas por modo de 15 bandas de radioaficionado (33 en total). Rangos del examen: 7. Intervalos a evitar: 5. Busca el inicio de FM en 10m (29.510 MHz) en la primera lista y el segmento de señales débiles de 70cm (431.9–432.24 MHz) en la segunda.",
    rackTitle: "ESTANTE DE BANDAS / BAND RACK",
    rackMeta: "15 bandas",
    rackLegend: ["CW", "Datos", "Voz", "Mixto = misma subbanda"],
    rackNote:
      "El ancho de las barras sigue la extensión de cada subbanda; solo indica composición, no es un eje de frecuencia.",
    readoutValues: ["15", "33", "7", "5"],
    readoutLabels: ["Banda", "Subbandas de modo", "Rangos del examen", "Rangos a evitar"],
    readoutNotes: [
      "135.7 kHz – 440 MHz",
      "2200m – 70cm",
      "Excluida la banda de guarda de la baliza de 15m",
      "Satélite · señal débil",
    ],
    windowsTitle: "01 RANGOS DE FRECUENCIA DEL EXAMEN",
    windowsMeta: "7 rangos · 15m: banda de guarda excluida",
    windowsIntro: "Estos 7 rangos sirven para preparar el examen. En 40m, 20m y 15m empiezan por debajo de las subbandas de voz del registro. Las comprobaciones de la radio y del libro de guardia usan el registro. No elijas una frecuencia de transmisión solo por los rangos del examen.",
    windowsFoot:
      "La muesca roja marca la banda de guarda excluida del rango de 15m: 500 Hz a cada lado de la baliza de 21.150 MHz (21.1495–21.1505 MHz).",
    guardLabel: "15m USB rango del examen 21.125–21.450 MHz (excepto 21.1495–21.1505); banda 21.0–21.45 MHz",
    avoidsTitle: "02 QUÉ EVITAR / AVOID RANGES",
    avoidsMeta: "5 entradas · satélite / señal débil",
    avoidsIntro:
      "Lo contrario de 01: estos rangos están reservados al servicio de aficionados por satélite o al trabajo de señal débil, así que la voz y otras comunicaciones deben evitarlos. En 10m, 29.3–29.51 explica el hueco entre el límite superior de SSB 29.300 y el límite inferior de FM 29.510 de 01.",
    registerTitle: "03 REGISTRO DE SUBBANDAS / SEGMENT REGISTER",
    registerMeta: "15 bandas · 33 subbandas · agrupadas por frecuencia",
    registerIntro:
      "Las 15 bandas se agrupan en 4 rangos de frecuencia. Cada fila es una subbanda: la marca de color y la barra solo orientan sobre el modo, las subbandas estrechas no llevan etiqueta en la pista y el texto de la subbanda es la descripción completa.",
    groupTitles: GROUP_TITLES_ES,
    lowNote: "Onda larga y media",
    groupMetas: GROUP_METAS_ES,
    phoneChip: "Incluye voz",
    cwChip: "Solo CW / datos",
    provenanceSource: "Plan de bandas de la Región 3 de la IARU (con variaciones regionales)",
    provenanceDate: "verificado 2026-10",
  },
} as const;

type Locale = keyof typeof COPY;

const PANELS = [".md-bp-avoids", ".md-bp-register"];

async function openBandPlan(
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
  await page.goto("/bandplan");
  await expect(page.locator(".md-bp-page")).toBeVisible();
  await expect(page.locator(".md-bp-windows")).toBeVisible();
  await expect(page.locator(".md-bp-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(
        () =>
          page
            .locator(".md-bp-segtext")
            .first()
            .evaluate((el) => el.textContent || ""),
        { message: `${locale} 子段译文` },
      )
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

test("现代风波段规划：页头、波段架、读数、窗口、避让与正册", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBandPlan(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-bp-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-bp-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-bp-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  const scope = page.locator(".md-bp-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "BAND_PLANS", "派生"]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 波段架：360px、15 行、图例 + 读图注，整体 aria-hidden。
  const rack = page.locator(".md-bp-rack");
  await expect(rack).toHaveAttribute("aria-hidden", "true");
  expect(Math.round((await page.locator(".md-bp-head-side").boundingBox())!.width)).toBe(360);
  await expect(rack.locator(".md-bp-rack-head span")).toHaveText([
    COPY.zh.rackTitle,
    COPY.zh.rackMeta,
  ]);
  await expect(rack.locator(".md-bp-rack-legend > span")).toHaveText([...COPY.zh.rackLegend]);
  await expect(rack.locator(".md-bp-rack-note")).toHaveText(COPY.zh.rackNote);
  await expect(rack.locator(".md-bp-rack-row")).toHaveCount(15);
  await expect(rack.locator(".md-bp-rack-name")).toHaveText(BANDS);
  expect(
    await rack
      .locator(".md-bp-rack-row")
      .evaluateAll((rows) =>
        rows.map((row) => row.querySelectorAll(".md-bp-rack-track i").length),
      ),
  ).toEqual([1, 1, 3, 3, 2, 1, 1, 2, 2, 2, 2, 2, 3, 5, 3]);
  await expect(rack.locator(".md-bp-rack-count")).toHaveText([
    "1",
    "1",
    "3",
    "3",
    "2",
    "1",
    "1",
    "2",
    "2",
    "2",
    "2",
    "2",
    "3",
    "5",
    "3",
  ]);

  // 4 项读数。
  await expect(page.locator(".md-readout-band b")).toHaveText([...COPY.zh.readoutValues]);
  await expect(page.locator(".md-readout-band .md-label:first-child")).toHaveText([
    ...COPY.zh.readoutLabels,
  ]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...COPY.zh.readoutNotes]);

  // 01 窗口：7 条、左标 92px、轨道进度与 15m 保护带缺口。
  const windows = page.locator(".md-bp-windows");
  await expect(windows.locator(".md-panel-head-title")).toHaveText(COPY.zh.windowsTitle);
  await expect(windows.locator(".md-panel-head-meta")).toHaveText(COPY.zh.windowsMeta);
  await expect(windows.locator(".md-panel-foot")).toHaveText(COPY.zh.windowsFoot);
  await expect(windows.locator(".md-bp-window")).toHaveCount(7);
  await expect(windows.locator(".md-bp-bandtag")).toHaveText(WINDOW_BANDS);
  await expect(windows.locator(".md-bp-mode")).toHaveText(WINDOW_MODES);
  await expect(windows.locator(".md-bp-mode[data-mode='USB']").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(windows.locator(".md-bp-window-range")).toHaveText([
    "7.030–7.200 MHz",
    "14.100–14.350 MHz",
    "18.1105–18.168 MHz",
    "21.125–21.450 MHz（除去 21.1495–21.1505）",
    "24.9305–24.990 MHz",
    "28.300–29.300 MHz",
    "29.510–29.700 MHz",
  ]);
  await expect(windows.locator(".md-bp-window").first().locator(".md-bp-window-id")).toHaveCSS(
    "flex-direction",
    "column",
  );
  const winRails = windows.locator(".md-bp-rail");
  await expect(winRails).toHaveCount(7);
  await expect(winRails.first()).toHaveAttribute("role", "img");
  await expect(winRails.first()).toHaveAttribute(
    "aria-label",
    "40m LSB 题库窗口 7.030–7.200 MHz；波段 7.0–7.2 MHz",
  );
  await expect(winRails.first().locator(".md-bp-rail-tick")).toHaveText(["7", "7.2"]);
  const firstOn = winRails.first().locator(".md-bp-rail-on");
  await expect(firstOn).toHaveAttribute("style", /left:15\.00%;width:85\.00%/);
  await expect(windows.locator(".md-bp-rail-guard")).toHaveCount(1);
  const guard = windows.locator(".md-bp-rail-guard");
  await expect(guard).toHaveAttribute("style", /left:33\.22%;width:0\.40%/);
  await expect(winRails.nth(3)).toHaveAccessibleName(COPY.zh.guardLabel);
  // 较窄段（10m FM 29.510–29.700）与保护带都带最小可见宽度。
  await expect(winRails.nth(6).locator(".md-bp-rail-on")).toHaveAttribute(
    "style",
    /left:88\.82%;width:11\.18%/,
  );

  // 02 避让：5 条、红轨与首条 0.5px 级窄段保留。
  await revealAll(page);
  const avoids = page.locator(".md-bp-avoids");
  await expect(avoids.locator(".md-panel-head-title")).toHaveText(COPY.zh.avoidsTitle);
  await expect(avoids.locator(".md-panel-head-meta")).toHaveText(COPY.zh.avoidsMeta);
  await expect(avoids.locator(".md-bp-intro")).toHaveText(COPY.zh.avoidsIntro);
  await expect(avoids.locator(".md-bp-avoid")).toHaveCount(5);
  await expect(avoids.locator(".md-bp-bandtag")).toHaveText(AVOID_BANDS);
  const avoidRails = avoids.locator(".md-bp-rail");
  await expect(avoidRails).toHaveCount(5);
  await expect(avoidRails.first()).toHaveAttribute(
    "aria-label",
    "10m 应避免占用 29.3–29.51 MHz；原因：卫星业余业务专用，话音及其他通信方式不应占用",
  );
  await expect(avoidRails.first().locator(".md-bp-rail-tick")).toHaveText(["28", "29.7"]);
  await expect(avoidRails.nth(1).locator(".md-bp-rail-on")).toHaveAttribute(
    "style",
    /left:0\.00%;width:0\.87%/,
  );
  await expect(avoidRails.first().locator(".md-bp-rail-on")).toHaveCSS(
    "background-color",
    await tokenColor(page, "--md-danger"),
  );
  await expect(avoids.locator(".md-bp-avoid-range").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-danger-ink"),
  );

  // 03 正册：4 组 / 15 波段 / 33 子段 / 构成轨与摘要 chips。
  const register = page.locator(".md-bp-register");
  await expect(register.locator(".md-panel-head-title")).toHaveText(COPY.zh.registerTitle);
  await expect(register.locator(".md-panel-head-meta")).toHaveText(COPY.zh.registerMeta);
  await expect(register.locator(".md-bp-intro")).toHaveText(COPY.zh.registerIntro);
  await expect(register.locator(".md-bp-group")).toHaveCount(4);
  await expect(register.locator(".md-bp-group-title")).toHaveText(GROUP_TITLES);
  await expect(register.locator(".md-bp-group-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(register.locator(".md-bp-group-en")).toHaveText([
    COPY.zh.lowNote,
    "160–30m",
    "20–10m",
    "6m · 2m · 70cm",
  ]);
  await expect(register.locator(".md-bp-group-meta")).toHaveText(GROUP_METAS);
  await expect(register.locator(".md-bp-band")).toHaveCount(15);
  await expect(register.locator(".md-bp-band-name")).toHaveText(BANDS);
  await expect(register.locator(".md-bp-segrow")).toHaveCount(33);
  await expect(register.locator(".md-bp-segs[role='list']")).toHaveCount(15);
  await expect(register.locator(".md-bp-segrow[role='listitem']")).toHaveCount(33);
  await expect(register.locator(".md-bp-bar[aria-hidden='true']")).toHaveCount(15);
  await expect(register.locator(".md-bp-segdot")).toHaveCount(33);
  await expect(register.locator(".md-bp-segdot[aria-hidden='true']")).toHaveCount(33);
  // 构成轨和清单色条的模式属性分别在自身和父行；只数节点会漏掉透明色条。
  const colors: Record<string, string> = {
    cw: await tokenColor(page, "--md-blue"),
    narrow: await tokenColor(page, "--md-green"),
    phone: await tokenColor(page, "--md-accent"),
  };
  const dots = await register.locator(".md-bp-segdot").evaluateAll((elements) =>
    elements.map((dot) => {
      const style = getComputedStyle(dot);
      return {
        mode: dot.parentElement!.getAttribute("data-modes")!,
        color: style.backgroundColor,
        image: style.backgroundImage,
        width: dot.getBoundingClientRect().width,
      };
    }),
  );
  expect(dots).toHaveLength(33);
  for (const { mode, color, image, width } of dots) {
    expect(width, mode).toBeCloseTo(4, 1);
    const modes = mode === "all" ? ["cw", "narrow", "phone"] : mode.split("-");
    if (modes.length === 1) {
      expect(image, mode).toBe("none");
      expect(color, mode).toBe(colors[mode]);
    } else {
      expect(image, mode).toContain("repeating-linear-gradient(135deg");
      for (const key of modes) expect(image, mode).toContain(colors[key]);
    }
  }
  const band = (name: string) => register.getByRole("article", { name, exact: true });
  for (const name of BANDS) {
    await expect(band(name).getByRole("heading", { level: 4, name, exact: true })).toBeVisible();
  }
  await expect(band("2200m").locator(".md-bp-chip")).toHaveText(["LF · kHz", COPY.zh.cwChip]);
  await expect(band("630m").locator(".md-bp-chip")).toHaveText(["MF · kHz", COPY.zh.cwChip]);
  await expect(band("160m").locator(".md-bp-chip")).toHaveText(["MF · MHz", COPY.zh.phoneChip]);
  await expect(band("60m").locator(".md-bp-chip")).toHaveText([
    "HF · MHz",
    "WARC",
    COPY.zh.phoneChip,
  ]);
  await expect(band("30m").locator(".md-bp-chip")).toHaveText([
    "HF · MHz",
    "WARC",
    COPY.zh.cwChip,
  ]);
  await expect(register.locator(".md-bp-chip[data-tone='gold']")).toHaveCount(4);
  await expect(band("2200m").locator(".md-bp-segtext")).toHaveText(
    "仅 CW / 窄带数据（LF，e.i.r.p. ≤1W）",
  );
  await expect(band("2200m").locator(".md-bp-band-count")).toHaveText("1 子段");
  await expect(band("2m").locator(".md-bp-segrow")).toHaveCount(5);
  await expect(band("70cm").locator(".md-bp-segrow")).toHaveCount(3);
  await expect(band("2m").locator(".md-bp-band-count")).toHaveText("5 子段");
  await expect(band("70cm").locator(".md-bp-bar .md-bp-seg")).toHaveCount(3);
  expect(
    await band("70cm")
      .locator(".md-bp-bar .md-bp-seg")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-modes"))),
  ).toEqual(["all", "cw-phone", "phone"]);
  expect(
    await band("2m")
      .locator(".md-bp-bar .md-bp-seg")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-modes"))),
  ).toEqual(["cw-narrow", "phone", "phone", "phone", "phone"]);
  await expect(band("40m").locator(".md-bp-bar .md-bp-seg").first()).toHaveCSS(
    "background-image",
    /repeating-linear-gradient/,
  );
  await expect(band("40m").locator(".md-bp-segrow").first()).toHaveAttribute("data-modes", "cw-narrow");
  await expect(band("40m").locator(".md-bp-segrange").first()).toHaveText("7.000–7.100");
  await expect(band("40m").locator(".md-bp-segtext").first()).toHaveText("CW / 数据");
  // 160m 窄段（1.830–1.840）在轨上占 5%，清单照常列出。
  const bar160 = band("160m").locator(".md-bp-bar .md-bp-seg");
  await expect(bar160).toHaveCount(3);
  await expect(bar160.nth(1)).toHaveAttribute("style", "width:5.00%");
  await expect(band("160m").locator(".md-bp-segrange").nth(1)).toHaveText("1.830–1.840");

  // 溯源行。
  const provenance = page.locator(".md-provenance");
  await expect(provenance.locator(".md-provenance-source")).toHaveText(COPY.zh.provenanceSource);
  await expect(provenance.locator(".md-provenance-date")).toHaveText(COPY.zh.provenanceDate);
  await expect(provenance).toHaveCSS("padding-left", "0px");

  // 大纲与清理口径。
  const pageText = await page.locator(".md-bp-page").innerText();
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
    "BAND_PLANS",
    "路由外壳",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-bp-page a")).toHaveCount(0);
  await expect(page.locator(".md-bp-page h1")).toHaveCount(1);
  await expect(page.locator(".md-bp-page h2")).toHaveCount(3);
  await expect(page.locator(".md-bp-page h3")).toHaveCount(4);
  await expect(page.locator(".md-bp-page h4")).toHaveCount(15);
  await expect(page.locator(".md-bp-page")).not.toContainText("{}");
  await expect(page.locator(".md-bp-page")).not.toContainText("undefined");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风波段规划：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openBandPlan(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-bp-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-bp-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-bp-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-bp-rack-head span")).toHaveText([copy.rackTitle, copy.rackMeta]);
    await expect(page.locator(".md-bp-rack-legend > span")).toHaveText([...copy.rackLegend]);
    await expect(page.locator(".md-bp-rack-note")).toHaveText(copy.rackNote);
    await expect(page.locator(".md-readout-band .md-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutNotes]);
    await expect(page.locator(".md-bp-windows .md-panel-head-title")).toHaveText(copy.windowsTitle);
    await expect(page.locator(".md-bp-windows .md-panel-head-meta")).toHaveText(copy.windowsMeta);
    await expect(page.locator(".md-bp-windows .md-bp-intro")).toHaveText(copy.windowsIntro);
    await expect(page.locator(".md-bp-windows .md-panel-foot")).toHaveText(copy.windowsFoot);
    await expect(
      page.locator(".md-bp-windows").getByRole("img", { name: copy.guardLabel, exact: true }),
    ).toBeVisible();

    await revealAll(page);
    await expect(page.locator(".md-bp-avoids .md-panel-head-title")).toHaveText(copy.avoidsTitle);
    await expect(page.locator(".md-bp-avoids .md-panel-head-meta")).toHaveText(copy.avoidsMeta);
    await expect(page.locator(".md-bp-avoids .md-bp-intro")).toHaveText(copy.avoidsIntro);
    await expect(page.locator(".md-bp-register .md-panel-head-title")).toHaveText(
      copy.registerTitle,
    );
    await expect(page.locator(".md-bp-register .md-panel-head-meta")).toHaveText(
      copy.registerMeta,
    );
    await expect(page.locator(".md-bp-register .md-bp-intro")).toHaveText(copy.registerIntro);
    await expect(page.locator(".md-bp-group-title")).toHaveText([...copy.groupTitles]);
    await expect(page.locator(".md-bp-group-en").first()).toHaveText(copy.lowNote);
    await expect(page.locator(".md-bp-group-meta")).toHaveText([...copy.groupMetas]);
    await expect(page.locator(".md-bp-band-name")).toHaveText(BANDS);
    const unit = locale === "zh" ? "子段" : locale === "en" ? "segment" : "subbanda";
    const counts = [1, 1, 3, 3, 2, 1, 1, 2, 2, 2, 2, 2, 3, 5, 3];
    await expect(page.locator(".md-bp-band-count")).toHaveText(
      counts.map((n) => {
        if (locale === "zh") return `${n} ${unit}`;
        return `${n} ${n === 1 ? unit : locale === "en" ? "segments" : "subbandas"}`;
      }),
    );
    await expect(page.locator(".md-bp-chip[data-tone='accent']")).toHaveText(
      Array(12).fill(copy.phoneChip),
    );
    await expect(page.locator(".md-bp-chip[data-tone='blue']")).toHaveText(
      Array(3).fill(copy.cwChip),
    );
    await expect(page.locator(".md-provenance-source")).toHaveText(copy.provenanceSource);
    await expect(page.locator(".md-provenance-date")).toHaveText(copy.provenanceDate);

    if (locale !== "zh") {
      for (const text of await page.locator(".md-bp-page").allInnerTexts()) {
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
        const legend = q(".md-bp-rack-legend");
        const keys = Array.from(legend.querySelectorAll("[data-modes]"), (key) =>
          key.getBoundingClientRect(),
        );
        const note = q(".md-bp-rack-legend-note").getBoundingClientRect();
        const labels = Array.from(
          document.querySelectorAll(
            ".md-bp-scope, .md-bp-rack-head span:first-child, .md-bp-rack-legend > span, .md-bp-rack-note, .md-readout-band .md-label, .md-readout-band i, .md-bp-intro, .md-panel-foot, .md-bp-window-note, .md-bp-avoid-note, .md-bp-chip, .md-bp-band-count, .md-bp-group-title, .md-bp-group-en, .md-bp-group-meta, .md-bp-segtext",
          ),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headWidth: q(".md-page-head").getBoundingClientRect().width,
          headSideWidth: q(".md-bp-head-side").getBoundingClientRect().width,
          rackWidth: q(".md-bp-rack").getBoundingClientRect().width,
          rackCols: cols(".md-bp-rack-rows"),
          legendWidth: legend.getBoundingClientRect().width,
          legendGap: parseFloat(getComputedStyle(legend).columnGap),
          keyWidths: keys.map((key) => key.width),
          noteWidth: note.width,
          noteBelowKeys: keys.every((key) => note.top >= key.bottom),
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          windowCols: cols(".md-bp-window"),
          avoidCols: cols(".md-bp-avoid"),
          bandHeadCols: cols(".md-bp-band-head"),
          segrowCols: cols(".md-bp-segrow"),
          bandNameSize: cs(".md-bp-band-name").fontSize,
          bandNameFont: cs(".md-bp-band-name").fontFamily,
          rangeFont: cs(".md-bp-band-range").fontFamily,
          minLabel: Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize))),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(360, 0);
        expect(layout.rackWidth, tag).toBeCloseTo(360, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headWidth, 0);
        expect(layout.rackWidth, tag).toBeCloseTo(layout.headWidth, 0);
        expect(layout.keyWidths, tag).toHaveLength(3);
        for (const keyWidth of layout.keyWidths) {
          expect(keyWidth, tag).toBeCloseTo((layout.legendWidth - 2 * layout.legendGap) / 3, 0);
        }
        expect(layout.noteWidth, tag).toBeCloseTo(layout.legendWidth, 0);
        expect(layout.noteBelowKeys, tag).toBe(true);
      }
      expect(layout.rackCols, tag).toBe(width >= 1024 || width < 720 ? 1 : 2);
      expect(layout.readoutCols, tag).toBe(width >= 900 ? 4 : 2);
      expect(layout.readoutSize, tag).toBe(width < 480 ? "20px" : "24px");
      expect(layout.windowCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.avoidCols, tag).toBe(width >= 720 ? 3 : 2);
      expect(layout.bandHeadCols, tag).toBe(width >= 720 ? 3 : 2);
      expect(layout.segrowCols, tag).toBe(width >= 720 ? 3 : 2);
      expect(layout.bandNameSize, tag).toBe(width < 480 ? "17px" : "19px");
      expect(layout.bandNameFont, tag).toBe(layout.rangeFont);
      expect(layout.bandNameFont, tag).toMatch(/mono/i);
      if (locale === "zh") {
        expect(layout.minLabel, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风波段规划：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openBandPlan(page, { theme, locale });
    await revealAll(page);
    await waitSettled(page);
    // 分隔点对读屏隐藏，axe 不会替我们检查它。文字色对页面底色的阈值由 modern_a11y 守卫。
    const separators = page.locator(".md-bp-count i");
    await expect(separators).toHaveCount(3);
    const muted = await tokenColor(page, "--md-fg-muted");
    for (const dot of await separators.all()) await expect(dot).toHaveCSS("color", muted);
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

test("像素风波段规划：保留旧版表格与卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/bandplan");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-bp-page")).toHaveCount(0);
  await expect(page.locator("main table")).toHaveCount(2);
  await expect(page.getByRole("table", { name: "题库中的频率窗口（按调制方式）" })).toBeVisible();
  await expect(page.locator("main")).toContainText(COPY.zh.windowsIntro);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("135.7–137.8 kHz");
  expect(mainText).toContain("仅 CW / 窄带数据（LF");
  expect(mainText).toContain("29.3–29.51 MHz");
});
