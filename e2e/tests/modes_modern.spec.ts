import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  expectTextBaselines,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风数字模式（`/modes`，S9 模式图谱 DIGITAL MODE ATLAS）。
 *
 * 覆盖：页头派生计数与类型分族面板 / 共用 5Hz–20kHz 对数轴与 19 条轨道逐像素对齐 /
 * 语音 5 与数据 14 两族 19 条模式 × 5 字段逐字照录 / 数值刻度与 4 条文字读数基线 /
 * 7 张用途索引卡与派生模式 chips / 语音橙、数据蓝与用途卡悬停 / 三语 × 10 档宽度版式 /
 * 五档深浅色 axe 扫描；像素风保留旧四列表与用途清单，只做冒烟。
 */

type ModeFixture = {
  key: string;
  no: string;
  family: "voice" | "data";
  name: string;
  abbr: string;
  kind: string;
  bandwidth: string;
  desc: string;
  marks?: number[];
  text?: boolean;
};

const MODES: ModeFixture[] = [
  {
    key: "d-star",
    no: "01",
    family: "voice",
    name: "D-STAR",
    abbr: "",
    kind: "数字语音 / 数据",
    bandwidth: "6.25 kHz",
    desc: "日本业余无线电联盟制定的数字语音与数据标准，支持中继台联网。",
    marks: [85.98],
  },
  {
    key: "dmr",
    no: "02",
    family: "voice",
    name: "数字对讲",
    abbr: "DMR",
    kind: "数字语音 / 数据",
    bandwidth: "12.5 kHz（TDMA 两路）",
    desc: "欧洲电信标准协会标准，采用时分多址，一个信道可同时传两路语音。",
    marks: [94.33],
  },
  {
    key: "ysf / c4fm",
    no: "03",
    family: "voice",
    name: "融合数字语音",
    abbr: "YSF / C4FM",
    kind: "数字语音 / 数据",
    bandwidth: "12.5 kHz",
    desc: "八重洲 System Fusion，采用 C4FM 调制，可与模拟调频兼容。",
    marks: [94.33],
  },
  {
    key: "freedv",
    no: "04",
    family: "voice",
    name: "开源数字语音",
    abbr: "FreeDV",
    kind: "数字语音",
    bandwidth: "约 1.1 kHz",
    desc: "基于开源 Codec2 声码器，可在 HF 窄带中传输数字话音。",
    marks: [65.03],
  },
  {
    key: "m17",
    no: "05",
    family: "voice",
    name: "开源数字语音协议",
    abbr: "M17",
    kind: "数字语音 / 数据",
    bandwidth: "约 9 kHz（4FSK，4800 符号/秒）",
    desc: "完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，面向开放生态。",
    marks: [90.37],
  },
  {
    key: "ft8",
    no: "06",
    family: "data",
    name: "FT8",
    abbr: "",
    kind: "数据",
    bandwidth: "约 50 Hz",
    desc: "15 秒一个周期的弱信号数字模式，能在很弱的信号下完成简短通联。",
    marks: [27.76],
  },
  {
    key: "ft4",
    no: "07",
    family: "data",
    name: "FT4",
    abbr: "",
    kind: "数据",
    bandwidth: "约 90 Hz",
    desc: "7.5 秒一个周期，适合竞赛等快速交换的弱信号模式。",
    marks: [34.85],
  },
  {
    key: "jt65",
    no: "08",
    family: "data",
    name: "JT65",
    abbr: "",
    kind: "数据",
    bandwidth: "约 180 Hz",
    desc: "1 分钟一个周期，曾用于 EME 月面反射与 HF 小功率；现已淘汰，EME 改用 Q65（两者不兼容）。",
    marks: [43.21],
  },
  {
    key: "psk31",
    no: "09",
    family: "data",
    name: "PSK31",
    abbr: "",
    kind: "数据",
    bandwidth: "约 31 Hz",
    desc: "31.25 波特的窄带相移键控文字聊天模式。",
    marks: [22.0],
  },
  {
    key: "rtty",
    no: "10",
    family: "data",
    name: "无线电传",
    abbr: "RTTY",
    kind: "数据",
    bandwidth: "约 270 Hz",
    desc: "用频移键控传送文字，业余常用 45.45 波特、频移 170Hz。",
    marks: [48.09],
  },
  {
    key: "sstv",
    no: "11",
    family: "data",
    name: "慢扫描电视",
    abbr: "SSTV",
    kind: "数据（图像）",
    bandwidth: "话音带宽内",
    desc: "在话音带宽内逐行传送静止图像，国际空间站常开展 SSTV 活动。",
    text: true,
  },
  {
    key: "aprs",
    no: "12",
    family: "data",
    name: "位置报告",
    abbr: "APRS",
    kind: "数据（AX.25）",
    bandwidth: "分组信道",
    desc: "通过分组数据自动上报位置和短信息，国内常用 144.640MHz。",
    text: true,
  },
  {
    key: "packet",
    no: "13",
    family: "data",
    name: "分组无线电",
    abbr: "Packet",
    kind: "数据（AX.25）",
    bandwidth: "分组信道",
    desc: "把数据分成带地址的数据包传输，常用 AX.25 协议。",
    text: true,
  },
  {
    key: "wspr",
    no: "14",
    family: "data",
    name: "弱信号报告",
    abbr: "WSPR",
    kind: "数据",
    bandwidth: "约 6 Hz",
    desc: "超窄带弱信号信标模式，用于探测与报告电波传播。",
    marks: [2.2],
  },
  {
    key: "js8call",
    no: "15",
    family: "data",
    name: "弱信号聊天",
    abbr: "JS8Call",
    kind: "数据",
    bandwidth: "约 50 Hz",
    desc: "基于 FT8 的信号结构，支持键盘实时文字聊天。",
    marks: [27.76],
  },
  {
    key: "pactor",
    no: "16",
    family: "data",
    name: "硬件 ARQ 数据",
    abbr: "PACTOR",
    kind: "数据（邮件）",
    bandwidth: "约 500 Hz",
    desc: "硬件 TNC 的 HF ARQ 协议，PACTOR 4 传输能力强，需专用调制解调器。",
    marks: [55.52],
  },
  {
    key: "ardop",
    no: "17",
    family: "data",
    name: "开源 ARQ 数据",
    abbr: "ARDOP",
    kind: "数据（邮件）",
    bandwidth: "约 500 Hz / 1.6 kHz",
    desc: "开源声卡 ARQ 调制，可作为 PACTOR 的替代用于 Winlink。",
    marks: [55.52, 69.55],
  },
  {
    key: "q65",
    no: "18",
    family: "data",
    name: "弱信号 Q65",
    abbr: "Q65",
    kind: "数据",
    bandwidth: "可变（窄至数十 Hz）",
    desc: "面向 EME 与极弱信号的现代模式，子模式可调；取代 JT65（两者不兼容）。",
    text: true,
  },
  {
    key: "vara",
    no: "19",
    family: "data",
    name: "高速 ARQ 声卡调制",
    abbr: "VARA",
    kind: "数据（邮件 / 文件）",
    bandwidth: "约 500 Hz / 2.3 kHz",
    desc: "VARA HF / VARA FM 自适应速率 ARQ 调制，Winlink 无线邮件常用。",
    marks: [55.52, 73.92],
  },
];

const USAGE = [
  { name: "弱信号远距离", chips: ["FT8", "FT4", "Q65"], text: "FT8 / FT4 / Q65 —— 极低信噪比下可靠解码。" },
  { name: "键盘实时聊天", chips: ["JS8Call", "PSK31", "RTTY"], text: "JS8Call / PSK31 / RTTY —— 逐字实时交流。" },
  { name: "竞赛快速交换", chips: ["FT4", "RTTY"], text: "FT4 / RTTY —— 周期短、交换快。" },
  {
    name: "EME 月面反射",
    chips: ["Q65"],
    text: "Q65 —— 对极弱信号与多普勒优化（JT65 已淘汰，与 Q65 不兼容）。",
  },
  { name: "图像传输", chips: ["SSTV"], text: "SSTV / 数字 SSTV —— 静止图像。" },
  { name: "位置与信标", chips: ["APRS", "WSPR"], text: "APRS / WSPR —— 广播位置或探测传播。" },
  { name: "应急邮件", chips: ["PACTOR", "ARDOP", "VARA"], text: "Winlink（Pactor / ARDOP / VARA）—— 收发电子邮件。" },
] as const;

const KINDS = [
  ["数字语音 / 数据", "4"],
  ["数字语音", "1"],
  ["数据", "8"],
  ["数据（图像）", "1"],
  ["数据（AX.25）", "2"],
  ["数据（邮件）", "2"],
  ["数据（邮件 / 文件）", "1"],
] as const;

const COPY = {
  zh: {
    title: "数字模式",
    suffix: "DIGITAL MODES",
    count: "19 模式 · 7 用途 · 7 类型",
    subtitle: "数字语音与数据模式 · 带宽 · 用途",
    scope:
      "只做数字语音与数据模式的速查：模式 / 缩写 / 类型 / 带宽 / 说明，以及 7 条按用途选模式的索引；" +
      "不展开具体软件安装、通联流程、设备参数或频率划分。",
    coverMeta: "7 种",
    atlasTitle: "模式图谱 / MODE ATLAS",
    atlasMeta: "19 模式 · 5 语音 / 14 数据 · 共用对数尺",
    usesTitle: "按用途选模式 / USE INDEX",
    usesMeta: "7 用途",
  },
  en: {
    title: "Digital Modes",
    suffix: "DIGITAL MODES",
    count: "19 modes · 7 uses · 7 types",
    subtitle: "Digital voice and data modes · bandwidth · uses",
    scope:
      "Quick reference for digital voice and data modes only: mode / abbreviation / type / bandwidth / description, " +
      "plus 7 mode-by-use indexes; no software installation, QSO procedures, equipment parameters or frequency plans.",
    coverMeta: "7 kinds",
    atlasTitle: "MODE ATLAS",
    atlasMeta: "19 modes · 5 voice / 14 data · one shared log scale",
    usesTitle: "USE INDEX",
    usesMeta: "7 uses",
  },
  es: {
    title: "Modos digitales",
    suffix: "MODOS DIGITALES",
    count: "19 modos · 7 usos · 7 tipos",
    subtitle: "Modos digitales de voz y datos · ancho de banda · usos",
    scope:
      "Solo consulta rápida de los modos digitales de voz y datos: modo / abreviatura / tipo / ancho de banda / descripción, " +
      "y 7 índices para elegir modo según el uso; sin instalación de software, procedimientos de QSO, parámetros de equipo ni planes de frecuencia.",
    coverMeta: "7 clases",
    atlasTitle: "ATLAS DE MODOS / MODE ATLAS",
    atlasMeta: "19 modos · 5 voz / 14 datos · una escala log común",
    usesTitle: "ELIGE UN MODO SEGÚN EL USO / USE INDEX",
    usesMeta: "7 usos",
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
  await page.goto("/modes");
  await page.waitForSelector(".md-dm-page");
  await waitSettled(page);
}

test("现代风数字模式：页头与类型分族由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");

  const title = page.getByRole("heading", { level: 1, name: "数字模式" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / DIGITAL");
  await expect(page.locator(".md-dm-title-en")).toHaveText("DIGITAL MODES");
  await expect(page.locator(".md-dm-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-dm-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-dm-head-tags .md-badge")).toHaveCount(0);

  // 右侧类型分族：拆分条 5 / 14、图例、7 类计数、数值带宽范围与最窄 / 最宽。
  const cover = page.locator(".md-dm-cover");
  await expect(cover).toBeVisible();
  await expect(cover.locator(".md-dm-cover-head span")).toHaveText([
    "类型分族 / KINDS",
    "7 种",
  ]);
  const split = cover.locator(".md-dm-split");
  await expect(split).toHaveAttribute("aria-hidden", "true");
  await expect(split.locator("i")).toHaveCount(2);
  const splitFamilies = await split.locator("i").evaluateAll((els) =>
    els.map((el) => ({
      family: el.getAttribute("data-family"),
      width: (el as HTMLElement).style.width,
    })),
  );
  expect(splitFamilies).toEqual([
    { family: "voice", width: "26.32%" },
    { family: "data", width: "73.68%" },
  ]);
  await expect(cover.locator(".md-dm-cover-legend span")).toHaveText(["语音 5", "数据 14"]);
  await expect(cover.locator(".md-dm-cover-legend i")).toHaveCount(2);
  for (const dot of await cover.locator(".md-dm-cover-legend i").all()) {
    await expect(dot).toHaveAttribute("aria-hidden", "true");
  }
  const kindRows = cover.locator(".md-dm-kind-row");
  await expect(kindRows).toHaveCount(7);
  await expect(kindRows.locator("span:nth-child(2)")).toHaveText(KINDS.map((k) => k[0]));
  await expect(kindRows.locator("span:last-child")).toHaveText(KINDS.map((k) => k[1]));
  await expect(kindRows.first()).toHaveAttribute("data-family", "voice");
  await expect(kindRows.nth(1)).toHaveAttribute("data-family", "voice");
  await expect(kindRows.nth(2)).toHaveAttribute("data-family", "data");
  const kindGeometry = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".md-dm-kind-row")].map(
      (el) => el.getBoundingClientRect().width,
    );
    return { first: rows[0], last: rows.at(-1)! };
  });
  expect(kindGeometry.last, "第 7 类通栏").toBeGreaterThan(kindGeometry.first * 1.5);

  await expect(cover.locator(".md-dm-range-head span")).toHaveText(["数值带宽 / RANGE"]);
  await expect(cover.locator(".md-dm-range-value")).toHaveText("6 Hz — 12.5 kHz");
  await expect(cover.locator(".md-dm-range-note")).toHaveText("最窄 WSPR · 最宽 DMR / YSF / C4FM");
});

test("现代风数字模式：19 条模式图谱沿共用对数尺落位", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  const atlas = page.locator(".md-dm-atlas");
  const atlasTitle = atlas.locator(".md-panel-head-title");
  await expect(atlasTitle).toHaveText("模式图谱 / MODE ATLAS");
  await expect(atlasTitle).toHaveJSProperty("tagName", "H2");
  await expect(atlas.locator(".md-panel-head-meta")).toHaveText(COPY.zh.atlasMeta);
  await expect(atlas.locator(".md-dm-axis-title")).toHaveText("带宽 / BANDWIDTH");
  await expect(atlas.locator(".md-dm-axis-note")).toHaveText("对数轴 · 5Hz–20kHz");
  const axis = atlas.locator(".md-dm-axis-track");
  await expect(axis).toHaveAttribute("aria-hidden", "true");
  await expect(axis.locator(".md-dm-axis-tick span")).toHaveText(["10Hz", "100", "1k", "10k"]);
  await expect(axis.locator('.md-dm-axis-tick[data-major="1"]')).toHaveCount(4);
  await expect(axis.locator(".md-dm-axis-tick span").first()).toHaveCSS("font-size", "10px");

  // 语音 5 / 数据 14 两条族带。
  const families = atlas.locator(".md-dm-family");
  await expect(families).toHaveCount(2);
  const voice = atlas.locator('.md-dm-family[data-family="voice"]');
  const data = atlas.locator('.md-dm-family[data-family="data"]');
  await expect(voice.locator(".md-dm-family-title")).toHaveText("语音");
  await expect(voice.locator(".md-dm-family-title")).toHaveJSProperty("tagName", "H3");
  await expect(voice.locator(".md-dm-family-en")).toHaveText("VOICE");
  await expect(voice.locator(".md-dm-family-count")).toHaveText("5 模式 · 01–05");
  await expect(voice.locator(".md-dm-mode")).toHaveCount(5);
  await expect(data.locator(".md-dm-family-title")).toHaveText("数据");
  await expect(data.locator(".md-dm-family-en")).toHaveText("DATA");
  await expect(data.locator(".md-dm-family-count")).toHaveText("14 模式 · 06–19");
  await expect(data.locator(".md-dm-mode")).toHaveCount(14);
  await expect(atlas.locator(".md-dm-panel-foot")).toHaveText(
    "带宽条数值部分按 5Hz–20kHz 对数轴落刻度，双档画两个刻度；" +
      "「话音带宽内 / 分组信道 / 可变」没有固定数值，只画基线并标「文字读数」。",
  );

  const rows = atlas.locator(".md-dm-mode");
  await expect(rows).toHaveCount(19);
  await expectTextBaselines(atlas.locator('.md-dm-track[data-kind="text"]'));
  await expect(rows.first().locator(".md-dm-mode-name")).toHaveJSProperty("tagName", "H4");
  for (const [index, mode] of MODES.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-family", mode.family);
    await expect(row).toHaveAttribute("data-mode", mode.key);
    await expect(row.locator(".md-dm-mode-no")).toHaveText(mode.no);
    await expect(row.locator(".md-dm-mode-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-dm-mode-name")).toHaveText(mode.name);
    if (mode.abbr === "") {
      await expect(row.locator(".md-dm-mode-abbr")).toHaveCount(0);
      await expect(row.locator(".md-dm-mode-name")).toHaveClass(/md-dm-mode-name--mono/);
    } else {
      await expect(row.locator(".md-dm-mode-abbr")).toHaveText(mode.abbr);
      await expect(row.locator(".md-dm-mode-name")).not.toHaveClass(/md-dm-mode-name--mono/);
    }
    await expect(row.locator(".md-dm-kind")).toHaveText(mode.kind);
    await expect(row.locator(".md-dm-kind")).toHaveAttribute(
      "data-tone",
      mode.family === "voice" ? "voice" : "data",
    );
    await expect(row.locator(".md-dm-readout-label")).toHaveText("带宽");
    await expect(row.locator(".md-dm-readout-value")).toHaveText(mode.bandwidth);
    await expect(row.locator(".md-dm-desc")).toHaveText(mode.desc);
    const track = row.locator(".md-dm-track");
    await expect(track).toHaveAttribute("aria-hidden", "true");
    await expect(track.locator(".md-dm-grid")).toHaveCount(4);
    if (mode.text) {
      await expect(track).toHaveAttribute("data-kind", "text");
      await expect(track.locator(".md-dm-track-note")).toHaveText("文字读数");
      await expect(track.locator(".md-dm-mark")).toHaveCount(0);
    } else {
      await expect(track).not.toHaveAttribute("data-kind", "text");
      await expect(track.locator(".md-dm-track-note")).toHaveCount(0);
      await expect(track.locator(".md-dm-mark")).toHaveCount(mode.marks?.length ?? 0);
    }
  }

  // 轴与 19 条轨道逐像素对齐；刻度 / 模式标记位置与 5Hz–20kHz 对数轴一致。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const axisTrack = document.querySelector(".md-dm-axis-track") as HTMLElement;
    const axisRect = rect(axisTrack);
    const rows = [...document.querySelectorAll(".md-dm-mode")].map((row) => {
      const rowTrack = row.querySelector(".md-dm-track") as HTMLElement;
      const r = rect(rowTrack);
      return {
        key: row.getAttribute("data-mode"),
        left: Math.round(r.left),
        right: Math.round(r.right),
        centers: Array.from(rowTrack.querySelectorAll(".md-dm-mark"), (mark) => {
          const box = rect(mark);
          return ((box.left + box.width / 2 - r.left) / r.width) * 100;
        }),
      };
    });
    const ticks = [...document.querySelectorAll(".md-dm-axis-tick")].map((tick) => ({
      left: Math.round(rect(tick).left),
      label: tick.querySelector("span")!.textContent,
    }));
    const first = document.querySelector(".md-dm-mode")!;
    const cs = getComputedStyle(first);
    return {
      axisLeft: Math.round(axisRect.left),
      axisRight: Math.round(axisRect.right),
      rows,
      ticks,
      cols: cs.gridTemplateColumns,
      areas: cs.gridTemplateAreas,
      headGap: parseFloat(getComputedStyle(document.querySelector(".md-page-head")!).columnGap),
      nameSize: parseFloat(
        getComputedStyle(document.querySelector(".md-dm-mode-name")!).fontSize,
      ),
      descSize: parseFloat(getComputedStyle(document.querySelector(".md-dm-desc")!).fontSize),
      readoutSize: parseFloat(
        getComputedStyle(document.querySelector(".md-dm-readout-value")!).fontSize,
      ),
    };
  });
  expect(geometry.headGap, "页头列距取共享 --md-page-head-gap = 20px").toBe(20);
  expect(geometry.rows.map((row) => row.key)).toEqual(MODES.map((mode) => mode.key));
  for (const [index, row] of geometry.rows.entries()) {
    expect(row.left, `${row.key} 轨道左边界`).toBe(geometry.axisLeft);
    expect(row.right, `${row.key} 轨道右边界`).toBe(geometry.axisRight);
    const marks = MODES[index].marks ?? [];
    expect(row.centers, `${row.key} 标记数`).toHaveLength(marks.length);
    for (const [i, value] of marks.entries()) {
      expect(Math.abs(row.centers[i] - value), `${row.key} 标记 ${i}`).toBeLessThan(0.2);
    }
  }
  expect(geometry.ticks.map((t) => t.label)).toEqual(["10Hz", "100", "1k", "10k"]);
  const tickRatios = geometry.ticks.map(
    (t) => ((t.left - geometry.axisLeft) / (geometry.axisRight - geometry.axisLeft)) * 100,
  );
  for (const [index, expected] of [8.36, 36.12, 63.88, 91.64].entries()) {
    expect(tickRatios[index], `刻度 ${geometry.ticks[index].label}`).toBeGreaterThan(expected - 0.4);
    expect(tickRatios[index], `刻度 ${geometry.ticks[index].label}`).toBeLessThan(expected + 0.4);
  }
  const cols = geometry.cols.split(" ");
  expect(cols).toHaveLength(3);
  expect(cols[0]).toBe("44px");
  expect(cols[2]).toBe("224px");
  expect(parseFloat(cols[1])).toBeGreaterThan(700);
  expect(geometry.areas).toContain('"no id readout"');
  expect(geometry.areas).toContain('"no desc desc"');
  expect(geometry.areas).toContain('"no bar bar"');
  expect(geometry.nameSize).toBe(15);
  expect(geometry.descSize).toBe(13);
  expect(geometry.readoutSize).toBe(13);
});

test("现代风数字模式：按用途选模式的 7 张索引卡与派生 chips", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  const panel = page.locator(".md-dm-uses-panel");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText("按用途选模式 / USE INDEX");
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText("7 用途");
  await expect(panel.locator(".md-dm-panel-foot")).toHaveText(
    "标题旁的缩写取自说明里的模式名，仅作索引，不可点击。",
  );

  const cards = panel.locator(".md-dm-use");
  await expect(cards).toHaveCount(7);
  for (const [index, usage] of USAGE.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-use", String(index + 1));
    await expect(card.locator(".md-dm-use-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-dm-use-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dm-use-name")).toHaveText(usage.name);
    await expect(card.locator(".md-dm-use-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-dm-use-chip")).toHaveText([...usage.chips]);
    await expect(card.locator(".md-dm-use-text")).toHaveText(usage.text);
  }
  await expect(page.locator(".md-dm-page a, .md-dm-page button, .md-dm-page input, .md-dm-page select, .md-dm-page textarea")).toHaveCount(0);
  await expect(panel.locator(".md-dm-use-chip").first()).toHaveJSProperty("tagName", "SPAN");

  const widths = await cards.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths[6], "第 7 张卡通栏").toBeGreaterThan(widths[0] * 1.7);
});

test("现代风数字模式：模式行与用途卡悬停只换底色，不改布局与指针", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModes(page);

  for (const [selector, tone, base] of [
    ['.md-dm-mode[data-family="voice"]', "--md-accent", "transparent"],
    ['.md-dm-mode[data-family="data"]', "--md-blue", "transparent"],
    [".md-dm-use", "--md-accent", "var(--md-surface-2)"],
  ] as const) {
    const target = page.locator(selector).first();
    await expect(target).toHaveCSS("transition-property", "background-color");
    const expected = await target.evaluate((el, color) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = color;
      el.append(probe);
      const value = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return value;
    }, `color-mix(in srgb, var(${tone}) 3%, ${base})`);
    await expect(target).not.toHaveCSS("background-color", expected);
    const height = await target.evaluate((el) => getComputedStyle(el).height);
    await target.hover();
    await expect(target).toHaveCSS("background-color", expected);
    expect(await target.evaluate((el) => getComputedStyle(el).height)).toBe(height);
    expect(await target.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风数字模式：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openModes(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-dm-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-dm-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-dm-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-dm-head-tags .md-badge")).toHaveCount(0);
    await expect(page.locator(".md-dm-cover-head span").last()).toHaveText(copy.coverMeta);
    await expect(page.locator(".md-dm-atlas .md-panel-head-title")).toHaveText(copy.atlasTitle);
    await expect(page.locator(".md-dm-atlas .md-panel-head-meta")).toHaveText(copy.atlasMeta);
    await expect(page.locator(".md-dm-uses-panel .md-panel-head-title")).toHaveText(copy.usesTitle);
    await expect(page.locator(".md-dm-uses-panel .md-panel-head-meta")).toHaveText(copy.usesMeta);
    await expect(page.locator(".md-dm-scope")).not.toContainText("{}");

    if (locale === "zh") {
      await expect(page.locator(".md-dm-mode-name")).toHaveText(MODES.map((m) => m.name));
      await expect(page.locator(".md-dm-use-name")).toHaveText(USAGE.map((u) => u.name));
    } else {
      await expect(page.locator(".md-dm-uses-panel .md-dm-panel-foot")).toContainText(
        locale === "en" ? "in the description" : "en la descripción",
      );
      if (locale === "es") {
        await expect(page.locator(".md-dm-atlas .md-dm-panel-foot")).toContainText(
          "no tienen valor fijo",
        );
      }
      // 中文原文经知识库词典翻译；外语界面不应残留中文正文。
      await expect
        .poll(
          () =>
            page.locator(".md-dm-desc").first().evaluate((el) => el.textContent || ""),
          { message: `${locale} 模式说明译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      await expect
        .poll(
          () =>
            page.locator(".md-dm-use-text").first().evaluate((el) => el.textContent || ""),
          { message: `${locale} 用途说明译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-dm-page").allInnerTexts()) {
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
        const axis = q(".md-dm-axis-track").getBoundingClientRect();
        const tracks = [...document.querySelectorAll(".md-dm-mode .md-dm-track")].map(
          (el) => el.getBoundingClientRect(),
        );
        const smallHan = [...document.querySelectorAll(".md-dm-page *")]
          .filter((el) => {
            const node = el as HTMLElement;
            const own = [...node.childNodes]
              .filter((child) => child.nodeType === Node.TEXT_NODE)
              .map((child) => child.textContent || "")
              .join("");
            if (!/\p{Script=Han}/u.test(own)) return false;
            const style = getComputedStyle(node);
            if (style.display === "none" || style.visibility === "hidden") return false;
            return parseFloat(style.fontSize) < 12;
          })
          .map((el) => `${(el as HTMLElement).className}:${(el.textContent || "").trim().slice(0, 12)}`);
        const metas = [".md-dm-atlas", ".md-dm-uses-panel"].map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            overflow: q(panel).scrollWidth - q(panel).clientWidth,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-dm-scope"]
          .map((sel) => q(sel).getBoundingClientRect());
        return {
          headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headRow: cs(".md-page-head-actions").gridRowStart,
          coverWidth: Math.round(q(".md-dm-cover").getBoundingClientRect().width),
          actionsWidth: Math.round(q(".md-page-head-actions").getBoundingClientRect().width),
          coverLegendDisplay: cs(".md-dm-cover-legend").display,
          coverLegendCols: cs(".md-dm-cover-legend").gridTemplateColumns.split(" ").length,
          coverLegendWidth: Math.round(q(".md-dm-cover-legend").getBoundingClientRect().width),
          coverLegendSpan: (() => {
            const spans = [...document.querySelectorAll(".md-dm-cover-legend > span")].map(
              (el) => el.getBoundingClientRect(),
            );
            return Math.round(
              Math.max(...spans.map((r) => r.right)) - Math.min(...spans.map((r) => r.left)),
            );
          })(),
          modeCols: cs(".md-dm-mode").gridTemplateColumns.split(" ").length,
          readout: cs(".md-dm-mode").gridTemplateColumns.split(" ").at(-1),
          usesCols: cs(".md-dm-uses").gridTemplateColumns.split(" ").length,
          axisAligned:
            tracks.length === 19 &&
            tracks.every(
              (t) => Math.abs(t.left - axis.left) <= 1 && Math.abs(t.right - axis.right) <= 1,
            ),
          axisMargin: cs(".md-dm-axis-track").marginLeft,
          tickSizes: Array.from(document.querySelectorAll(".md-dm-axis-tick span"), (el) =>
            parseFloat(getComputedStyle(el).fontSize),
          ),
          smallHan,
          metas,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.axisAligned, `${tag} 轴与 19 条轨道对齐`).toBe(true);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.tickSizes, `${tag} 四个轴刻度字号`).toEqual(Array(4).fill(10));
      for (const meta of layout.metas) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
        expect(meta.overflow, `${tag} ${meta.panel} 内部裁剪`).toBeLessThanOrEqual(1);
      }
      if (locale === "zh") {
        expect(layout.smallHan, `${tag} 中文不小于 12px`).toEqual([]);
      }
      if (width < 1024) {
        expect(layout.coverLegendDisplay, `${tag} 类型分族图例网格`).toBe("grid");
        expect(layout.coverLegendCols, `${tag} 类型分族图例两列`).toBe(2);
        expect(layout.coverLegendSpan, `${tag} 类型分族图例铺满卡片`).toBeGreaterThanOrEqual(
          layout.coverLegendWidth - 1,
        );
      } else {
        expect(layout.coverLegendDisplay, tag).toBe("flex");
      }
      if (width >= 1024) {
        expect(layout.headGaps, `${tag} 左栏行距不受分族面板高度影响`).toEqual([4, 6, 8]);
        expect(layout.headCols, tag).toBe(2);
        expect(layout.headRow, tag).toBe("1");
        expect(layout.coverWidth, tag).toBe(286);
        expect(layout.modeCols, tag).toBe(3);
        expect(layout.readout, tag).toBe("224px");
        expect(layout.usesCols, tag).toBe(2);
        expect(layout.axisMargin, tag).not.toBe("0px");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.headRow, tag).toBe("5");
        expect(layout.coverWidth, `${tag} 平板分族面板全宽`).toBe(layout.actionsWidth);
        expect(layout.modeCols, tag).toBe(3);
        expect(layout.readout, tag).toBe("188px");
        expect(layout.usesCols, tag).toBe(2);
        expect(layout.axisMargin, tag).not.toBe("0px");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.headRow, tag).toBe("5");
        expect(layout.coverWidth, `${tag} 窄屏分族面板全宽`).toBe(layout.actionsWidth);
        expect(layout.modeCols, tag).toBe(2);
        expect(layout.usesCols, tag).toBe(1);
        expect(layout.axisMargin, tag).toBe("0px");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-dm-page").innerText();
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
  test(`现代风数字模式：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openModes(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
    for (const selector of [".md-dm-atlas", ".md-dm-uses-panel"]) {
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

test("像素风数字模式：保留旧四列表与用途清单", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/modes");
  await expect(page.getByRole("heading", { name: "数字模式" })).toBeVisible();
  await expect(page.locator(".md-dm-page")).toHaveCount(0);
  await expect(page.locator("main table tbody tr")).toHaveCount(19);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("数字对讲");
  expect(mainText).toContain("按用途选模式");
  expect(mainText).toContain("应急邮件");
});
