import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风模拟模式（`/analog-modes`，S9 模式台 MODE BENCH）。
 *
 * 覆盖：页头派生计数 / 5 行带宽谱 / 模式机架 5 条模式 × 7 字段与共用对数带宽尺 /
 * 边带惯例三泳道与适用范围 / 模拟 vs 数字波形卡 / 行悬停 / 三语 × 多档宽度版式与
 * 不溢出 / 深浅色 axe 扫描；像素风保留旧 6 列表，只做冒烟。
 */

const MODES = [
  {
    key: "cw",
    name: "等幅电报",
    abbr: "CW",
    emission: "A1A",
    bandwidth: "100–300 Hz",
    desc: "键控载波通断，用莫尔斯电码通信。",
    pros: "带宽极窄、能量集中，弱信号下仍可抄收，穿透力强。",
    usage: "远距离 DX、弱信号、应急通信",
  },
  {
    key: "ssb",
    name: "单边带",
    abbr: "SSB",
    emission: "J3E",
    bandwidth: "约 2.7 kHz",
    desc: "抑制载波与一个边带，只传一个边带（USB / LSB）。",
    pros: "功率利用率高，典型话音（单边带）条件下约为 AM 的 4 倍（经验值，随调制深度变化）。",
    usage: "HF 话音通信主力",
  },
  {
    key: "am",
    name: "双边带调幅",
    abbr: "AM",
    emission: "A3E",
    bandwidth: "约 6 kHz",
    desc: "载波加两个边带，设备简单。",
    pros: "音质好、解调简单。",
    usage: "广播、航空、部分业余通信",
  },
  {
    key: "fm",
    name: "调频",
    abbr: "FM",
    emission: "F3E",
    bandwidth: "12.5 / 25 kHz",
    desc: "频率调制，抗干扰能力强。",
    pros: "音质好、有捕获效应，强信号压制弱信号。",
    usage: "VHF/UHF 本地、中继台",
  },
  {
    key: "sstv",
    name: "慢扫描电视",
    abbr: "SSTV",
    emission: "F3F",
    bandwidth: "约 2.5 kHz",
    desc: "用语音信道传输静止图像。",
    pros: "可在 SSB 带宽内传图。",
    usage: "图像传输、通联奖状",
  },
] as const;

const COPY = {
  zh: {
    title: "模拟模式",
    suffix: "ANALOG MODES",
    count: "5 模式 · 4 条惯例 · 2 组对比",
    subtitle: "CW 等幅波 · SSB 单边带 · AM 调幅 · FM 调频 · SSTV 慢扫描电视",
    rackMeta: "5 模式 · 7 字段 · 同一把对数尺",
    sideMeta: "4 条 · 按 10MHz 分界",
    compareMeta: "2 组 · 一句话对比",
    rackTitle: "模式机架 / MODE RACK",
    sideTitle: "边带惯例 / SIDEBAND",
    compareTitle: "模拟 vs 数字 / ANALOG vs DIGITAL",
  },
  en: {
    title: "Analog Modes",
    suffix: "ANALOG MODES",
    count: "5 modes · 4 conventions · 2 comparisons",
    subtitle: "CW · SSB · AM · FM · SSTV slow-scan TV",
    rackMeta: "5 modes · 7 fields · one log scale",
    sideMeta: "4 rules · split at 10MHz",
    compareMeta: "2 pairs · one-line comparison",
    rackTitle: "MODE RACK",
    sideTitle: "SIDEBAND",
    compareTitle: "ANALOGUE vs DIGITAL",
  },
  es: {
    title: "Modos analógicos",
    suffix: "MODOS ANALÓGICOS",
    count: "5 modos · 4 convenciones · 2 comparaciones",
    subtitle: "CW · SSB · AM · FM · SSTV TV de barrido lento",
    rackMeta: "5 modos · 7 campos · una escala logarítmica",
    sideMeta: "4 reglas · corte en 10MHz",
    compareMeta: "2 pares · comparación en una frase",
    rackTitle: "BASTIDOR DE MODOS / MODE RACK",
    sideTitle: "CONVENCIONES DE BANDA LATERAL / SIDEBAND",
    compareTitle: "ANALÓGICO vs DIGITAL / ANALOG vs DIGITAL",
  },
} as const;

async function openModes(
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
  await page.goto("/analog-modes");
  await page.waitForSelector(".md-am-page");
  await waitSettled(page);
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

test("现代风模拟模式：页头、带宽谱与模式机架由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");

  const title = page.getByRole("heading", { level: 1, name: "模拟模式" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / ANALOG");
  await expect(page.locator(".md-am-title-en")).toHaveText("ANALOG MODES");
  await expect(page.locator(".md-am-count")).toHaveText("5 模式 · 4 条惯例 · 2 组对比");
  await expect(page.locator(".md-lede")).toHaveText(
    "CW 等幅波 · SSB 单边带 · AM 调幅 · FM 调频 · SSTV 慢扫描电视",
  );
  await expect(page.locator(".md-am-scope")).toHaveText(
    "只做传统模拟话音与电报模式的速查：名称 / 发射类别 / 典型带宽 / 说明 / 特点 / 典型用途。",
  );
  await expect(page.locator(".md-am-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · READ",
  ]);

  // 页头带宽谱：5 行（缩写 + 迷你轨道 + 原文读数），轨道与刻度都 aria-hidden。
  const spectrum = page.locator(".md-am-spectrum");
  await expect(spectrum).toBeVisible();
  await expect(spectrum.locator(".md-am-spectrum-head span")).toHaveText([
    "带宽谱 / BANDWIDTH",
    "100Hz–30k · 对数轴",
  ]);
  await expect(spectrum.locator(".md-am-spec-row")).toHaveCount(5);
  await expect(spectrum.locator(".md-am-spec-abbr")).toHaveText(MODES.map((m) => m.abbr));
  await expect(spectrum.locator(".md-am-spec-value")).toHaveText(MODES.map((m) => m.bandwidth));
  await expect(spectrum.locator(".md-am-track")).toHaveCount(5);
  await expect(spectrum.locator(".md-am-track").first()).toHaveAttribute("aria-hidden", "true");
  await expect(spectrum.locator(".md-am-track").first().locator(".md-am-grid")).toHaveCount(6);
  await expect(spectrum.locator(".md-am-track").first().locator(".md-am-bar")).toHaveCount(1);
  await expect(spectrum.locator(".md-am-track").nth(1).locator(".md-am-bar")).toHaveCount(1);
  await expect(spectrum.locator(".md-am-track").nth(3).locator(".md-am-bar")).toHaveCount(2);

  // 模式机架：面板头 + 6 刻度对数轴 + 5 行 × 7 字段。
  const rack = page.locator(".md-am-rack");
  const rackTitle = rack.locator(".md-panel-head-title");
  await expect(rackTitle).toHaveText("模式机架 / MODE RACK");
  await expect(rackTitle).toHaveJSProperty("tagName", "H2");
  expect(await rackTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(rack.locator(".md-panel-head-meta")).toHaveText(
    "5 模式 · 7 字段 · 同一把对数尺",
  );
  await expect(rack.locator(".md-am-axis-title")).toHaveText("带宽 / BANDWIDTH");
  await expect(rack.locator(".md-am-axis-note")).toHaveText("对数轴 · 100Hz–30kHz");
  const axis = rack.locator(".md-am-axis-track");
  await expect(axis).toHaveAttribute("aria-hidden", "true");
  await expect(axis.locator(".md-am-axis-tick span")).toHaveText([
    "100Hz",
    "300",
    "1k",
    "3k",
    "10k",
    "30k",
  ]);
  await expect(axis.locator('.md-am-axis-tick[data-major="1"]')).toHaveCount(4);
  await expect(axis.locator(".md-am-axis-tick span").first()).toHaveCSS("font-style", "normal");
  await expect(rack.locator(".md-am-panel-foot")).toHaveText(
    "带宽条按带宽原文派生：范围画成横条、典型值画成刻度；右侧读数与原文逐字照录，两者冲突时以读数为准。",
  );

  const rows = rack.locator(".md-am-mode");
  await expect(rows).toHaveCount(5);
  await expect(rack.locator(".md-am-mode-name").first()).toHaveJSProperty("tagName", "H3");
  for (const [index, mode] of MODES.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-mode", mode.key);
    await expect(row.locator(".md-am-mode-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-am-mode-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-am-mode-name")).toHaveText(mode.name);
    await expect(row.locator(".md-am-mode-abbr")).toHaveText(mode.abbr);
    await expect(row.locator(".md-am-emission-label")).toHaveText("发射类别");
    await expect(row.locator(".md-am-emission")).toHaveText(mode.emission);
    await expect(row.locator(".md-am-bw-label")).toHaveText("典型带宽");
    await expect(row.locator(".md-am-bw-value")).toHaveText(mode.bandwidth);
    await expect(row.locator(".md-am-field-label")).toHaveText(["说明", "特点", "典型用途"]);
    await expect(row.locator(".md-am-field-value")).toHaveText([mode.desc, mode.pros, mode.usage]);
    const track = row.locator(".md-am-track");
    await expect(track).toHaveAttribute("aria-hidden", "true");
    await expect(track.locator(".md-am-grid")).toHaveCount(6);
  }
  // 范围 = 横条，典型值 = 7px 刻度，FM 双档 = 双刻度。
  await expect(rack.locator('.md-am-mode[data-mode="cw"] .md-am-bar')).toHaveAttribute(
    "data-kind",
    "span",
  );
  await expect(rack.locator('.md-am-mode[data-mode="ssb"] .md-am-bar')).toHaveAttribute(
    "data-kind",
    "point",
  );
  await expect(rack.locator('.md-am-mode[data-mode="fm"] .md-am-bar')).toHaveCount(2);
  await expect(rack.locator('.md-am-mode[data-mode="fm"] .md-am-bar[data-kind="point"]')).toHaveCount(2);

  // 轴与五条轨道逐像素对齐；条位置与对数轴百分比一致。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const track = document.querySelector(".md-am-axis-track") as HTMLElement;
    const axisRect = rect(track);
    const rows = [...document.querySelectorAll(".md-am-mode")].map((row) => {
      const rowTrack = row.querySelector(".md-am-track") as HTMLElement;
      const r = rect(rowTrack);
      return {
        left: Math.round(r.left),
        right: Math.round(r.right),
        cols: getComputedStyle(row).gridTemplateColumns.split(" "),
        height: Math.round(rect(row).height),
      };
    });
    const ticks = [...document.querySelectorAll(".md-am-axis-tick")].map((tick) => {
      const span = tick.querySelector("span") as HTMLElement;
      return {
        major: tick.getAttribute("data-major"),
        left: Math.round(rect(tick).left),
        label: span.textContent,
      };
    });
    const cwTrack = document.querySelector('.md-am-mode[data-mode="cw"] .md-am-track') as HTMLElement;
    const cwBar = cwTrack.querySelector(".md-am-bar") as HTMLElement;
    const fmTrack = document.querySelector('.md-am-mode[data-mode="fm"] .md-am-track') as HTMLElement;
    const fmBars = [...fmTrack.querySelectorAll(".md-am-bar")].map((b) => rect(b));
    const cs = getComputedStyle(document.querySelector(".md-am-mode")!);
    return {
      axisLeft: Math.round(axisRect.left),
      axisRight: Math.round(axisRect.right),
      rows,
      ticks,
      cwSpanRatio: rect(cwBar).width / rect(cwTrack).width,
      fmCenters: fmBars.map((b) => Math.round(((b.left + b.width / 2 - rect(fmTrack).left) / rect(fmTrack).width) * 10000) / 100),
      cols: cs.gridTemplateColumns,
      areas: cs.gridTemplateAreas,
      headGap: parseFloat(getComputedStyle(document.querySelector(".md-page-head")!).columnGap),
    };
  });
  expect(geometry.headGap, "页头列距取共享 --md-page-head-gap = 20px").toBe(20);
  for (const row of geometry.rows) {
    expect(row.left, "轴与轨道左边界").toBe(geometry.axisLeft);
    expect(row.right, "轴与轨道右边界").toBe(geometry.axisRight);
  }
  expect(geometry.ticks.map((t) => t.label)).toEqual(["100Hz", "300", "1k", "3k", "10k", "30k"]);
  expect(geometry.ticks.map((t) => t.major)).toEqual(["1", "0", "1", "0", "1", "1"]);
  expect(Math.abs(geometry.ticks[0].left - geometry.axisLeft)).toBeLessThanOrEqual(1);
  expect(Math.abs(geometry.ticks.at(-1)!.left - geometry.axisRight)).toBeLessThanOrEqual(1);
  expect(geometry.cwSpanRatio, "100–300 Hz 横条宽度").toBeGreaterThan(0.18);
  expect(geometry.cwSpanRatio, "100–300 Hz 横条宽度").toBeLessThan(0.21);
  expect(geometry.fmCenters[0], "12.5 kHz 刻度位置").toBeGreaterThan(84);
  expect(geometry.fmCenters[0], "12.5 kHz 刻度位置").toBeLessThan(85.5);
  expect(geometry.fmCenters[1], "25 kHz 刻度位置").toBeGreaterThan(96);
  expect(geometry.fmCenters[1], "25 kHz 刻度位置").toBeLessThan(97.5);
  const cols = geometry.cols.split(" ");
  expect(cols).toHaveLength(3);
  expect(cols[0]).toBe("44px");
  expect(cols[2]).toBe("190px");
  expect(parseFloat(cols[1])).toBeGreaterThan(700);
  expect(geometry.areas).toContain('"no id readout"');
});

test("现代风模拟模式：边带惯例与模拟 vs 数字由真实数据支撑", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  const side = page.locator(".md-am-side");
  const sideTitle = side.locator(".md-panel-head-title");
  await expect(sideTitle).toHaveText("边带惯例 / SIDEBAND");
  await expect(sideTitle).toHaveJSProperty("tagName", "H2");
  await expect(side.locator(".md-panel-head-meta")).toHaveText("4 条 · 按 10MHz 分界");

  const lsb = side.locator('.md-am-lane[data-lane="lsb"]');
  await expect(lsb.locator(".md-am-lane-side")).toHaveText("LSB");
  await expect(lsb.locator(".md-am-lane-freq")).toHaveText("10MHz 以下");
  await expect(lsb.locator(".md-am-lane-bands i")).toHaveText(["80m", "40m"]);
  await expect(lsb.locator(".md-am-lane-bands")).toHaveAttribute("aria-hidden", "true");
  await expect(lsb.locator(".md-am-lane-text")).toHaveText(
    "10 MHz 以下（80m、40m 等）惯例使用 LSB（下边带）。",
  );

  const usb = side.locator('.md-am-lane[data-lane="usb"]');
  await expect(usb.locator(".md-am-lane-side")).toHaveText("USB");
  await expect(usb.locator(".md-am-lane-freq")).toHaveText("10MHz 以上");
  await expect(usb.locator(".md-am-lane-bands i")).toHaveText(["20m", "15m", "10m"]);
  await expect(usb.locator(".md-am-lane-text")).toHaveText(
    "10 MHz 以上（20m、15m、10m 等）惯例使用 USB（上边带）。",
  );

  const hinge = side.locator(".md-am-hinge");
  await expect(hinge).toHaveAttribute("aria-hidden", "true");
  await expect(hinge.locator(".md-am-hinge-label")).toHaveText("10 MHz");
  await expect(hinge.locator(".md-am-hinge-cap")).toHaveText("分界");

  const special = side.locator('.md-am-lane[data-lane="special"]');
  await expect(special.locator(".md-am-lane-side")).toHaveText("USB");
  await expect(special.locator(".md-am-lane-freq")).toHaveText("特殊波段");
  await expect(special.locator(".md-am-lane-flag")).toHaveText("统一使用");
  await expect(special.locator(".md-am-lane-text")).toHaveText(
    "VHF/UHF 及 60m、30m 等特殊波段统一使用 USB。",
  );

  const note = side.locator(".md-am-side-note");
  await expect(note.locator(".md-am-note-badge")).toHaveText("注");
  await expect(note.locator(".md-am-note-label")).toHaveText("边带约定的适用范围");
  await expect(note.locator(".md-am-note-text")).toHaveText(
    "边带约定只针对话音类模式。CW 无上下边带之分，工作在载波频率附近（靠音频差拍听音调）；" +
      "数据模式不能一概说「不使用边带约定」—— FT8 / FT4 / JS8 / WSPR 等 WSJT-X 系模式各波段统一用 USB，10MHz 以下也不例外；" +
      "PSK31 多数软件默认 USB，但 40m 及以下仍有 LSB 惯例；SSTV / RTTY 等仍按所在波段的 LSB / USB 惯例。",
  );

  // 模拟 vs 数字：两张卡 + 波形示意（装饰）+ 脚注。
  const compare = page.locator(".md-am-compare");
  const compareTitle = compare.locator(".md-panel-head-title");
  await expect(compareTitle).toHaveText("模拟 vs 数字 / ANALOG vs DIGITAL");
  await expect(compareTitle).toHaveJSProperty("tagName", "H2");
  await expect(compare.locator(".md-panel-head-meta")).toHaveText("2 组 · 一句话对比");
  const cards = compare.locator(".md-am-compare-card");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toHaveAttribute("data-kind", "analog");
  await expect(cards.nth(1)).toHaveAttribute("data-kind", "digital");
  await expect(compare.locator(".md-am-compare-title")).toHaveText(["模拟模式", "数字模式"]);
  await expect(compare.locator(".md-am-compare-text")).toHaveText([
    "连续波形承载信息，设备简单、话音自然，但抗噪声相对弱。",
    "离散编码，弱信号解码能力强、带宽窄，适合数据与远距离。",
  ]);
  await expect(compare.locator(".md-am-compare-glyph")).toHaveCount(2);
  for (const glyph of await compare.locator(".md-am-compare-glyph").all()) {
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
  }
  const accent = await tokenColor(page, "--md-accent");
  const blue = await tokenColor(page, "--md-blue");
  await expect(cards.nth(0).locator(".md-am-compare-glyph")).toHaveCSS("color", accent);
  await expect(cards.nth(1).locator(".md-am-compare-glyph")).toHaveCSS("color", blue);
  await expect(compare.locator(".md-am-panel-foot")).toHaveText(
    "波形示意是呈现派生：连续波形 / 离散编码，仅用于区分两类模式，不表示具体调制参数。",
  );
});

test("现代风模拟模式：模式行悬停只换底色，不改布局与指针", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openModes(page);
  const row = page.locator(".md-am-mode").first();
  await expect(row).toHaveCSS("transition-property", "background-color");
  const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
  const height = await row.evaluate((el) => getComputedStyle(el).height);
  await row.hover();
  await expect(row).not.toHaveCSS("background-color", before);
  expect(await row.evaluate((el) => getComputedStyle(el).height)).toBe(height);
  expect(await row.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风模拟模式：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openModes(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-am-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-am-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-am-rack .md-panel-head-meta")).toHaveText(copy.rackMeta);
    await expect(page.locator(".md-am-side .md-panel-head-meta")).toHaveText(copy.sideMeta);
    await expect(page.locator(".md-am-compare .md-panel-head-meta")).toHaveText(copy.compareMeta);
    await expect(page.locator(".md-am-rack .md-panel-head-title")).toHaveText(copy.rackTitle);
    await expect(page.locator(".md-am-side .md-panel-head-title")).toHaveText(copy.sideTitle);
    await expect(page.locator(".md-am-compare .md-panel-head-title")).toHaveText(copy.compareTitle);
    await expect(page.locator(".md-am-scope")).not.toContainText("{}");

    // 中文原文经知识库词典翻译；外语界面不应残留中文正文。
    if (locale === "zh") {
      await expect(page.locator(".md-am-mode-name")).toHaveText(MODES.map((m) => m.name));
    } else {
      await expect
        .poll(
          () =>
            page.locator(".md-am-lane-text").first().evaluate((el) => el.textContent || ""),
          { message: `${locale} 边带条文译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-am-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const axis = q(".md-am-axis-track").getBoundingClientRect();
        const tracks = [...document.querySelectorAll(".md-am-mode .md-am-track")].map(
          (el) => el.getBoundingClientRect(),
        );
        const heads = [".md-am-rack", ".md-am-side", ".md-am-compare"].map((panel) => {
          const title = q(`${panel} .md-panel-head-title`).getBoundingClientRect();
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          const wrapped = rect.top >= title.bottom;
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
            wrapped,
            gap: Math.round(rect.left - (wrapped ? title.left : title.right)),
          };
        });
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headRow: cs(".md-page-head-actions").gridRowStart,
          tagGap: Math.round(
            q(".md-am-head-tags").getBoundingClientRect().top -
              q(".md-am-scope").getBoundingClientRect().bottom,
          ),
          spectrumDisplay: cs(".md-am-spectrum").display,
          modeCols: cs(".md-am-mode").gridTemplateColumns.split(" ").length,
          textCols: cs(".md-am-mode-text").gridTemplateColumns.split(" ").length,
          readout: cs(".md-am-mode").gridTemplateColumns.split(" ").at(-1),
          sideCols: cs(".md-am-side-grid").gridTemplateColumns.split(" ").length,
          compareCols: cs(".md-am-compare-grid").gridTemplateColumns.split(" ").length,
          axisAligned:
            tracks.length === 5 &&
            tracks.every(
              (t) => Math.abs(t.left - axis.left) <= 1 && Math.abs(t.right - axis.right) <= 1,
            ),
          axisMargin: cs(".md-am-axis-track").marginLeft,
          heads,
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-am-emission-label, .md-am-bw-label, .md-am-field-label, .md-am-lane-freq, .md-am-lane-flag, .md-am-note-badge, .md-am-note-label, .md-am-axis-title, .md-am-axis-note",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
          tickSizes: Array.from(document.querySelectorAll(".md-am-axis-tick span"), (el) =>
            parseFloat(getComputedStyle(el).fontSize),
          ),
          laneBands: Array.from(document.querySelectorAll(".md-am-lane-bands i"), (el) =>
            el.textContent,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.axisAligned, `${tag} 轴与轨道对齐`).toBe(true);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      for (const head of layout.heads) {
        expect(head.visible, `${tag} ${head.panel} 口径可见`).toBe(true);
        if (width < 720) {
          expect.soft(head.gap, `${tag} ${head.panel} 同行相隔 10px，换行左对齐`).toBe(
            head.wrapped ? 0 : 10,
          );
        }
      }
      if (width === 390 && locale === "es") {
        expect(layout.heads.some((h) => h.wrapped), `${tag} 长译文确实覆盖换行场景`).toBe(true);
      }
      expect(layout.laneBands, `${tag} 波段 chips 取自条文`).toEqual(
        ["80m", "40m", "20m", "15m", "10m"],
      );
      if (locale === "zh") {
        expect(layout.labelSizes.length, `${tag} 中文标签已渲染`).toBeGreaterThan(0);
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      expect(layout.tickSizes, `${tag} 六个轴刻度字号`).toEqual(Array(6).fill(width < 720 ? 9.5 : 10));
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.spectrumDisplay, tag).not.toBe("none");
        expect(layout.readout, tag).toBe("190px");
        expect(layout.textCols, tag).toBe(2);
        expect(layout.sideCols, tag).toBe(3);
        expect(layout.compareCols, tag).toBe(2);
        expect(layout.modeCols, tag).toBe(3);
        expect(layout.axisMargin, tag).not.toBe("0px");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.headRow, tag).toBe("5");
        expect.soft(layout.tagGap, `${tag} 范围说明与标签行间距`).toBe(width < 720 ? 8 : 10);
        expect(layout.spectrumDisplay, tag).toBe("none");
        if (width >= 720) {
          expect(layout.readout, tag).toBe("150px");
          expect(layout.textCols, tag).toBe(1);
          expect(layout.sideCols, tag).toBe(3);
          expect(layout.compareCols, tag).toBe(2);
          expect(layout.modeCols, tag).toBe(3);
        } else {
          expect(layout.readout, `${tag} 窄屏读数不设固定列宽`).not.toMatch(/^(150|190)px$/);
          expect(layout.textCols, tag).toBe(1);
          expect(layout.sideCols, tag).toBe(1);
          expect(layout.compareCols, tag).toBe(1);
          expect(layout.modeCols, tag).toBe(2);
          expect(layout.axisMargin, tag).toBe("0px");
        }
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-am-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 390, "es"],
] as const) {
  test(`现代风模拟模式：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openModes(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
    // 一次跳到底可能越过整块面板，axe 会漏掉仍透明的正文。
    for (const selector of [".md-am-rack", ".md-am-side", ".md-am-compare"]) {
      const panel = page.locator(selector);
      await expect(panel).toBeVisible();
      await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(panel).toBeInViewport();
      await settleReveal(page);
      await expect(panel).toHaveCSS("opacity", "1");
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await settleReveal(page);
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

test("像素风模拟模式：保留旧表格与两张清单卡", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/analog-modes");
  await expect(page.getByRole("heading", { name: "模拟模式" })).toBeVisible();
  await expect(page.locator(".md-am-page")).toHaveCount(0);
  await expect(page.locator("main table tbody tr")).toHaveCount(5);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("等幅电报");
  expect(mainText).toContain("USB / LSB 边带选择惯例");
  expect(mainText).toMatch(/模拟\s*VS\s*数字/i);
});
