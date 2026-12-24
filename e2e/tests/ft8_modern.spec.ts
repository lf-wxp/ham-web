import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 FT8 / FT4（`/ft8`，S9 时隙台 SLOT BENCH）。
 *
 * 覆盖：页头派生计数与 60 秒时隙盘（外圈 4 段 FT8 / 内圈 8 段 FT4 / 12 刻度 / 8 s 指针）/
 * 主时基 UTC + 两条 60 秒带（FT8 4 格、FT4 8 格、共用轴、奇偶与剩余 0.1 s）/
 * QSO 序列台（角色、场景、记录、7 种候选、自输入、正确 / 判错 / 结算三态）/
 * 双模式盘（2 模式盘 + 2 前置卡、音梳）/ 频段尺 11 频点（USB、VHF 紫标）/ 开台四检 4 条 /
 * 页尾自测与 3 条相关主题 / 三语 × 多宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版卡片，只做冒烟。
 */

const FREQS = [
  ["160m", "0", "01", "1.840 MHz", "160m FT8"],
  ["80m", "0", "02", "3.573 MHz", "80m FT8"],
  ["40m", "0", "03", "7.074 MHz", "40m FT8"],
  ["30m", "0", "04", "10.136 MHz", "30m FT8"],
  ["20m", "0", "05", "14.074 MHz", "20m FT8"],
  ["17m", "0", "06", "18.100 MHz", "17m FT8"],
  ["15m", "0", "07", "21.074 MHz", "15m FT8"],
  ["12m", "0", "08", "24.915 MHz", "12m FT8"],
  ["10m", "0", "09", "28.074 MHz", "10m FT8"],
  ["6m", "1", "10", "50.313 MHz", "6m FT8"],
  ["2m", "1", "11", "144.174 MHz", "2m FT8"],
] as const;

const PLATES = [
  {
    mode: "ft8",
    name: "FT8",
    nameEn: "FT8",
    nameEs: "FT8",
    cycle: "15 s 周期",
    cycleEn: "15 s cycle",
    cycleEs: "Ciclo de 15 s",
    glyph: "8 音 · 音间隔 6.25Hz",
    glyphEn: "8 tones · 6.25 Hz spacing",
    glyphEs: "8 tonos · separación de 6,25 Hz",
    comb: 8,
    hit: 3,
    keys: ["≈50Hz 带宽", "8-FSK", "6.25Hz 音间隔", "77 比特", "5–100W"],
    descZh:
      "弱信号数字模式，15 秒周期，约 50Hz 带宽，8-FSK、音间隔 6.25Hz、77 比特消息。常见通联功率为 5–100W；几瓦即可完成远距离通联，mW 级只在极好传播 + 大天线 + 大批接收站的信标类场景才成立。",
    descEn:
      "A weak-signal digital mode: 15-second cycle, about 50 Hz bandwidth, 8-FSK, 6.25 Hz tone spacing, 77-bit message. Typical power is 5–100 W; a few watts are enough for long-distance contacts, the milliwatt level only holds in beacon-like cases with excellent propagation, a large antenna and many receiving stations.",
    descEs:
      "Modo digital de señal débil: ciclo de 15 s, unos 50 Hz de ancho, 8-FSK, separación de tonos de 6,25 Hz y mensaje de 77 bits. La potencia típica es de 5–100 W; bastan unos vatios para contactos lejanos, el nivel de miliwatios solo se da en casos tipo baliza con propagación excelente, antena grande y muchos receptores.",
  },
  {
    mode: "ft4",
    name: "FT4",
    nameEn: "FT4",
    nameEs: "FT4",
    cycle: "7.5 s 快速版",
    cycleEn: "7.5 s fast version",
    cycleEs: "Versión rápida de 7,5 s",
    glyph: "4 音 · 半周期",
    glyphEn: "4 tones · half cycle",
    glyphEs: "4 tonos · medio ciclo",
    comb: 4,
    hit: 1,
    keys: ["比赛", "快速交换"],
    descZh: "FT8 的 7.5 秒快速版，适合比赛与快速交换。",
    descEn: "The 7.5-second fast version of FT8, suited to contests and rapid exchanges.",
    descEs: "La versión rápida de FT8 de 7,5 s, para concursos e intercambios rápidos.",
  },
  {
    mode: "time",
    name: "时间同步",
    nameEn: "Time synchronisation",
    nameEs: "Sincronización horaria",
    cycle: "UTC 对齐",
    cycleEn: "UTC aligned",
    cycleEs: "Alineado a UTC",
    glyph: "允许误差 · NTP",
    glyphEn: "Tolerance · NTP",
    glyphEs: "Tolerancia · NTP",
    comb: 0,
    hit: -1,
    keys: ["NTP", "1 秒以内", "约 2 秒解不出"],
    descZh: "收发周期严格对齐 UTC，需用 NTP 同步时间；建议控制在 1 秒以内，超过约 2 秒基本解不出。",
    descEn:
      "The transmit/receive cycle is strictly aligned to UTC, so synchronise the clock with NTP; keep the error within 1 second — beyond about 2 seconds decoding basically fails.",
    descEs:
      "El ciclo de emisión/recepción está alineado estrictamente con UTC: sincronice la hora por NTP y mantenga el error por debajo de 1 s; pasados unos 2 s no se decodifica.",
  },
  {
    mode: "software",
    name: "WSJT-X / JTDX",
    nameEn: "WSJT-X / JTDX",
    nameEs: "WSJT-X / JTDX",
    cycle: "收发软件",
    cycleEn: "Radio software",
    cycleEs: "Software de radio",
    glyph: "连接 · 声卡 + CAT",
    glyphEn: "Connection · sound card + CAT",
    glyphEs: "Conexión · tarjeta de sonido + CAT",
    comb: 0,
    hit: -1,
    keys: ["声卡", "CAT 控制"],
    descZh: "最常用的 FT8/FT4 收发软件，连接电台声卡与 CAT 控制。",
    descEn: "The most widely used FT8/FT4 software, connecting the radio's sound card and CAT control.",
    descEs: "El software FT8/FT4 más usado, que conecta la tarjeta de sonido del equipo y el control CAT.",
  },
] as const;

const CHECKS = [
  ["mode", "01", "模式", "USB", "使用 USB 模式（即使频率在 10MHz 以下），软件通过音频实现收发。", "Mode", "Modo"],
  ["level", "02", "电平", "ALC", "控制 ALC 不动作、不过载，保持信号干净。", "Level", "Nivel"],
  ["sequence", "03", "序列", "CQ → 73", "完整序列：CQ → 应答 → 信号报告 → RRR/73，由软件自动完成。", "Sequence", "Secuencia"],
  ["log", "04", "日志", "ADIF / LoTW", "日志自动记录，可导出 ADIF 与 LoTW 同步。", "Log", "Registro"],
] as const;

const COPY = {
  zh: {
    title: "FT8 / FT4",
    subtitle: "弱信号数字模式（FT8 = 8-FSK / FT4 = 4-FSK）· WSJT-X 操作 · 标准频率",
    kicker: "MODES / WEAK SIGNAL",
    suffix: "15 S / 7.5 S · WEAK SIGNAL",
    count: "4 概念 · 11 频点 · 4 条要点 · 2 个工具",
    scope:
      "只做弱信号数字模式的操作速查：时隙钟、标准序列练习、模式概念、常用频率与操作要点。FT8 / FT4 解码在 /ft8-decode。",
    wheelLegend: ["FT8 · 15 s ×4", "FT4 · 7.5 s ×8", "60 秒 · 指针在 8 s"],
    wheelNote: "时隙盘只示意 60 秒内的节拍与两种周期，不是原子钟读数；实时读数见下方主时基。",
    timePanel: "主时基 / TIME BASE",
    timeMeta: "2 模式 · 100 ms 刷新 · UTC 对齐",
    utcLabel: "UTC · 本机时钟",
    live: "LIVE · 每 100 ms 刷新一次",
    utcNote: "读数取自浏览器系统时钟，不是原子钟；先对时（NTP）再发射。",
    remainLabel: "距下一时隙",
    seconds: "秒",
    benchPanel: "QSO 序列台 / QSO BENCH",
    benchMeta: "6 步剧本 · 7 种报文 · 3 次发射",
    rolesLabel: "本轮角色",
    reportLabel: "你测得对方信号",
    reportNote: "要发报告时用它",
    logPanel: "通联记录 / QSO LOG",
    turnPanel: "轮到你 / YOUR TURN",
    choicesHead: "点选一条发出",
    choicesCount: "7 种报文",
    own: "或者自己输入报文",
    placeholder: "例如 K1ABC BG1AAA -07",
    send: "发送",
    newRound: "新一轮",
    roles: ["我先呼叫 CQ", "我回应对方的 CQ"],
    closing: "先呼叫 CQ 时，最后发 RR73 或 RRR；回应 CQ 时，收到 RR73 或 RRR 后只回 73。",
    correct: "正确",
    wrong: "判错",
    scoreTag: "本轮结果",
    modesPanel: "双模式盘 / MODE PLATES",
    modesMeta: "2 模式 + 2 个前置条件",
    platesFoot: "音梳只示意音数，不是频谱。",
    bandsPanel: "频段尺 / BAND LADDER",
    bandsMeta: "11 个频点 · USB · 1.840 → 144.174 MHz",
    bandsTitle: "标准频率（USB 模式）",
    bandFoot: "6m / 2m 两个 VHF 频点排在其他 HF 频点之后，用紫色标出。",
    bandsFoot: "11 个频点按频率从低到高排列。",
    checksPanel: "开台四检 / PRE-FLIGHT",
    checksMeta: "4 项 · 模式 / 电平 / 序列 / 日志",
    checksFoot: "操作域与关键词标签只用于扫读，不是额外参数；第 3 条对应上方 QSO 序列台的标准序列。",
  },
  en: {
    title: "FT8 / FT4",
    subtitle: "Weak-signal digital modes (FT8 = 8-FSK / FT4 = 4-FSK) · WSJT-X operation · standard frequencies",
    kicker: "MODES / WEAK SIGNAL",
    suffix: "15 S / 7.5 S · WEAK SIGNAL",
    count: "4 concepts · 11 frequencies · 4 tips · 2 tools",
    scope:
      "A quick reference for weak-signal digital modes: slot clock, standard-sequence practice, mode concepts, common frequencies and operating tips. FT8 / FT4 decoding lives on /ft8-decode.",
    wheelLegend: ["FT8 · 15 s ×4", "FT4 · 7.5 s ×8", "60 s · hand at 8 s"],
    wheelNote:
      "The wheel only illustrates the 60-second rhythm and both cycles; it is not an atomic-clock reading. Live readings are in the time base below.",
    timePanel: "TIME BASE",
    timeMeta: "2 modes · 100 ms refresh · UTC aligned",
    utcLabel: "UTC · LOCAL CLOCK",
    live: "LIVE · refreshes every 100 ms",
    utcNote:
      "The reading comes from the browser's system clock, not an atomic clock; sync it (NTP) before transmitting.",
    remainLabel: "next slot",
    seconds: "s",
    benchPanel: "QSO BENCH",
    benchMeta: "6 steps · 7 messages · 3 transmissions",
    rolesLabel: "Role this round",
    reportLabel: "You measured their signal",
    reportNote: "Use it when you send a report",
    logPanel: "QSO LOG",
    turnPanel: "YOUR TURN",
    choicesHead: "Pick one to send",
    choicesCount: "7 message types",
    own: "Or type a message",
    placeholder: "e.g. K1ABC BG1AAA -07",
    send: "Send",
    newRound: "New round",
    roles: ["I call CQ first", "I answer their CQ"],
    closing: "If you call CQ, close with RR73 or RRR. If you answer CQ, reply to RR73 or RRR with 73 only.",
    correct: "Correct",
    wrong: "Wrong",
    scoreTag: "Round result",
    modesPanel: "MODE PLATES",
    modesMeta: "2 modes + 2 prerequisites",
    platesFoot: "The combs only illustrate the number of tones, not a spectrum.",
    bandsPanel: "BAND LADDER",
    bandsMeta: "11 frequencies · USB · 1.840 → 144.174 MHz",
    bandsTitle: "Standard frequencies (USB)",
    bandFoot: "The 6m / 2m VHF spots follow the other HF spots and are marked in violet.",
    bandsFoot: "11 frequencies are listed from low to high.",
    checksPanel: "PRE-FLIGHT",
    checksMeta: "4 items · Mode / Level / Sequence / Log",
    checksFoot:
      "Domain and keyword tags are for scanning only, not extra parameters; item 3 maps to the standard sequence in the QSO bench above.",
  },
  es: {
    title: "FT8 / FT4",
    subtitle:
      "Modos digitales de señal débil (FT8 = 8-FSK / FT4 = 4-FSK) · uso de WSJT-X · frecuencias estándar",
    kicker: "MODES / WEAK SIGNAL",
    suffix: "15 S / 7,5 S · WEAK SIGNAL",
    count: "4 conceptos · 11 frecuencias · 4 consejos · 2 herramientas",
    scope:
      "Referencia rápida de los modos digitales de señal débil: reloj de ranuras, práctica de la secuencia estándar, conceptos de modo, frecuencias habituales y consejos de operación. La decodificación FT8 / FT4 está en /ft8-decode.",
    wheelLegend: ["FT8 · 15 s ×4", "FT4 · 7,5 s ×8", "60 s · aguja en 8 s"],
    wheelNote:
      "La rueda solo ilustra el ritmo de 60 segundos y ambos ciclos; no es una lectura de reloj atómico. Las lecturas en vivo están en la base de tiempo de abajo.",
    timePanel: "BASE DE TIEMPO",
    timeMeta: "2 modos · refresco de 100 ms · alineado a UTC",
    utcLabel: "UTC · RELOJ LOCAL",
    live: "EN VIVO · se actualiza cada 100 ms",
    utcNote:
      "La lectura procede del reloj del sistema del navegador, no de un reloj atómico; sincroniza (NTP) antes de transmitir.",
    remainLabel: "siguiente ranura",
    seconds: "s",
    benchPanel: "BANCO DE QSO",
    benchMeta: "6 pasos · 7 mensajes · 3 transmisiones",
    rolesLabel: "Papel en esta ronda",
    reportLabel: "Mediste su señal",
    reportNote: "Úsalo al enviar un informe",
    logPanel: "REGISTRO DE QSO",
    turnPanel: "TU TURNO",
    choicesHead: "Elige uno para enviar",
    choicesCount: "7 tipos de mensaje",
    own: "O escribe un mensaje",
    placeholder: "p. ej. K1ABC BG1AAA -07",
    send: "Enviar",
    newRound: "Nueva ronda",
    roles: ["Llamo yo primero (CQ)", "Respondo a su CQ"],
    closing: "Si llamas CQ, termina con RR73 o RRR. Si respondes a un CQ y recibes RR73 o RRR, contesta solo con 73.",
    correct: "Correcta",
    wrong: "Incorrecto",
    scoreTag: "Resultado",
    modesPanel: "PLACAS DE MODO",
    modesMeta: "2 modos + 2 requisitos previos",
    platesFoot: "Los peines solo ilustran la cantidad de tonos, no un espectro.",
    bandsPanel: "ESCALERA DE BANDAS",
    bandsMeta: "11 frecuencias · USB · 1.840 → 144.174 MHz",
    bandsTitle: "Frecuencias estándar (USB)",
    bandFoot: "Los dos puntos VHF de 6m / 2m van después de los demás puntos HF y se marcan en violeta.",
    bandsFoot: "11 frecuencias ordenadas de menor a mayor.",
    checksPanel: "LISTA PREVIA",
    checksMeta: "4 elementos · Modo / Nivel / Secuencia / Registro",
    checksFoot:
      "Las etiquetas de dominio y palabra clave solo sirven para hojear, no son parámetros adicionales; el punto 3 corresponde a la secuencia estándar del banco de QSO de arriba.",
  },
} as const;

const PANELS = [".md-ft8-time", ".md-ft8-bench", ".md-ft8-modes", ".md-ft8-bands", ".md-ft8-checks"];

async function openFt8(
  page: Page,
  opts: { locale?: "zh" | "en" | "es"; theme?: "dark" | "light"; clock?: boolean } = {},
) {
  const { locale = "zh", theme = "dark", clock = false } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  if (clock) return;
  await page.goto("/ft8");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-ft8-count")).toHaveText(COPY[locale].count);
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

const at = (seconds: number) => new Date(Date.UTC(2026, 10, 25, 10, 0, 0) + seconds * 1000);

test("现代风 FT8 / FT4：页头 60 秒盘、派生计数与范围说明", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFt8(page);
  const copy = COPY.zh;

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: copy.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-ft8-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-ft8-title-en")).toHaveCSS("color", "rgb(255, 138, 99)");
  await expect(page.locator(".md-ft8-count")).toHaveText(copy.count);
  await expect(page.locator(".md-ft8-count > span")).toHaveCount(4);
  await expect(page.locator(".md-ft8-count i")).toHaveText(["·", "·", "·"]);
  await expect(page.locator(".md-ft8-count i").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-ft8-scope")).toHaveText(copy.scope);
  await expect(page.locator(".md-ft8-scope")).not.toContainText("页尾");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 右栏 356px + 60 秒盘 116px + 三行图例 + 读图提示。
  await expect(page.locator(".md-ft8-head-side")).toHaveCSS("width", "356px");
  await expect(page.locator(".md-ft8-head-side")).toHaveCSS("flex-direction", "column");
  const box = page.locator(".md-ft8-wheel-box");
  await expect(box).toHaveCSS("width", "356px");
  const wheel = box.locator(".md-ft8-wheel");
  await expect(wheel).toHaveAttribute("aria-hidden", "true");
  expect(await wheel.evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(116);
  await expect(box.locator(".md-ft8-wheel-tick")).toHaveCount(12);
  await expect(box.locator(".md-ft8-wheel-tick[data-major='1']")).toHaveCount(4);
  await expect(box.locator(".md-ft8-wheel-tick[data-major='0']")).toHaveCount(8);
  await expect(box.locator(".md-ft8-wheel-hand")).toHaveCount(1);
  await expect(box.locator(".md-ft8-wheel-dot")).toHaveCount(1);
  await expect(box.locator(".md-ft8-wheel-num")).toHaveText("60s");
  await expect(box.locator(".md-ft8-wheel-cap")).toHaveText("SLOT");
  await expect(box.locator(".md-ft8-wheel-row")).toHaveCount(3);
  await expect(box.locator(".md-ft8-wheel-row")).toHaveText(copy.wheelLegend as unknown as string[]);
  expect(
    await box.locator(".md-ft8-wheel-row").evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).whiteSpace),
    ),
  ).toEqual(["nowrap", "nowrap", "nowrap"]);
  await expect(page.locator(".md-ft8-wheel-note")).toHaveText(copy.wheelNote);
  // 时隙盘只示意节拍，不冒充实时读数：盘内没有 role=timer。
  await expect(box.locator("[role='timer']")).toHaveCount(0);
});

test("现代风 FT8 / FT4：主时基 60 秒轴、四格 / 八格与实时读数", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.clock.setFixedTime(at(8));
  await openFt8(page, { clock: true });
  await page.goto("/ft8");
  const clock = page.locator('[data-slot="slot-clock"]');
  await expect(clock).toBeVisible();
  const copy = COPY.zh;

  await expect(clock.locator(".md-panel-head-title")).toHaveText(copy.timePanel);
  await expect(clock.locator(".md-panel-head-meta")).toHaveText(copy.timeMeta);
  await expect(clock.locator(".md-ft8-utc-label")).toHaveText(copy.utcLabel);
  await expect(clock.locator('[data-slot="slot-utc"]')).toHaveText("10:00:08");
  await expect(clock.locator('[data-slot="slot-utc"]')).toHaveAttribute("role", "timer");
  await expect(clock.locator(".md-ft8-live")).toHaveText(copy.live);
  await expect(clock.locator(".md-ft8-utc-note")).toHaveText(copy.utcNote);
  await expect(clock.locator(".md-ft8-utc-clock")).toHaveCSS("font-size", "34px");
  await expect(clock.locator(".md-ft8-panel-foot")).toContainText("时间取自本机系统时钟");

  const lanes = clock.locator(".md-ft8-lane");
  await expect(lanes).toHaveCount(2);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-mode")))).toEqual([
    "ft8",
    "ft4",
  ]);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-slot")))).toEqual([
    "slot-ft8",
    "slot-ft4",
  ]);
  const ft8 = clock.locator('[data-slot="slot-ft8"]');
  const ft4 = clock.locator('[data-slot="slot-ft4"]');

  // 10:00:08：FT8 在 :00 起的偶数时隙第 1 格（8/15 = 53.3%），FT4 在 :07.5 起的奇数时隙第 2 格（0.5/7.5 = 6.7%）。
  await expect(ft8.locator(".md-ft8-lane-name")).toHaveText("FT8 · 15 秒");
  await expect(ft8.locator(".md-ft8-parity")).toHaveText("偶数时隙");
  await expect(ft8.locator(".md-ft8-parity")).toHaveCSS("color", "rgb(255, 138, 99)");
  await expect(ft8.locator(".md-ft8-cell")).toHaveCount(4);
  expect(
    await ft8.locator(".md-ft8-cell").evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual(["1", "0", "0", "0"]);
  await expect(ft8.locator(".md-ft8-cell i")).toHaveCount(1);
  expect(await ft8.locator(".md-ft8-cell i").evaluate((el) => (el as HTMLElement).style.width)).toBe(
    "53.3%",
  );
  await expect(ft8.locator(".md-ft8-track")).toHaveAttribute("aria-hidden", "true");
  await expect(ft8.locator(".md-ft8-remain b")).toHaveText("7.0");
  await expect(ft8.locator(".md-ft8-remain i")).toHaveText("秒");
  await expect(ft8.locator(".md-ft8-remain-label")).toHaveText("距下一时隙");
  await expect(ft8.locator(".md-ft8-start")).toHaveText("本时隙始于 10:00:00 UTC");
  await expect(ft8.locator("[role='timer']")).toHaveText("7.0秒");
  await expect(ft8.locator(".md-ft8-remain b")).toHaveCSS("font-size", "24px");

  await expect(ft4.locator(".md-ft8-lane-name")).toHaveText("FT4 · 7.5 秒");
  await expect(ft4.locator(".md-ft8-parity")).toHaveText("奇数时隙");
  await expect(ft4.locator(".md-ft8-parity")).toHaveCSS("color", "rgb(111, 140, 255)");
  await expect(ft4.locator(".md-ft8-cell")).toHaveCount(8);
  expect(
    await ft4.locator(".md-ft8-cell").evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual(["0", "1", "0", "0", "0", "0", "0", "0"]);
  expect(await ft4.locator(".md-ft8-cell i").evaluate((el) => (el as HTMLElement).style.width)).toBe(
    "6.7%",
  );
  await expect(ft4.locator(".md-ft8-cell i")).toHaveCSS("background-color", "rgb(111, 140, 255)");
  await expect(ft4.locator(".md-ft8-remain b")).toHaveText("7.0");
  await expect(ft4.locator(".md-ft8-start")).toHaveText("本时隙始于 10:00:07.5 UTC");

  // 共用 60 秒轴：:00 / :15 / :30 / :45 / :60 与轨道两端对齐。
  const axis = clock.locator(".md-ft8-axis");
  await expect(axis).toHaveAttribute("aria-hidden", "true");
  await expect(axis.locator("span")).toHaveText([":00", ":15", ":30", ":45", ":60"]);
  expect(
    await axis.locator("span").evaluateAll((els) => els.map((el) => (el as HTMLElement).style.left)),
  ).toEqual(["0%", "25%", "50%", "75%", "100%"]);
  await expect(clock.locator("[role='timer']")).toHaveCount(3);

  // 未跨格时填充仍要跟着时钟走，不能只在切格时刷新。
  await page.clock.setFixedTime(at(9));
  await expect
    .poll(() => ft4.locator(".md-ft8-cell i").evaluate((el) => (el as HTMLElement).style.width))
    .toBe("20%");

  // 跨到 10:00:15：FT8 进入第 2 格（奇数时隙、起点 :15、剩余 15.0 s）；FT4 回到偶数时隙。
  await page.clock.setFixedTime(at(15));
  await expect(ft8.locator(".md-ft8-parity")).toHaveText("奇数时隙");
  await expect(ft8.locator(".md-ft8-start")).toHaveText("本时隙始于 10:00:15 UTC");
  await expect(ft8.locator(".md-ft8-remain b")).toHaveText("15.0");
  expect(
    await ft8.locator(".md-ft8-cell").evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual(["0", "1", "0", "0"]);
  await expect(ft4.locator(".md-ft8-parity")).toHaveText("偶数时隙");
  await expect(ft4.locator(".md-ft8-start")).toHaveText("本时隙始于 10:00:15 UTC");
  await expect(clock.locator('[data-slot="slot-utc"]')).toHaveText("10:00:15");
});

test("现代风 FT8 / FT4：QSO 序列台三态反馈与判分", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFt8(page);
  const copy = COPY.zh;
  const bench = page.getByTestId("ft8-practice");
  await expect(bench.locator(".md-panel-head-title")).toHaveText(copy.benchPanel);
  await expect(bench.locator(".md-panel-head-meta")).toHaveText(copy.benchMeta);
  await expect(bench.locator(".md-ft8-bench-intro")).toContainText("这里只练标准序列");
  await expect(bench.locator(".md-ft8-panel-foot")).toContainText("角色切换会立即开新一轮");
  await expect(bench.locator(".md-ft8-panel-foot")).toContainText(copy.closing);
  await expect(bench.locator(".md-ft8-panel-foot")).not.toContainText("逐字");

  // 角色 chip：默认「我回应对方的 CQ」，aria-pressed 表达选中。
  const roles = bench.getByRole("group", { name: copy.rolesLabel });
  const calling = roles.getByRole("button", { name: copy.roles[0] });
  const answering = roles.getByRole("button", { name: copy.roles[1] });
  await expect(calling).toHaveAttribute("aria-pressed", "false");
  await expect(answering).toHaveAttribute("aria-pressed", "true");
  await expect(answering).toHaveCSS("border-color", "rgb(255, 106, 61)");
  await expect(bench.getByRole("button", { name: copy.newRound })).toBeVisible();

  // 场景三格：你 / 对方 / 你测得对方信号。
  const scenario = bench.getByTestId("practice-scenario");
  const scText = (await scenario.textContent()) ?? "";
  const pairs = [...scText.matchAll(/\b([A-Z0-9]{3,6})\s*·?\s*([A-R]{2}\d\d)/g)];
  expect(pairs.length).toBe(2);
  const [me, meGrid] = [pairs[0][1], pairs[0][2]];
  const [them, themGrid] = [pairs[1][1], pairs[1][2]];
  expect([me, meGrid]).toEqual(["BG1AAA", "OM89"]);
  const report = /([+-]\d\d) dB/.exec(scText)?.[1];
  expect(report).toBeTruthy();
  await expect(scenario.locator(".md-ft8-scenario-label")).toHaveText([
    "你",
    "对方台",
    copy.reportLabel,
  ]);
  await expect(scenario.locator(".md-ft8-scenario-value")).toHaveText([
    `${me} · ${meGrid}`,
    `${them} · ${themGrid}`,
    `${report} dB`,
  ]);
  await expect(scenario.locator(".md-ft8-scenario-note")).toHaveText(copy.reportNote);

  // 记录与回合：初始 1 条（对方的 CQ），第 1 / 3 次发射。
  const log = bench.getByTestId("practice-log");
  await expect(log.locator("[data-practice-entry]")).toHaveCount(1);
  await expect(log.locator(".md-ft8-log-row").first().locator(".md-ft8-log-no")).toHaveText("01");
  await expect(log.locator(".md-ft8-log-row").first().locator(".md-ft8-log-no")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(log.locator(".md-ft8-log-row").first()).toHaveAttribute("data-who", "them");
  await expect(log.locator(".md-ft8-log-row").first().locator(".md-ft8-log-text")).toHaveText(
    `CQ ${them} ${themGrid}`,
  );
  await expect(bench.locator(".md-ft8-log .md-ft8-subhead-meta")).toHaveText("1 条");
  const turn = bench.getByTestId("practice-turn");
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("第 1 / 3 次发射");
  await expect(turn.locator(".md-ft8-heard")).toHaveText(`对方刚发：CQ ${them} ${themGrid}`);
  const choices = turn.locator(".md-ft8-choice");
  await expect(choices).toHaveCount(7);
  await expect(turn.locator(".md-ft8-choices-count")).toHaveText(copy.choicesCount);
  // 第 7 个候选跨两列。
  const choiceWidths = await choices.evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().width)),
  );
  expect(choiceWidths[6]).toBeGreaterThan(choiceWidths[0] * 1.8);

  // 判错：停在原步、记录不追加、只显示判错一条。
  const feedback = bench.getByTestId("practice-feedback");
  await expect(feedback).toHaveText("");
  await turn.getByRole("button", { name: /^CQ 呼叫/ }).click();
  await expect(feedback).toContainText("这一步该发「报网格」");
  await expect(feedback.locator(".md-ft8-feedback-item[data-tone='wrong']")).toHaveCount(1);
  await expect(feedback.locator(".md-ft8-feedback-tag")).toHaveText(copy.wrong);
  await expect(log.locator("[data-practice-entry]")).toHaveCount(1);
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("第 1 / 3 次发射");
  await expect(feedback.locator(".md-ft8-feedback-text")).toHaveCSS("color", "rgb(255, 122, 122)");

  // 答对：追加两行（我 / 对方），推进到第 2 次发射，反馈变正确。
  await turn.getByRole("button", { name: /^报网格/ }).click();
  await expect(feedback).toContainText(`对，已发出：${them} ${me} ${meGrid}`);
  await expect(feedback.locator(".md-ft8-feedback-item[data-tone='right']")).toHaveCount(1);
  await expect(feedback.locator(".md-ft8-feedback-tag")).toHaveText(copy.correct);
  await expect(feedback.locator(".md-ft8-feedback-text")).toHaveCSS("color", "rgb(127, 227, 168)");
  await expect(log.locator("[data-practice-entry]")).toHaveCount(3);
  await expect(bench.locator(".md-ft8-log .md-ft8-subhead-meta")).toHaveText("3 条");
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("第 2 / 3 次发射");
  // 记录行：序号、说话人颜色、等宽报文。
  const rows = log.locator(".md-ft8-log-row");
  await expect(rows.nth(1)).toHaveAttribute("data-who", "me");
  await expect(rows.nth(1).locator(".md-ft8-log-no")).toHaveText("02");
  await expect(rows.nth(1).locator(".md-ft8-log-who")).toHaveText("你");
  await expect(rows.nth(1).locator(".md-ft8-log-who")).toHaveCSS("color", "rgb(255, 138, 99)");
  await expect(rows.nth(1).locator(".md-ft8-log-text")).toHaveText(`${them} ${me} ${meGrid}`);
  await expect(rows.nth(2)).toHaveAttribute("data-who", "them");
  await expect(rows.nth(2).locator(".md-ft8-log-who")).toHaveText("对方台");
  await expect(rows.nth(2).locator(".md-ft8-log-who")).toHaveCSS("color", "rgb(111, 140, 255)");

  // 自输入：标签与输入框 id 配对；小写输入即转大写（判分不区分大小写）。
  const input = turn.getByRole("textbox");
  const label = turn.locator("label[for]");
  await expect(label).toHaveText(copy.own);
  await expect(label).toHaveAttribute("for", (await input.getAttribute("id"))!);
  await expect(input).toHaveAttribute("placeholder", copy.placeholder);
  await input.fill(`${them.toLowerCase()} ${me.toLowerCase()} r${report}`);
  await input.press("Enter");
  await expect(feedback).toContainText(`对，已发出：${them} ${me} R${report}`);
  await expect(log.locator("[data-practice-entry]")).toHaveCount(5);
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("第 3 / 3 次发射");

  // 回应方不能照抄对方的收尾；只有 73 能推进到结算。
  await turn.getByRole("button", { name: /^RR73 收到并告别/ }).click();
  await expect(feedback).toContainText("这一步该发「73 告别」");
  await expect(log.locator("[data-practice-entry]")).toHaveCount(5);
  await input.fill(`${them} ${me} 73`);
  await turn.getByRole("button", { name: copy.send, exact: true }).click();
  await expect(feedback).toHaveText("");
  const score = bench.getByTestId("practice-score");
  await expect(score).toHaveText("这一轮结束：3 步里 1 步一次选对，共答错 2 次。");
  await expect(bench.locator(".md-ft8-feedback-item")).toHaveCount(1);
  await expect(bench.locator(".md-ft8-feedback-item[data-tone='score'] .md-ft8-feedback-tag")).toHaveText(
    copy.scoreTag,
  );
  await expect(bench.locator(".md-ft8-feedback-item[data-tone='score']")).toHaveCSS(
    "border-left-color",
    "rgb(255, 207, 107)",
  );
  await expect(bench.locator(".md-ft8-feedback")).toHaveAttribute("role", "status");
  // 结束后选项、输入框与发送按钮仍保留但禁用；回合行不再显示第 N 次发射。
  await expect(choices.first()).toBeDisabled();
  await expect(input).toBeDisabled();
  await expect(turn.getByRole("button", { name: copy.send, exact: true })).toBeDisabled();
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("");

  // 新一轮：清空反馈、成绩与输入；回退到初始 1 条记录。
  await bench.getByRole("button", { name: copy.newRound }).click();
  await expect(bench.getByTestId("practice-score")).toHaveCount(0);
  await expect(feedback).toHaveText("");
  await expect(bench.locator(".md-ft8-feedback-item")).toHaveCount(0);
  await expect(log.locator("[data-practice-entry]")).toHaveCount(1);
  await expect(input).toHaveValue("");

  // 切换角色立即开新一轮：我先呼叫 CQ 时记录为空、回合提示先呼叫。
  await calling.click();
  await expect(calling).toHaveAttribute("aria-pressed", "true");
  await expect(answering).toHaveAttribute("aria-pressed", "false");
  await expect(log.locator("[data-practice-entry]")).toHaveCount(0);
  await expect(turn.locator(".md-ft8-heard")).toHaveText("你先呼叫 CQ：选一条或自己输入。");
  await expect(turn.locator(".md-ft8-subhead-meta")).toHaveText("第 1 / 3 次发射");
  await expect(bench.locator(".md-ft8-panel-foot")).toContainText(copy.closing);
  await turn.getByRole("button", { name: /^CQ 呼叫/ }).click();
  await turn.getByRole("button", { name: /^报信号报告/ }).click();
  await turn.getByRole("button", { name: /^RRR 收到/ }).click();
  await expect(score).toHaveText("这一轮结束：3 步里 3 步一次选对，共答错 0 次。");
});

test("现代风 FT8 / FT4：双模式盘与音梳", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFt8(page);
  const copy = COPY.zh;
  const panel = page.locator(".md-ft8-modes");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(copy.modesPanel);
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(copy.modesMeta);
  await expect(panel.locator(".md-ft8-panel-foot")).toHaveText(copy.platesFoot);
  const plates = panel.locator(".md-ft8-plate");
  await expect(plates).toHaveCount(PLATES.length);
  expect(await plates.evaluateAll((els) => els.map((el) => el.getAttribute("data-mode")))).toEqual(
    PLATES.map((plate) => plate.mode),
  );
  const topColors = await plates.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).borderTopColor),
  );
  expect(topColors).toEqual([
    "rgb(255, 106, 61)",
    "rgb(111, 140, 255)",
    "rgb(255, 207, 107)",
    "rgb(53, 227, 159)",
  ]);

  for (const [index, plate] of PLATES.entries()) {
    const card = plates.nth(index);
    const heading = card.locator(".md-ft8-plate-name");
    await expect(heading).toHaveText(plate.name);
    await expect(heading).toHaveJSProperty("tagName", "H3");
    const headingId = await heading.getAttribute("id");
    expect(headingId).toBe(`md-ft8-plate-${index + 1}`);
    await expect(card).toHaveAttribute("aria-labelledby", headingId!);
    await expect(card.locator(".md-ft8-plate-cycle")).toHaveText(plate.cycle);
    await expect(card.locator(".md-ft8-plate-glyph-label")).toHaveText(plate.glyph);
    await expect(card.locator(".md-ft8-plate-text")).toHaveText(plate.descZh);
    await expect(card.locator(".md-ft8-key")).toHaveText(plate.keys as unknown as string[]);
    if (plate.comb > 0) {
      const bars = card.locator(".md-ft8-comb i");
      await expect(bars).toHaveCount(plate.comb);
      expect(await bars.evaluateAll((els) => els.map((el) => el.getAttribute("data-on")))).toEqual(
        Array.from({ length: plate.comb }, (_, i) => (i === plate.hit ? "1" : "0")),
      );
      await expect(card.locator(".md-ft8-comb")).toHaveAttribute("aria-hidden", "true");
      const lit = bars.nth(plate.hit);
      await expect(lit).toHaveCSS(
        "background-color",
        index === 0 ? "rgb(255, 106, 61)" : "rgb(111, 140, 255)",
      );
      await expect(card.locator(".md-ft8-plate-big")).toHaveCount(0);
    } else {
      await expect(card.locator(".md-ft8-comb")).toHaveCount(0);
      const big = card.locator(".md-ft8-plate-big");
      await expect(big).toHaveText(index === 2 ? "≤1 s" : "CAT");
      await expect(big).toHaveCSS(
        "color",
        index === 2 ? "rgb(255, 207, 107)" : "rgb(127, 227, 168)",
      );
    }
  }
  await expect(plates.nth(0).locator(".md-ft8-key").first()).toHaveCSS("color", "rgb(255, 138, 99)");
  await expect(plates.nth(2).locator(".md-ft8-key").first()).toHaveCSS("color", "rgb(255, 207, 107)");
  await expect(plates.nth(3).locator(".md-ft8-key").first()).toHaveCSS("color", "rgb(127, 227, 168)");
});

test("现代风 FT8 / FT4：频段尺与开台四检", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFt8(page);
  const copy = COPY.zh;

  const bands = page.locator(".md-ft8-bands");
  await expect(bands.locator(".md-panel-head-title")).toHaveText(copy.bandsPanel);
  await expect(bands.locator(".md-panel-head-meta")).toHaveText(copy.bandsMeta);
  await expect(bands.locator(".md-ft8-bands-title")).toHaveText(copy.bandsTitle);
  await expect(bands.locator(".md-ft8-bands-flag")).toHaveText("USB");
  await expect(bands.locator(".md-ft8-ladder")).toHaveCount(2);
  await expect(bands.locator(".md-ft8-ladder").nth(0).locator(".md-ft8-band")).toHaveCount(6);
  await expect(bands.locator(".md-ft8-ladder").nth(1).locator(".md-ft8-band")).toHaveCount(5);
  const bandRows = bands.locator(".md-ft8-band");
  await expect(bandRows).toHaveCount(FREQS.length);
  expect(await bandRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-band")))).toEqual(
    FREQS.map((row) => row[0]),
  );
  expect(await bandRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-vhf")))).toEqual(
    FREQS.map((row) => row[1]),
  );
  for (const [index, [, , no, freq, usage]] of FREQS.entries()) {
    const row = bandRows.nth(index);
    await expect(row.locator(".md-ft8-band-badge")).toHaveText(FREQS[index][0]);
    await expect(row.locator(".md-ft8-band-freq")).toHaveText(freq);
    await expect(row.locator(".md-ft8-band-usage")).toHaveText(usage);
    await expect(row.locator(".md-ft8-band-no")).toHaveText(no);
    await expect(row.locator(".md-ft8-band-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-ft8-band-dot")).toHaveAttribute("aria-hidden", "true");
  }
  // 6m / 2m 用紫色点与徽标。
  const dots = bandRows.locator(".md-ft8-band-dot");
  await expect(dots.nth(8)).not.toHaveCSS("background-color", "rgb(169, 123, 255)");
  await expect(dots.nth(9)).toHaveCSS("background-color", "rgb(169, 123, 255)");
  await expect(dots.nth(10)).toHaveCSS("background-color", "rgb(169, 123, 255)");
  await expect(bandRows.nth(9).locator(".md-ft8-band-badge")).toHaveCSS("color", "rgb(169, 123, 255)");
  await expect(bandRows.nth(10).locator(".md-ft8-band-badge")).toHaveCSS("color", "rgb(169, 123, 255)");
  await expect(bands.locator(".md-ft8-vhf-mark")).toHaveText("VHF");
  await expect(bands.locator(".md-ft8-band-foot")).toContainText(copy.bandFoot);
  await expect(bands.locator(".md-ft8-panel-foot")).toHaveText(copy.bandsFoot);

  const checks = page.locator(".md-ft8-checks");
  await expect(checks.locator(".md-panel-head-title")).toHaveText(copy.checksPanel);
  await expect(checks.locator(".md-panel-head-meta")).toHaveText(copy.checksMeta);
  await expect(checks.locator(".md-ft8-panel-foot")).toHaveText(copy.checksFoot);
  const checkRows = checks.locator(".md-ft8-check");
  await expect(checkRows).toHaveCount(CHECKS.length);
  expect(
    await checkRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-domain"))),
  ).toEqual(CHECKS.map((row) => row[0]));
  for (const [index, [domain, no, label, key, text]] of CHECKS.entries()) {
    const row = checkRows.nth(index);
    await expect(row.locator(".md-ft8-check-no")).toHaveText(no);
    await expect(row.locator(".md-ft8-check-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-ft8-check-domain")).toHaveText(label);
    await expect(row.locator(".md-ft8-check-text")).toHaveText(text);
    await expect(row.locator(".md-ft8-check-key")).toHaveText(key);
    expect(await row.evaluate((el) => getComputedStyle(el).cursor)).toBe("auto");
    expect(domain).toBeTruthy();
  }
  await expect(checkRows.nth(1).locator(".md-ft8-check-domain")).toHaveCSS("color", "rgb(111, 140, 255)");
  await expect(checkRows.nth(2).locator(".md-ft8-check-domain")).toHaveCSS("color", "rgb(169, 123, 255)");
  await expect(checkRows.nth(3).locator(".md-ft8-check-domain")).toHaveCSS("color", "rgb(127, 227, 168)");
});

test("现代风 FT8 / FT4：页尾外壳提供三题自测与相关主题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFt8(page);
  await revealAll(page);
  const section = (name: string) =>
    page.locator("main .md-related section", {
      has: page.getByRole("heading", { level: 2, name, exact: true }),
    });
  const quiz = section("自测 3 题");
  const questions = quiz.locator(".md-quiz");
  await expect(questions).toHaveCount(3);
  await expect(questions.locator(".md-quiz-q")).toHaveText([/\S/, /\S/, /\S/]);
  await expect(quiz.locator(".md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
  const retry = quiz.getByRole("button", { name: "换一组", exact: true });
  await expect(retry).toBeVisible();
  const first = questions.first();
  await first.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await settleReveal(page);
  await first.getByRole("button").first().click();
  await expect(first.locator(".md-quiz-verdict")).toBeVisible();
  await retry.click();
  await expect(quiz.locator('.md-quiz[data-answered="false"]')).toHaveCount(3);

  const related = section("相关主题");
  await expect(related.getByRole("link")).toHaveCount(3);
  for (const [name, href] of [
    ["RTTY / PSK31", "/rtty"],
    ["数字模式", "/modes"],
    ["WSPR", "/wspr"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

// 文本容器越界 / 内部横向溢出检测（只量会受长译文影响的关键容器）。
function measureFt8() {
  const visible = (el: Element) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden"
    );
  };
  const selectors = [
    ".md-ft8-head-side",
    ".md-ft8-wheel-box",
    ".md-ft8-utc",
    ".md-ft8-lane",
    ".md-ft8-scenario-cell",
    ".md-ft8-log",
    ".md-ft8-turn",
    ".md-ft8-feedback",
    ".md-ft8-choice",
    ".md-ft8-role",
    ".md-ft8-own",
    ".md-ft8-plate",
    ".md-ft8-band",
    ".md-ft8-check",
    ".md-panel",
  ];
  const nodes = Array.from(document.querySelectorAll(selectors.join(","))).filter(visible);
  const clipped = nodes
    .filter((el) => el.scrollWidth - el.clientWidth > 1)
    .map((el) => `${el.className}:${el.scrollWidth - el.clientWidth}`);
  const counts = Array.from(document.querySelectorAll(".md-ft8-count > span")).filter(visible);
  const broken = counts.filter((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
    const wraps =
      rects.length > 1 &&
      Math.max(...rects.map((r) => r.top)) >= Math.min(...rects.map((r) => r.bottom));
    return wraps || el.scrollWidth - el.clientWidth > 1;
  }).length;
  // 读数右对齐时可能向左伸入轨道，整行的 scrollWidth 检不出。直接量文字相对读数列的边界。
  const starts = Array.from(document.querySelectorAll(".md-ft8-lane-read .md-ft8-start")).filter(visible);
  const outside = starts.filter((el) => {
    const col = el.closest(".md-ft8-lane-read")!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    return text.left < col.left - 1 || text.right > col.right + 1;
  });
  return {
    nodes: nodes.length,
    clipped,
    visibleCounts: counts.length,
    broken,
    visibleStarts: starts.length,
    outside: outside.map((el) => el.textContent),
  };
}

test("FT8 / FT4 溢出检测器：区分正常、超宽与隐藏节点", async ({ page }) => {
  await page.setContent(`
    <style>
      .md-ft8-turn { display: block; width: 120px; }
      .md-ft8-choice { display: block; width: 100px; overflow: hidden; white-space: nowrap; }
      .md-ft8-count { display: flex; flex-wrap: wrap; }
      .md-ft8-count > span { display: inline-block; }
      .md-ft8-lane-read { display: flex; flex-direction: column; align-items: flex-end; margin-left: 200px; width: 120px; }
      .hidden { display: none; }
    </style>
    <div class="md-ft8-turn">ok</div>
    <div class="md-ft8-turn"><span>15 个很长的候选报文会超出 120px 的容器宽度</span></div>
    <div class="md-ft8-choice">ok</div>
    <div class="md-ft8-turn hidden">hidden</div>
    <div class="md-ft8-lane-read"><span class="md-ft8-start">This slot began at 10:00:07.5 UTC</span></div>
    <div class="md-ft8-count">
      <span>4 概念 <i>·</i></span>
      <span>11 频点 <i>·</i></span>
      <span>4 条要点 <i>·</i></span>
      <span>2 个工具</span>
      <span style="display:none">隐藏计数</span>
    </div>
  `);
  // 让第二行文字换行后仍受宽度限制：把测试元素改成可换行。
  await page.addStyleTag({ content: ".md-ft8-turn { overflow-wrap: anywhere; }" });
  const measured = await page.evaluate(measureFt8);
  expect(measured.nodes).toBe(3);
  expect(measured.visibleCounts).toBe(4);
  expect(measured.broken).toBe(0);
  expect(measured.visibleStarts).toBe(1);
  expect(measured.outside).toEqual([]);
  await page.addStyleTag({ content: ".md-ft8-start { white-space: nowrap; }" });
  expect((await page.evaluate(measureFt8)).outside).toEqual(["This slot began at 10:00:07.5 UTC"]);
  // 注入一个不换行的宽元素：必须检出。
  const style = await page.addStyleTag({ content: ".md-ft8-turn span { white-space: nowrap; }" });
  expect((await page.evaluate(measureFt8)).clipped.length).toBe(1);
  await style.evaluate((el) => el.remove());
  // 隐藏节点不计入；隐藏计数不计入。
  await page.addStyleTag({ content: ".md-ft8-choice { display: none; }" });
  expect((await page.evaluate(measureFt8)).nodes).toBe(2);
  await page.addStyleTag({ content: ".md-ft8-count > span { width: 26px; }" });
  expect((await page.evaluate(measureFt8)).broken).toBeGreaterThan(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 FT8 / FT4：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.clock.setFixedTime(at(8));
    await openFt8(page, { locale });
    const copy = COPY[locale];
    const plateCopy = (plate: (typeof PLATES)[number]) => ({
      name: locale === "zh" ? plate.name : locale === "en" ? plate.nameEn : plate.nameEs,
      cycle: locale === "zh" ? plate.cycle : locale === "en" ? plate.cycleEn : plate.cycleEs,
      glyph: locale === "zh" ? plate.glyph : locale === "en" ? plate.glyphEn : plate.glyphEs,
      desc: locale === "zh" ? plate.descZh : locale === "en" ? plate.descEn : plate.descEs,
    });
    // 等知识库译文到达（英文 / 西语的 core 原文经 kt_tracked 翻译）。
    await expect(page.locator(".md-ft8-plate[data-mode='ft8'] .md-ft8-plate-text")).toHaveText(
      plateCopy(PLATES[0]).desc,
    );
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-ft8-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-ft8-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-ft8-count")).toHaveText(copy.count);
    await expect(page.locator(".md-ft8-wheel-row")).toHaveText(copy.wheelLegend as unknown as string[]);
    await expect(page.locator(".md-ft8-wheel-note")).toHaveText(copy.wheelNote);
    await expect(page.locator(".md-ft8-time .md-panel-head-title")).toHaveText(copy.timePanel);
    await expect(page.locator(".md-ft8-time .md-panel-head-meta")).toHaveText(copy.timeMeta);
    await expect(page.locator(".md-ft8-utc-label")).toHaveText(copy.utcLabel);
    await expect(page.locator(".md-ft8-live")).toHaveText(copy.live);
    await expect(page.locator(".md-ft8-utc-note")).toHaveText(copy.utcNote);
    await expect(page.locator(".md-ft8-remain-label").first()).toHaveText(copy.remainLabel);
    await expect(page.locator(".md-ft8-remain i").first()).toHaveText(copy.seconds);
    await expect(page.locator(".md-ft8-start")).toHaveText([/10:00:00 UTC$/, /10:00:07\.5 UTC$/]);
    await expect(page.locator(".md-ft8-bench .md-ft8-panel-foot")).toContainText(copy.closing);
    await expect(page.locator(".md-ft8-bench .md-panel-head-title")).toHaveText(copy.benchPanel);
    await expect(page.locator(".md-ft8-bench .md-panel-head-meta")).toHaveText(copy.benchMeta);
    await expect(page.locator(".md-ft8-roles")).toHaveAttribute("aria-label", copy.rolesLabel);
    await expect(page.locator(".md-ft8-roles button")).toHaveText(copy.roles as unknown as string[]);
    await expect(page.locator(".md-ft8-scenario-label").nth(2)).toHaveText(copy.reportLabel);
    await expect(page.locator(".md-ft8-scenario-note")).toHaveText(copy.reportNote);
    await expect(page.locator(".md-ft8-log .md-ft8-subhead span").first()).toHaveText(copy.logPanel);
    await expect(page.locator(".md-ft8-turn .md-ft8-subhead span").first()).toHaveText(copy.turnPanel);
    await expect(page.locator(".md-ft8-choices-head span").first()).toHaveText(copy.choicesHead);
    await expect(page.locator(".md-ft8-choices-count")).toHaveText(copy.choicesCount);
    await expect(page.locator(".md-ft8-own .md-field-label")).toHaveText(copy.own);
    await expect(page.locator(".md-ft8-input")).toHaveAttribute("placeholder", copy.placeholder);
    await expect(page.locator(".md-ft8-send")).toHaveText(copy.send);
    await expect(page.locator(".md-ft8-newbtn")).toHaveText(copy.newRound);
    await expect(page.locator(".md-ft8-modes .md-panel-head-title")).toHaveText(copy.modesPanel);
    await expect(page.locator(".md-ft8-modes .md-panel-head-meta")).toHaveText(copy.modesMeta);
    await expect(page.locator(".md-ft8-modes .md-ft8-panel-foot")).toHaveText(copy.platesFoot);
    const plates = page.locator(".md-ft8-plate");
    await expect(plates).toHaveCount(PLATES.length);
    for (const [index, plate] of PLATES.entries()) {
      const expected = plateCopy(plate);
      await expect(plates.nth(index).locator(".md-ft8-plate-name")).toHaveText(expected.name);
      await expect(plates.nth(index).locator(".md-ft8-plate-cycle")).toHaveText(expected.cycle);
      await expect(plates.nth(index).locator(".md-ft8-plate-glyph-label")).toHaveText(expected.glyph);
      await expect(plates.nth(index).locator(".md-ft8-plate-text")).toHaveText(expected.desc);
    }
    await expect(page.locator(".md-ft8-bands .md-panel-head-title")).toHaveText(copy.bandsPanel);
    await expect(page.locator(".md-ft8-bands .md-panel-head-meta")).toHaveText(copy.bandsMeta);
    await expect(page.locator(".md-ft8-bands-title")).toHaveText(copy.bandsTitle);
    await expect(page.locator(".md-ft8-band-foot")).toContainText(copy.bandFoot);
    await expect(page.locator(".md-ft8-bands .md-ft8-panel-foot")).toHaveText(copy.bandsFoot);
    await expect(page.locator(".md-ft8-checks .md-panel-head-title")).toHaveText(copy.checksPanel);
    await expect(page.locator(".md-ft8-checks .md-panel-head-meta")).toHaveText(copy.checksMeta);
    await expect(page.locator(".md-ft8-checks .md-ft8-panel-foot")).toHaveText(copy.checksFoot);
    await expect(page.locator(".md-ft8-check-domain")).toHaveText(
      CHECKS.map((row) => (locale === "zh" ? row[2] : locale === "en" ? row[5] : row[6])) as unknown as string[],
    );
    await expect(page.locator(".md-ft8-check-text").first()).toHaveText(
      locale === "zh"
        ? CHECKS[0][4]
        : locale === "en"
          ? "Use USB mode (even below 10 MHz); the software transmits and receives via audio."
          : "Use el modo USB (incluso por debajo de 10 MHz); el software emite y recibe por audio.",
    );
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    expect(await page.locator(".md-ft8-page").innerText()).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增数据|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos/i,
    );
    const footTexts = await page.locator(".md-ft8-panel-foot").allTextContents();
    expect(footTexts).toHaveLength(5);
    expect(footTexts.join("\n")).not.toMatch(/照录|取自 core|\bcore\b|derived|taken from|desprend|tomad/i);
    if (locale !== "zh") {
      await expect(page.locator(".md-ft8-page")).not.toContainText(/\p{Script=Han}/u);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const labels: number[] = [];
        for (const el of Array.from(document.querySelectorAll(".md-ft8-page *"))) {
          const own = Array.from(el.childNodes)
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent ?? "")
            .join("");
          if (!/[\u4e00-\u9fff]/.test(own)) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          labels.push(parseFloat(style.fontSize));
        }
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const headWidth = Math.round(q(".md-page-head").getBoundingClientRect().width);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideDir: cs(".md-ft8-head-side").flexDirection,
          headWidth,
          headSideWidth: Math.round(q(".md-ft8-head-side").getBoundingClientRect().width),
          wheelWidth: Math.round(q(".md-ft8-wheel").getBoundingClientRect().width),
          wheelBoxWidth: Math.round(q(".md-ft8-wheel-box").getBoundingClientRect().width),
          wheelBoxDir: cs(".md-ft8-wheel-box").flexDirection,
          wheelLegendDir: cs(".md-ft8-wheel-legend").flexDirection,
          wheelLegendWidth: Math.round(q(".md-ft8-wheel-legend").getBoundingClientRect().width),
          timeCols: cs(".md-ft8-base-body").gridTemplateColumns.split(" ").length,
          utcDir: cs(".md-ft8-utc").flexDirection,
          laneCols: cs(".md-ft8-lane").gridTemplateColumns.split(" "),
          inputSize: cs(".md-ft8-input").fontSize,
          domainLines: Array.from(document.querySelectorAll(".md-ft8-check-domain"), (el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return range.getClientRects().length;
          }),
          laneAreas: cs(".md-ft8-lane").gridTemplateAreas,
          scenarioCols: cs(".md-ft8-scenario").gridTemplateColumns.split(" ").length,
          benchCols: cs(".md-ft8-bench-split").gridTemplateColumns.split(" ").length,
          benchAreas: cs(".md-ft8-bench-split").gridTemplateAreas,
          choicesCols: cs(".md-ft8-choices").gridTemplateColumns.split(" ").length,
          platesCols: cs(".md-ft8-plates").gridTemplateColumns.split(" ").length,
          deckCols: cs(".md-ft8-deck").gridTemplateColumns.split(" ").length,
          bandCols: cs(".md-ft8-band-cols").gridTemplateColumns.split(" ").length,
          countGap: cs(".md-ft8-count").columnGap,
          panelMetaVisible,
          minLabelFont: labels.length ? Math.min(...labels) : 0,
          labelCount: labels.length,
          inputCount: document.querySelectorAll(".md-ft8-page input").length,
          selectCount: document.querySelectorAll(".md-ft8-page select, .md-ft8-page textarea").length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      const measured = await page.evaluate(measureFt8);
      expect(measured.clipped, `${tag} 容器横向溢出`).toEqual([]);
      expect(measured.visibleStarts, `${tag} 两条起点读数可见`).toBe(2);
      expect(measured.outside, `${tag} 起点越过读数列`).toEqual([]);
      expect(measured.visibleCounts, `${tag} 四个计数词块可见`).toBe(4);
      expect(measured.broken, `${tag} 计数词块溢出或内部折行`).toBe(0);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headWidth, tag).toBeGreaterThan(0);
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.inputCount, `${tag} 一个自输入框`).toBe(1);
      expect(layout.inputSize, `${tag} 输入框防聚焦缩放`).toBe("16px");
      expect(layout.domainLines, `${tag} 操作域不拆词`).toEqual([1, 1, 1, 1]);
      expect(layout.selectCount, `${tag} 无原生下拉 / 文本域`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
      }
      expect(layout.utcDir, tag).toBe(width >= 1024 ? "column" : "row");
      expect(layout.timeCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.laneCols.length, tag).toBe(width >= 720 ? 3 : 1);
      if (width >= 720) {
        expect([layout.laneCols[0], layout.laneCols[2]], `${tag} 时基两侧列宽`).toEqual(
          width >= 1024 ? ["156px", "172px"] : ["120px", "150px"],
        );
      }
      expect(layout.scenarioCols, tag).toBe(width >= 720 ? 3 : 1);
      expect(layout.benchCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.benchAreas, tag).toContain(width >= 1024 ? '"log turn"' : '"log" "turn"');
      expect(layout.choicesCols, tag).toBe(2);
      expect(layout.platesCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.deckCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.bandCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.wheelWidth, tag).toBe(width >= 720 ? 116 : 96);
      if (width >= 1024) {
        expect(layout.wheelLegendDir, `${tag} 桌面图例纵列`).toBe("column");
      } else {
        expect(layout.wheelLegendDir, `${tag} 非桌面图例横排`).toBe("row");
        if (width < 720) {
          expect(layout.wheelBoxDir, `${tag} 窄屏盘与图例纵排`).toBe("column");
          expect(layout.wheelLegendWidth, `${tag} 窄屏图例占满卡片`).toBeGreaterThan(
            layout.wheelBoxWidth - 20,
          );
        } else {
          expect(layout.wheelLegendWidth, `${tag} 平板图例占满余宽`).toBeGreaterThan(
            layout.wheelBoxWidth * 0.6,
          );
        }
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.headSideWidth, `${tag} 右栏宽 356`).toBe(356);
        expect(layout.wheelBoxWidth, `${tag} 时隙盘宽 356`).toBe(356);
        expect(layout.laneAreas, tag).toContain('"id track read"');
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("row");
        expect(layout.headSideWidth, `${tag} 右栏整宽`).toBe(layout.headWidth);
        expect(layout.wheelBoxWidth, `${tag} 时隙盘整宽`).toBe(layout.headWidth);
        if (width < 720) expect(layout.laneAreas, tag).toContain('"id" "track" "read"');
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-ft8-page").innerText();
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
  test(`现代风 FT8 / FT4：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFt8(page, { theme, locale });
    await revealAll(page);
    await settleFrames(page);
    const count = page.locator(".md-ft8-count");
    const color = await count.evaluate((el) => getComputedStyle(el).color);
    expect(
      await count.locator("i").evaluateAll((els) => els.map((el) => getComputedStyle(el).color)),
    ).toEqual([color, color, color]);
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

test("像素风 FT8 / FT4：保留旧版时隙钟、练习与三块卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ft8");
  await expect(page.getByRole("heading", { name: "FT8 / FT4" })).toBeVisible();
  await expect(page.locator(".md-ft8-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("标准频率（USB 模式）");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("1.840 MHz");
  expect(mainText).toContain("完整序列：CQ → 应答 → 信号报告 → RRR/73，由软件自动完成。");
  await expect(page.locator('[data-testid="ft8-practice"]')).toBeVisible();
  await expect(page.locator('[data-slot="slot-clock"]')).toBeVisible();

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Conceptos clave");
  await expect(page.locator("main")).toContainText("Frecuencias estándar (USB)");
  await expect(page.locator("main")).toContainText("El software FT8/FT4 más usado");
  await expect(page.locator(".md-ft8-page")).toHaveCount(0);
});
