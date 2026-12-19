import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 LoRa / Meshtastic / AREDN（`/lora`，S9 数据网身份梯 DATA NET IDENTITY LADDER）。
 *
 * 覆盖：页头派生计数与三种数据网身份梯 / 身份三读 3 卡 / 调制台 SF·BW·CR 三旋钮 +
 * SF7–SF12 六阶阶梯 + 低速率优化 / 嵌套 ISM 子段的频段尺与 4 张执照卡 / 5 条要点 /
 * 页尾不追加自测与相关主题 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版四个区块，只做冒烟。
 */

const CONCEPTS = [
  ["LoRa", "Long Range，线性调频扩频（CSS）调制：每个符号包含多个码片，以低速换远距离与低功耗，典型速率约 0.3–50 kbps。"],
  ["Meshtastic", "基于 LoRa 的开源离网网状通信项目，用廉价 LoRa 模块组网，适合无基础设施的场景；多工作在免执照的 ISM / 微功率频段。"],
  ["AREDN", "Amateur Radio Emergency Data Network：在 2.4 / 5.8 GHz 用改固件的商用 Wi-Fi 设备搭高速数据网，用于应急通信骨干，需要业余执照。"],
] as const;

const IDENTITIES = [
  { tone: "blue", role: "调制", identity: "随频段", latin: "LONG RANGE", facts: ["CSS", "0.3–50 kbps", "低速换距离"], glyph: "chirp" },
  { tone: "green", role: "组网", identity: "多为免执照 · 微功率", latin: "MESH", facts: ["开源", "离网", "ISM / 微功率"], glyph: "mesh" },
  { tone: "gold", role: "骨干", identity: "业余执照", latin: "AMATEUR RADIO EMERGENCY DATA NETWORK", facts: ["2.4 / 5.8 GHz", "改固件 Wi-Fi", "应急骨干"], glyph: "backbone" },
] as const;

const MONITOR = [
  { no: "03", name: "AREDN", sub: "骨干 · 2.4 / 5.8 GHz", id: "业余执照", tone: "gold" },
  { no: "02", name: "Meshtastic", sub: "组网 · ISM", id: "多为免执照 · 微功率", tone: "green" },
  { no: "01", name: "LoRa", sub: "调制 · CSS", id: "随频段", tone: "blue" },
] as const;

const KNOBS = [
  {
    key: "SF",
    name: "扩频因子 SF",
    latin: "SPREADING FACTOR",
    value: "7–12",
    what: "每个符号包含 2^SF 个码片；SF 越大越抗噪、越慢，SF7 最快、SF12 传得最远。",
    trade: "带宽不变时，SF 每升一级，灵敏度提高约 2.5 dB、符号速率减半：SF 越大传得越远但越慢。",
  },
  {
    key: "BW",
    name: "带宽 BW",
    latin: "BANDWIDTH",
    value: "62.5–500 kHz",
    what: "调制带宽（kHz）；越宽速率越高、灵敏度越低。",
    trade: "越宽速率越高、灵敏度越低；越窄越抗噪但越慢。",
  },
  {
    key: "CR",
    name: "编码率 CR",
    latin: "CODING RATE",
    value: "4/5、4/6、4/7、4/8",
    what: "前向纠错的冗余比例，从 4/5 到 4/8；冗余越少越快、越容易被干扰破坏。",
    trade: "冗余越少越快、越容易被干扰破坏。",
  },
] as const;

const SF_STEPS = [
  { sf: "SF7", chips: "128", speed: "1×", low: "0", h: "--h:18px" },
  { sf: "SF8", chips: "256", speed: "1/2", low: "0", h: "--h:26px" },
  { sf: "SF9", chips: "512", speed: "1/4", low: "0", h: "--h:34px" },
  { sf: "SF10", chips: "1024", speed: "1/8", low: "0", h: "--h:42px" },
  { sf: "SF11", chips: "2048", speed: "1/16", low: "1", h: "--h:50px" },
  { sf: "SF12", chips: "4096", speed: "1/32", low: "1", h: "--h:58px" },
] as const;

const BANDS = [
  {
    tone: "gold",
    range: "430–440",
    license: "需执照",
    identity: "业余业务（次要业务）",
    power: "功率按执照等级",
    desc: "需业余执照，功率按执照等级；用 LoRa 技术在此频段通信同样需要执照。",
  },
  {
    tone: "green",
    range: "433.05–434.79",
    license: "免执照",
    identity: "ISM / 通用微功率设备",
    power: "功率极低（毫瓦级）",
    desc: "免执照，功率极低（毫瓦级）；具体限值以工信部现行规定为准。",
  },
  {
    tone: "green",
    range: "470–510",
    license: "免执照",
    identity: "LoRa 民用计量仪表类微功率设备",
    power: "≤ 50 mW（e.r.p.）",
    desc: "免执照，发射功率 ≤ 50 mW（e.r.p.）；限无线抄表等组网用途。",
  },
  {
    tone: "muted",
    range: "868 / 915",
    license: "不适用",
    identity: "欧美 LoRa 常用频段",
    power: "中国大陆不适用",
    desc: "中国大陆不适用，不要套用。",
  },
] as const;

const TIPS = [
  "LoRa 以低速换远距离与低功耗，适合传感器、短报文、位置上报，不适合语音和视频。",
  "Meshtastic 走免执照的微功率频段：功率受限、通信不加密，别当高可用或保密链路用。",
  "AREDN 是业余高速数据骨干，需要执照，用于应急通信的站点互联。",
  "同一段 430–440 MHz 里，业余台（次要业务、需执照、可大功率）与微功率设备（免执照、毫瓦级）并存，法律身份不能混用。",
  "频率与功率以工信部现行规定为准，国外常用的 868 / 915 MHz 不能照搬到国内。",
] as const;

const COPY = {
  zh: {
    title: "LoRa / Meshtastic / AREDN",
    suffix: "DATA NET",
    count: "6 概念 · 4 参数 · 4 频段 · 5 要点",
    role: "网络角色",
    subtitle: "低功耗广域 LoRa、离网网状网与业余高速数据网",
    scope:
      "只做三种数据网络技术的入门与国内合规口径：核心概念、LoRa 调制参数、频段与法律身份、操作要点；不展开设备选购、固件配置、组网参数或电台申报流程。",
  },
  en: {
    title: "LoRa / Meshtastic / AREDN",
    suffix: "DATA NET",
    count: "6 concepts · 4 parameters · 4 bands · 5 notes",
    role: "Network role",
    subtitle: "Low-power wide-area LoRa, off-grid mesh networking and the amateur high-speed data network",
    scope:
      "Covers only the basics and mainland-China compliance for the three data-network technologies: core concepts, LoRa modulation parameters, bands and legal status, and key points; no equipment selection, firmware setup, networking parameters or station licensing procedures.",
  },
  es: {
    title: "LoRa / Meshtastic / AREDN",
    suffix: "RED DE DATOS",
    count: "6 conceptos · 4 parámetros · 4 bandas · 5 notas",
    role: "Función en la red",
    subtitle: "LoRa de baja potencia y largo alcance, redes en malla fuera de línea y la red de datos de alta velocidad de aficionado",
    scope:
      "Solo cubre la introducción y el criterio normativo de China continental para las tres tecnologías de red de datos: conceptos clave, parámetros de modulación de LoRa, bandas y estatus legal, y puntos operativos; sin selección de equipos, configuración de firmware, parámetros de red ni trámites de licencia de estación.",
  },
} as const;

const PANELS = [
  ".md-lor-identities-panel",
  ".md-lor-bench-panel",
  ".md-lor-bands-panel",
  ".md-lor-tips-panel",
];

async function openLora(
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
  await page.goto("/lora");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-lor-count")).toHaveText(COPY[locale].count);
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

test("现代风 LoRa 专题：页头、身份梯与身份三读由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLora(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "LoRa / Meshtastic / AREDN" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / DATA NETWORKS");
  await expect(page.locator(".md-lor-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-lor-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-lor-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-lor-scope")).not.toContainText("未登记");
  await expect(page.locator(".md-lor-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · READ",
  ]);

  // 身份梯：03 AREDN → 02 Meshtastic → 01 LoRa。
  const monitor = page.locator(".md-lor-monitor");
  await expect(monitor.locator(".md-lor-monitor-head span")).toHaveText([
    "三种数据网 / THREE DATA NETS",
    "03–01",
  ]);
  const stack = monitor.locator('.md-lor-stack[role="list"]');
  await expect(stack).toHaveAttribute("aria-label", "三种数据网技术");
  const layers = monitor.locator(".md-lor-layer");
  await expect(layers).toHaveCount(3);
  for (const [index, row] of MONITOR.entries()) {
    const layer = layers.nth(index);
    await expect(layer).toHaveAttribute("role", "listitem");
    await expect(layer).toHaveAttribute("data-tone", row.tone);
    await expect(layer.locator(".md-lor-layer-no")).toHaveText(row.no);
    await expect(layer.locator(".md-lor-layer-no")).toHaveAttribute("aria-hidden", "true");
    await expect(layer.locator(".md-lor-layer-body b")).toHaveText(row.name);
    await expect(layer.locator(".md-lor-layer-body i")).toHaveText(row.sub);
    await expect(layer.locator(".md-lor-layer-id")).toHaveText(row.id);
  }
  await expect(monitor.locator(".md-lor-monitor-note")).toHaveText(
    "三者不是同一套协议栈：LoRa 是调制，Meshtastic 是网状网，AREDN 是骨干网；能不能发射，由频段与执照决定。",
  );

  // 身份三读：LoRa → Meshtastic → AREDN，三条技术原文逐字照录。
  const identities = page.locator(".md-lor-identities-panel");
  await expect(identities.locator(".md-panel-head-title")).toHaveText("身份三读 / THREE IDENTITIES");
  await expect(identities.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(identities.locator(".md-panel-head-meta")).toHaveText("3 技术 · 6 概念去重");
  const cards = identities.locator(".md-lor-identity");
  await expect(cards).toHaveCount(IDENTITIES.length);
  for (const [index, item] of IDENTITIES.entries()) {
    const card = cards.nth(index);
    const concept = CONCEPTS[index];
    await expect(card).toHaveAttribute("data-tone", item.tone);
    await expect(card.locator(".md-lor-identity-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-lor-identity-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-lor-identity-role")).toHaveText(item.role);
    await expect(card.locator(".md-lor-identity-id")).toHaveText(item.identity);
    await expect(card.locator(".md-lor-glyph")).toHaveAttribute("data-glyph", item.glyph);
    await expect(card.locator(".md-lor-glyph-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-lor-identity-name")).toHaveText(`${concept[0]} ${item.latin}`);
    await expect(card.locator(".md-lor-identity-name i")).toHaveText(item.latin);
    await expect(card.locator(".md-lor-identity-text p")).toHaveText(concept[1]);
    await expect(card.locator(".md-lor-identity-facts span")).toHaveText([...item.facts]);
  }
  // 三个图形：chirp 曲线 33 点 / 网状 6 边 5 点 / 骨干 2 框 1 节点。
  await expect(cards.nth(0).locator(".md-lor-glyph-line")).toHaveCount(1);
  expect(
    await cards
      .nth(0)
      .locator(".md-lor-glyph-line")
      .evaluate((el) => (el.getAttribute("points") ?? "").split(" ").length),
  ).toBe(33);
  await expect(cards.nth(1).locator(".md-lor-glyph-link")).toHaveCount(6);
  await expect(cards.nth(1).locator(".md-lor-glyph-node")).toHaveCount(5);
  await expect(cards.nth(1).locator('.md-lor-glyph-node[data-hub="1"]')).toHaveCount(1);
  await expect(cards.nth(2).locator(".md-lor-glyph-box")).toHaveCount(2);
  await expect(cards.nth(2).locator(".md-lor-glyph-arc")).toHaveCount(1);
  await expect(identities.locator(".md-lor-panel-foot")).toHaveText(
    "三条技术条目与说明逐字照录原文；角色（调制 / 组网 / 骨干）与身份标签是呈现派生；三个图标只表示形态（CSS / 网状 / 骨干），不是实测图。SF / BW / CR 三条概念不在此重复，移到下一块的三个旋钮，与取值、取舍同屏。",
  );
});

test("现代风 LoRa 专题：调制台三旋钮、SF 阶梯、频段尺与要点逐字照录", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLora(page);

  // 调制台：SF / BW / CR 三旋钮 + 低速率优化通栏。
  const bench = page.locator(".md-lor-bench-panel");
  await expect(bench.locator(".md-panel-head-title")).toHaveText("调制台 / MODULATION BENCH");
  await expect(bench.locator(".md-panel-head-meta")).toHaveText("3 旋钮 + SF 阶梯 · 4 参数");
  const knobs = bench.locator(".md-lor-knob");
  await expect(knobs).toHaveCount(KNOBS.length);
  for (const [index, item] of KNOBS.entries()) {
    const knob = knobs.nth(index);
    await expect(knob).toHaveAttribute("data-key", item.key);
    await expect(knob.locator(".md-lor-knob-no")).toHaveText(`0${index + 1}`);
    await expect(knob.locator(".md-lor-knob-no")).toHaveAttribute("aria-hidden", "true");
    await expect(knob.locator(".md-lor-knob-name")).toHaveText(item.name);
    await expect(knob.locator(".md-lor-knob-name i")).toHaveText(item.key);
    await expect(knob.locator(".md-lor-knob-latin")).toHaveText(item.latin);
    await expect(knob.locator(".md-lor-knob-value span")).toHaveText("取值");
    await expect(knob.locator(".md-lor-knob-value b")).toHaveText(item.value);
    await expect(knob.locator(".md-lor-field-label")).toHaveText(["是什么", "取舍"]);
    await expect(knob.locator(".md-lor-field-value")).toHaveText([item.what, item.trade]);
  }
  await expect(page.locator(".md-lor-knob-name i").first()).toHaveCSS("margin-left", "2px");

  // SF 阶梯：2^SF 码片与相对速率每级减半，SF11 / SF12 标为低速率优化。
  const sf = bench.locator(".md-lor-sf");
  await expect(sf).toHaveAttribute("role", "img");
  await expect(sf).toHaveAttribute(
    "aria-label",
    "SF7 到 SF12 的扩频因子阶梯：每符号码片数按 2 的 SF 次方增加，符号速率每级减半；带宽为 125 kHz 时，SF11 / SF12 建议开启低速率优化",
  );
  await expect(sf.locator(".md-lor-sf-ends")).toHaveText(["SF7 · 最快", "SF12 · 最远"]);
  await expect(sf.locator(".md-lor-sf-axis")).toHaveText(
    "每符号 2^SF 个码片 · 每级约 +2.5 dB，符号速率减半。125 kHz 下金色柱表示建议开启低速率优化。",
  );
  const sfSteps = sf.locator(".md-lor-sf-step");
  await expect(sfSteps).toHaveCount(SF_STEPS.length);
  for (const [index, step] of SF_STEPS.entries()) {
    const row = sfSteps.nth(index);
    await expect(row).toHaveAttribute("data-low", step.low);
    await expect(row.locator(".md-lor-sf-chips")).toHaveText(step.chips);
    await expect(row.locator(".md-lor-sf-label")).toHaveText(step.sf);
    await expect(row.locator(".md-lor-sf-speed")).toHaveText(step.speed);
    await expect(row.locator(".md-lor-sf-bar")).toHaveAttribute("style", new RegExp(step.h.replace(/[()]/g, "\\$&")));
  }

  // BW 梯度与 CR 格子只表达方向。
  const bw = bench.locator(".md-lor-bw");
  await expect(bw).toHaveAttribute("role", "img");
  await expect(bw).toHaveAttribute(
    "aria-label",
    "带宽示意：越宽速率越高、灵敏度越低；越窄越抗噪但越慢",
  );
  await expect(bw.locator(".md-lor-bw-scale span")).toHaveText(["62.5 kHz · 窄", "500 kHz · 宽"]);
  await expect(bw.locator(".md-lor-bw-dir span")).toHaveText(["速率 ↑", "灵敏度 ↓"]);
  await expect(bw.locator(".md-lor-bw-ends b")).toHaveText(["窄端", "宽端"]);
  await expect(bw.locator(".md-lor-bw-ends span")).toHaveText([
    "窄端更抗噪、更慢",
    "宽端更高速、灵敏度更低",
  ]);
  const cr = bench.locator(".md-lor-cr");
  await expect(cr).toHaveAttribute("role", "img");
  await expect(cr).toHaveAttribute(
    "aria-label",
    "编码率示意：4/5 到 4/8，冗余比例越高，纠错能力越强、有效速率越低",
  );
  await expect(cr.locator(".md-lor-cr-head span")).toHaveText([
    "4 个数据位",
    "+ 1 → 4 个冗余位 · 示意",
  ]);
  const crRows = cr.locator(".md-lor-cr-row");
  await expect(crRows).toHaveCount(4);
  await expect(crRows.locator(".md-lor-cr-rate")).toHaveText(["4/5", "4/6", "4/7", "4/8"]);
  const cellCounts = await crRows
    .locator(".md-lor-cr-cells")
    .evaluateAll((els) => els.map((el) => el.querySelectorAll("i").length));
  expect(cellCounts).toEqual([5, 6, 7, 8]);
  const redundant = await crRows
    .locator(".md-lor-cr-cells")
    .evaluateAll((els) =>
      els.map((el) => el.querySelectorAll('i[data-redundant="1"]').length),
    );
  expect(redundant).toEqual([1, 2, 3, 4]);
  await expect(crRows.locator(".md-lor-cr-note")).toHaveText([
    "冗余少 · 快",
    "",
    "",
    "冗余多 · 抗干扰",
  ]);

  const lowrate = bench.locator(".md-lor-lowrate");
  await expect(lowrate.locator(".md-lor-lowrate-badge")).toHaveText("低速率优化");
  await expect(lowrate.locator(".md-lor-lowrate-value")).toHaveText(
    "符号时间 > 16 ms 时建议开启（125 kHz 下即 SF11 / SF12）",
  );
  await expect(lowrate.locator(".md-lor-lowrate-why")).toHaveText(
    "符号时间太长时，晶振误差会让收发失同步；开启可纠正长时间符号的漂移。",
  );
  await expect(bench.locator(".md-lor-panel-foot")).toHaveText(
    "SF 阶梯按每符号 2^SF 个码片计算，符号速率以 SF7 为基准；带宽梯度与编码率格子只表示方向；四行参数的取值与取舍逐字照录原文。",
  );

  // 频段与法律身份：嵌套 ISM 子段的频段尺 + 4 张执照卡。
  const bands = page.locator(".md-lor-bands-panel");
  await expect(bands.locator(".md-panel-head-title")).toHaveText(
    "频段与法律身份 / BAND & LICENSE",
  );
  await expect(bands.locator(".md-panel-head-meta")).toHaveText(
    "4 频段 · 需执照 1 · 免执照 2 · 境外 1",
  );
  const rail = bands.locator(".md-lor-rail");
  const railPlot = rail.locator(".md-lor-rail-row");
  await expect(railPlot).toHaveAttribute("role", "img");
  await expect(railPlot).toHaveAttribute("aria-label", /430–440 MHz 业余业务需执照/);
  await expect(railPlot).toHaveAttribute("aria-label", /433\.05–434\.79 MHz ISM 免执照微功率/);
  await expect(railPlot).toHaveAttribute("aria-label", /868 \/ 915 MHz 为中国大陆不适用的欧美频段/);
  // 图注与图例留在图形外，读屏可读。
  await expect(rail.locator('[role="img"] .md-lor-rail-caption')).toHaveCount(0);
  const segs = railPlot.locator(".md-lor-rail-seg");
  await expect(segs).toHaveCount(3);
  const segInfo = await segs.evaluateAll((els) =>
    els.map((el) => ({
      tone: el.getAttribute("data-tone"),
      span: el.getAttribute("data-span"),
      band: el.querySelector(".md-lor-rail-band")?.textContent,
      role: el.querySelector(".md-lor-rail-role")?.textContent,
    })),
  );
  expect(segInfo).toEqual([
    { tone: "gold", span: "10", band: "430–440", role: "业余 · 需执照" },
    { tone: "green", span: "18", band: "470–510", role: "LoRa 计量 · 免执照" },
    { tone: "muted", span: "8", band: "868 / 915", role: "境外 · 不适用" },
  ]);
  const inner = rail.locator(".md-lor-rail-inner");
  await expect(inner).toHaveCount(1);
  await expect(inner).toHaveAttribute("style", /left:\s*30\.5%;\s*width:\s*17\.4%/);
  await expect(rail.locator(".md-lor-rail-gap")).toHaveCount(2);
  await expect(rail.locator(".md-lor-rail-caption")).toHaveText(
    "433.05–434.79 MHz 内嵌在 430–440 MHz 业余段内 · 免执照微功率；同段并存，法律身份不能混用。",
  );
  await expect(rail.locator(".md-lor-rail-legend > span")).toHaveText([
    "需执照",
    "免执照",
    "境外 · 不适用",
    "非等比 · 仅示意位置",
  ]);
  await expect(rail.locator(".md-lor-rail-legend i")).toHaveCount(3);
  const bandCards = bands.locator(".md-lor-band");
  await expect(bandCards).toHaveCount(BANDS.length);
  for (const [index, band] of BANDS.entries()) {
    const card = bandCards.nth(index);
    await expect(card).toHaveAttribute("data-tone", band.tone);
    await expect(card.locator(".md-lor-band-no")).toHaveText(`0${index + 1}`);
    await expect(card.locator(".md-lor-band-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-lor-band-range b")).toHaveText(band.range);
    await expect(card.locator(".md-lor-band-range i")).toHaveText("MHz");
    await expect(card.locator(".md-lor-band-license")).toHaveText(band.license);
    await expect(card.locator(".md-lor-band-license")).toHaveAttribute("data-tone", band.tone);
    await expect(card.locator(".md-lor-band-identity")).toHaveText(band.identity);
    await expect(card.locator(".md-lor-band-power i")).toHaveText("功率 / 适用");
    await expect(card.locator(".md-lor-band-power")).toHaveText(`功率 / 适用${band.power}`);
    await expect(card.locator(".md-lor-band-text")).toHaveText(band.desc);
  }
  await expect(bands.locator(".md-lor-panel-foot")).toHaveText(
    "频段、法律身份、执照与功率、用途逐字照录原文；频谱尺只示意相对位置与嵌套关系，不按 430→915 等比；430–440 内的 ISM 子段按 433.05–434.79 在 430–440 中的位置等比放置。同段并存的法律身份见要点 04。",
  );

  // 要点：5 行序号 + 派生标签 + 原文。
  const tips = page.locator(".md-lor-tips-panel");
  await expect(tips.locator(".md-panel-head-title")).toHaveText("要点 / KEY POINTS");
  await expect(tips.locator(".md-panel-head-meta")).toHaveText("5 条 · 原文顺序");
  const tipRows = tips.locator(".md-lor-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  await expect(tipRows.locator(".md-lor-tip-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(tipRows.locator(".md-lor-tip-tag")).toHaveText([
    "用途",
    "边界",
    "网络角色",
    "并存",
    "时效",
  ]);
  await expect(tipRows.locator(".md-lor-tip-text")).toHaveText([...TIPS]);
  await expect(tips.locator(".md-lor-panel-foot")).toHaveText(
    "标签（用途 / 边界 / 网络角色 / 并存 / 时效）是呈现派生；5 条正文逐字照录原文，顺序不变。",
  );
});

test("现代风 LoRa 专题：页尾不追加自测与相关主题，也不新增控件", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLora(page);
  await revealAll(page);
  await expect(page.locator("main .md-related")).toHaveCount(0);
  await expect(page.locator(".md-quiz")).toHaveCount(0);
  await expect(page.locator(".md-lor-page").getByRole("button")).toHaveCount(0);
  await expect(page.locator(".md-lor-page").getByRole("link")).toHaveCount(0);
  await expect(page.locator(".md-lor-page input, .md-lor-page select, .md-lor-page textarea")).toHaveCount(0);
});

// 按文本节点检查直接渲染它的元素，避免容器字号掩盖子元素的小字。
function inspectLadderAndLabels(root: Element) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const smallCjk: string[] = [];
  const scaleSmall: string[] = [];
  let scaleLabels = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement!;
    const text = (node.textContent ?? "").trim();
    if (!text || !el.getClientRects().length) continue;
    const { fontSize } = getComputedStyle(el);
    const size = parseFloat(fontSize);
    if (el.closest(".md-lor-bw-scale")) {
      scaleLabels++;
      if (size < 12) scaleSmall.push(`${text}: ${fontSize}`);
    }
    if (/\p{Script=Han}/u.test(text) && size < 12) smallCjk.push(`${text}: ${fontSize}`);
  }
  const sfGaps = Array.from(root.querySelectorAll(".md-lor-sf-step"), (step) => {
    const chips = step.querySelector(".md-lor-sf-chips")!.getBoundingClientRect();
    const bar = step.querySelector(".md-lor-sf-bar")!.getBoundingClientRect();
    return bar.top - chips.bottom;
  });
  return { smallCjk, scaleLabels, scaleSmall, sfGaps };
}

test("现代风 LoRa 专题：字号和间距检查能识别旧版小字与柱体重叠", async ({ page }) => {
  await page.setContent(`
    <main style="font-size: 12px">
      <div class="md-lor-bw-scale">
        <span style="font-size: 10px">窄</span><span>宽</span>
        <span style="font-size: 10px">500 kHz</span><span hidden style="font-size: 10px">隐藏</span>
      </div>
      <div class="md-lor-sf-step" style="display:grid;grid-template-rows:16px 52px;align-items:end">
        <span class="md-lor-sf-chips" style="height:16px">4096</span>
        <span class="md-lor-sf-bar" style="height:58px"></span>
      </div>
    </main>`);
  expect(await page.locator("main").evaluate(inspectLadderAndLabels)).toEqual({
    smallCjk: ["窄: 10px"],
    scaleLabels: 3,
    scaleSmall: ["窄: 10px", "500 kHz: 10px"],
    sfGaps: [-6],
  });
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 LoRa 专题：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openLora(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-lor-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-lor-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-lor-sf-axis")).toContainText("125 kHz");
    await expect(page.locator(".md-lor-sf")).toHaveAccessibleName(/125 kHz.*SF11.*SF12/);
    await expect(page.locator(".md-lor-tip-tag").nth(2)).toHaveText(copy.role);
    await expect(page.locator(".md-lor-tips-panel .md-lor-panel-foot")).toContainText(copy.role);
    if (locale !== "zh") {
      // 界面语言包与知识库词典都加载后，英 / 西语界面不应残留中文原文。
      await expect(page.locator(".md-lor-page")).not.toContainText(/\p{Script=Han}/u);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const head = [".md-page-head-kicker", ".md-page-head-title-row", ".md-lede", ".md-lor-scope"]
          .map((sel) => q(sel).getBoundingClientRect());
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        const field = cs(".md-lor-field-value");
        const sf = q(".md-lor-knob[data-key='SF']");
        return {
          headGaps: head.slice(1).map((box, i) => Math.round(box.top - head[i].bottom)),
          fieldLeading: parseFloat(field.lineHeight) / parseFloat(field.fontSize),
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideAlign: cs(".md-lor-head-side").alignItems,
          headSideDir: cs(".md-lor-head-side").flexDirection,
          scopeSize: cs(".md-lor-scope").fontSize,
          monitorDisplay: cs(".md-lor-monitor").display,
          monitorWidth: Math.round(q(".md-lor-monitor").getBoundingClientRect().width),
          identitiesCols: cs(".md-lor-identities").gridTemplateColumns.split(" ").length,
          benchCols: cs(".md-lor-bench").gridTemplateColumns.split(" ").length,
          sfSpan: [getComputedStyle(sf).gridColumnStart, getComputedStyle(sf).gridColumnEnd],
          bandsCols: cs(".md-lor-bands").gridTemplateColumns.split(" ").length,
          railRowHeight: Math.round(q(".md-lor-rail-row").getBoundingClientRect().height),
          railSegWidths: Array.from(
            document.querySelectorAll(".md-lor-rail-seg"),
            (el) => Math.round(el.getBoundingClientRect().width),
          ),
          railWrap: cs(".md-lor-rail-row").flexWrap,
          tipsAreas: cs(".md-lor-tip").gridTemplateAreas,
          panelMetaVisible,
          footPadding: cs(".md-lor-panel-foot").paddingInlineStart,
          selectorCount: document.querySelectorAll(
            ".md-lor-page input, .md-lor-page select, .md-lor-page button, .md-lor-page textarea",
          ).length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.headGaps, `${tag} 眉标、标题行、副标题与范围说明的实测间距`).toEqual([4, 6, 8]);
      expect(layout.fieldLeading, `${tag} 正文行高`).toBeCloseTo(1.65, 2);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe(width < 720 ? "12px" : "13px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      expect(layout.footPadding, `${tag} 公共脚注内距`).toBe(width < 720 ? "13px" : "16px");
      const labels = await page.locator(".md-lor-page").evaluate(inspectLadderAndLabels);
      expect(labels.sfGaps, tag).toHaveLength(SF_STEPS.length);
      for (const [i, gap] of labels.sfGaps.entries()) {
        expect(gap, `${tag} ${SF_STEPS[i].sf} 柱形不得侵入码片数`).toBeGreaterThanOrEqual(0);
      }
      if (locale === "zh") {
        expect(labels.smallCjk, `${tag} 中文字号不足 12px`).toEqual([]);
      }
      expect(labels.scaleLabels, `${tag} 两端带宽刻度均计入字号检查`).toBe(2);
      expect(labels.scaleSmall, `${tag} 带宽刻度字号不足 12px`).toEqual([]);
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideAlign, tag).toBe("flex-end");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(320);
        expect(layout.identitiesCols, tag).toBe(3);
        expect(layout.benchCols, tag).toBe(3);
        expect(layout.sfSpan, tag).toEqual(["auto", "auto"]);
        expect(layout.bandsCols, tag).toBe(2);
        expect(layout.railWrap, tag).toBe("nowrap");
        expect(layout.railRowHeight, tag).toBe(54);
        expect(new Set(layout.railSegWidths).size, tag).toBe(3);
        expect(layout.tipsAreas, tag).toContain('"no tag text"');
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("flex-start");
        expect(layout.headSideDir, tag).toBe("row");
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.monitorWidth, tag).toBe(380);
        expect(layout.identitiesCols, tag).toBe(1);
        expect(layout.benchCols, tag).toBe(2);
        expect(layout.sfSpan, tag).toEqual(["1", "-1"]);
        expect(layout.bandsCols, tag).toBe(2);
        expect(layout.tipsAreas, tag).toContain('"no tag text"');
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideAlign, tag).toBe("stretch");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.identitiesCols, tag).toBe(1);
        expect(layout.benchCols, tag).toBe(1);
        expect(layout.sfSpan, tag).toEqual(["auto", "auto"]);
        expect(layout.bandsCols, tag).toBe(1);
        expect(layout.railWrap, tag).toBe("wrap");
        expect(layout.railRowHeight, tag).toBeGreaterThan(54);
        expect(new Set(layout.railSegWidths).size, tag).toBe(1);
        expect(layout.tipsAreas, tag).toContain('"no tag"');
      }
    }

    const pageText = await page.locator(".md-lor-page").innerText();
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
  test(`现代风 LoRa 专题：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openLora(page, { theme, locale });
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

test("像素风 LoRa 专题：保留旧版四个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/lora");
  await expect(page.getByRole("heading", { name: "LoRa / Meshtastic / AREDN" })).toBeVisible();
  await expect(page.locator(".md-lor-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("LORA 调制参数");
  expect(mainText).toContain("合规差异");
  expect(mainText).toContain("要点");
  expect(mainText).toContain("线性调频扩频（CSS）调制");
});
