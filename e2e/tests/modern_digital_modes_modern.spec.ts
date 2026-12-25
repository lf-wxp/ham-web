import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风现代数字模式（`/modern-digital-modes`，S9 数字链路台 DIGITAL LINK BENCH）。
 *
 * 覆盖：页头派生计数与用途分流 / 5 行 9 刻度共用 50Hz–20kHz 对数轴与 5 条轨道逐像素对齐 /
 * 数据 / 邮件 3 条与数字语音 2 条两路模式卡（概念、类型与带宽、开源与用途逐字）/
 * 共用底座两张卡与供给 chips / 要点 5 条逐字 / 数据路蓝与语音路橙悬停 /
 * 三语 × 10 档宽度版式与不溢出 / 五档深浅色 axe 扫描；像素风保留旧版式，只做冒烟。
 */

const MODES = [
  {
    key: "js8call",
    no: "01",
    lane: "data",
    name: "JS8Call",
    type: "数据",
    typeKind: "data",
    license: "开源",
    licenseTone: "green",
    platform: "",
    typeBw: "数据 · 约 50 Hz",
    use: "开源；弱信号键盘聊天、消息转发，应急 NBEMS。",
    desc: "基于 FT8 信号结构的弱信号键盘聊天：15 秒帧、约 50 Hz 带宽，支持自由文本、消息转发与组网，是应急通信（NBEMS）常用的开源软件。",
    markCenters: [0],
  },
  {
    key: "vara",
    no: "02",
    lane: "data",
    name: "VARA",
    type: "数据",
    typeKind: "data",
    license: "闭源 · 免费",
    licenseTone: "gold",
    platform: "Windows",
    typeBw: "数据 · 约 500 Hz / 2.3 kHz",
    use: "闭源（免费，仅 Windows）；Winlink 邮件、文件，自适应速率。",
    desc: "EA5HVK 开发的自适应速率 ARQ 调制解调器（VARA HF / VARA FM），基于 OFDM；Winlink 邮件与文件传输的主力，闭源但免费、仅 Windows。",
    markCenters: [38.43, 63.9],
  },
  {
    key: "ardop",
    no: "03",
    lane: "data",
    name: "ARDOP",
    type: "数据",
    typeKind: "data",
    license: "开源",
    licenseTone: "green",
    platform: "",
    typeBw: "数据 · 约 500 Hz / 1.6 kHz",
    use: "开源；Winlink 邮件，可替代 PACTOR。",
    desc: "Amateur Radio Digital Open Protocol，Winlink 团队发起的开源 ARQ 数据协议，声卡实现，可作为 PACTOR 的开源替代；开发重心已让位于 VARA。",
    markCenters: [38.43, 57.84],
  },
  {
    key: "freedv",
    no: "04",
    lane: "voice",
    name: "FreeDV",
    type: "数字语音",
    typeKind: "voice",
    license: "开源",
    licenseTone: "green",
    platform: "",
    typeBw: "数字语音 · 约 1.1 kHz",
    use: "开源（Codec2）；HF 窄带数字话音。",
    desc: "基于开源 Codec2 声码器的 HF 数字语音，约 1.1 kHz 带宽，用数字方式在窄带信道里传话音，低信噪比下比 SSB 更可懂。",
    markCenters: [51.59],
  },
  {
    key: "m17",
    no: "05",
    lane: "voice",
    name: "M17",
    type: "语音 / 数据",
    typeKind: "mixed",
    license: "开源",
    licenseTone: "green",
    platform: "",
    typeBw: "数字语音 / 数据 · 约 9 kHz",
    use: "开源（Codec2）；VHF/UHF 数字语音，替代 DMR / C4FM。",
    desc: "完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，4FSK、4800 符号/秒、约 9 kHz，是 VHF/UHF 上 DMR / C4FM 的开放替代方案。",
    markCenters: [86.67],
  },
] as const;

const FOUNDATIONS = [
  {
    tone: "accent",
    name: "Codec2 声码器",
    tag: "开源",
    tagTone: "green",
    kind: "声码器",
    desc: "开源的低比特率语音声码器，把话音压到几百到几千比特每秒；FreeDV 与 M17 共用，是两者「开源数字语音」的技术基座。",
    feeds: ["FreeDV", "M17"],
  },
  {
    tone: "blue",
    name: "ARQ",
    tag: "机制",
    tagTone: "blue",
    kind: "协议",
    desc: "自动重传请求：接收方校验发现错误就要求重发，直到完整收到。邮件、文件这类「一个比特都不能错」的传输靠它保证完整。",
    feeds: ["VARA", "ARDOP"],
  },
] as const;

const TIPS = [
  { tag: "互通", text: "它们不互通：同为数字语音的 FreeDV 与 M17、同为邮件的 VARA 与 ARDOP，都只能和同模式的台站通信。" },
  { tag: "许可", text: "开源与闭源的差别：FreeDV / M17 / ARDOP / JS8Call 开源、可审计；VARA 闭源但免费、目前只有 Windows。" },
  { tag: "应急", text: "应急通信两条线：JS8Call 弱信号组网聊天，Winlink（VARA / ARDOP）收发邮件。" },
  { tag: "频段", text: "数字语音按频段选：HF 用 FreeDV，VHF/UHF 用 M17（或各厂家的 DMR / C4FM）。" },
  { tag: "对端", text: "选哪个先看对端用什么：这些模式都是「两端得一致」，不是通用通话模式。" },
] as const;

const TICKS = [
  { label: "50Hz", hz: 50, major: "1", minor: "0", pct: 0 },
  { label: "100", hz: 100, major: "0", minor: "1", pct: 11.57 },
  { label: "300", hz: 300, major: "0", minor: "1", pct: 29.91 },
  { label: "500", hz: 500, major: "1", minor: "0", pct: 38.43 },
  { label: "1k", hz: 1000, major: "1", minor: "0", pct: 50 },
  { label: "2k", hz: 2000, major: "0", minor: "1", pct: 61.57 },
  { label: "5k", hz: 5000, major: "1", minor: "0", pct: 76.86 },
  { label: "10k", hz: 10000, major: "1", minor: "0", pct: 88.43 },
  { label: "20k", hz: 20000, major: "1", minor: "0", pct: 100 },
] as const;

const COPY = {
  zh: {
    title: "现代数字模式",
    suffix: "MODERN DIGITAL MODES",
    count: "5 模式 · 7 概念 · 5 条要点",
    subtitle: "JS8Call / FreeDV / VARA / ARDOP / M17",
    scope:
      "只做五种现代数字模式的概念、类型与带宽、开源与用途、要点速查；不展开具体软件安装、通联流程或 Winlink 配置。",
    rackTitle: "模式台 / MODE BAYS",
    rackMeta: "5 模式 · 2 路 · 同一把对数尺",
    foundTitle: "共用底座 / FOUNDATIONS",
    foundMeta: "2 概念 · 4 模式共用",
    rulesTitle: "要点 / KEY POINTS",
    rulesMeta: "5 条 · 逐条核对",
    readoutLabel: "类型与带宽",
    fieldLabels: ["概念", "开源与用途"],
  },
  en: {
    title: "Modern digital modes",
    suffix: "MODERN DIGITAL MODES",
    count: "5 modes · 7 concepts · 5 tips",
    subtitle: "JS8Call / FreeDV / VARA / ARDOP / M17",
    scope:
      "Quick reference for the five modern digital modes only: concepts, type and bandwidth, open source and use, and key points; no software installation, QSO procedures or Winlink setup.",
    rackTitle: "MODE BAYS",
    rackMeta: "5 modes · 2 lanes · one log scale",
    foundTitle: "FOUNDATIONS",
    foundMeta: "2 concepts · shared by 4 modes",
    rulesTitle: "KEY POINTS",
    rulesMeta: "5 items · item by item",
    readoutLabel: "Type and bandwidth",
    fieldLabels: ["Concept", "Open source and use"],
  },
  es: {
    title: "Modos digitales modernos",
    suffix: "MODERN DIGITAL MODES",
    count: "5 modos · 7 conceptos · 5 consejos",
    subtitle: "JS8Call / FreeDV / VARA / ARDOP / M17",
    scope:
      "Solo consulta rápida de los cinco modos digitales modernos: concepto, tipo y ancho de banda, código abierto y uso, y puntos clave; sin instalación de software, procedimientos de QSO ni configuración de Winlink.",
    rackTitle: "BANCO DE MODOS / MODE BAYS",
    rackMeta: "5 modos · 2 vías · una escala logarítmica",
    foundTitle: "BASES COMPARTIDAS / FOUNDATIONS",
    foundMeta: "2 conceptos · compartidos por 4 modos",
    rulesTitle: "PUNTOS CLAVE / KEY POINTS",
    rulesMeta: "5 entradas · punto por punto",
    readoutLabel: "Tipo y ancho de banda",
    fieldLabels: ["Concepto", "Código abierto y uso"],
  },
} as const;

async function openMdm(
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
  await page.goto("/modern-digital-modes");
  await page.waitForSelector(".md-mdm-page");
  await waitSettled(page);
}

test("现代风现代数字模式：页头、用途分流与模式台由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMdm(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");

  const title = page.getByRole("heading", { level: 1, name: "现代数字模式" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / MODERN DIGITAL");
  await expect(page.locator(".md-mdm-title-en")).toHaveText("MODERN DIGITAL MODES");
  await expect(page.locator(".md-mdm-count")).toHaveText("5 模式 · 7 概念 · 5 条要点");
  await expect(page.locator(".md-lede")).toHaveText("JS8Call / FreeDV / VARA / ARDOP / M17");
  await expect(page.locator(".md-mdm-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-mdm-head-tags .md-badge")).toHaveCount(0);

  // 页头用途分流：分路条 + 三行用途 / 底座 + 开源 / 闭源总览。
  const routes = page.locator(".md-mdm-routes");
  await expect(routes.locator(".md-mdm-routes-head span")).toHaveText(["用途分流 / ROUTES", "5 模式"]);
  const split = routes.locator(".md-mdm-split");
  await expect(split).toHaveAttribute("aria-hidden", "true");
  await expect(split.locator("i")).toHaveCount(2);
  expect(await split.locator('i[data-lane="data"]').getAttribute("style")).toContain("60.00%");
  expect(await split.locator('i[data-lane="voice"]').getAttribute("style")).toContain("40.00%");
  const routeRows = routes.locator(".md-mdm-route-row");
  await expect(routeRows).toHaveCount(3);
  await expect(routeRows.locator(".md-mdm-route-name")).toHaveText([
    "数据 / 邮件",
    "数字语音",
    "共用底座",
  ]);
  await expect(routeRows.locator(".md-mdm-route-dot")).toHaveCount(3);
  for (const dot of await routeRows.locator(".md-mdm-route-dot").all()) {
    await expect(dot).toHaveAttribute("aria-hidden", "true");
  }
  await expect(routeRows.nth(0).locator(".md-mdm-route-list")).toHaveText("JS8Call · VARA · ARDOP");
  await expect(routeRows.nth(1).locator(".md-mdm-route-list")).toHaveText("FreeDV · M17");
  await expect(routeRows.nth(2).locator(".md-mdm-route-list")).toHaveText("Codec2 · ARQ");
  const license = routes.locator(".md-mdm-license-line");
  await expect(license.locator(".md-mdm-license-dot")).toHaveCount(2);
  for (const dot of await license.locator(".md-mdm-license-dot").all()) {
    await expect(dot).toHaveAttribute("aria-hidden", "true");
  }
  await expect(license.locator(":scope > span:not(.md-mdm-license-dot):not(.md-mdm-license-note)")).toHaveText([
    "开源 4",
    "闭源 1",
  ]);
  await expect(license.locator(".md-mdm-license-note")).toHaveText("VARA 闭源免费 · 仅 Windows");

  // 模式台：面板头 + 9 刻度共用对数轴。
  const rack = page.locator(".md-mdm-rack");
  const rackTitle = rack.locator(".md-panel-head-title");
  await expect(rackTitle).toHaveText("模式台 / MODE BAYS");
  await expect(rackTitle).toHaveJSProperty("tagName", "H2");
  expect(await rackTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(rack.locator(".md-panel-head-meta")).toHaveText("5 模式 · 2 路 · 同一把对数尺");
  await expect(rack.locator(".md-mdm-axis-title")).toHaveText("带宽 / BANDWIDTH");
  await expect(rack.locator(".md-mdm-axis-note")).toHaveText("对数轴 · 50Hz–20kHz");
  const axis = rack.locator(".md-mdm-axis-track");
  await expect(axis).toHaveAttribute("aria-hidden", "true");
  await expect(axis.locator(".md-mdm-axis-tick span")).toHaveText(TICKS.map((t) => t.label));
  await expect(axis.locator('.md-mdm-axis-tick[data-major="1"]')).toHaveCount(6);
  await expect(axis.locator('.md-mdm-axis-tick[data-minor="1"]')).toHaveCount(3);
  await expect(axis.locator(".md-mdm-axis-tick span").first()).toHaveCSS("font-style", "normal");
  await expect(rack.locator(".md-panel-foot")).toHaveText(
    "带宽刻度：单值画一个刻度，双档画两个刻度；读数与说明冲突时以读数为准。",
  );

  // 两条用途泳道：数据 / 邮件 3 条、数字语音 2 条。
  const lanes = rack.locator(".md-mdm-lane");
  await expect(lanes).toHaveCount(2);
  await expect(lanes.nth(0)).toHaveAttribute("data-lane", "data");
  await expect(lanes.nth(0)).toHaveAttribute("aria-label", "数据 / 邮件");
  await expect(lanes.nth(0).locator(".md-mdm-lane-title")).toHaveText("数据 / 邮件");
  await expect(lanes.nth(0).locator(".md-mdm-lane-en")).toHaveText("DATA / MAIL");
  await expect(lanes.nth(0).locator(".md-mdm-lane-count")).toHaveText("3 模式 · 01–03");
  await expect(lanes.nth(0).locator(".md-mdm-lane-ico")).toHaveCount(1);
  await expect(lanes.nth(0).locator(".md-mdm-lane-note")).toHaveCount(0);
  await expect(lanes.nth(1)).toHaveAttribute("data-lane", "voice");
  await expect(lanes.nth(1)).toHaveAttribute("aria-label", "数字语音");
  await expect(lanes.nth(1).locator(".md-mdm-lane-title")).toHaveText("数字语音");
  await expect(lanes.nth(1).locator(".md-mdm-lane-en")).toHaveText("DIGITAL VOICE");
  await expect(lanes.nth(1).locator(".md-mdm-lane-count")).toHaveText("2 模式 · 04–05");
  await expect(lanes.nth(1).locator(".md-mdm-lane-note")).toHaveText("也作数据用途：M17");

  const rows = rack.locator(".md-mdm-mode");
  await expect(rows).toHaveCount(5);
  await expect(rack.locator(".md-mdm-mode-name").first()).toHaveJSProperty("tagName", "H3");
  for (const [index, mode] of MODES.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-mode", mode.key);
    await expect(row).toHaveAttribute("data-lane", mode.lane);
    await expect(row.locator(".md-mdm-mode-no")).toHaveText(mode.no);
    await expect(row.locator(".md-mdm-mode-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mdm-mode-name")).toHaveText(mode.name);
    await expect(row.locator(".md-mdm-type")).toHaveText(mode.type);
    await expect(row.locator(".md-mdm-type")).toHaveAttribute("data-type", mode.typeKind);
    await expect(row.locator(".md-mdm-license")).toHaveText(mode.license);
    await expect(row.locator(".md-mdm-license")).toHaveAttribute("data-tone", mode.licenseTone);
    if (mode.platform) {
      await expect(row.locator(".md-mdm-platform")).toHaveText(mode.platform);
    } else {
      await expect(row.locator(".md-mdm-platform")).toHaveCount(0);
    }
    await expect(row.locator(".md-mdm-readout-label")).toHaveText("类型与带宽");
    await expect(row.locator(".md-mdm-readout-value")).toHaveText(mode.typeBw);
    await expect(row.locator(".md-mdm-field-label")).toHaveText(["概念", "开源与用途"]);
    await expect(row.locator(".md-mdm-field-value")).toHaveText([mode.desc, mode.use]);
    const track = row.locator(".md-mdm-track");
    await expect(track).toHaveAttribute("aria-hidden", "true");
    await expect(track.locator(".md-mdm-grid")).toHaveCount(9);
    await expect(track.locator(".md-mdm-mark")).toHaveCount(mode.markCenters.length);
  }
  await expect(
    rack.locator('.md-mdm-mode[data-mode="js8call"] .md-mdm-mark'),
  ).toHaveAttribute("data-edge", "low");

  // 轴与五条轨道逐像素对齐；刻度与标记位置与 50Hz–20kHz 对数轴一致。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const track = document.querySelector(".md-mdm-axis-track") as HTMLElement;
    const axisRect = rect(track);
    const rows = [...document.querySelectorAll(".md-mdm-mode")].map((row) => {
      const rowTrack = row.querySelector(".md-mdm-track") as HTMLElement;
      const r = rect(rowTrack);
      return {
        left: Math.round(r.left),
        right: Math.round(r.right),
        marks: [...rowTrack.querySelectorAll(".md-mdm-mark")].map((mark) => {
          const m = rect(mark);
          return { left: m.left, center: m.left + m.width / 2 };
        }),
      };
    });
    const ticks = [...document.querySelectorAll(".md-mdm-axis-tick")].map((tick) => {
      const span = tick.querySelector("span") as HTMLElement;
      return {
        major: tick.getAttribute("data-major"),
        minor: tick.getAttribute("data-minor"),
        left: rect(tick).left,
        label: span.textContent,
      };
    });
    const cs = getComputedStyle(document.querySelector(".md-mdm-mode")!);
    return {
      axisLeft: axisRect.left,
      axisWidth: axisRect.width,
      axisRight: axisRect.right,
      rows,
      ticks,
      cols: cs.gridTemplateColumns,
      areas: cs.gridTemplateAreas,
      headGap: parseFloat(getComputedStyle(document.querySelector(".md-page-head")!).columnGap),
    };
  });
  expect(geometry.headGap, "页头列距取共享 --md-page-head-gap = 20px").toBe(20);
  expect(geometry.rows).toHaveLength(MODES.length);
  for (const [index, mode] of MODES.entries()) {
    const row = geometry.rows[index];
    expect(row.left, "轴与轨道左边界").toBe(Math.round(geometry.axisLeft));
    expect(row.right, "轴与轨道右边界").toBe(Math.round(geometry.axisRight));
    for (const [i, pct] of mode.markCenters.entries()) {
      // 50 Hz 的标记从轴起点向右画，其余标记以中心对准刻度。
      const mark = row.marks[i];
      const actual = pct === 0 ? mark.left : mark.center;
      const expected = geometry.axisLeft + (pct / 100) * geometry.axisWidth;
      const label = `${mode.name} 第 ${i + 1} 档 ${pct}%`;
      expect(Math.abs(actual - expected), label).toBeLessThanOrEqual(1);
    }
  }
  expect(geometry.ticks.map((t) => t.label)).toEqual(TICKS.map((t) => t.label));
  expect(geometry.ticks.map((t) => t.major)).toEqual(TICKS.map((t) => t.major));
  expect(geometry.ticks.map((t) => t.minor)).toEqual(TICKS.map((t) => t.minor));
  for (const [index, tick] of geometry.ticks.entries()) {
    const expected = geometry.axisLeft + (TICKS[index].pct / 100) * geometry.axisWidth;
    expect(Math.abs(tick.left - expected), `${tick.label} 刻度位置`).toBeLessThanOrEqual(1);
  }
  const cols = geometry.cols.split(" ");
  expect(cols).toHaveLength(3);
  expect(cols[0]).toBe("44px");
  expect(cols[2]).toBe("248px");
  expect(parseFloat(cols[1])).toBeGreaterThan(700);
  expect(geometry.areas).toContain('"no id readout"');
  expect(geometry.areas).toContain('"no bar bar"');
  expect(geometry.areas).toContain('"no text text"');
});

test("现代风现代数字模式：共用底座与要点由真实数据支撑", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMdm(page);

  const found = page.locator(".md-mdm-found-panel");
  const foundTitle = found.locator(".md-panel-head-title");
  await expect(foundTitle).toHaveText("共用底座 / FOUNDATIONS");
  await expect(foundTitle).toHaveJSProperty("tagName", "H2");
  await expect(found.locator(".md-panel-head-meta")).toHaveText("2 概念 · 4 模式共用");
  const cards = found.locator(".md-mdm-found");
  await expect(cards).toHaveCount(2);
  for (const [index, foundation] of FOUNDATIONS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-tone", foundation.tone);
    await expect(card.locator(".md-mdm-found-name")).toHaveText(foundation.name);
    await expect(card.locator(".md-mdm-found-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-mdm-found-tag")).toHaveText(foundation.tag);
    await expect(card.locator(".md-mdm-found-tag")).toHaveAttribute("data-tone", foundation.tagTone);
    await expect(card.locator(".md-mdm-found-kind")).toHaveText(foundation.kind);
    await expect(card.locator(".md-mdm-found-desc")).toHaveText(foundation.desc);
    await expect(card.locator(".md-mdm-found-label")).toHaveText("供给");
    await expect(card.locator(".md-mdm-found-chip")).toHaveText([...foundation.feeds]);
  }
  await expect(found.locator(".md-panel-foot")).toHaveText(
    "FreeDV / M17 共用 Codec2，VARA / ARDOP 依赖 ARQ；JS8Call 基于 FT8 信号结构，不属于这两条底座。",
  );

  const rules = page.locator(".md-mdm-rules-panel");
  const rulesTitle = rules.locator(".md-panel-head-title");
  await expect(rulesTitle).toHaveText("要点 / KEY POINTS");
  await expect(rulesTitle).toHaveJSProperty("tagName", "H2");
  await expect(rules.locator(".md-panel-head-meta")).toHaveText("5 条 · 逐条核对");
  const rows = rules.locator(".md-mdm-rule");
  await expect(rows).toHaveCount(5);
  for (const [index, tip] of TIPS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-tip", String(index + 1));
    await expect(row.locator(".md-mdm-rule-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-mdm-rule-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-mdm-rule-tag")).toHaveText(tip.tag);
    await expect(row.locator(".md-mdm-rule-text")).toHaveText(tip.text);
  }
  await expect(rules.locator(".md-panel-foot")).toHaveCount(0);
  await expect(page.locator(".md-mdm-page a, .md-mdm-page button, .md-mdm-page input")).toHaveCount(0);
});

for (const theme of ["dark", "light"] as const) {
  test(`现代风现代数字模式：模式卡悬停按用途换底色（${theme}），不改布局与指针`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openMdm(page, { theme });
    for (const [lane, token] of [
      ["data", "--md-blue"],
      ["voice", "--md-accent"],
    ] as const) {
      const row = page.locator(`.md-mdm-mode[data-lane="${lane}"]`).first();
      await expect(row).toHaveCSS("transition-property", "background-color");
      const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
      const expected = await page.evaluate((v) => {
        const probe = document.createElement("span");
        probe.style.backgroundColor = `color-mix(in srgb, var(${v}) 3%, transparent)`;
        document.body.append(probe);
        const color = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return color;
      }, token);
      expect(expected, `${theme} ${lane} 悬停为 3% 用途色洗底`).not.toBe(before);
      const height = await row.evaluate((el) => getComputedStyle(el).height);
      await row.hover();
      await expect(row).toHaveCSS("background-color", expected);
      expect(await row.evaluate((el) => getComputedStyle(el).height)).toBe(height);
      expect(await row.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
    }
  });
}

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风现代数字模式：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMdm(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-mdm-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-mdm-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-mdm-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-mdm-rack .md-panel-head-title")).toHaveText(copy.rackTitle);
    await expect(page.locator(".md-mdm-rack .md-panel-head-meta")).toHaveText(copy.rackMeta);
    await expect(page.locator(".md-mdm-found-panel .md-panel-head-title")).toHaveText(
      copy.foundTitle,
    );
    await expect(page.locator(".md-mdm-found-panel .md-panel-head-meta")).toHaveText(
      copy.foundMeta,
    );
    await expect(page.locator(".md-mdm-rules-panel .md-panel-head-title")).toHaveText(
      copy.rulesTitle,
    );
    await expect(page.locator(".md-mdm-rules-panel .md-panel-head-meta")).toHaveText(
      copy.rulesMeta,
    );
    await expect(page.locator(".md-mdm-readout-label").first()).toHaveText(copy.readoutLabel);
    await expect(page.locator(".md-mdm-field-label")).toHaveText(
      MODES.flatMap(() => [...copy.fieldLabels]),
    );
    // 11px 计数栏只容纳纯数字，单位留在面板头和泳道标题。
    await expect(page.locator(".md-mdm-route-count")).toHaveText(["3", "2", "2"]);
    await expect(page.locator(".md-mdm-lane-en")).toHaveText(["DATA / MAIL", "DIGITAL VOICE"]);
    await expect(page.locator(".md-mdm-lane-note")).toContainText("M17");
    await expect(page.locator(".md-mdm-scope")).not.toContainText("{}");

    if (locale === "zh") {
      await expect(page.locator(".md-mdm-mode-name")).toHaveText(MODES.map((m) => m.name));
      await expect(page.locator(".md-mdm-rule-tag")).toHaveText(TIPS.map((t) => t.tag));
    } else {
      // 中文原文经知识库词典翻译；外语界面不应残留中文正文。
      await expect
        .poll(
          () =>
            page
              .locator(".md-mdm-field-value")
              .first()
              .evaluate((el) => el.textContent || ""),
          { message: `${locale} 模式概念译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-mdm-page").allInnerTexts()) {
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
        const axis = q(".md-mdm-axis-track").getBoundingClientRect();
        const tracks = [...document.querySelectorAll(".md-mdm-mode .md-mdm-track")].map(
          (el) => el.getBoundingClientRect(),
        );
        const heads = [".md-mdm-rack", ".md-mdm-found-panel", ".md-mdm-rules-panel"].map(
          (panel) => {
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
          },
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headRow: cs(".md-page-head-actions").gridRowStart,
          headSideDir: cs(".md-mdm-head-side").flexDirection,
          routesWidth: Math.round(q(".md-mdm-routes").getBoundingClientRect().width),
          headSideWidth: Math.round(q(".md-mdm-head-side").getBoundingClientRect().width),
          modeCols: cs(".md-mdm-mode").gridTemplateColumns.split(" "),
          textCols: cs(".md-mdm-text").gridTemplateColumns.split(" ").length,
          readoutWrap: cs(".md-mdm-readout-value").whiteSpace,
          readoutsFit: [...document.querySelectorAll(".md-mdm-mode")].map((row) => {
            const rowRect = row.getBoundingClientRect();
            const idRect = (row.querySelector(".md-mdm-mode-id") as HTMLElement).getBoundingClientRect();
            const valueRect = (
              row.querySelector(".md-mdm-readout-value") as HTMLElement
            ).getBoundingClientRect();
            const overlapsId =
              valueRect.left < idRect.right - 0.5 &&
              valueRect.right > idRect.left + 0.5 &&
              valueRect.top < idRect.bottom - 0.5 &&
              valueRect.bottom > idRect.top + 0.5;
            return {
              inside:
                valueRect.left >= rowRect.left - 0.5 && valueRect.right <= rowRect.right + 0.5,
              overlapsId,
            };
          }),
          axisAligned:
            tracks.length === 5 &&
            tracks.every(
              (t) => Math.abs(t.left - axis.left) <= 1 && Math.abs(t.right - axis.right) <= 1,
            ),
          axisMargin: cs(".md-mdm-axis-track").marginLeft,
          minorLabels: Array.from(
            document.querySelectorAll('.md-mdm-axis-tick[data-minor="1"] span'),
            (el) => getComputedStyle(el).display,
          ),
          tickSize: parseFloat(cs(".md-mdm-axis-tick span").fontSize),
          // 共享要点行在宽屏继承父网格列，浏览器给子行返回的是 subgrid 而非列宽。
          ruleCols: (cs(".md-mdm-rule").gridTemplateColumns.startsWith("subgrid")
            ? cs(".md-mdm-rules")
            : cs(".md-mdm-rule")).gridTemplateColumns.split(" ").length,
          foundCols: cs(".md-mdm-found-grid").gridTemplateColumns.split(" ").length,
          laneCountMarginLeft: cs(".md-mdm-lane-count").marginLeft,
          heads,
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-mdm-type, .md-mdm-license, .md-mdm-readout-label, .md-mdm-field-label, .md-mdm-axis-title, .md-mdm-axis-note, .md-mdm-lane-title, .md-mdm-lane-count, .md-mdm-rule-tag, .md-mdm-found-kind, .md-mdm-found-label",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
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
      if (locale === "zh") {
        expect(layout.labelSizes.length, `${tag} 中文标签已渲染`).toBeGreaterThan(0);
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      expect(layout.tickSize, `${tag} 轴刻度字号`).toBe(width < 720 ? 9 : 10);
      expect(layout.readoutsFit, `${tag} 五条模式读数`).toHaveLength(5);
      for (const [index, readout] of layout.readoutsFit.entries()) {
        expect(readout.inside, `${tag} 第 ${index + 1} 条读数不越出模式卡`).toBe(true);
        expect(readout.overlapsId, `${tag} 第 ${index + 1} 条读数不压身份列`).toBe(false);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.headRow, tag).toBe("1");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.routesWidth, tag).toBe(286);
        expect(layout.modeCols, tag).toHaveLength(3);
        expect(layout.modeCols[0], tag).toBe("44px");
        expect(layout.modeCols[2], tag).toBe("248px");
        expect(layout.textCols, tag).toBe(2);
        // 中文读数在设计板 248px 列内单行；英 / 西语译文更长，允许列内右对齐折行。
        expect(layout.readoutWrap, tag).toBe(locale === "zh" ? "nowrap" : "normal");
        expect(layout.axisMargin, tag).toBe("56px");
        expect(layout.minorLabels, tag).toEqual(Array(3).fill("block"));
        expect(layout.ruleCols, tag).toBe(3);
        expect(layout.foundCols, tag).toBe(2);
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.headRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.routesWidth, `${tag} 平板用途分流铺满页头`).toBe(layout.headSideWidth);
        expect(layout.modeCols, tag).toHaveLength(3);
        expect(layout.modeCols[0], tag).toBe("38px");
        expect(layout.modeCols[2], tag).toBe("210px");
        expect(layout.textCols, tag).toBe(1);
        expect(layout.readoutWrap, tag).toBe("normal");
        expect(layout.axisMargin, tag).toBe("50px");
        expect(layout.minorLabels, tag).toEqual(Array(3).fill("block"));
        expect(layout.ruleCols, tag).toBe(3);
        expect(layout.foundCols, tag).toBe(2);
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.headRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.routesWidth, tag).toBe(layout.headSideWidth);
        expect(layout.modeCols, tag).toHaveLength(2);
        expect(layout.modeCols[0], tag).toBe("26px");
        expect(layout.textCols, tag).toBe(1);
        expect(layout.readoutWrap, tag).toBe("normal");
        expect(layout.axisMargin, tag).toBe("0px");
        expect(layout.minorLabels, tag).toEqual(Array(3).fill("none"));
        expect(layout.ruleCols, tag).toBe(2);
        expect(layout.foundCols, tag).toBe(1);
        expect(layout.laneCountMarginLeft, tag).toBe("0px");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-mdm-page").innerText();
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
  test(`现代风现代数字模式：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMdm(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
    for (const selector of [".md-mdm-rack", ".md-mdm-found-panel", ".md-mdm-rules-panel"]) {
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

test("像素风现代数字模式：保留旧概念、对比表与要点清单", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/modern-digital-modes");
  await expect(page.getByRole("heading", { name: "现代数字模式" })).toBeVisible();
  await expect(page.locator(".md-mdm-page")).toHaveCount(0);
  await expect(page.locator("main table tbody tr")).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "模式对比" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "核心概念" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "要点" })).toBeVisible();
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("JS8Call");
  expect(mainText).toContain("Codec2 声码器");
  expect(mainText).toContain("数据 · 约 50 Hz");
  expect(mainText).toMatch(/它们不互通/);
});
