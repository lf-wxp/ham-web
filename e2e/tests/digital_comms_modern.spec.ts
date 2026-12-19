import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风数字通信原理（`/digital-comms`，S9 数字链路台 DIGITAL LINK BENCH）。
 *
 * 覆盖：页头派生计数与星座监看 / 概念对读 4 组 8 概念 / 调制阶梯四档 7 方式 /
 * 公式尺 5 条（香农通栏 + 2×2）/ 编码谱系三族 7 行 / 弱信号两组 5 卡 /
 * 数字链路发端 4 + 收端 2 / 要点 5 条（共 105 个原文字段）/
 * 中文页尾自测与相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版七个区块，只做冒烟。
 */

const CONCEPTS = [
  ["比特 Bit", "信息的最小单位，取值 0 或 1。"],
  ["符号 Symbol", "一次调制/传输所承载的波形，可表示 1 个或多个比特。"],
  ["波特率 Baud", "每秒传输的符号数（符号率 Rs），与调制阶数无关，不等于比特率。"],
  ["比特率 bps", "每秒传输的比特数：Rb = Rs × log₂M（M 为星座点数）。"],
  ["Eb/N0", "每比特能量与噪声功率谱密度之比，衡量数字链路质量的核心指标，与带宽无关。"],
  ["星座图 Constellation", "把每种符号映射为 I/Q 平面上的一个点；点越密每符号比特越多，但抗噪越差。"],
  ["码间干扰 ISI", "前一符号的拖尾叠加到后一符号，由信道带宽受限或多径引起，是数字传输的主要误差来源。"],
  ["香农极限 Shannon", "给定带宽 B 与信噪比 S/N，可靠传输的最高速率 C = B · log₂(1 + S/N)。"],
] as const;

const PAIRS = [
  { left: 0, right: 1, role: ["单位", "单位"], link: "最小单位 → 一次波形" },
  { left: 2, right: 3, role: ["换算", "换算"], link: "符号率 × log₂M → 比特率" },
  { left: 4, right: 5, role: ["质量", "映射"], link: "质量口径 ↔ 符号密度" },
  { left: 6, right: 7, role: ["误差", "上限"], link: "误差来源 ↔ 速率上限" },
] as const;

interface SchemeCase {
  order: string;
  scheme: string;
  tier: string;
  code: string;
  label: string;
  desc: string;
  tag: string;
  glyph: "ask" | "const" | "wave";
  dots?: number;
  lines?: number;
}

const SCHEMES: SchemeCase[] = [
  { order: "01", scheme: "ask", tier: "1", code: "ASK", label: "幅移键控", desc: "用幅度表示比特，最简单但抗噪差，已少用。", tag: "ASK", glyph: "ask" },
  { order: "02", scheme: "bpsk", tier: "1", code: "BPSK", label: "", desc: "二相相移键控，相位 0°/180°，最抗噪，是 PSK31 的调制基础。", tag: "I/Q", glyph: "const", dots: 2 },
  { order: "03", scheme: "fsk", tier: "1", code: "FSK", label: "频移键控", desc: "频移键控，用两个频率表示 0/1，RTTY 用约 170 Hz 频移。", tag: "FSK", glyph: "wave", lines: 2 },
  { order: "04", scheme: "msk", tier: "1", code: "MSK / GFSK", label: "", desc: "最小频移键控 / 高斯滤波 FSK，恒包络、频谱紧凑，用于 APRS 9600 等。", tag: "GFSK", glyph: "wave", lines: 2 },
  { order: "05", scheme: "qpsk", tier: "2", code: "QPSK", label: "", desc: "正交相移键控，四相位，频谱效率翻倍，常用于卫星与数据链路。", tag: "I/Q", glyph: "const", dots: 4 },
  { order: "06", scheme: "8psk", tier: "3", code: "8PSK", label: "", desc: "八相移键控，效率更高但对相位噪声更敏感。", tag: "I/Q", glyph: "const", dots: 8 },
  { order: "07", scheme: "16qam", tier: "4", code: "16QAM", label: "", desc: "正交调幅，幅度与相位同时承载信息，频谱效率高但需高线性度。", tag: "I/Q", glyph: "const", dots: 16 },
];

const TIERS = [
  { bits: "1", tone: "blue", note: "四种方式都只传 1 bit / 符号", count: "4 方式" },
  { bits: "2", tone: "green", note: "四相位，原文：频谱效率翻倍", count: "1 方式" },
  { bits: "3", tone: "gold", note: "八相位，原文：对相位噪声更敏感", count: "1 方式" },
  { bits: "4", tone: "accent", note: "幅度 + 相位同时承载信息", count: "1 方式" },
] as const;

const FORMULAS = [
  ["香农容量", "C = B · log₂(1 + S/N)", "shannon", "带宽 B、信噪比 S/N 下可靠传输的理论上限（bit/s）。"],
  ["比特率", "Rb = Rs · log₂M", "bitrate", "符号率 Rs 与星座点数 M 决定每秒比特数。"],
  ["Eb/N0", "Eb/N0 = (S/N) · (B / Rb)", "ebn0", "把信噪比换算到「每比特」口径，便于跨带宽、跨模式比较。"],
  ["无 ISI 条件", "Rs ≤ 2B", "nyquist", "奈奎斯特第一准则：符号率不超过带宽的两倍，否则符号间互相干扰。"],
  ["BPSK 理论误码率", "Pe = Q(√(2 · Eb/N0))", "ber", "Q 为高斯尾概率函数；Eb/N0 越高，误码率越低。"],
] as const;

const CODING = [
  ["奇偶校验 / 校验和", "追加冗余位使 1 的个数满足约定", "最弱，只能发现部分错误，不能纠正。", "detect"],
  ["CRC", "对数据做多项式除法、取余作为校验", "强检错（AX.25 用 CRC-16、FT8 用 CRC-14），用于帧校验。", "detect"],
  ["汉明码", "在码字中嵌入多个校验位", "能纠正 1 位错误，是最早的纠错码之一。", "correct"],
  ["卷积码 + Viterbi", "把输入编码为受约束的码流，用 Viterbi 最大似然译码", "WSPR 等弱信号模式的核心，擅长纠正随机错误。", "correct"],
  ["Reed-Solomon", "以符号为单位的纠错码", "擅长纠正成串（突发）错误，用于 JT65 等。", "correct"],
  ["LDPC", "稀疏校验矩阵 + 迭代译码", "性能逼近香农极限，FT8 与现代卫星广播采用。", "correct"],
  ["交织 Interleaving", "打乱码字顺序后再发送", "把成串突发错误摊成随机错误，与纠错码配合使用。", "burst"],
] as const;

const CODING_FAMILIES = [
  { tone: "gold", name: "检错", en: "DETECT", note: "只判断帧是否出错，不负责纠正", count: "2 条" },
  { tone: "green", name: "纠错", en: "CORRECT", note: "用冗余位纠错：从 1 位到逼近香农极限", count: "4 条" },
  { tone: "violet", name: "抗突发", en: "INTERLEAVE", note: "把成串错误摊成随机错误", count: "1 条" },
] as const;

const WEAK = [
  ["FT8", "8-FSK，15 秒周期", "8 个音的多音 FSK + LDPC 前向纠错；全网同步到 15 秒帧，收发严格交替，是当前最流行的 HF 弱信号模式。", "short"],
  ["FT4", "4-GFSK，7.5 秒周期", "FT8 的竞赛变体：帧长减半，灵敏度比 FT8 低约 3 dB 以上，换取比赛节奏。", "short"],
  ["JS8", "8-FSK，15 秒周期", "复用 FT8 的调制与编码，帧里装自由文本消息：把「只交换网格与信噪比」的 FT8 变成可以聊天的弱信号模式。", "short"],
  ["Q65", "多音，30–300 秒", "为极弱信号与特殊传播（EME、对流层散射）设计，支持深度平均与多普勒容忍。", "long"],
  ["WSPR", "4-FSK，约 2 分钟", "单向信标协议：只发呼号 / 网格 / 功率，配合全球监听网看传播开通情况。", "long"],
] as const;

const WEAK_GROUPS = [
  { id: "short", name: "短帧", en: "SHORT FRAME · ≤ 15 S", note: "帧短、节奏快；灵敏度取舍见各条说明", count: "3 协议" },
  { id: "long", name: "长积分", en: "LONG INTEGRATION · ≥ 30 S", note: "更长的积分与平均，面向极弱信号与特殊传播", count: "2 协议" },
] as const;

const STEPS = [
  ["信源编码", "把话音/文本/图像压缩为比特流（语音压缩、文本 Varicode 等）。"],
  ["信道编码", "加入 CRC / 纠错码 / 交织，用冗余换取抗错能力。"],
  ["调制映射", "把比特映射到星座点，做脉冲成形以限带并避免 ISI。"],
  ["上变频与发射", "把基带信号搬移到射频载波，经天线辐射。"],
  ["接收与同步", "低噪放大、下变频、ADC 采样，用前导/同步字完成时间与频率同步。"],
  ["解调与译码", "判决星座点 → 纠错译码 → 恢复比特 → 信源解码还原信息。"],
] as const;

const TIPS = [
  "香农极限说明：要传得更快，要么加带宽，要么提高信噪比——弱信号模式（FT8、WSPR）靠「窄带宽 + 长积分时间 + 纠错码」换取极限灵敏度。",
  "Eb/N0 与带宽无关，是跨模式比较灵敏度的公平口径；SNR 则依赖带宽，直接比较不同模式的 SNR 会误导。",
  "纠错码不是万能的：冗余越多纠错越强，但有效速率越低，需与信道条件权衡。",
  "时间同步对微弱数字模式至关重要：FT8 / WSPR 依赖精确 UTC（误差需在 1 秒内），否则无法解码。",
  "「波特率 ≠ 比特率」：8PSK 每符号 3 比特，同样波特率下比特率是 BPSK 的 3 倍。",
] as const;

const COPY = {
  zh: {
    title: "数字通信原理",
    suffix: "DIGITAL LINK",
    count: "8 概念 · 7 方式 · 5 公式 · 7 编码 · 5 弱信号 · 6 链路 · 5 要点",
    subtitle: "比特如何在无线信道中可靠传输",
    tierNames: ["每符号 1 比特", "每符号 2 比特", "每符号 3 比特", "每符号 4 比特"],
    comparison: "比较口径",
    scope:
      "只做数字通信原理速查：核心概念、数字调制方式、关键公式、信道编码、弱信号协议、数字链路与要点；不展开具体模式操作、设备参数或解码软件。",
  },
  en: {
    title: "Digital Communications",
    suffix: "DIGITAL LINK",
    count: "8 concepts · 7 schemes · 5 formulas · 7 codes · 5 weak signals · 6 links · 5 notes",
    subtitle: "How bits travel reliably over a wireless channel",
    tierNames: ["1 bit per symbol", "2 bits per symbol", "3 bits per symbol", "4 bits per symbol"],
    comparison: "Comparison basis",
    constellation: "Constellation diagram",
  },
  es: {
    title: "Comunicaciones digitales",
    suffix: "ENLACE DIGITAL",
    count: "8 conceptos · 7 esquemas · 5 fórmulas · 7 códigos · 5 señales débiles · 6 eslabones · 5 notas",
    subtitle: "Cómo viajan los bits de forma fiable por un canal inalámbrico",
    tierNames: ["1 bit por símbolo", "2 bits por símbolo", "3 bits por símbolo", "4 bits por símbolo"],
    comparison: "Base de comparación",
    constellation: "Diagrama de constelación",
  },
} as const;

const PANELS = [
  ".md-dcm-pairs-panel",
  ".md-dcm-ladder-panel",
  ".md-dcm-formulas-panel",
  ".md-dcm-coding-panel",
  ".md-dcm-weak-panel",
  ".md-dcm-chain-panel",
  ".md-dcm-tips-panel",
];

async function openDcm(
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
  await page.goto("/digital-comms");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-dcm-count")).toHaveText(COPY[locale].count);
  // 界面语言包与知识库词典分开加载，等正文译文落到实际文字再量版式或扫 axe。
  await expect(page.locator(".md-dcm-term").first()).toHaveText(locale === "zh" ? "比特 Bit" : "Bit");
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

test("现代风数字通信原理：页头、星座监看与概念对读由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDcm(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "数字通信原理" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / DIGITAL COMMUNICATIONS");
  await expect(page.locator(".md-dcm-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-dcm-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-dcm-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-dcm-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-dcm-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · READ",
  ]);

  // 星座监看：BPSK / QPSK / 16QAM 三个 72×48 小星座与两条关系。
  const monitor = page.locator(".md-dcm-monitor");
  await expect(monitor.locator(".md-dcm-monitor-head span")).toHaveText([
    "星座监看 / CONSTELLATION",
    "I / Q",
  ]);
  const cells = monitor.locator(".md-dcm-const-cell");
  await expect(cells).toHaveCount(3);
  await expect(monitor.locator(".md-dcm-const-name")).toHaveText(["BPSK", "QPSK", "16QAM"]);
  await expect(monitor.locator(".md-dcm-const-bits")).toHaveText(["1 bit", "2 bit", "4 bit"]);
  await expect(monitor.locator(".md-dcm-const")).toHaveCount(3);
  await expect(monitor.locator(".md-dcm-const").first()).toHaveAttribute("aria-hidden", "true");
  const monitorDots = await monitor
    .locator(".md-dcm-const")
    .evaluateAll((svgs) => svgs.map((svg) => svg.querySelectorAll(".md-dcm-dot").length));
  expect(monitorDots).toEqual([2, 4, 16]);
  await expect(monitor.locator(".md-dcm-monitor-note")).toHaveText(
    "点越密每符号比特越多，但抗噪越差。",
  );
  await expect(monitor.locator(".md-dcm-monitor-rule span")).toHaveText([
    "Rs × log₂M = Rb",
    "Eb/N0 · 与带宽无关",
  ]);

  // 概念对读：4 组 2×2 关系卡，8 条术语与说明逐字照录。
  const pairs = page.locator(".md-dcm-pairs-panel");
  const pairsTitle = pairs.locator(".md-panel-head-title");
  await expect(pairsTitle).toHaveText("概念对读 / CONCEPT PAIRS");
  await expect(pairsTitle).toHaveJSProperty("tagName", "H2");
  expect(await pairsTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(pairs.locator(".md-panel-head-meta")).toHaveText("8 概念 · 4 组 · 逐字照录");
  const cards = pairs.locator(".md-dcm-pair");
  await expect(cards).toHaveCount(PAIRS.length);
  const tones = await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(["blue", "green", "gold", "accent"]);
  await expect(cards.locator(".md-dcm-pair-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(cards.locator(".md-dcm-pair-no").first()).toHaveAttribute("aria-hidden", "true");
  await expect(cards.locator(".md-dcm-pair-link")).toHaveText(PAIRS.map((p) => p.link));
  // ModernTermName 的空格约 4px，后缀只补 2px 才对上设计板的 6px 间隔。
  await expect(page.locator(".md-dcm-term i").first()).toHaveCSS("margin-left", "2px");
  const suffixes: Record<number, string> = {
    0: "Bit",
    1: "Symbol",
    2: "Baud",
    3: "bps",
    5: "Constellation",
    6: "ISI",
    7: "Shannon",
  };
  for (const [index, pair] of PAIRS.entries()) {
    const card = cards.nth(index);
    const nodes = card.locator(".md-dcm-pair-node");
    await expect(nodes).toHaveCount(2);
    for (const [side, conceptIndex, role] of [
      [0, pair.left, pair.role[0]],
      [1, pair.right, pair.role[1]],
    ] as const) {
      const node = nodes.nth(side);
      await expect(node.locator(".md-dcm-node-role")).toHaveText(role);
      const term = CONCEPTS[conceptIndex][0];
      const suffix = suffixes[conceptIndex];
      if (suffix) {
        await expect(node.locator(".md-dcm-term i")).toHaveText(suffix);
        await expect(node.locator(".md-dcm-term")).toHaveText(term);
      } else {
        await expect(node.locator(".md-dcm-term")).toHaveText(term);
        await expect(node.locator(".md-dcm-term i")).toHaveCount(0);
      }
      await expect(node.locator(".md-dcm-node-text")).toHaveText(CONCEPTS[conceptIndex][1]);
    }
  }
  await expect(pairs.locator(".md-dcm-pair-arrow")).toHaveCount(4);
  await expect(pairs.locator(".md-dcm-pair-arrow").first()).toHaveAttribute("aria-hidden", "true");
  await expect(pairs.locator(".md-dcm-panel-foot")).toHaveText(
    "配对与连接语是呈现派生：比特 ↔ 符号、波特率 ↔ 比特率、Eb/N0 ↔ 星座、ISI ↔ 香农；8 条术语与说明逐字照录原文，术语按原文顺序每对出现一次。",
  );
});

test("现代风数字通信原理：调制阶梯、公式尺与编码谱系逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDcm(page);

  // 调制阶梯：1 / 2 / 3 / 4 bit 四档，显示顺序 01–07。
  const ladder = page.locator(".md-dcm-ladder-panel");
  await expect(ladder.locator(".md-panel-head-title")).toHaveText(
    "调制阶梯 / MODULATION LADDER",
  );
  await expect(ladder.locator(".md-panel-head-meta")).toHaveText(
    "7 方式 · 每符号 1 → 4 bit · 按原文分组",
  );
  await expect(ladder.locator(".md-dcm-ladder-arrow")).toHaveText(["频带效率 ↑", "抗噪余量 ↓"]);
  await expect(ladder.locator(".md-dcm-ladder-note")).toHaveText(
    "同一波特率下，每符号比特越多，比特率越高；抗噪与线性度要求也越高。",
  );
  const tierGroups = ladder.locator(".md-dcm-tier");
  await expect(tierGroups).toHaveCount(TIERS.length);
  for (const [index, tier] of TIERS.entries()) {
    const group = tierGroups.nth(index);
    await expect(group).toHaveAttribute("data-tone", tier.tone);
    await expect(group.locator(".md-dcm-tier-bits")).toHaveText(`${tier.bits} bit`);
    await expect(group.locator(".md-dcm-tier-name")).toHaveText("/ 符号");
    await expect(group.locator(".md-dcm-tier-note")).toHaveText(tier.note);
    await expect(group.locator(".md-dcm-tier-count")).toHaveText(tier.count);
  }
  const schemeRows = ladder.locator(".md-dcm-scheme");
  await expect(schemeRows).toHaveCount(SCHEMES.length);
  for (const [index, scheme] of SCHEMES.entries()) {
    const row = schemeRows.nth(index);
    await expect(row).toHaveAttribute("data-scheme", scheme.scheme);
    await expect(row.locator(".md-dcm-scheme-no")).toHaveText(scheme.order);
    await expect(row.locator(".md-dcm-scheme-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-dcm-scheme-name b")).toHaveText(scheme.code);
    if (scheme.label === "") {
      await expect(row.locator(".md-dcm-scheme-name")).toHaveText(scheme.code);
      await expect(row.locator(".md-dcm-scheme-name span")).toHaveCount(0);
    } else {
      await expect(row.locator(".md-dcm-scheme-name span")).toHaveText(scheme.label);
      await expect(row.locator(".md-dcm-scheme-name")).toHaveJSProperty(
        "textContent",
        `${scheme.code} ${scheme.label}`,
      );
    }
    await expect(row.locator(".md-dcm-bits-pill b")).toHaveText(scheme.tier);
    await expect(row.locator(".md-dcm-bits-pill")).toHaveText(`${scheme.tier} bit / 符号`);
    await expect(row.locator(".md-dcm-field-label")).toHaveText("说明");
    await expect(row.locator(".md-dcm-field-value")).toHaveText(scheme.desc);
    const glyph = row.locator(".md-dcm-glyph");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph).toHaveAttribute("data-kind", scheme.scheme);
    await expect(glyph.locator(".md-dcm-glyph-tag")).toHaveText(scheme.tag);
    if (scheme.glyph === "const") {
      await expect(glyph.locator(".md-dcm-const")).toHaveCount(1);
      await expect(glyph.locator(".md-dcm-dot")).toHaveCount(scheme.dots!);
    } else if (scheme.glyph === "ask") {
      await expect(glyph.locator(".md-dcm-wave")).toHaveCount(1);
      await expect(glyph.locator(".md-dcm-wave-line")).toHaveCount(1);
    } else {
      await expect(glyph.locator(".md-dcm-wave")).toHaveCount(1);
      await expect(glyph.locator(".md-dcm-wave-line")).toHaveCount(scheme.lines!);
    }
  }
  await expect(ladder.locator(".md-dcm-panel-foot")).toHaveText(
    "按「每符号比特」分组是呈现派生（1 / 2 / 3 / 4 bit）；组内保持原文顺序，方式名、每符号比特与说明逐字照录原文。星座、幅度波形与双音图只表示符号怎么排，不是实测图。",
  );

  // 公式尺：香农通栏 + 2×2，五条公式与含义逐字照录。
  const formulas = page.locator(".md-dcm-formulas-panel");
  await expect(formulas.locator(".md-panel-head-title")).toHaveText("公式尺 / FORMULA BENCH");
  await expect(formulas.locator(".md-panel-head-meta")).toHaveText("5 条 · 香农通栏 · 其余 2×2");
  const formulaCards = formulas.locator(".md-dcm-formula");
  await expect(formulaCards).toHaveCount(FORMULAS.length);
  for (const [index, [name, formula, kind, desc]] of FORMULAS.entries()) {
    const card = formulaCards.nth(index);
    await expect(card).toHaveAttribute("data-kind", kind);
    if (index === 0) {
      await expect(card).toHaveAttribute("data-wide", "1");
    } else {
      expect(await card.getAttribute("data-wide")).toBeNull();
    }
    await expect(card.locator(".md-dcm-formula-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-dcm-formula-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dcm-formula-name")).toHaveText(name);
    await expect(card.locator(".md-dcm-fig-tag")).toHaveText("示意");
    await expect(card.locator(".md-dcm-formula-readout")).toHaveText(formula);
    await expect(card.locator(".md-dcm-field-label")).toHaveText("含义");
    await expect(card.locator(".md-dcm-field-value")).toHaveText(desc);
    const figure = card.locator(".md-dcm-formula-figure");
    if (kind === "ebn0") {
      await expect(figure.locator(".md-dcm-eq")).toHaveAttribute("aria-hidden", "true");
      await expect(figure.locator(".md-dcm-eq-node")).toHaveText(["S/N", "Eb/N0"]);
      await expect(figure.locator(".md-dcm-eq-op")).toHaveText("× B/Rb");
    } else {
      await expect(figure.locator(".md-dcm-fig")).toHaveAttribute("aria-hidden", "true");
    }
  }
  await expect(formulaCards.nth(0).locator(".md-dcm-fig-area")).toHaveCount(1);
  await expect(formulaCards.nth(0).locator(".md-dcm-fig-line")).toHaveCount(1);
  await expect(formulaCards.nth(1).locator(".md-dcm-fig-bar")).toHaveCount(4);
  await expect(formulaCards.nth(3).locator(".md-dcm-fig-line")).toHaveCount(1);
  await expect(formulaCards.nth(3).locator(".md-dcm-fig-dash")).toHaveCount(1);
  await expect(formulaCards.nth(4).locator(".md-dcm-fig-line")).toHaveCount(1);
  await expect(formulaCards.nth(4).locator(".md-dcm-fig-dash")).toHaveCount(1);
  await expect(formulas.locator(".md-dcm-panel-foot")).toHaveText(
    "公式与含义逐字照录原文。曲线、柱与节点只表达公式所述的方向（容量随 S/N 上升、比特率随 M 上升、Eb/N0 与带宽无关、Rs ≤ 2B、误码率随 Eb/N0 下降），横纵轴都不标数值。",
  );

  // 编码谱系：检错 / 纠错 / 抗突发三族，7 行逐字照录。
  const coding = page.locator(".md-dcm-coding-panel");
  await expect(coding.locator(".md-panel-head-title")).toHaveText(
    "信道编码与差错控制 / CHANNEL CODING",
  );
  await expect(coding.locator(".md-panel-head-meta")).toHaveText(
    "7 条 · 检错 2 · 纠错 4 · 抗突发 1",
  );
  const families = coding.locator(".md-dcm-code-family");
  await expect(families).toHaveCount(CODING_FAMILIES.length);
  for (const [index, family] of CODING_FAMILIES.entries()) {
    const block = families.nth(index);
    await expect(block).toHaveAttribute("data-tone", family.tone);
    await expect(block).toHaveAttribute("aria-label", family.name);
    await expect(block.locator(".md-dcm-code-family-name")).toHaveText(family.name);
    await expect(block.locator(".md-dcm-code-family-en")).toHaveText(family.en);
    await expect(block.locator(".md-dcm-code-family-note")).toHaveText(family.note);
    await expect(block.locator(".md-dcm-code-family-count")).toHaveText(family.count);
    await expect(block.locator(".md-dcm-code-glyph")).toHaveAttribute("aria-hidden", "true");
    await expect(block.locator(".md-dcm-code-glyph i")).toHaveCount(9);
  }
  const codeRows = coding.locator(".md-dcm-code");
  await expect(codeRows).toHaveCount(CODING.length);
  for (const [index, [name, how, uses, family]] of CODING.entries()) {
    const row = codeRows.nth(index);
    await expect(row).toHaveAttribute("data-family", family);
    await expect(row.locator(".md-dcm-code-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-dcm-code-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-dcm-code-name")).toHaveText(name);
    await expect(row.locator(".md-dcm-code-how .md-dcm-field-label")).toHaveText("原理");
    await expect(row.locator(".md-dcm-code-how .md-dcm-field-value")).toHaveText(how);
    await expect(row.locator(".md-dcm-code-use .md-dcm-field-label")).toHaveText("用途 / 特点");
    await expect(row.locator(".md-dcm-code-use .md-dcm-field-value")).toHaveText(uses);
  }
  await expect(coding.locator(".md-dcm-panel-foot")).toHaveText(
    "家族分组是呈现派生，且按原文顺序连续切分；编码名、原理与用途 / 特点逐字照录原文。左侧编码块只表达「数据 + 校验 / 纠错 / 重排」的关系，不表示真实码长。",
  );
});

test("现代风数字通信原理：弱信号、数字链路与要点逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDcm(page);

  // 弱信号协议：短帧 3 条 + 长积分 2 条。
  const weak = page.locator(".md-dcm-weak-panel");
  await expect(weak.locator(".md-panel-head-title")).toHaveText("弱信号协议 / WEAK SIGNAL");
  await expect(weak.locator(".md-panel-head-meta")).toHaveText("5 协议 · 短帧 3 · 长积分 2");
  const weakGroups = weak.locator(".md-dcm-weak-group");
  await expect(weakGroups).toHaveCount(WEAK_GROUPS.length);
  for (const [index, group] of WEAK_GROUPS.entries()) {
    const block = weakGroups.nth(index);
    await expect(block).toHaveAttribute("data-group", group.id);
    await expect(block).toHaveAttribute("aria-label", group.name);
    await expect(block.locator(".md-dcm-weak-group-name")).toHaveText(group.name);
    await expect(block.locator(".md-dcm-weak-group-en")).toHaveText(group.en);
    await expect(block.locator(".md-dcm-weak-group-note")).toHaveText(group.note);
    await expect(block.locator(".md-dcm-weak-group-count")).toHaveText(group.count);
  }
  const weakCards = weak.locator(".md-dcm-weak-card");
  await expect(weakCards).toHaveCount(WEAK.length);
  for (const [index, [name, modulation, desc, group]] of WEAK.entries()) {
    const card = weakCards.nth(index);
    await expect(card).toHaveAttribute("data-group", group);
    await expect(card.locator(".md-dcm-weak-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-dcm-weak-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dcm-weak-name")).toHaveText(name);
    await expect(card.locator(".md-dcm-weak-mod")).toHaveText(modulation);
    await expect(card.locator(".md-dcm-weak-text")).toHaveText(desc);
  }
  await expect(weak.locator(".md-dcm-panel-foot")).toHaveText(
    "短帧 / 长积分分组与组名是呈现派生，分组依据是原文「调制与周期」列的周期；协议名、调制与周期、机理逐字照录原文。周期只按原文抄录，不作灵敏度换算。",
  );

  // 数字链路：发端 4 步 → 无线信道 → 收端 2 步。
  const chain = page.locator(".md-dcm-chain-panel");
  await expect(chain.locator(".md-panel-head-title")).toHaveText("数字通信链路 / LINK");
  await expect(chain.locator(".md-panel-head-meta")).toHaveText(
    "6 步 · 发端 4 → 无线信道 → 收端 2",
  );
  const chainRows = chain.locator(".md-dcm-chain-row");
  await expect(chainRows).toHaveCount(2);
  await expect(chainRows.nth(0)).toHaveAttribute("data-side", "tx");
  await expect(chainRows.nth(1)).toHaveAttribute("data-side", "rx");
  await expect(chainRows.locator(".md-dcm-chain-row-label")).toHaveText(["TX", "RX"]);
  await expect(chain.locator(".md-dcm-channel-name")).toHaveText("无线信道 / CHANNEL");
  const chainCards = chain.locator(".md-dcm-chain-card");
  await expect(chainCards).toHaveCount(STEPS.length);
  for (const [index, [name, desc]] of STEPS.entries()) {
    const card = chainCards.nth(index);
    const tx = index < 4;
    await expect(card).toHaveAttribute("data-side", tx ? "tx" : "rx");
    await expect(card.locator(".md-dcm-chain-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-dcm-chain-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dcm-chain-side")).toHaveText(tx ? "发端" : "收端");
    await expect(card.locator(".md-dcm-chain-name")).toHaveText(name);
    await expect(card.locator(".md-dcm-chain-text")).toHaveText(desc);
  }
  await expect(chain.locator(".md-dcm-panel-foot")).toHaveText(
    "发端 / 收端与「无线信道」的位置是呈现派生：原文前四步从信源走到天线，后两步从接收与同步走到译码还原；六个步骤名与说明逐字照录原文，顺序不变。",
  );

  // 要点：5 行序号 + 派生标签 + 原文。
  const tips = page.locator(".md-dcm-tips-panel");
  await expect(tips.locator(".md-panel-head-title")).toHaveText("要点 / KEY POINTS");
  await expect(tips.locator(".md-panel-head-meta")).toHaveText("5 条 · 原文顺序");
  const tipRows = tips.locator(".md-dcm-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  await expect(tipRows.locator(".md-dcm-tip-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(tipRows.locator(".md-dcm-tip-tag")).toHaveText(["极限", "比较口径", "冗余", "同步", "单位"]);
  await expect(tipRows.locator(".md-dcm-tip-text")).toHaveText([...TIPS]);
  await expect(tips.locator(".md-dcm-panel-foot")).toHaveText(
    "标签（极限 / 比较口径 / 冗余 / 同步 / 单位）是呈现派生；5 条正文逐字照录原文，顺序不变。",
  );
});

test("现代风数字通信原理：中文页尾外壳提供三题自测和四条相关主题", async ({ page }) => {
  await openDcm(page);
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
  await expect(related.getByRole("link")).toHaveCount(4);
  for (const [name, href] of [
    ["数字模式", "/modes"],
    ["FT8 / FT4", "/ft8"],
    ["调制理论", "/modulation"],
    ["数字信号处理基础", "/dsp"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风数字通信原理：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDcm(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-dcm-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    if (locale === "zh") {
      await expect(page.locator(".md-dcm-scope")).toHaveText(COPY.zh.scope);
    } else {
      await expect(page.locator(".md-dcm-page")).not.toContainText(/\p{Script=Han}/u);
      const constellation = page.locator(".md-dcm-term").nth(5);
      await expect(constellation).toHaveText(COPY[locale].constellation);
      await expect(constellation.locator("i")).toHaveCount(0);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-dcm-scope"]
          .map((sel) => q(sel).getBoundingClientRect());
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const labels = Array.from(
          document.querySelectorAll(
            ".md-dcm-scope, .md-dcm-monitor-head, .md-dcm-monitor-note, .md-dcm-monitor-rule span, .md-dcm-node-role, .md-dcm-term, .md-dcm-node-text, .md-dcm-pair-link, .md-dcm-pair-no, .md-dcm-tier-bits, .md-dcm-tier-name, .md-dcm-tier-note, .md-dcm-tier-count, .md-dcm-scheme-name, .md-dcm-bits-pill, .md-dcm-field-label, .md-dcm-field-value, .md-dcm-formula-name, .md-dcm-fig-tag, .md-dcm-formula-readout, .md-dcm-eq-node, .md-dcm-code-family-name, .md-dcm-code-family-note, .md-dcm-code-family-count, .md-dcm-code-name, .md-dcm-weak-group-name, .md-dcm-weak-group-note, .md-dcm-weak-group-count, .md-dcm-weak-name, .md-dcm-weak-mod, .md-dcm-weak-text, .md-dcm-chain-no, .md-dcm-chain-side, .md-dcm-chain-name, .md-dcm-chain-text, .md-dcm-channel-name, .md-dcm-tip-no, .md-dcm-tip-tag, .md-dcm-tip-text, .md-dcm-panel-foot",
          ),
          (el) => (/[\u4e00-\u9fff]/.test(el.textContent ?? "") ? parseFloat(getComputedStyle(el).fontSize) : NaN),
        ).filter((size) => !Number.isNaN(size));
        const field = cs(".md-dcm-field-value");
        const pairs = q(".md-dcm-pairs");
        const formulaWide = q('.md-dcm-formula[data-wide="1"]');
        return {
          headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
          fieldLeading: parseFloat(field.lineHeight) / parseFloat(field.fontSize),
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideAlign: cs(".md-dcm-head-side").alignItems,
          headSideDir: cs(".md-dcm-head-side").flexDirection,
          scopeSize: cs(".md-dcm-scope").fontSize,
          monitorDisplay: cs(".md-dcm-monitor").display,
          monitorWidth: Math.round(q(".md-dcm-monitor").getBoundingClientRect().width),
          pairsCols: getComputedStyle(pairs).gridTemplateColumns.split(" ").length,
          schemeAreas: cs(".md-dcm-scheme").gridTemplateAreas,
          formulasCols: cs(".md-dcm-formulas").gridTemplateColumns.split(" ").length,
          wideDisplay: getComputedStyle(formulaWide).display,
          wideCols: getComputedStyle(formulaWide).gridTemplateColumns.split(" ").length,
          codeAreas: cs(".md-dcm-code").gridTemplateAreas,
          weakCols: cs(".md-dcm-weak-grid").gridTemplateColumns.split(" ").length,
          chainTxCols: cs('.md-dcm-chain-row[data-side="tx"]').gridTemplateColumns.split(" ").length,
          chainRxCols: cs('.md-dcm-chain-row[data-side="rx"]').gridTemplateColumns.split(" ").length,
          txCards: Array.from(
            document.querySelectorAll('.md-dcm-chain-row[data-side="tx"] .md-dcm-chain-card'),
            (card) => {
              const { left, top, width } = card.getBoundingClientRect();
              return { left, top, width };
            },
          ),
          tipsCols: cs(".md-dcm-tips").gridTemplateColumns.split(" ").length,
          tipAreas: cs(".md-dcm-tip").gridTemplateAreas,
          panelMetaVisible,
          labelCount: labels.length,
          minLabelFont: Math.min(...labels),
          selectorCount: document.querySelectorAll(
            ".md-dcm-page input, .md-dcm-page select, .md-dcm-page button, .md-dcm-page textarea",
          ).length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.fieldLeading, `${tag} 正文行高`).toBeCloseTo(width < 720 ? 1.6 : 1.7, 2);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe(width < 720 ? "12px" : "13px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideAlign, tag).toBe("flex-end");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(320);
        expect(layout.pairsCols, tag).toBe(2);
        expect(layout.schemeAreas, tag).toContain('"no id glyph text"');
        expect(layout.formulasCols, tag).toBe(2);
        expect(layout.wideDisplay, tag).toBe("grid");
        expect(layout.wideCols, tag).toBe(2);
        expect(layout.codeAreas, tag).toContain('"no id how use"');
        expect(layout.weakCols, tag).toBe(6);
        expect(layout.chainTxCols, tag).toBe(5);
        expect(layout.chainRxCols, tag).toBe(3);
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("flex-start");
        expect(layout.headSideDir, tag).toBe("row");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(380);
        expect(layout.pairsCols, tag).toBe(1);
        expect(layout.schemeAreas, tag).toContain('"no id glyph glyph"');
        expect(layout.formulasCols, tag).toBe(2);
        expect(layout.codeAreas, tag).toContain('"no id how"');
        expect(layout.weakCols, tag).toBe(2);
        expect(layout.chainTxCols, tag).toBe(3);
        expect(layout.chainRxCols, tag).toBe(3);
        // 只数网格列无法发现第三步被排进 28px 的 TX 标签列。
        expect(layout.txCards, tag).toHaveLength(4);
        const [a, b, c, d] = layout.txCards;
        expect(a.left, tag).toBeLessThan(b.left);
        expect(a.top, tag).toBeLessThan(c.top);
        expect([c.left, d.left, b.top, d.top], tag).toEqual([a.left, b.left, a.top, c.top]);
        for (const card of layout.txCards) {
          expect(Math.abs(card.width - a.width), `${tag} 发端四卡等宽`).toBeLessThan(1);
        }
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.pairsCols, tag).toBe(1);
        expect(layout.schemeAreas, tag).toContain('"no id"');
        expect(layout.formulasCols, tag).toBe(1);
        expect(layout.wideDisplay, tag).toBe("flex");
        expect(layout.codeAreas, tag).toContain('"no id"');
        expect(layout.weakCols, tag).toBe(1);
        expect(layout.chainTxCols, tag).toBe(1);
        expect(layout.chainRxCols, tag).toBe(1);
        expect(layout.tipAreas, tag).toContain('"no tag"');
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    for (const [index, name] of copy.tierNames.entries()) {
      await expect(page.locator(".md-dcm-tier").nth(index)).toHaveAccessibleName(name);
    }
    const tips = page.locator(".md-dcm-tips-panel");
    await expect(tips.locator(".md-dcm-tip-tag").nth(1)).toHaveText(copy.comparison);
    await expect(tips.locator(".md-dcm-panel-foot")).toContainText(` / ${copy.comparison} / `);
    const pageText = await page.locator(".md-dcm-page").innerText();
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
  test(`现代风数字通信原理：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDcm(page, { theme, locale });
    await revealAll(page);
    await settleFrames(page);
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

test("像素风数字通信原理：保留旧版七个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/digital-comms");
  await expect(page.getByRole("heading", { name: "数字通信原理" })).toBeVisible();
  await expect(page.locator(".md-dcm-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("数字调制方式");
  expect(mainText).toContain("关键公式");
  expect(mainText).toContain("信道编码与差错控制");
  expect(mainText).toContain("弱信号协议机理");
  expect(mainText).toContain("数字通信链路");
  expect(mainText).toContain("要点");
  expect(mainText).toContain("用幅度表示比特，最简单但抗噪差，已少用。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("ASK (desplazamiento de amplitud)");
  await expect(page.locator(".md-dcm-page")).toHaveCount(0);
});
