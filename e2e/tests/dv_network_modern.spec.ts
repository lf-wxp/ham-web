import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风数字语音组网（`/dv-network`，S9 组网台 NETWORK BENCH）。
 *
 * 覆盖：页头派生计数与两族分列卡（4:3 分色条 57.14% / 42.86%）/ 数字语音网络 4 跳链路
 * 与 2×2 网络卡 / DMR 机理帧条、3 条机理形状与 Tier 竖梯 / 数字族接入要点 4 条 /
 * 模拟中继联网 4 跳链路、3 张网关卡与身份 chips / 模拟族联网接入要点 5 条 /
 * 中文页尾自测与相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版两张表与两列要点，只做冒烟。
 */

const NETS = [
  ["dstar", "01", "D-STAR", "Icom", "neutral", "反射器", "通过网关与反射器（Reflector）实现全球联网。"],
  ["dmr", "02", "DMR", "多厂商", "blue", "时隙 · 通话组", "BrandMeister、DMR-MARC 等网络，按时隙与通话组路由。"],
  ["fusion", "03", "System Fusion", "Yaesu", "neutral", "房间 · 节点", "WIRES-X 网络，支持房间与节点互联。"],
  ["freedmr", "04", "FreeDMR", "开源", "green", "多协议桥接", "开源 DMR 网络，可与多协议桥接。"],
] as const;

const MECHANICS = [
  [
    "slots",
    "TDMA 时隙",
    "DMR 的 TDMA 帧长为 60 ms，分为两个各 30 ms 的时隙（Slot 1 / Slot 2）。两组用户可分别使用一个时隙，在同一条 12.5 kHz 信道上同时通话。",
    "2 × 30 ms",
  ],
  [
    "cc",
    "色码 Color Code",
    "0–15 共 16 个值，作用类似 PL 亚音：只有色码匹配的中继/台站才会解出你的信号，用于区分同一频率上的不同网络。",
    "0–15 · 16 值",
  ],
  [
    "tg",
    "通话组与私有呼叫",
    "每个时隙上再按「通话组 Talkgroup」或单呼地址路由：同一中继的两组用户可以互不干扰地各自通话。",
    "按地址路由",
  ],
] as const;

const TIERS = [
  ["t1", "0", "Tier I", "无中继 · 不联网", "免执照直频：446MHz 免许可频段设备，无中继、不联网（与独立标准 dPMR 不是一回事）。"],
  ["t2", "1", "Tier II", "最常用", "业余与商用最常用的中继/直频模式，TDMA 两时隙，可与 IP 骨干（BrandMeister 等）互连。"],
  ["t3", "0", "Tier III", "商用为主", "集群调度系统，带控制信道的 trunking 架构，商用为主，业余较少用。"],
] as const;

const DIGITAL_TIPS = [
  ["参数", "DMR 需配置色码、时隙与通话组，匹配当地中继设置。"],
  ["模块", "D-STAR 反射器/网关的模块字母（A / B / C）通常对应频段：A=23cm、B=70cm、C=2m。"],
  ["房间", "WIRES-X 按房间号加入，支持跨洲语音与数据传输。"],
  ["礼仪", "遵守当地中继的使用规范，避免长时间占用通话组。"],
] as const;

const GATEWAYS = [
  [
    "echolink",
    "01",
    "EchoLink",
    "业余 VoIP",
    "blue",
    "节点身份",
    ["-L 链路", "-R 中继", "-E 用户"],
    "用呼号验证后把本地中继或单台接入互联网；节点分 -L（链路）、-R（中继）、-E（用户）三种身份。",
  ],
  [
    "irlp",
    "02",
    "IRLP",
    "业余 VoIP",
    "blue",
    "接入方式",
    ["DTMF 指令", "节点号"],
    "基于 Linux 节点与控制板的联网方案，用 DTMF 指令连接远端节点；节点号由节点持有者维护。",
  ],
  [
    "allstar",
    "03",
    "AllStar Link",
    "开源",
    "green",
    "底座",
    ["Asterisk", "节点互联"],
    "基于 Asterisk 的开源语音联网，节点之间可互联，也常用于把模拟中继接进其他网络。",
  ],
] as const;

const ANALOG_TIPS = [
  ["频率占用", "联网语音进入本地中继后仍然占用本地频率：先听再做，别把网关当成自己的专用频道。"],
  ["验证", "EchoLink 需要呼号验证；-L / -R 节点由持有者申请与维护，普通用户用 -E 或直接连 -R。"],
  ["指令", "IRLP 的 DTMF 指令与节点号由节点持有者设定，连接前先查当地节点的说明。"],
  ["质量", "语音质量取决于两端网络，丢包时听起来像「断续」，不是你的电台出了故障。"],
  ["跨境", "跨境联网要留意当地规定：有些国家要求现场有本地控制操作员。"],
] as const;

const COPY = {
  zh: {
    title: "数字语音组网",
    subtitle: "D-STAR · DMR 数字移动无线电 · C4FM 4 电平调频",
    kicker: "MODES / DV NETWORK",
    suffix: "D-STAR · DMR · C4FM",
    count: "4 网络 · 6 机理 · 3 网关 · 9 条要点",
    scope:
      "只做两族速查：数字语音网络（D-STAR / DMR / System Fusion / FreeDMR）与模拟中继联网（EchoLink / IRLP / AllStar Link），并把 DMR 的时隙 / 色码 / Tier 展开成机理；不列设备型号、中继频率、编解码参数与通联流程。",
    familiesTitle: "两族分列 / FAMILIES",
    familiesFoot: "数字 4 / 模拟 3 · 两族不混排",
    analogNote: "VoIP · 无通话组",
    analogPayload: "模拟语音 · 无通话组",
    entry: "入口",
    frame: "60 ms 帧 · 12.5 kHz 信道",
    timing: "帧长为 60 ms，分为两个各 30 ms 的时隙",
    netsMeta: "4 网络 · 声码器 + 通话组",
    dmrMeta: "6 概念 · 一帧两时隙 → 三级 Tier",
    digitalTipsMeta: "数字族 · 4 条",
    gwMeta: "3 网关 · 不涉及声码器与通话组",
    analogTipsMeta: "模拟族 · 5 条",
  },
  en: {
    title: "Digital Voice",
    subtitle: "D-STAR · DMR digital mobile radio · C4FM",
    kicker: "MODES / DV NETWORK",
    suffix: "D-STAR · DMR · C4FM",
    count: "4 networks · 6 mechanisms · 3 gateways · 9 tips",
    familiesTitle: "TWO FAMILIES",
    familiesFoot: "Digital 4 / analog 3 · never mixed",
    analogNote: "VoIP · no talkgroups",
    analogPayload: "Analog voice · no talkgroups",
    entry: "Entry",
    frame: "60 ms frame · 12.5 kHz channel",
    timing: "lasts 60 ms and consists of two 30 ms slots",
    netsMeta: "4 networks · Vocoder + talkgroup",
    dmrMeta: "6 concepts · one frame, two slots → three tiers",
    digitalTipsMeta: "Digital family · 4 items",
    gwMeta: "3 gateways · no vocoders or talkgroups",
    analogTipsMeta: "Analog family · 5 items",
  },
  es: {
    title: "Voz digital",
    subtitle: "D-STAR · DMR radio móvil digital · C4FM",
    kicker: "MODES / DV NETWORK",
    suffix: "D-STAR · DMR · C4FM",
    count: "4 redes · 6 mecanismos · 3 pasarelas · 9 consejos",
    familiesTitle: "DOS FAMILIAS",
    familiesFoot: "Digital 4 / analógica 3 · sin mezclar",
    analogNote: "VoIP · sin grupos de conversación",
    analogPayload: "Voz analógica · sin grupos de conversación",
    entry: "Acceso",
    frame: "Trama de 60 ms · canal de 12,5 kHz",
    timing: "dura 60 ms y consta de dos ranuras de 30 ms cada una",
    netsMeta: "4 redes · Vocoder + grupo de conversación",
    dmrMeta: "6 conceptos · una trama, dos ranuras → tres niveles",
    digitalTipsMeta: "Familia digital · 4 entradas",
    gwMeta: "3 pasarelas · sin vocoder ni grupos de conversación",
    analogTipsMeta: "Familia analógica · 5 entradas",
  },
} as const;

const PANELS = [
  ".md-dvn-nets-panel",
  ".md-dvn-dmr-panel",
  ".md-dvn-tips-digital",
  ".md-dvn-gw-panel",
  ".md-dvn-tips-analog",
];

async function openDvn(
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
  await page.goto("/dv-network");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-dvn-count")).toHaveText(COPY[locale].count);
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

test("现代风数字语音组网：页头两族分列与数字语音网络由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDvn(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "数字语音组网" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-dvn-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-dvn-title-en")).toHaveCSS("color", "rgb(111, 140, 255)");
  await expect(page.locator(".md-dvn-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-dvn-count i")).toHaveText(["·", "·", "·"]);
  await expect(page.locator(".md-dvn-count i").first()).toHaveAttribute("aria-hidden", "true");
  expect(await page.locator(".md-dvn-count").evaluate((el) => getComputedStyle(el).columnGap)).toBe(
    "6px",
  );
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-dvn-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-dvn-scope")).not.toContainText("页尾");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 两族分列卡：4:3 分色条由条数派生，两行族名 / 计数 / 差异 + 底部口径。
  const families = page.locator(".md-dvn-families");
  await expect(families).toHaveCSS("width", "300px");
  await expect(families.locator(".md-dvn-families-head span")).toHaveText([
    COPY.zh.familiesTitle,
    "7",
  ]);
  const splits = families.locator(".md-dvn-split i");
  await expect(splits).toHaveCount(2);
  await expect(splits.nth(0)).toHaveAttribute("data-tone", "blue");
  await expect(splits.nth(1)).toHaveAttribute("data-tone", "accent");
  expect(await splits.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.width))).toEqual(
    ["57.14%", "42.86%"],
  );
  await expect(families.locator(".md-dvn-family-row")).toHaveCount(2);
  const familyRows = families.locator(".md-dvn-family-row");
  await expect(familyRows.locator(".md-dvn-family-name")).toHaveText(["数字语音", "模拟语音"]);
  await expect(familyRows.locator(".md-dvn-family-count")).toHaveText(["4", "3"]);
  await expect(familyRows.locator(".md-dvn-family-note")).toHaveText([
    "声码器 + 通话组",
    COPY.zh.analogNote,
  ]);
  await expect(familyRows.locator(".md-dvn-family-dot")).toHaveCount(2);
  await expect(families.locator(".md-dvn-families-foot")).toHaveText(COPY.zh.familiesFoot);

  // 数字语音网络面板：链路 + 4 张网络卡 + 脚注。
  const netsPanel = page.locator(".md-dvn-nets-panel");
  const netsTitle = netsPanel.locator(".md-panel-head-title");
  await expect(netsTitle).toHaveText("数字语音网络 / DIGITAL VOICE");
  await expect(netsTitle).toHaveJSProperty("tagName", "H2");
  expect(await netsTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(netsPanel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.netsMeta);
  expect(await netsPanel.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(
    "rgb(111, 140, 255)",
  );

  const netChain = netsPanel.locator(".md-dvn-chain");
  await expect(netChain).toHaveAttribute("data-tone", "blue");
  await expect(netChain.locator(".md-dvn-hop")).toHaveCount(4);
  await expect(netChain.locator(".md-dvn-hop-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(netChain.locator(".md-dvn-hop-name")).toHaveText([
    "电台",
    "中继",
    "网关 / 节点",
    "反射器 / 网络",
  ]);
  await expect(netChain.locator(".md-dvn-con")).toHaveCount(3);
  await expect(netChain.locator('.md-dvn-con i[aria-hidden="true"]')).toHaveCount(3);
  await expect(netChain.locator(".md-dvn-con em")).toHaveText(["RF", "IP", "IP"]);
  await expect(netChain.locator(".md-dvn-hop-link")).toHaveText(["RF", "IP", "IP"]);
  await expect(netChain.locator(".md-dvn-chain-label")).toHaveText("载荷 / PAYLOAD");
  await expect(netChain.locator(".md-dvn-chain-value")).toHaveText("声码器 + 通话组");
  await expect(netChain.locator(".md-dvn-chain-value")).toHaveAttribute("data-tone", "blue");

  const netCards = netsPanel.locator(".md-dvn-net");
  await expect(netCards).toHaveCount(NETS.length);
  expect(await netCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-net")))).toEqual(
    NETS.map((net) => net[0]),
  );
  for (const [index, [key, no, name, vendor, tone, access, desc]] of NETS.entries()) {
    const card = netCards.nth(index);
    await expect(card).toHaveAttribute("data-net", key);
    await expect(card.locator(".md-dvn-no")).toHaveText(no);
    await expect(card.locator(".md-dvn-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-dvn-net-name")).toHaveText(name);
    await expect(card.locator(".md-dvn-net-name")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-dvn-vendor")).toHaveText(vendor);
    await expect(card.locator(".md-dvn-vendor")).toHaveAttribute("data-tone", tone);
    await expect(card.locator(".md-dvn-field-label")).toHaveText("入口");
    await expect(card.locator(".md-dvn-chip")).toHaveText(access);
    await expect(card.locator(".md-dvn-net-desc")).toHaveText(desc);
    expect(await card.evaluate((el) => getComputedStyle(el).cursor)).toBe("auto");
  }
  await expect(netsPanel.locator(".md-dvn-panel-foot")).toHaveText(
    "链路只标「射频进、IP 出」的相对位置，不表示频段或具体设备；「入口」只概括该网络的接入方式。",
  );
  await expect(netsPanel.locator(".md-dvn-panel-foot")).toHaveJSProperty("tagName", "P");
});

test("现代风数字语音组网：DMR 机理的帧条、三条机理与 Tier 竖梯", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDvn(page);

  const panel = page.locator(".md-dvn-dmr-panel");
  await expect(panel.locator(".md-panel-head-title")).toHaveText("DMR 机理：时隙 / 色码 / Tier");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.dmrMeta);

  // 帧条：整条 aria-hidden，只画 60 ms / 两个 30 ms 时隙 / 12.5 kHz。
  const frame = panel.locator(".md-dvn-frame");
  await expect(frame).toHaveAttribute("aria-hidden", "true");
  await expect(frame.locator(".md-dvn-frame-label")).toHaveText(COPY.zh.frame);
  await expect(frame.locator(".md-dvn-slot")).toHaveCount(2);
  await expect(frame.locator(".md-dvn-slot em")).toHaveText(["SLOT 1", "SLOT 2"]);
  await expect(frame.locator(".md-dvn-frame-foot span")).toHaveText([
    "TDMA · 一帧两时隙",
    "同一信道",
  ]);

  // 三条机理：术语 + 形状在左列，原文整句在右列。
  const mechs = panel.locator(".md-dvn-mech");
  await expect(mechs).toHaveCount(MECHANICS.length);
  expect(await mechs.evaluateAll((els) => els.map((el) => el.getAttribute("data-viz")))).toEqual(
    MECHANICS.map((mech) => mech[0]),
  );
  for (const [index, [viz, term, text, cap]] of MECHANICS.entries()) {
    const row = mechs.nth(index);
    await expect(row.locator(".md-dvn-mech-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-dvn-mech-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-dvn-mech-term")).toHaveText(term);
    await expect(row.locator(".md-dvn-mech-term")).toHaveJSProperty("tagName", "H3");
    await expect(row.locator(".md-dvn-mech-text")).toHaveText(text);
    const glyph = row.locator(".md-dvn-viz");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    await expect(glyph.locator(".md-dvn-viz-cap")).toHaveText(cap);
    if (viz === "slots") {
      await expect(glyph.locator(".md-dvn-viz-slots i")).toHaveText(["1", "2"]);
    } else if (viz === "cc") {
      await expect(glyph.locator(".md-dvn-viz-cc i")).toHaveCount(16);
      const colors = await glyph.locator(".md-dvn-viz-cc i").evaluateAll((els) =>
        els.map((el) => getComputedStyle(el).backgroundColor),
      );
      expect(colors[0]).toBe(colors[15]);
      expect(colors[0]).not.toBe(colors[1]);
    } else {
      await expect(glyph.locator(".md-dvn-viz-tg i")).toHaveText(["TG", "单呼"]);
    }
  }

  // Tier 竖梯：只有 Tier II 填蓝并标「最常用」。
  await expect(panel.locator(".md-dvn-tier-band-title")).toHaveText("Tier 分级 / TIERS");
  await expect(panel.locator(".md-dvn-tier-band-meta")).toHaveText("I → II → III");
  const tiers = panel.locator(".md-dvn-tier");
  await expect(tiers).toHaveCount(TIERS.length);
  expect(await tiers.evaluateAll((els) => els.map((el) => el.getAttribute("data-tier")))).toEqual(
    TIERS.map((tier) => tier[0]),
  );
  expect(await tiers.evaluateAll((els) => els.map((el) => el.getAttribute("data-hot")))).toEqual(
    TIERS.map((tier) => tier[1]),
  );
  for (const [index, [, , name, tag, text]] of TIERS.entries()) {
    const row = tiers.nth(index);
    await expect(row.locator(".md-dvn-tier-name")).toHaveText(name);
    await expect(row.locator(".md-dvn-tier-tag")).toHaveText(tag);
    await expect(row.locator(".md-dvn-tier-text")).toHaveText(text);
    await expect(row.locator(".md-dvn-tier-rail")).toHaveAttribute("aria-hidden", "true");
  }
  const dots = tiers.locator(".md-dvn-tier-dot");
  const dotColors = await dots.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(dotColors[1]).not.toBe(dotColors[0]);
  expect(dotColors[2]).toBe(dotColors[0]);
  await expect(tiers.nth(1).locator(".md-dvn-tier-tag")).toHaveCSS("color", "rgb(111, 140, 255)");

  await expect(panel.locator(".md-dvn-panel-foot")).toHaveText(
    "帧条和色码刻度不代表某台中继的配置。Tier II 的「最常用」不代表推荐。",
  );
});

test("现代风数字语音组网：两族接入要点与模拟语音网关", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDvn(page);

  // 数字族接入要点：4 行序号 + 蓝标签 + 原文。
  const digitalTips = page.locator(".md-dvn-tips-digital");
  await expect(digitalTips.locator(".md-panel-head-title")).toHaveText(
    "接入要点 / DIGITAL ACCESS",
  );
  await expect(digitalTips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.digitalTipsMeta);
  const digitalRows = digitalTips.locator(".md-dvn-tip");
  await expect(digitalRows).toHaveCount(DIGITAL_TIPS.length);
  await expect(digitalRows.locator(".md-dvn-tip-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(digitalRows.locator(".md-dvn-tip-no").first()).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(digitalRows.locator(".md-dvn-tip-tag")).toHaveText(
    DIGITAL_TIPS.map(([tag]) => tag),
  );
  await expect(digitalRows.locator(".md-dvn-tip-text")).toHaveText(
    DIGITAL_TIPS.map(([, text]) => text),
  );
  await expect(digitalRows.locator(".md-dvn-tip-tag").first()).toHaveCSS(
    "color",
    "rgb(111, 140, 255)",
  );
  await expect(digitalTips.locator(".md-dvn-panel-foot")).toHaveText(
    "标签仅用于分组，不能筛选要点。",
  );

  // 模拟中继联网：4 跳链路 + 3 张网关卡 + 身份 chips。
  const gwPanel = page.locator(".md-dvn-gw-panel");
  await expect(gwPanel.locator(".md-panel-head-title")).toHaveText("模拟中继联网（语音网关）");
  await expect(gwPanel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.gwMeta);
  expect(await gwPanel.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(
    "rgb(255, 106, 61)",
  );
  const gwChain = gwPanel.locator(".md-dvn-chain");
  await expect(gwChain).toHaveAttribute("data-tone", "accent");
  await expect(gwChain.locator(".md-dvn-hop-name")).toHaveText([
    "电台",
    "中继或单台",
    "网关节点",
    "互联网",
  ]);
  await expect(gwChain.locator(".md-dvn-con em")).toHaveText(["RF", "IP", "VoIP"]);
  await expect(gwChain.locator(".md-dvn-hop-link")).toHaveText(["RF", "IP", "VoIP"]);
  await expect(gwChain.locator(".md-dvn-chain-value")).toHaveText(COPY.zh.analogPayload);
  await expect(gwChain.locator(".md-dvn-chain-value")).toHaveAttribute("data-tone", "accent");

  const gwCards = gwPanel.locator(".md-dvn-gw");
  await expect(gwCards).toHaveCount(GATEWAYS.length);
  expect(await gwCards.evaluateAll((els) => els.map((el) => el.getAttribute("data-gw")))).toEqual(
    GATEWAYS.map((gw) => gw[0]),
  );
  for (const [index, [key, no, name, kind, tone, label, chips, desc]] of GATEWAYS.entries()) {
    const card = gwCards.nth(index);
    await expect(card).toHaveAttribute("data-gw", key);
    await expect(card.locator(".md-dvn-no")).toHaveText(no);
    await expect(card.locator(".md-dvn-gw-name")).toHaveText(name);
    await expect(card.locator(".md-dvn-kind")).toHaveText(kind);
    await expect(card.locator(".md-dvn-kind")).toHaveAttribute("data-tone", tone);
    await expect(card.locator(".md-dvn-gw-desc")).toHaveText(desc);
    await expect(card.locator(".md-dvn-gw-foot .md-dvn-field-label")).toHaveText(label);
    await expect(card.locator(".md-dvn-gw-foot .md-dvn-chip")).toHaveText([...chips]);
  }
  await expect(gwPanel.locator(".md-dvn-panel-foot")).toHaveText(
    "这三种方式接入的是模拟语音，不涉及声码器与通话组。节点身份标签不表示在线状态。",
  );

  // 模拟族联网接入要点：5 行橙标签 + 原文。
  const analogTips = page.locator(".md-dvn-tips-analog");
  await expect(analogTips.locator(".md-panel-head-title")).toHaveText(
    "联网接入要点 / LINK ETIQUETTE",
  );
  await expect(analogTips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.analogTipsMeta);
  const analogRows = analogTips.locator(".md-dvn-tip");
  await expect(analogRows).toHaveCount(ANALOG_TIPS.length);
  await expect(analogRows.locator(".md-dvn-tip-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(analogRows.locator(".md-dvn-tip-tag")).toHaveText(
    ANALOG_TIPS.map(([tag]) => tag),
  );
  await expect(analogRows.locator(".md-dvn-tip-text")).toHaveText(
    ANALOG_TIPS.map(([, text]) => text),
  );
  await expect(analogRows.locator(".md-dvn-tip-tag").first()).toHaveCSS(
    "color",
    "rgb(255, 138, 99)",
  );
  await expect(analogTips.locator(".md-dvn-panel-foot")).toHaveText(
    "标签仅用于分组，不能筛选要点。",
  );
});

test("现代风数字语音组网：中文页尾外壳提供三题自测和三条相关主题", async ({ page }) => {
  await openDvn(page);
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
    ["数字模式", "/modes"],
    ["中继台与网关", "/repeater"],
    ["SDR", "/sdr"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

// 整页不滚动不代表卡片内部没有越界：按卡片实际盒宽与内容宽验收。
function measureDvnCards() {
  const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
  const cards = all(".md-dvn-net, .md-dvn-gw, .md-dvn-families, .md-dvn-chain");
  const overflow = cards
    .map((el) => el.scrollWidth - el.clientWidth)
    .filter((v) => v > 0);
  const counts = all(".md-dvn-count > span").filter(
    (el) => el.offsetWidth > 0 && el.offsetHeight > 0 && getComputedStyle(el).visibility === "visible",
  );
  const broken = counts.filter((el) => el.scrollWidth > el.clientWidth + 1).length;
  const tags = all(".md-dvn-tip-tag, .md-dvn-chip, .md-dvn-vendor, .md-dvn-kind");
  const clipped = tags.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent);
  return {
    cards: cards.length,
    overflow: Math.max(0, ...overflow),
    visibleCounts: counts.length,
    broken,
    clipped,
  };
}

test("数字语音组网溢出检测器：区分正常、超宽与隐藏词块", async ({ page }) => {
  await page.setContent(`
    <style>
      .md-dvn-net, .md-dvn-count > span, .md-dvn-chip { display: block; width: 100px; }
      b { display: block; height: 10px; width: 100px; }
    </style>
    <div class="md-dvn-net"><b></b></div>
    <div class="md-dvn-count"><span><b></b></span><span>2</span><span>3</span><span>4</span></div>
    <span class="md-dvn-chip"><b>入口</b></span>
  `);
  expect(await page.evaluate(measureDvnCards)).toEqual({
    cards: 1, overflow: 0, visibleCounts: 4, broken: 0, clipped: [],
  });
  await page.addStyleTag({ content: "b { width: 120px }" });
  expect(await page.evaluate(measureDvnCards)).toEqual({
    cards: 1, overflow: 20, visibleCounts: 4, broken: 1, clipped: ["入口"],
  });
  await page.addStyleTag({ content: ".md-dvn-count { display: none }" });
  expect((await page.evaluate(measureDvnCards)).visibleCounts).toBe(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风数字语音组网：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDvn(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-dvn-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-dvn-families-head span").first()).toHaveText(copy.familiesTitle);
    await expect(page.locator(".md-dvn-families-foot")).toHaveText(copy.familiesFoot);
    const analogFamily = page.locator('.md-dvn-family-row[data-tone="accent"]');
    await expect(analogFamily.locator(".md-dvn-family-note")).toHaveText(copy.analogNote);
    await expect(page.locator(".md-dvn-gw-panel .md-dvn-chain-value")).toHaveText(copy.analogPayload);
    await expect(page.locator(".md-dvn-net .md-dvn-field-label")).toHaveText(
      NETS.map(() => copy.entry),
    );
    await expect(page.locator(".md-dvn-nets-panel .md-dvn-panel-foot")).toContainText(copy.entry);
    await expect(page.locator(".md-dvn-frame-label")).toHaveText(copy.frame);
    const slots = page.locator('.md-dvn-mech[data-viz="slots"]');
    await expect(slots.locator(".md-dvn-viz-cap")).toHaveText("2 × 30 ms");
    await expect(slots.locator(".md-dvn-mech-text")).toContainText(copy.timing);
    await expect(page.locator(".md-dvn-nets-panel .md-panel-head-meta")).toHaveText(copy.netsMeta);
    await expect(page.locator(".md-dvn-dmr-panel .md-panel-head-meta")).toHaveText(copy.dmrMeta);
    await expect(page.locator(".md-dvn-tips-digital .md-panel-head-meta")).toHaveText(
      copy.digitalTipsMeta,
    );
    await expect(page.locator(".md-dvn-gw-panel .md-panel-head-meta")).toHaveText(copy.gwMeta);
    await expect(page.locator(".md-dvn-tips-analog .md-panel-head-meta")).toHaveText(
      copy.analogTipsMeta,
    );
    await expect(page.locator(".md-dvn-count > span")).toHaveText(
      copy.count.split(" · ").map((text, i, all) => (i + 1 < all.length ? `${text} ·` : text)),
    );
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    expect(await page.locator(".md-dvn-page").innerText()).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增数据|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos/i,
    );
    const footTexts = await page.locator(".md-dvn-panel-foot").allTextContents();
    expect(footTexts).toHaveLength(5);
    expect(footTexts.join("\n")).not.toMatch(
      /保存勾选|说明里|chips|ticks are saved|written in the|from each description|guardan selecciones|figura en el texto/i,
    );
    if (locale === "zh") {
      await expect(page.locator(".md-dvn-scope")).toHaveText(COPY.zh.scope);
    } else {
      await expect(page.locator(".md-dvn-page")).not.toContainText(/\p{Script=Han}/u);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const labels: number[] = [];
        for (const el of Array.from(document.querySelectorAll(".md-dvn-page *"))) {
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
        const fam = q(".md-dvn-families");
        const hop = cs(".md-dvn-hop-link");
        const chainRow = cs(".md-dvn-chain-row");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideDir: cs(".md-dvn-head-side").flexDirection,
          headSideAlign: cs(".md-dvn-head-side").alignItems,
          familiesWidth: Math.round(fam.getBoundingClientRect().width),
          headWidth: Math.round(q(".md-page-head").getBoundingClientRect().width),
          chainDisplay: chainRow.display,
          connDisplay: cs(".md-dvn-con").display,
          hopLinkDisplay: hop.display,
          netCols: cs(".md-dvn-net-grid").gridTemplateColumns.split(" ").length,
          mechCols: cs(".md-dvn-mech").gridTemplateColumns.split(" ").length,
          mechAreas: cs(".md-dvn-mech").gridTemplateAreas,
          tierCols: cs(".md-dvn-tier").gridTemplateColumns.split(" ").length,
          tierAreas: cs(".md-dvn-tier").gridTemplateAreas,
          gwCols: cs(".md-dvn-gw-grid").gridTemplateColumns.split(" ").length,
          tipAreas: cs(".md-dvn-tip").gridTemplateAreas,
          scopeSize: cs(".md-dvn-scope").fontSize,
          tipSize: cs(".md-dvn-tip-text").fontSize,
          countGap: cs(".md-dvn-count").columnGap,
          panelMetaVisible,
          minLabelFont: labels.length ? Math.min(...labels) : 0,
          labelCount: labels.length,
          selectorCount: document.querySelectorAll(
            ".md-dvn-page input, .md-dvn-page select, .md-dvn-page button, .md-dvn-page textarea",
          ).length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      // DOM 中有两套连接文字；只核对读屏实际能获取的那一套，避免漏读或重复。
      if (width === 720 || width === 719) {
        for (const [panel, last] of [["nets", "IP"], ["gw", "VoIP"]] as const) {
          const row = page.locator(`.md-dvn-${panel}-panel .md-dvn-chain-row`);
          const tree = await row.ariaSnapshot();
          expect(tree.match(/\b(?:RF|IP|VoIP)\b/g), `${tag} ${panel}: ${tree}`).toEqual([
            "RF", "IP", last,
          ]);
        }
      }
      const cards = await page.evaluate(measureDvnCards);
      expect(cards.cards, tag).toBe(10);
      expect(cards.overflow, `${tag} 卡片内容越界`).toBeLessThanOrEqual(1);
      expect(cards.visibleCounts, `${tag} 四个计数词块可见`).toBe(4);
      expect(cards.broken, `${tag} 计数词块溢出`).toBe(0);
      expect(cards.clipped, `${tag} 徽标或 chip 裁剪`).toEqual([]);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe("12px");
      expect(layout.tipSize, `${tag} 要点正文字号`).toBe("13px");
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.headSideAlign, tag).toBe("flex-end");
        expect(layout.familiesWidth, tag).toBe(300);
        expect(layout.chainDisplay, tag).toBe("flex");
        expect(layout.connDisplay, tag).toBe("flex");
        expect(layout.hopLinkDisplay, tag).toBe("none");
        expect(layout.netCols, tag).toBe(2);
        expect(layout.mechCols, tag).toBe(3);
        expect(layout.tierCols, tag).toBe(3);
        expect(layout.gwCols, tag).toBe(3);
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.familiesWidth, `${tag} 两族分列铺满页头`).toBe(layout.headWidth);
        expect(layout.chainDisplay, tag).toBe("flex");
        expect(layout.connDisplay, tag).toBe("flex");
        expect(layout.netCols, tag).toBe(2);
        expect(layout.mechCols, tag).toBe(3);
        expect(layout.gwCols, tag).toBe(3);
        expect(layout.tipAreas, tag).toContain('"no tag text"');
      } else if (width >= 480) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.familiesWidth, `${tag} 两族分列整宽`).toBe(layout.headWidth);
        expect(layout.chainDisplay, tag).toBe("grid");
        expect(layout.connDisplay, tag).toBe("none");
        expect(layout.hopLinkDisplay, tag).not.toBe("none");
        expect(layout.netCols, tag).toBe(1);
        expect(layout.mechAreas, tag).toContain('"no id"');
        expect(layout.mechAreas, tag).toContain('"no text"');
        expect(layout.tierAreas, tag).toContain('"rail id"');
        expect(layout.tierAreas, tag).toContain('"rail text"');
        expect(layout.gwCols, tag).toBe(1);
        expect(layout.tipAreas, tag).toContain('"no tag"');
        expect(layout.tipAreas, tag).toContain('"no text"');
      } else {
        expect(layout.familiesWidth, `${tag} 两族分列整宽`).toBe(layout.headWidth);
        expect(layout.chainDisplay, tag).toBe("grid");
        expect(layout.connDisplay, tag).toBe("none");
        expect(layout.netCols, tag).toBe(1);
        expect(layout.mechAreas, tag).toContain('"no id"');
        expect(layout.tierAreas, tag).toContain('"rail id"');
        expect(layout.gwCols, tag).toBe(1);
        expect(layout.tipAreas, tag).toContain('"no tag"');
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-dvn-page").innerText();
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
  test(`现代风数字语音组网：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDvn(page, { theme, locale });
    await revealAll(page);
    await settleFrames(page);
    const count = page.locator(".md-dvn-count");
    const color = await count.evaluate((el) => getComputedStyle(el).color);
    expect(await count.locator("i").evaluateAll((els) => els.map((el) => getComputedStyle(el).color)))
      .toEqual([color, color, color]);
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

test("像素风数字语音组网：保留旧版两张表与两列要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dv-network");
  await expect(page.getByRole("heading", { name: "数字语音组网" })).toBeVisible();
  await expect(page.locator(".md-dvn-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("主要网络");
  expect(mainText).toMatch(/DMR 机理：时隙 \/ 色码 \/ Tier/i);
  expect(mainText).toContain(COPY.zh.timing);
  expect(mainText).toContain("接入要点");
  expect(mainText).toContain("模拟中继联网（语音网关）");
  expect(mainText).toContain("联网接入要点");
  expect(mainText).toContain("BrandMeister、DMR-MARC 等网络，按时隙与通话组路由。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Redes principales");
  await expect(page.locator("main")).toContainText("EchoLink");
  await expect(page.locator(".md-dvn-page")).toHaveCount(0);
});
