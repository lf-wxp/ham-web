import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风 Winlink 无线邮件（`/winlink`，S9 邮件中继台 MAIL RELAY CONSOLE）。
 *
 * 覆盖：页头派生计数 / 范围说明 / 320px 邮件分发单 / 01 四段链路条 + 两张概念卡 /
 * 02 两张路线卡 + 介质条 + 三组六行调制架 / 03 ARQ 与 FEC 两张卡与示意图 /
 * 04 金色主条 + 三张操作卡；三语原地切换；三语 × 多档宽度零溢出与版式断言；
 * Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other: string };

function loadLocale(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

function loadBody(dir: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadBody(join(__dirname, "../../data/knowledge-i18n/en")),
  es: loadBody(join(__dirname, "../../data/knowledge-i18n/es")),
};

function fill(text: string, args: string[]): string {
  let index = 0;
  return text.replace(/\{\}/g, () => args[index++] ?? "{}");
}

function rawEntry(locale: Locale, key: string): Entry {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return value;
}

function ui(locale: Locale, key: string): string {
  const value = rawEntry(locale, key);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

/** `tp()` 的测试镜像：en / es 在 count = 1 时取 `one`，其余取 `other`。 */
function tpv(locale: Locale, key: string, count: number, args: string[]): string {
  const raw = rawEntry(locale, key);
  const text = typeof raw === "string" ? raw : count === 1 ? (raw.one ?? raw.other) : raw.other;
  return fill(text, args);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

interface Label {
  zh: string;
  key: string;
}

const CONCEPTS = [
  {
    key: "winlink",
    no: "C1",
    en: "SYSTEM",
    tone: "accent",
    lead: true,
    role: { zh: "系统", key: "knowledge.dsp-station-system" } as Label,
    term: "Winlink",
    text: "全球业余无线电邮件系统，通过 HF / VHF 把邮件经 RMS 网关接入互联网。",
    reads: [
      {
        label: { zh: "传输介质", key: "knowledge.wlk-read-medium" } as Label,
        value: { zh: "HF / VHF", key: "knowledge.wlk-read-value-hfvhf" } as Label,
      },
      {
        label: { zh: "出口", key: "knowledge.wlk-read-exit" } as Label,
        value: { zh: "RMS 网关", key: "knowledge.wlk-read-value-rmsgw" } as Label,
      },
      {
        label: { zh: "去向", key: "knowledge.wlk-read-dest" } as Label,
        value: { zh: "互联网", key: "knowledge.dvn-hop-internet" } as Label,
      },
    ],
    keys: [] as Label[],
  },
  {
    key: "rms",
    no: "C2",
    en: "RADIO MESSAGE SERVER",
    tone: "blue",
    lead: false,
    role: { zh: "网关", key: "knowledge.wlk-role-gateway" } as Label,
    term: "RMS 网关",
    text: "Radio Message Server，接收无线电信号并转发邮件的网关台站。",
    reads: [] as { label: Label; value: Label }[],
    keys: [
      { zh: "接收无线电信号", key: "knowledge.wlk-key-rx" },
      { zh: "转发邮件", key: "knowledge.wlk-key-forward" },
      { zh: "网关台站", key: "knowledge.wlk-key-gateway-station" },
    ] as Label[],
  },
  {
    key: "soundcard",
    no: "C3",
    en: "SOUNDCARD MODEM",
    tone: "green",
    lead: false,
    role: { zh: "软件调制", key: "knowledge.wlk-role-software" } as Label,
    term: "声卡调制",
    text: "VARA / ARDOP 等软件调制解调，把数据编码成音频经电台收发。",
    reads: [] as { label: Label; value: Label }[],
    keys: [
      { zh: "VARA / ARDOP", key: "knowledge.wlk-key-vara-ardop" },
      { zh: "编码成音频", key: "knowledge.wlk-key-encode-audio" },
      { zh: "经电台收发", key: "knowledge.wlk-key-via-radio" },
    ] as Label[],
  },
  {
    key: "pactor",
    no: "C4",
    en: "HARDWARE TNC",
    tone: "gold",
    lead: false,
    role: { zh: "硬件调制", key: "knowledge.wlk-role-hardware" } as Label,
    term: "PACTOR",
    text: "硬件 TNC 调制解调协议，HF 邮件传输能力强，但需专用设备。",
    reads: [] as { label: Label; value: Label }[],
    keys: [
      { zh: "硬件 TNC", key: "knowledge.wlk-key-hw-tnc" },
      { zh: "HF 传输能力强", key: "knowledge.wlk-key-hf-strong" },
      { zh: "需专用设备", key: "knowledge.wlk-key-dedicated" },
    ] as Label[],
  },
  {
    key: "arq",
    no: "C5",
    en: "ARQ & ADAPTIVE RATE",
    tone: "blue",
    lead: false,
    role: { zh: "重传", key: "knowledge.wlk-role-retry" } as Label,
    term: "ARQ 与自适应速率",
    text: "ARQ（自动重传请求）把数据分块发送，收方校验出错即请求重发；自适应速率会随信道质量升降速率，故弱传播时仍能连通、好传播时提速。",
    reads: [] as { label: Label; value: Label }[],
    keys: [
      { zh: "自动重传请求", key: "knowledge.wlk-key-arq-request" },
      { zh: "分块发送", key: "knowledge.wlk-key-block-send" },
      { zh: "校验出错重发", key: "knowledge.wlk-key-resend-error" },
      { zh: "随信道质量升降", key: "knowledge.wlk-key-adaptive" },
    ] as Label[],
  },
  {
    key: "fec",
    no: "C6",
    en: "FORWARD ERROR CORRECTION",
    tone: "gold",
    lead: false,
    role: { zh: "纠错", key: "knowledge.dcm-family-correct" } as Label,
    term: "FEC 前向纠错",
    text: "发送端加入冗余，收端可自行纠错而无需重传，适合单向广播；实际系统常把 ARQ 与 FEC 结合使用。",
    reads: [] as { label: Label; value: Label }[],
    keys: [
      { zh: "加入冗余", key: "knowledge.wlk-key-add-redundancy" },
      { zh: "自行纠错", key: "knowledge.wlk-key-self-fix" },
      { zh: "无需重传", key: "knowledge.wlk-key-no-resend" },
      { zh: "适合单向广播", key: "knowledge.wlk-key-one-way" },
      { zh: "ARQ 与 FEC 结合", key: "knowledge.wlk-key-with-arq" },
    ] as Label[],
  },
];


const MODES = [
  {
    key: "vara-hf",
    no: "M01",
    group: "sound",
    band: "HF",
    name: "VARA HF",
    kind: "声卡（付费注册，有试用版）",
    text: "自适应速率 ARQ，Winlink 最常用的 HF 调制。",
    keys: [
      ["自适应速率 ARQ", "knowledge.wlk-key-adaptive-arq"],
      ["最常用", "knowledge.dvn-tier-tag-t2"],
    ],
  },
  {
    key: "vara-fm",
    no: "M02",
    group: "sound",
    band: "VHF / UHF",
    name: "VARA FM",
    kind: "声卡（付费注册，有试用版）",
    text: "VHF / UHF 高速数据，约 9.6 kbps 量级。",
    keys: [
      ["高速数据", "knowledge.wlk-key-high-speed"],
      ["9.6 kbps", "knowledge.wlk-key-9kbps"],
    ],
  },
  {
    key: "ardop",
    no: "M03",
    group: "sound",
    band: "",
    name: "ARDOP",
    kind: "声卡（开源）",
    text: "开源 ARQ 调制，兼容 Winlink 与其它邮件系统。",
    keys: [
      ["开源", "knowledge.mdm-license-open"],
      ["ARQ", "knowledge.wlk-key-arq"],
      ["兼容其它邮件系统", "knowledge.wlk-key-compat-mail"],
    ],
  },
  {
    key: "pactor4",
    no: "M04",
    group: "tnc",
    band: "HF",
    name: "PACTOR 4",
    kind: "硬件 TNC（付费）",
    text: "HF 最强邮件调制：多音自适应速率 + ARQ 重传，把时域压缩做到硬件里；需 SCS 调制解调器。",
    keys: [
      ["最强邮件调制", "knowledge.wlk-key-strongest-mail"],
      ["多音自适应速率", "knowledge.wlk-key-multitone"],
      ["SCS 调制解调器", "knowledge.wlk-key-scs"],
    ],
  },
  {
    key: "pactor13",
    no: "M05",
    group: "tnc",
    band: "",
    name: "PACTOR 1–3",
    kind: "硬件 TNC（向下兼容）",
    text: "PACTOR 早期版本，被 PACTOR 4 向下兼容；部分网关仍在使用。",
    keys: [
      ["向下兼容", "knowledge.wlk-key-backwards"],
      ["部分网关仍在使用", "knowledge.wlk-key-some-gateways"],
    ],
  },
  {
    key: "packet-telnet",
    no: "M06",
    group: "local",
    band: "VHF / UHF · Telnet",
    name: "Packet / Telnet",
    kind: "声卡 / TNC / 网络",
    text: "部分本地 RMS 以 VHF/UHF 分组（Packet）或 Telnet 方式接入，用于近距离或应急。",
    keys: [
      ["近距离", "knowledge.wlk-key-short-range"],
      ["应急", "knowledge.mdm-tag-emergency"],
    ],
  },
];

const GROUPS = [
  { key: "sound", letter: "A", labelKey: "knowledge.wlk-group-sound" },
  { key: "tnc", letter: "B", labelKey: "knowledge.wlk-group-tnc" },
  { key: "local", letter: "C", labelKey: "knowledge.wlk-group-local" },
];

const TRANSPORT = [
  {
    key: "hf",
    tone: "accent",
    labelKey: "knowledge.trx-chip-hf",
    items: ["VARA HF", "PACTOR 4"],
  },
  {
    key: "vhf",
    tone: "blue",
    labelKey: "diy.band-vhf-uhf",
    items: ["VARA FM", "Packet"],
  },
  { key: "net", tone: "green", labelKey: "common.network", items: ["Telnet"] },
];

const CHAIN = [
  {
    key: "client",
    en: "CLIENT",
    tone: "accent",
    nameKey: "knowledge.wlk-chain-client",
    noteKey: "knowledge.wlk-slip-value-client",
  },
  {
    key: "radio",
    en: "RADIO + MODEM",
    tone: "blue",
    nameKey: "knowledge.wlk-chain-radio",
    noteKey: "knowledge.wlk-chain-note-radio",
  },
  {
    key: "gateway",
    en: "RMS GATEWAY",
    tone: "gold",
    nameKey: "knowledge.wlk-read-value-rmsgw",
    noteKey: "knowledge.wlk-chain-note-gateway",
  },
  {
    key: "net",
    en: "INTERNET",
    tone: "green",
    nameKey: "knowledge.dvn-hop-internet",
    noteKey: "knowledge.wlk-chain-note-net",
  },
];

const SLIP = [
  {
    key: "system",
    labelKey: "knowledge.wlk-slip-label-system",
    valueKey: "knowledge.wlk-slip-value-system",
  },
  {
    key: "gateway",
    labelKey: "knowledge.wlk-slip-label-gateway",
    valueKey: "knowledge.wlk-slip-value-gateway",
  },
  {
    key: "via",
    labelKey: "knowledge.wlk-slip-label-via",
    valueKey: "knowledge.wlk-read-value-hfvhf",
  },
  {
    key: "modem",
    labelKey: "knowledge.wlk-slip-label-modem",
    valueKey: "knowledge.wlk-slip-value-modem",
  },
  {
    key: "client",
    labelKey: "knowledge.wlk-slip-label-client",
    valueKey: "knowledge.wlk-slip-value-client",
  },
];

const TIPS = [
  {
    key: "emergency",
    no: "01",
    tagKey: "knowledge.wlk-tag-motive",
    en: "WHEN THE NET IS DOWN",
    tone: "gold",
    lead: true,
    text: "灾害时手机与互联网中断，可用 Winlink 通过 HF 远程收发邮件报平安。",
    keys: [
      ["互联网中断", "knowledge.wlk-key-disaster"],
      ["HF 远程", "knowledge.wlk-key-hf-remote"],
      ["报平安", "knowledge.wlk-key-report-safe"],
    ],
  },
  {
    key: "station",
    no: "02",
    tagKey: "knowledge.wlk-tag-gear",
    en: "WHAT IT TAKES",
    tone: "accent",
    lead: false,
    text: "Winlink 需要「电台 + 电脑声卡（或 TNC）+ Winlink Express 客户端」。",
    keys: [
      ["电台", "knowledge.dvn-hop-radio"],
      ["声卡 / TNC", "knowledge.wlk-key-soundcard-tnc"],
      ["Winlink Express", "knowledge.wlk-slip-value-client"],
    ],
  },
  {
    key: "gateway",
    no: "03",
    tagKey: "knowledge.wlk-tag-freq",
    en: "FIND A GATEWAY",
    tone: "blue",
    lead: false,
    text: "先找到能通联的 RMS 网关频率与时间表，再尝试连接。",
    keys: [
      ["RMS 网关", "knowledge.wlk-read-value-rmsgw"],
      ["频率", "contest.freq"],
      ["时间表", "knowledge.wlk-key-schedule"],
    ],
  },
  {
    key: "drill",
    no: "04",
    tagKey: "knowledge.emcomm-tag-drill",
    en: "BE READY",
    tone: "green",
    lead: false,
    text: "配合 EmComm 演练，提前注册 Winlink 账户并熟悉客户端。",
    keys: [
      ["EmComm 演练", "knowledge.wlk-key-emcomm-drill"],
      ["注册账户", "knowledge.wlk-key-register"],
      ["熟悉客户端", "knowledge.wlk-key-learn-client"],
    ],
  },
];

/** 6 概念 × 2 + 6 调制 × 3 + 4 要点 = 34 段原文。 */
const ALL_STRINGS: string[] = [
  ...CONCEPTS.flatMap((c) => [c.term, c.text]),
  ...MODES.flatMap((m) => [m.name, m.kind, m.text]),
  ...TIPS.map((t) => t.text),
];

const LEAK_PHRASES = [
  "逐字照录",
  "原文顺序",
  "取自 core",
  "数据契约",
  "族级参考",
  "版式状态",
  "STATIC",
  "SIG ·",
  "NO INPUT",
  "路由外壳",
  "TOPIC_TOPS",
  "RELATED",
  "页尾",
];

const WIDTHS = [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];
const PLACEHOLDERS = [1024, 432, 352];

function countText(locale: Locale): string {
  return [
    uiF(locale, "knowledge.mdm-concept-count", ["6"]),
    uiF(locale, "knowledge.wlk-count-modes", ["6"]),
    uiF(locale, "knowledge.cw-tip-count", ["4"]),
  ].join(" · ");
}

/** 让本地 / 发布环境都拿到同一份合并后的知识库词典（dev 产物没有它）。 */
async function routeKnowledge(page: Page) {
  await page.route("**/data/knowledge-i18n/*.json", (route) => {
    const lang = route.request().url().endsWith("/es.json") ? "es" : "en";
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(BODY[lang]),
    });
  });
}

async function openWinlink(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await routeKnowledge(page);
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/winlink");
  await expect(page.locator(".md-wlk-page")).toBeVisible();
  await expect(page.locator(".md-wlk-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-wlk-notes")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-wlk-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-wlk-system", "#md-wlk-modes", "#md-wlk-rel", "#md-wlk-notes"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(panel).toBeInViewport();
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.winlink-radio-email") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.wlk-kicker"),
  );
  await expect(page.locator(".md-wlk-title-mod")).toHaveText(
    ui(locale, "knowledge.wlk-title-mod"),
  );
  await expect(page.locator(".md-wlk-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.send-and-receive-email"),
  );

  const scope = page.locator(".md-wlk-scope");
  await expect(scope).toHaveText(
    fill(ui(locale, "knowledge.wlk-scope"), [
      ui(locale, "knowledge.wlk-scope-not"),
    ]),
  );
  await expect(scope.locator("b")).toHaveText(ui(locale, "knowledge.wlk-scope-not"));

  const slip = page.locator(".md-wlk-slip");
  await expect(slip).toHaveCount(1);
  await expect(slip).toHaveAttribute("role", "group");
  await expect(slip).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.wlk-slip-aria-prefix") +
      SLIP.map(
        (field) => `${ui(locale, field.labelKey)} ${ui(locale, field.valueKey)}`,
      ).join(" · "),
  );
  await expect(slip.locator(".md-wlk-slip-head span")).toHaveText([
    ui(locale, "knowledge.wlk-slip-head"),
    "WL·01",
  ]);
  const stamp = slip.locator(".md-wlk-stamp");
  await expect(stamp).toHaveAttribute("aria-hidden", "true");
  await expect(stamp.locator("svg")).toHaveAttribute("aria-hidden", "true");
  const fields = slip.locator(".md-wlk-slip-fields div");
  await expect(fields).toHaveCount(SLIP.length);
  for (const [index, field] of SLIP.entries()) {
    const item = fields.nth(index);
    await expect(item).toHaveAttribute("data-key", field.key);
    await expect(item.locator("dt")).toHaveText(ui(locale, field.labelKey));
    await expect(item.locator("dd")).toHaveText(ui(locale, field.valueKey));
  }
  await expect(slip.locator(".md-wlk-slip-note")).toHaveText(
    ui(locale, "knowledge.wlk-slip-note"),
  );
}

function conceptKeyLabel(locale: Locale, [zh, key]: string[]): string {
  return locale === "zh" ? zh : ui(locale, key);
}

async function expectConceptCard(card: Locator, index: number, locale: Locale) {
  const concept = CONCEPTS[index];
  await expect(card).toHaveAttribute("data-key", concept.key);
  await expect(card).toHaveAttribute("data-tone", concept.tone);
  if (concept.lead) {
    await expect(card).toHaveAttribute("data-lead", "1");
  } else {
    await expect(card).not.toHaveAttribute("data-lead", "1");
  }
  await expect(card.locator(".md-wlk-concept-no")).toHaveText(concept.no);
  await expect(card.locator(".md-wlk-concept-role")).toHaveText(
    locale === "zh" ? concept.role.zh : ui(locale, concept.role.key),
  );
  await expect(card.locator(".md-wlk-concept-en")).toHaveText(concept.en);
  await expect(card.locator("h4")).toHaveText(body(locale, concept.term));
  await expect(card.locator(".md-wlk-concept-text")).toHaveText(body(locale, concept.text));
  if (concept.reads.length > 0) {
    await expect(card.locator(".md-wlk-reads")).toHaveAttribute("role", "list");
    await expect(card.locator(".md-wlk-reads")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.wlk-reads-aria"),
    );
    const reads = card.locator(".md-wlk-read");
    await expect(reads).toHaveCount(concept.reads.length);
    for (const [i, read] of concept.reads.entries()) {
      await expect(reads.nth(i)).toHaveAttribute("role", "listitem");
      await expect(reads.nth(i).locator("i")).toHaveText(
        locale === "zh" ? read.label.zh : ui(locale, read.label.key),
      );
      await expect(reads.nth(i).locator("b")).toHaveText(
        locale === "zh" ? read.value.zh : ui(locale, read.value.key),
      );
    }
  } else {
    await expect(card.locator(".md-wlk-reads")).toHaveCount(0);
  }
  if (concept.keys.length > 0) {
    const keyrow = card.locator(".md-wlk-keyrow");
    await expect(keyrow).toHaveAttribute("role", "list");
    await expect(keyrow).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.wlk-keys-aria", [body(locale, concept.term)]),
    );
    const chips = keyrow.locator(".md-wlk-key");
    await expect(chips).toHaveCount(concept.keys.length);
    for (const [i, key] of concept.keys.entries()) {
      await expect(chips.nth(i)).toHaveText(locale === "zh" ? key.zh : ui(locale, key.key));
    }
  } else {
    await expect(card.locator(".md-wlk-keyrow")).toHaveCount(0);
  }
}

async function expectSystemPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-wlk-system");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.wlk-system-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "common.pair"), [
      uiF(locale, "knowledge.mdm-concept-count", ["2"]),
      tpv(locale, "knowledge.wlk-count-chain", 4, ["4"]),
    ]),
  );

  const wrap = panel.locator(".md-wlk-chain-wrap");
  await expect(wrap.locator(".md-wlk-chain-head span")).toHaveText([
    ui(locale, "knowledge.wlk-chain-head"),
    ui(locale, "knowledge.wlk-chain-seq"),
  ]);
  const chain = panel.locator(".md-wlk-chain");
  await expect(chain).toHaveAttribute("role", "list");
  const chainAria = fill(
    ui(locale, "knowledge.wlk-chain-aria"),
    CHAIN.map(
      (node) =>
        `${ui(locale, node.nameKey)} ${ui(locale, node.noteKey)}`,
    ),
  );
  await expect(chain).toHaveAttribute("aria-label", chainAria);
  const nodes = chain.locator(".md-wlk-node");
  await expect(nodes).toHaveCount(CHAIN.length);
  for (const [index, node] of CHAIN.entries()) {
    const item = nodes.nth(index);
    await expect(item).toHaveAttribute("role", "listitem");
    await expect(item).toHaveAttribute("data-key", node.key);
    await expect(item).toHaveAttribute("data-tone", node.tone);
    await expect(item.locator(".md-wlk-node-no")).toHaveText(
      String(index + 1).padStart(2, "0"),
    );
    await expect(item.locator(".md-wlk-node-dot")).toHaveAttribute("aria-hidden", "true");
    await expect(item.locator(".md-wlk-node-key")).toHaveText(node.en);
    await expect(item.locator("b")).toHaveText(ui(locale, node.nameKey));
    await expect(item.locator(".md-wlk-node-note")).toHaveText(ui(locale, node.noteKey));
  }
  await expect(chain.locator(".md-wlk-chain-arrow")).toHaveCount(CHAIN.length - 1);

  const cards = panel.locator(".md-wlk-concept");
  await expect(cards).toHaveCount(2);
  await expectConceptCard(cards.nth(0), 0, locale);
  await expectConceptCard(cards.nth(1), 1, locale);
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.wlk-system-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectModesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-wlk-modes");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.wlk-modes-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "log.labels-qsos-pages"), [
      uiF(locale, "knowledge.mdm-concept-count", ["2"]),
      uiF(locale, "knowledge.wlk-count-modes", ["6"]),
      uiF(locale, "common.group-count", ["3"]),
    ]),
  );

  const intro = panel.locator(".md-wlk-modem-intro .md-wlk-concept");
  await expect(intro).toHaveCount(2);
  await expectConceptCard(intro.nth(0), 2, locale);
  await expectConceptCard(intro.nth(1), 3, locale);

  const transport = panel.locator(".md-wlk-transport");
  await expect(transport).toHaveAttribute("role", "group");
  await expect(transport).toHaveAttribute("aria-labelledby", "md-wlk-transport-title");
  await expect(transport.locator("#md-wlk-transport-title")).toHaveText(
    ui(locale, "knowledge.wlk-transport-head"),
  );
  await expect(transport.locator(".md-wlk-tport-head span").nth(1)).toHaveText(
    ui(locale, "knowledge.wlk-transport-aside"),
  );
  const tports = transport.locator(".md-wlk-tport");
  await expect(tports).toHaveCount(TRANSPORT.length);
  for (const [index, item] of TRANSPORT.entries()) {
    const card = tports.nth(index);
    await expect(card).toHaveAttribute("data-key", item.key);
    await expect(card).toHaveAttribute("data-tone", item.tone);
    await expect(card.locator(".md-wlk-tport-label")).toHaveText(ui(locale, item.labelKey));
    await expect(card.locator("p")).toHaveText(item.items.join(" · "));
  }
  await expect(transport.locator(".md-wlk-tport-note")).toHaveText(
    ui(locale, "knowledge.wlk-transport-note"),
  );

  const groups = panel.locator(".md-wlk-mode-group");
  await expect(groups).toHaveCount(GROUPS.length);
  for (const [groupIndex, group] of GROUPS.entries()) {
    const node = groups.nth(groupIndex);
    await expect(node).toHaveAttribute("data-group", group.key);
    await expect(node.locator(".md-wlk-mode-group-label")).toHaveText(
      `${group.letter} ${ui(locale, group.labelKey)}`,
    );
    const rows = MODES.filter((m) => m.group === group.key);
    await expect(node.locator(".md-wlk-mode-group-note")).toHaveText(
      tpv(locale, "knowledge.dm-kind-count", rows.length, [String(rows.length)]),
    );
    const items = node.locator(".md-wlk-mode");
    await expect(items).toHaveCount(rows.length);
    for (const [rowIndex, row] of rows.entries()) {
      const card = items.nth(rowIndex);
      await expect(card).toHaveAttribute("data-key", row.key);
      await expect(card).toHaveAttribute("data-group", row.group);
      await expect(card.locator(".md-wlk-mode-no")).toHaveText(row.no);
      await expect(card.locator("h4")).toHaveText(row.name);
      const band = card.locator(".md-wlk-mode-band");
      if (row.band) {
        await expect(band).toHaveText(row.band);
        await expect(band).not.toHaveAttribute("data-empty", "1");
      } else {
        await expect(band).toHaveText(ui(locale, "knowledge.wlk-band-empty"));
        await expect(band).toHaveAttribute("data-empty", "1");
      }
      await expect(card.locator(".md-wlk-mode-type")).toHaveText(body(locale, row.kind));
      await expect(card.locator(".md-wlk-mode-text")).toHaveText(body(locale, row.text));
      const chips = card.locator(".md-wlk-keyrow .md-wlk-key");
      await expect(chips).toHaveCount(row.keys.length);
      for (const [i, pair] of row.keys.entries()) {
        await expect(chips.nth(i)).toHaveText(conceptKeyLabel(locale, pair));
      }
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.wlk-modes-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectReliabilityPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-wlk-rel");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.wlk-rel-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "common.pair"), [
      uiF(locale, "knowledge.mdm-concept-count", ["2"]),
      "ARQ / FEC",
    ]),
  );
  await expect(panel.locator(".md-wlk-lead")).toHaveText(
    ui(locale, "knowledge.wlk-rel-lead"),
  );

  const cards = panel.locator(".md-wlk-rel-card");
  await expect(cards).toHaveCount(2);
  for (const [cardIndex, conceptIndex] of [
    [0, 4],
    [1, 5],
  ] as const) {
    const card = cards.nth(cardIndex);
    const concept = CONCEPTS[conceptIndex];
    await expect(card).toHaveAttribute("data-key", concept.key);
    await expect(card).toHaveAttribute("data-tone", concept.tone);
    await expect(card.locator(".md-wlk-rel-no")).toHaveText(concept.no);
    await expect(card.locator(".md-wlk-rel-role")).toHaveText(
      locale === "zh" ? concept.role.zh : ui(locale, concept.role.key),
    );
    await expect(card.locator(".md-wlk-rel-en")).toHaveText(concept.en);
    await expect(card.locator("h4")).toHaveText(body(locale, concept.term));
    await expect(card.locator(".md-wlk-rel-text")).toHaveText(body(locale, concept.text));
    const chips = card.locator(".md-wlk-keyrow .md-wlk-key");
    await expect(chips).toHaveCount(concept.keys.length);
    for (const [i, key] of concept.keys.entries()) {
      await expect(chips.nth(i)).toHaveText(locale === "zh" ? key.zh : ui(locale, key.key));
    }

    const diagram = card.locator(".md-wlk-diagram");
    await expect(diagram).toHaveCount(1);
    await expect(diagram).toHaveAttribute("role", "img");
    const blocks = diagram.locator(".md-wlk-blk");
    await expect(blocks).toHaveCount(4);
    if (cardIndex === 0) {
      await expect(diagram).toHaveAttribute("data-kind", "arq");
      await expect(diagram).toHaveAttribute(
        "aria-label",
        ui(locale, "knowledge.wlk-arq-aria"),
      );
      await expect(blocks).toHaveText(["DATA", "DATA", "ERR", "DATA"]);
      await expect(diagram.locator(".md-wlk-blk[data-err='1']")).toHaveText("ERR");
      await expect(diagram.locator(".md-wlk-loop span")).toHaveText(
        ui(locale, "knowledge.wlk-arq-loop"),
      );
      await expect(diagram.locator(".md-wlk-rate span")).toHaveText([
        ui(locale, "knowledge.wlk-arq-rate-low"),
        ui(locale, "knowledge.wlk-arq-rate-high"),
      ]);
      await expect(diagram.locator(".md-wlk-rate-track")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      await expect(diagram.locator(".md-wlk-diagram-note")).toHaveText(
        ui(locale, "knowledge.wlk-arq-note"),
      );
    } else {
      await expect(diagram).toHaveAttribute("data-kind", "fec");
      await expect(diagram).toHaveAttribute(
        "aria-label",
        ui(locale, "knowledge.wlk-fec-aria"),
      );
      await expect(blocks.nth(0)).toHaveText("DATA");
      await expect(blocks.nth(1)).toHaveText(ui(locale, "knowledge.dcm-tip-tag-redundancy"));
      await expect(blocks.nth(2)).toHaveText("ERR");
      await expect(blocks.nth(3)).toHaveText(ui(locale, "knowledge.dcm-family-correct"));
      await expect(diagram.locator(".md-wlk-blk[data-dup='1']")).toHaveCount(1);
      await expect(diagram.locator(".md-wlk-blk[data-fix='1']")).toHaveCount(1);
      await expect(diagram.locator(".md-wlk-loop")).toHaveAttribute("data-fix", "1");
      await expect(diagram.locator(".md-wlk-loop span")).toHaveText(
        ui(locale, "knowledge.wlk-fec-loop"),
      );
      await expect(diagram.locator(".md-wlk-mini")).toHaveText([
        ui(locale, "knowledge.wlk-fec-tag-broadcast"),
        ui(locale, "knowledge.wlk-key-with-arq"),
      ]);
      await expect(diagram.locator(".md-wlk-diagram-note")).toHaveText(
        ui(locale, "knowledge.wlk-fec-note"),
      );
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.wlk-rel-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectFieldNote(card: Locator, index: number, locale: Locale) {
  const tip = TIPS[index];
  await expect(card).toHaveAttribute("data-key", tip.key);
  await expect(card).toHaveAttribute("data-tone", tip.tone);
  if (tip.lead) {
    await expect(card).toHaveAttribute("data-lead", "1");
  } else {
    await expect(card).not.toHaveAttribute("data-lead", "1");
  }
  await expect(card.locator(".md-wlk-note-no")).toHaveText(tip.no);
  const tag = ui(locale, tip.tagKey);
  await expect(card.locator(".md-wlk-note-tag")).toHaveText(tag);
  await expect(card.locator(".md-wlk-note-en")).toHaveText(tip.en);
  await expect(card.locator("p")).toHaveText(body(locale, tip.text));
  const chips = card.locator(".md-wlk-keyrow .md-wlk-key");
  await expect(chips).toHaveCount(tip.keys.length);
  for (const [i, pair] of tip.keys.entries()) {
    await expect(chips.nth(i)).toHaveText(conceptKeyLabel(locale, pair));
  }
}

async function expectNotesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-wlk-notes");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.wlk-notes-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    tpv(locale, "knowledge.cw-tip-count", 4, ["4"]),
  );
  const lead = panel.locator(".md-wlk-note-lead .md-wlk-note");
  await expect(lead).toHaveCount(1);
  await expectFieldNote(lead, 0, locale);
  const rest = panel.locator(".md-wlk-note-grid .md-wlk-note");
  await expect(rest).toHaveCount(3);
  for (const offset of [0, 1, 2] as const) {
    await expectFieldNote(rest.nth(offset), offset + 1, locale);
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.wlk-notes-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectSystemPanel(page, locale);
  await expectModesPanel(page, locale);
  await expectReliabilityPanel(page, locale);
  await expectNotesPanel(page, locale);

  const pageLocator = page.locator(".md-wlk-page");
  const text = (await pageLocator.innerText()).replace(/\s+/g, " ");
  for (const phrase of ALL_STRINGS) {
    const expected = body(locale, phrase).replace(/\s+/g, " ");
    expect(text, `${locale}：原文段「${phrase}」`).toContain(expected);
  }
  for (const leak of LEAK_PHRASES) {
    expect(text, `${locale}：不应出现设计期说明「${leak}」`).not.toContain(leak);
  }
  await expect(pageLocator.locator("button, input, select, textarea")).toHaveCount(0);
  const s9Classes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".md-wlk-page *"))
      .flatMap((el) => Array.from(el.classList))
      .filter((name) => name.startsWith("s9-")),
  );
  expect(s9Classes, "产品页不应出现设计板 s9- 类名").toEqual([]);
  await expect(page.locator(".md-wlk-page .md-panel-head-title")).toHaveCount(4);
  await expect(page.locator(".md-wlk-page .md-panel-foot")).toHaveCount(4);
}

test("现代风 Winlink 无线邮件：页头分发单、四块面板与 34 段原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWinlink(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  const before = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-wlk-page .md-panel-head-title"),
      (el) => getComputedStyle(el, "::before").content,
    ),
  );
  expect(before, "read 签名不在带编号的面板标题前再加计数").toEqual([
    "none",
    "none",
    "none",
    "none",
  ]);
});

test("现代风 Winlink 无线邮件：各档宽度版式、链路与调制架重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWinlink(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const leaves = Array.from(
        document.querySelectorAll(
          [
            ".md-wlk-count span",
            ".md-wlk-title-mod",
            ".md-wlk-scope",
            ".md-wlk-slip-head span",
            ".md-wlk-slip-fields dt",
            ".md-wlk-slip-fields dd",
            ".md-wlk-slip-note",
            ".md-wlk-chain-head span",
            ".md-wlk-node-key",
            ".md-wlk-node b",
            ".md-wlk-node-note",
            ".md-wlk-concept-role",
            ".md-wlk-concept-en",
            ".md-wlk-concept h4",
            ".md-wlk-concept-text",
            ".md-wlk-read i",
            ".md-wlk-read b",
            ".md-wlk-key",
            ".md-wlk-tport-head span",
            ".md-wlk-tport-label",
            ".md-wlk-tport p",
            ".md-wlk-mode-group-label",
            ".md-wlk-mode-group-note",
            ".md-wlk-mode-id h4",
            ".md-wlk-mode-band",
            ".md-wlk-mode-type",
            ".md-wlk-mode-text",
            ".md-wlk-lead",
            ".md-wlk-diagram-note",
            ".md-wlk-blk",
            ".md-wlk-loop span",
            ".md-wlk-mini",
            ".md-wlk-note-tag",
            ".md-wlk-note-en",
            ".md-wlk-note p",
            ".md-panel-head-title",
            ".md-panel-head-meta",
            ".md-panel-foot",
          ].join(", "),
        ),
      );
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-wlk-scope, .md-wlk-slip, .md-wlk-slip-fields div, .md-wlk-chain-wrap, .md-wlk-node, .md-wlk-concept, .md-wlk-reads, .md-wlk-key, .md-wlk-transport, .md-wlk-tport, .md-wlk-mode-group, .md-wlk-mode, .md-wlk-rel-card, .md-wlk-diagram, .md-wlk-note, .md-panel-head",
        ),
        (el) => ({
          cls: (el as HTMLElement).className,
          overflow: Math.max((el as HTMLElement).scrollWidth - (el as HTMLElement).clientWidth),
        }),
      );
      const side = q(".md-wlk-head-side");
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        titleModSize: cs(".md-wlk-title-mod").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        sideShown: getComputedStyle(side).display !== "none",
        sideW: rect(".md-wlk-head-side").width,
        sideTop: rect(".md-wlk-head-side").top,
        scopeBottom: rect(".md-wlk-scope").bottom,
        slipFieldsCols: cols(".md-wlk-slip-fields"),
        slipBodyCols: cols(".md-wlk-slip-body"),
        stageDisplay: getComputedStyle(q(".md-wlk-stamp")).display,
        stageW: rect(".md-wlk-slip").width,
        chainDisplay: cs(".md-wlk-chain").display,
        chainCols: cs(".md-wlk-chain").gridTemplateColumns.split(" ").length,
        sysCols: cols(".md-wlk-sys-grid"),
        introCols: cols(".md-wlk-modem-intro"),
        tportCols: cols(".md-wlk-tport-grid"),
        relCols: cols(".md-wlk-rel-grid"),
        noteCols: cols(".md-wlk-note-grid"),
        modeCols: cols(".md-wlk-mode"),
        modeDir: cs(".md-wlk-mode").gridTemplateAreas,
        blocksCols: cols(".md-wlk-blocks"),
        rateWrap: cs(".md-wlk-rate").flexWrap,
        bodyPad: Array.from(
          document.querySelectorAll(".md-wlk-page .md-panel-body"),
          (el) => getComputedStyle(el).padding,
        ),
        flushPanels: Array.from(
          document.querySelectorAll(".md-wlk-page .md-panel-body[data-flush='true']"),
          (el) => el.closest(".md-panel")?.id ?? "",
        ),
        footBorder: Array.from(
          document.querySelectorAll(".md-wlk-page .md-panel-foot"),
          (el) => getComputedStyle(el).borderTopWidth,
        ),
        leadPad: cs(".md-wlk-lead").padding,
        leadBorder: cs(".md-wlk-lead").borderBottomWidth,
        metaPos: cs(".md-wlk-page .md-panel-head-meta").position,
        metaVisible: Array.from(
          document.querySelectorAll(".md-wlk-page .md-panel-head-meta"),
          (el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden";
          },
        ),
        hanCount: han.length,
        minHan: han.length
          ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
          : null,
        leadNoteSize: cs(".md-wlk-note[data-lead='1'] p").fontSize,
        bodyNoteSize: cs(".md-wlk-note:not([data-lead='1']) p").fontSize,
      };
    });
    const tag = `@ ${width}`;
    expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
    expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
    expect(layout.titleModSize, `${tag} 等宽后缀字号`).toBe("12px");
    expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideShown, `${tag} 分发单显示`).toBe(true);
      expect(layout.sideW, `${tag} 分发单 320px`).toBeCloseTo(320, 0);
      expect(layout.slipFieldsCols, `${tag} 字段两列`).toBe(2);
    } else if (width >= 720) {
      expect(layout.sideShown, `${tag} 平板分发单显示`).toBe(true);
      expect(layout.sideW, `${tag} 分发单铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.sideTop, `${tag} 分发单落在范围说明之后`).toBeGreaterThan(
        layout.scopeBottom,
      );
      expect(layout.sideTop - layout.scopeBottom, `${tag} 分发单上间距 12px`).toBeCloseTo(12, 0);
      expect(layout.slipFieldsCols, `${tag} 字段三列`).toBe(3);
    } else {
      expect(layout.sideShown, `${tag} 分发单显示`).toBe(true);
      expect(layout.sideW, `${tag} 分发单铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.slipFieldsCols, `${tag} 字段两列`).toBe(2);
    }
    expect(layout.slipBodyCols, `${tag} 分发单邮票列`).toBe(width < 360 ? 1 : 2);
    expect(layout.stageDisplay, `${tag} 邮票可见性`).toBe(width < 360 ? "none" : "flex");
    expect(layout.chainDisplay, `${tag} 链路排列`).toBe(width >= 900 ? "flex" : "grid");
    if (width < 900) {
      expect(layout.chainCols, `${tag} 链路 2×2`).toBe(2);
    }
    expect(layout.sysCols, `${tag} 概念网格列数`).toBe(width >= 900 ? 2 : 1);
    expect(layout.introCols, `${tag} 路线卡列数`).toBe(width >= 900 ? 2 : 1);
    expect(layout.tportCols, `${tag} 介质条列数`).toBe(width >= 900 ? 3 : 1);
    expect(layout.relCols, `${tag} 可靠性卡列数`).toBe(width >= 900 ? 2 : 1);
    expect(layout.noteCols, `${tag} 要点卡列数`).toBe(width >= 900 ? 3 : 1);
    expect(layout.modeCols, `${tag} 调制行列数`).toBe(
      width >= 1024 ? 4 : width >= 900 ? 3 : width >= 720 ? 2 : 1,
    );
    if (width >= 1024) {
      expect(layout.modeDir, `${tag} 调制行四格`).toBe("none");
    } else if (width >= 900) {
      expect(layout.modeDir, `${tag} 调制行三列两行`).toBe('"id type keys" "id text keys"');
    } else if (width >= 720) {
      expect(layout.modeDir, `${tag} 调制行两列三行`).toBe(
        '"id type" "text text" "keys keys"',
      );
    } else {
      expect(layout.modeDir, `${tag} 调制行单列`).toBe('"id" "type" "text" "keys"');
    }
    expect(layout.blocksCols, `${tag} 四格图列数`).toBe(width < 360 ? 2 : 4);
    expect(layout.rateWrap, `${tag} 速率尺换行`).toBe(width < 480 ? "wrap" : "nowrap");
    expect(layout.bodyPad, `${tag} 四块面板正文内距`).toEqual([
      "14px",
      "14px",
      "14px",
      "14px",
    ]);
    expect(layout.flushPanels, `${tag} flush 面板`).toEqual([]);
    expect(layout.footBorder, `${tag} 四块脚注上沿分隔线`).toEqual([
      "1px",
      "1px",
      "1px",
      "1px",
    ]);
    expect(layout.leadPad, `${tag} 导语内距`).toBe("0px 0px 12px");
    expect(layout.leadBorder, `${tag} 导语下沿分隔线`).toBe("1px");
    expect(layout.metaPos, `${tag} 面板 meta 不隐藏`).toBe("static");
    expect(layout.metaVisible, `${tag} 面板 meta 可见`).toEqual([true, true, true, true]);
    expect(layout.leadNoteSize, `${tag} 主条正文字号`).toBe("15px");
    expect(layout.bodyNoteSize, `${tag} 要点正文字号`).toBe("12.5px");
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风 Winlink 无线邮件：原地切换语言时分发单、面板与 34 段原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWinlink(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(page, locale);
  }
});

test("现代风 Winlink 无线邮件：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    await page.goto("/countdown");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-wlk-page .md-page-head",
        "#md-wlk-system .md-wlk-node",
        "#md-wlk-modes .md-wlk-mode",
        "#md-wlk-rel .md-wlk-rel-card",
        "#md-wlk-notes .md-wlk-note-lead",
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
              root.querySelectorAll<HTMLElement>(".md-wlk-page > [aria-hidden='true']"),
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
        link.href = "/winlink";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 系统与网关应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 调制方式不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 可靠性与速率不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 应急用法与要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-wlk-notes")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#md-wlk-modes, #md-wlk-rel, #md-wlk-notes"),
          (panel) => Math.round(panel.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块延迟面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 2} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(placeholder);
      }
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风 Winlink 无线邮件：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openWinlink(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-wlk-page .md-page-head, .md-wlk-scope, .md-wlk-slip, .md-wlk-chain-wrap, .md-wlk-node, .md-wlk-concept, .md-wlk-transport, .md-wlk-tport, .md-wlk-mode-group, .md-wlk-mode, .md-wlk-rel-card, .md-wlk-diagram, .md-wlk-note, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          sysCols: cols(".md-wlk-sys-grid"),
          tportCols: cols(".md-wlk-tport-grid"),
          relCols: cols(".md-wlk-rel-grid"),
          noteCols: cols(".md-wlk-note-grid"),
          sideDisplay: cs(".md-wlk-head-side").display,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.sysCols, `${tag} 概念网格列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.tportCols, `${tag} 介质条列数`).toBe(width >= 900 ? 3 : 1);
      expect(layout.relCols, `${tag} 可靠性卡列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.noteCols, `${tag} 要点卡列数`).toBe(width >= 900 ? 3 : 1);
      expect(layout.sideDisplay, `${tag} 分发单显隐`).toBe("flex");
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
  test(`现代风 Winlink 无线邮件：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openWinlink(page, { theme, locale });
    await revealPanels(page);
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

test("像素风 Winlink 无线邮件：保留旧版三张卡片（核心概念 + 常用调制方式 + 应急用法与要点）", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/winlink");
  await expect(
    page.getByRole("heading", { name: ui("zh", "knowledge.winlink-radio-email") }),
  ).toBeVisible();
  await expect(page.locator(".md-wlk-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("常用调制方式");
  expect(mainText).toContain("应急用法与要点");
  expect(mainText).toContain("全球业余无线电邮件系统，通过 HF / VHF 把邮件经 RMS 网关接入互联网。");
  expect(mainText).toContain("配合 EmComm 演练，提前注册 Winlink 账户并熟悉客户端。");
});
