import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风电子 QSL（`/eqsl`，S9 确认链路台 CONFIRMATION DESK）。
 *
 * 覆盖：页头四枚派生计数标签 / 范围说明 / 四格读数 / 01 服务分诊（四行 + 角色标签 +
 * 首行洗底）/ 02 六拍链路（6 张步骤卡 + 归属标签 + 两条边界标签）/ 03 Station 填单
 * （未填全空态 + 本台信息入口；台站齐全时 5 行 + 来源列 + 复制按钮与完成态）/
 * 04 边界账本（A 5 + B 3，编号 01–08）；三语 × 多档宽度零溢出与版式断言；首帧分批
 * 挂载与占位；深 / 浅色 axe 扫描；像素风旧版冒烟。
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `EQSL_SERVICE_META` / `EQSL_SERVICES` 同序的 4 家确认服务。 */
const SERVICES = [
  {
    key: "lotw",
    no: "01",
    name: "LoTW",
    type: "ARRL 维护，数字签名日志",
    body: "DXCC 等奖状的主要确认方式，需 TQSL 证书签名上传。",
    tagZh: "奖状主通道",
    tagKey: "knowledge.eqsl-tag-lotw",
    lead: true,
  },
  {
    key: "eqsl",
    no: "02",
    name: "eQSL",
    type: "电子 QSL 卡片",
    body: "电子卡片交换，与纸质 QSL 类似。",
    tagZh: "卡片交换",
    tagKey: "knowledge.eqsl-tag-eqsl",
    lead: false,
  },
  {
    key: "qrz",
    no: "03",
    name: "QRZ Logbook",
    type: "QRZ.com 日志",
    body: "在线日志与 QSL 管理，社区广泛使用。",
    tagZh: "在线日志",
    tagKey: "knowledge.eqsl-tag-qrz",
    lead: false,
  },
  {
    key: "clublog",
    no: "04",
    name: "Club Log",
    type: "日志分析平台",
    body: "传播分析、稀有台需求匹配与 OQRS 卡片请求。",
    tagZh: "分析与 OQRS",
    tagKey: "knowledge.eqsl-tag-clublog",
    lead: false,
  },
] as const;

/** 与 core `LOTW_STEP_META` / `LOTW_UPLOAD_STEPS` 同序的 6 步上传流程。 */
const STEPS = [
  {
    key: "cert",
    no: "01",
    laneZh: "ARRL · TQSL",
    laneKey: "knowledge.eqsl-lane-cert",
    title: "申请呼号证书",
    body: "在 ARRL 的 LoTW 网站用呼号登录、申请 Callsign Certificate，收到 .tq6 邮件后导入 TQSL。证书有有效期，换呼号或到期都要重新申请。",
  },
  {
    key: "station",
    no: "02",
    laneZh: "TQSL",
    laneKey: "knowledge.eqsl-lane-station",
    title: "在 TQSL 里建立 Station Location",
    body: "填写呼号、DXCC 实体、CQ / ITU 分区与网格。这里填错不会报错，但会让 QSO 在 LoTW 判为「不匹配」—— 报给 LoTW 的分区以它为准。",
  },
  {
    key: "export",
    no: "03",
    laneZh: "本站 · 导出",
    laneKey: "knowledge.eqsl-lane-export",
    title: "从本站导出 ADIF",
    body: "通联日志页点「导出 ADIF」，得到整库的 .adi 文件。LoTW 按「呼号 + 日期 + 时间 + 波段 + 模式」匹配，所以本地时间差几分钟也会对不上，导出前值得核对一遍。",
  },
  {
    key: "sign",
    no: "04",
    laneZh: "TQSL · 本机",
    laneKey: "knowledge.eqsl-lane-sign",
    title: "用 TQSL 签名",
    body: "在 TQSL 里选 Sign and upload（或 Sign a log file）→ 选中刚导出的 .adi 与对应的 Station Location，生成签名后的 .tq8 文件。签名在你自己电脑上完成，私钥不出本机。",
  },
  {
    key: "upload",
    no: "05",
    laneZh: "TQSL · LoTW",
    laneKey: "knowledge.eqsl-lane-upload",
    title: "上传 .tq8",
    body: "TQSL 可以直接上传；也可以到 LoTW 网站的 Upload File 手动传 .tq8。上传成功后 LoTW 端记录的是「已上传」，真正的确认要等双方日志都在 LoTW 上。",
  },
  {
    key: "writeback",
    no: "06",
    laneZh: "本站 · 回写",
    laneKey: "knowledge.eqsl-lane-writeback",
    title: "把状态回写进日志",
    body: "上传成功后回到本站，点「标记已上传 LoTW」把这一批标成已上传。等 LoTW 处理完（通常几分钟到一天），在 LoTW 网站下载确认报告（ADIF），回到通联日志页点「同步 QSL」：先看差异、逐条裁决，再应用。",
  },
] as const;

const NOTES_A = [
  "本站不做代签：证书与私钥只存在你自己的电脑上，签名与上传都由 TQSL 完成。本站只负责导出待签名的 ADIF，以及把你手动回写的状态（已上传 / 已确认）合并进日志。",
  "「已上传」与「已确认」是两件事：上传只表示 LoTW 收到了你的日志，确认要等对方也上传、且两边关键字段一致。",
  "对不上的 QSO 会出现在「同步 QSL」的「本地缺失」里：多半是时间差了几分钟、波段或模式的写法不同，或者本地那条呼号抄错了。",
  "证书有有效期，到期后上传会被拒；换呼号（例如从 B 类升到 C 类）要为新呼号单独申请证书并新建 Station Location。",
  "QSL 卡片与 LoTW 是两条独立的确认渠道：同一批通联可以既寄纸卡又走 LoTW，日志里的两位标志位互不影响。",
];

const NOTES_B = [
  "电子确认通常比纸质 QSL 更快捷，是现代奖状申请的主流方式。",
  "LoTW 需要 TQSL 证书并签名上传，可复用通联日志导出的 ADIF 文件。",
  "纸质 QSL 仍有纪念意义，可通过 OQRS 或直邮 + 回邮券交换。",
];

/** 18 段并列原文：4 服务 × 3 + 6 步 × 2。 */
const ALL_STRINGS: string[] = [
  ...SERVICES.flatMap((service) => [service.name, service.type, service.body]),
  ...STEPS.flatMap((step) => [step.title, step.body]),
];

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "译键",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-eqsl-",
  "示意样本",
  "单测夹具",
  "非本机读数",
  "未填全态",
  "状态矩阵",
  "COPY ·",
];

/** Deferred 占位：`31rem` / `7rem` / `26.5rem`。 */
const PLACEHOLDERS = [496, 112, 424];

const WIDTHS = [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];
const LOCALE_WIDTHS = [1440, 1024, 900, 720, 640, 480, 390, 360, 320];

const STATION_BOOK = {
  next_id: 2,
  active_id: 1,
  profiles: [
    {
      id: 1,
      label: "",
      callsign: "BG4XXX",
      operator: "",
      gridsquare: "OM89EW",
      rig: "",
      antenna: "",
    },
  ],
};

function countText(locale: Locale): string {
  return [
    uiF(locale, "knowledge.eqsl-count-services", ["4"]),
    uiF(locale, "knowledge.eqsl-count-steps", ["6"]),
    uiF(locale, "knowledge.op-run-count-log", ["5"]),
    uiF(locale, "knowledge.eqsl-count-notes", ["8"]),
  ].join(" · ");
}

function servicesNote(locale: Locale): string {
  return uiF(locale, "knowledge.eqsl-readout-services-unit", [
    SERVICES.map((service) => service.name).join(" / "),
  ]);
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

async function openEqsl(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    station?: boolean;
    width?: number;
    height?: number;
  } = {},
) {
  const {
    locale = "zh",
    theme = "dark",
    station = false,
    width = 1440,
    height = 1000,
  } = opts;
  await page.setViewportSize({ width, height });
  await routeKnowledge(page);
  await page.addInitScript(
    ({ loc, th, book }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
      if (book) localStorage.setItem("station-book", JSON.stringify(book));
    },
    { loc: locale, th: theme, book: station ? STATION_BOOK : null },
  );
  await page.goto("/eqsl");
  await expect(page.locator(".md-eqsl-page")).toBeVisible();
  await expect(page.locator(".md-eqsl-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-eqsl-ledger")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-eqsl-head-side .md-badge")).toHaveText(
    countText(locale).split(" · "),
  );
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#md-eqsl-services",
    "#md-eqsl-steps",
    "#md-eqsl-station",
    "#md-eqsl-ledger",
  ]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.eqsl") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.eqsl-kicker"),
  );
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.eqsl-sub"));
  await expect(page.locator(".md-eqsl-scope")).toHaveText(ui(locale, "knowledge.eqsl-scope"));
  const badges = page.locator(".md-eqsl-head-side .md-badge");
  await expect(badges).toHaveCount(4);
  await expect(badges).toHaveText([
    uiF(locale, "knowledge.eqsl-count-services", ["4"]),
    uiF(locale, "knowledge.eqsl-count-steps", ["6"]),
    uiF(locale, "knowledge.op-run-count-log", ["5"]),
    uiF(locale, "knowledge.eqsl-count-notes", ["8"]),
  ]);
  await expect(badges.nth(0)).toHaveClass(/md-badge-accent/);
  await expect(badges.nth(1)).toHaveClass(/md-badge-blue/);
  await expect(badges.nth(2)).toHaveClass(/md-badge-green/);
  await expect(badges.nth(3)).toHaveClass(/md-badge-warn/);
}

async function expectReadout(page: Page, locale: Locale) {
  const cells = page.locator(".md-eqsl-readout-cell");
  await expect(cells).toHaveCount(4);
  const expected = [
    {
      kpi: "services",
      value: "04",
      label: ui(locale, "knowledge.eqsl-readout-services"),
      note: servicesNote(locale),
    },
    {
      kpi: "steps",
      value: "06",
      label: ui(locale, "knowledge.eqsl-readout-steps"),
      note: ui(locale, "knowledge.eqsl-readout-steps-unit"),
    },
    {
      kpi: "fields",
      value: "05",
      label: ui(locale, "knowledge.eqsl-readout-fields"),
      note: ui(locale, "knowledge.eqsl-readout-fields-unit"),
    },
    {
      kpi: "notes",
      value: "08",
      label: ui(locale, "knowledge.eqsl-readout-notes"),
      note: uiF(locale, "knowledge.eqsl-readout-notes-unit", ["5", "3"]),
    },
  ];
  for (const [index, cell] of expected.entries()) {
    const node = cells.nth(index);
    await expect(node).toHaveAttribute("data-kpi", cell.kpi);
    await expect(node.locator(".md-eqsl-readout-value")).toHaveText(cell.value);
    await expect(node.locator(".md-label").first()).toHaveText(cell.label);
    await expect(node.locator(".md-eqsl-readout-note")).toHaveText(cell.note);
  }
}

async function expectServicesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-eqsl-services");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.eqsl-services-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.eqsl-services-meta", ["4"]),
  );
  const rows = panel.locator(".md-eqsl-service");
  await expect(rows).toHaveCount(SERVICES.length);
  for (const [index, service] of SERVICES.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-key", service.key);
    if (service.lead) {
      await expect(row).toHaveAttribute("data-tone", "accent");
    } else {
      await expect(row).not.toHaveAttribute("data-tone", "accent");
    }
    await expect(row.locator(".md-eqsl-service-no")).toHaveText(service.no);
    await expect(row.locator(".md-eqsl-service-name")).toHaveText(body(locale, service.name));
    await expect(row.locator(".md-eqsl-service-type")).toHaveText(body(locale, service.type));
    await expect(row.locator(".md-eqsl-service-body")).toHaveText(body(locale, service.body));
    const tag = row.locator(".md-eqsl-service-head .md-badge");
    await expect(tag).toHaveText(locale === "zh" ? service.tagZh : ui(locale, service.tagKey));
    await expect(tag).toHaveClass(service.lead ? /md-badge-accent/ : /md-badge-blue/);
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.eqsl-services-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectStepsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-eqsl-steps");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.eqsl-steps-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.eqsl-steps-meta", ["06"]),
  );
  const cards = panel.locator(".md-eqsl-step");
  await expect(cards).toHaveCount(STEPS.length);
  await expect(panel.locator("h3.md-eqsl-step-title")).toHaveCount(STEPS.length);
  for (const [index, step] of STEPS.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("data-key", step.key);
    await expect(card.locator(".md-eqsl-step-no")).toHaveText(step.no);
    await expect(card.locator(".md-eqsl-step-lane")).toHaveText(
      locale === "zh" ? step.laneZh : ui(locale, step.laneKey),
    );
    await expect(card.locator(".md-eqsl-step-title")).toHaveText(body(locale, step.title));
    await expect(card.locator(".md-eqsl-step-body")).toHaveText(body(locale, step.body));
    await expect(card.locator(".md-eqsl-step-foot .md-label")).toHaveText(
      `${step.no} / 06`,
    );
    await expect(card.locator(".md-eqsl-step-bar")).toHaveAttribute("aria-hidden", "true");
  }
  const chips = panel.locator(".md-eqsl-chain-key .md-badge");
  await expect(chips).toHaveCount(2);
  await expect(chips).toHaveText([
    ui(locale, "knowledge.eqsl-chip-local"),
    ui(locale, "knowledge.eqsl-chip-uploaded"),
  ]);
  await expect(chips.nth(0)).toHaveClass(/md-badge-green/);
  await expect(chips.nth(1)).toHaveClass(/md-badge-accent/);
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.eqsl-steps-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectStationEmpty(page: Page, locale: Locale) {
  const panel = page.locator("#md-eqsl-station");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.eqsl-station-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    ui(locale, "knowledge.eqsl-station-meta"),
  );
  const empty = panel.locator(".md-eqsl-empty");
  await expect(empty).toHaveCount(1);
  await expect(empty.locator("p")).toHaveText(ui(locale, "knowledge.eqsl-empty"));
  const link = empty.getByRole("link", { name: ui(locale, "log.station-info") });
  await expect(link).toHaveAttribute("href", "/log");
  await expect(panel.locator(".md-eqsl-fields")).toHaveCount(0);
  await expect(panel.locator(".md-eqsl-field-head")).toHaveCount(0);
  await expect(panel.locator("button")).toHaveCount(0);
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
}

async function expectStationComplete(page: Page, locale: Locale) {
  const panel = page.locator("#md-eqsl-station");
  await expect(panel.locator(".md-eqsl-empty")).toHaveCount(0);
  const head = panel.locator(".md-eqsl-field-head");
  await expect(head.locator(".md-label")).toHaveText(
    ui(locale, "knowledge.eqsl-station-order"),
  );
  const copy = panel.getByRole("button", { name: ui(locale, "log.tqsl-copy") });
  await expect(copy).toBeVisible();
  const rows = panel.locator(".md-eqsl-field");
  await expect(rows).toHaveCount(5);
  const expected = [
    {
      label: ui(locale, "log.station-callsign"),
      value: "BG4XXX",
      source: ui(locale, "log.station-info"),
    },
    {
      label: ui(locale, "log.dxcc-entities"),
      value: `${body(locale, "中国")} · 318`,
      source: ui(locale, "log.tqsl-from-prefix"),
    },
    {
      label: ui(locale, "contest.cq-zone"),
      value: "24",
      source: ui(locale, "knowledge.eqsl-from-entity"),
    },
    {
      label: ui(locale, "log.tqsl-itu-zone"),
      value: "44",
      source: ui(locale, "knowledge.eqsl-from-entity"),
    },
    {
      label: ui(locale, "log.grid"),
      value: "OM89EW",
      source: ui(locale, "log.station-info"),
    },
  ];
  for (const [index, field] of expected.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-eqsl-field-label")).toHaveText(field.label);
    await expect(row.locator(".md-eqsl-field-value")).toHaveText(field.value);
    await expect(row.locator(".md-eqsl-field-source")).toHaveText(field.source);
  }
  const warn = panel.locator(".md-eqsl-field-warn");
  const parts = ui(locale, "knowledge.eqsl-my-warn").split("{}");
  await expect(warn).toContainText(parts[0] ?? "");
  await expect(warn.locator(".md-eqsl-warn-code")).toHaveText("MY_*");
  await expect(warn).toContainText(parts[1] ?? "");
  await expect(panel.locator(".md-eqsl-empty")).toHaveCount(0);
}

async function expectLedgerPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-eqsl-ledger");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.eqsl-ledger-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.eqsl-ledger-meta", ["5", "3"]),
  );
  const cols = panel.locator(".md-eqsl-ledger-col");
  await expect(cols).toHaveCount(2);
  const columns = [
    { title: ui(locale, "knowledge.eqsl-ledger-a"), count: "05", items: NOTES_A, start: 1 },
    {
      title: ui(locale, "knowledge.eqsl-ledger-b"),
      count: "03",
      items: NOTES_B,
      start: NOTES_A.length + 1,
    },
  ];
  for (const [index, column] of columns.entries()) {
    const col = cols.nth(index);
    await expect(col.locator(".md-eqsl-ledger-title .md-label")).toHaveText(column.title);
    await expect(col.locator(".md-eqsl-ledger-count")).toHaveText(column.count);
    const items = col.locator(".md-eqsl-ledger-item");
    await expect(items).toHaveCount(column.items.length);
    for (const [itemIndex, text] of column.items.entries()) {
      const item = items.nth(itemIndex);
      await expect(item.locator(".md-eqsl-ledger-no")).toHaveText(
        String(column.start + itemIndex).padStart(2, "0"),
      );
      await expect(item.locator("p")).toHaveText(body(locale, text));
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.eqsl-ledger-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectReadout(page, locale);
  await expectServicesPanel(page, locale);
  await expectStepsPanel(page, locale);
  await expectStationEmpty(page, locale);
  await expectLedgerPanel(page, locale);

  const pageLocator = page.locator(".md-eqsl-page");
  const text = await pageLocator.innerText();
  for (const phrase of ALL_STRINGS) {
    expect(text, `${locale}：原文段「${phrase}」`).toContain(body(locale, phrase));
  }
  for (const note of [...NOTES_A, ...NOTES_B]) {
    expect(text, `${locale}：说明「${note}」`).toContain(body(locale, note));
  }
  for (const leak of LEAK_PHRASES) {
    expect(text, `${locale}：不应出现设计期说明「${leak}」`).not.toContain(leak);
  }
  await expect(pageLocator.locator("button, input, select, textarea")).toHaveCount(0);
  await expect(pageLocator.locator("a")).toHaveCount(1);
  const s9Classes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".md-eqsl-page *"))
      .flatMap((el) => Array.from(el.classList))
      .filter((name) => name.startsWith("s9-")),
  );
  expect(s9Classes, "产品页不应出现设计板 s9- 类名").toEqual([]);
  await expect(page.locator(".md-eqsl-page .md-panel-head-title")).toHaveCount(4);
  await expect(page.locator(".md-eqsl-page .md-panel-foot")).toHaveCount(3);
}

test("现代风 电子 QSL：页头四枚标签、四格读数、四块面板与 18 段原文", async ({ page }) => {
  await openEqsl(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  const numbering = await page.evaluate(() => {
    const root = document.getElementById("route-content")!;
    const sections = Array.from(document.querySelectorAll(".md-eqsl-page section"));
    return {
      sig: root.dataset.sig,
      sectionBefore: sections.map((el) => getComputedStyle(el, "::before").content),
      titles: sections.map(
        (el) => el.querySelector(".md-panel-head-title")?.textContent?.trim() ?? "",
      ),
      titleBefore: sections.map(
        (el) => getComputedStyle(el.querySelector(".md-panel-head-title")!, "::before").content,
      ),
      h4Count: document.querySelectorAll(".md-eqsl-page h4").length,
    };
  });
  expect(numbering.sig, "/eqsl 走 log 签名").toBe("log");
  expect(numbering.sectionBefore, "面板区块不再叠一层章节编号").toEqual([
    "none",
    "none",
    "none",
    "none",
  ]);
  expect(
    numbering.titles.map((title) => title.slice(0, 2)),
    "四块面板自带 01–04",
  ).toEqual(["01", "02", "03", "04"]);
  expect(numbering.titleBefore, "面板标题前不再补计数").toEqual([
    "none",
    "none",
    "none",
    "none",
  ]);
  expect(numbering.h4Count, "步骤卡标题用 h3，标题层级不跳").toBe(0);
});

test("现代风 电子 QSL：台站齐全时五项按 TQSL 顺序算出，复制按钮可回写", async ({ page }) => {
  await openEqsl(page, { station: true });
  await revealPanels(page);
  await expectStationComplete(page, "zh");

  const panel = page.locator("#md-eqsl-station");
  const copy = panel.getByRole("button", { name: "复制这几项" });
  const wrapper = panel.locator(".md-eqsl-copy");
  await expect(wrapper).toHaveAttribute("data-state", "idle");
  // 无头浏览器默认拒绝剪贴板写入：显式授权，并按 TQSL 对话框顺序核对实际写入的五行文本。
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await copy.click();
  await expect(wrapper).toHaveAttribute("data-state", "done");
  await expect(page.getByRole("status")).toContainText("已复制到剪贴板");
  expect(
    await page.evaluate(() => navigator.clipboard.readText()),
    "复制文本按 TQSL 对话框顺序（呼号 → DXCC 实体 → CQ → ITU → 网格）",
  ).toBe("本台呼号: BG4XXX\nDXCC 实体: 中国 (318)\nCQ 分区: 24\nITU 分区: 44\n网格: OM89EW\n");
  // 完成态短暂停留后回到 idle。
  await expect
    .poll(async () => wrapper.getAttribute("data-state"), { timeout: 4_000 })
    .toBe("idle");

  // 1440：三段列（96px / 1fr / 120px）；390：两段列，来源列落到第二行左对齐。
  await page.setViewportSize({ width: 1440, height: 1000 });
  await settleFrames(page);
  const wide = await page.evaluate(() => {
    const row = document.querySelector(".md-eqsl-field") as HTMLElement;
    const source = document.querySelector(".md-eqsl-field-source") as HTMLElement;
    return {
      cols: getComputedStyle(row).gridTemplateColumns.split(" "),
      align: getComputedStyle(source).textAlign,
    };
  });
  expect(wide.cols).toHaveLength(3);
  expect(wide.cols[0]).toBe("96px");
  expect(wide.cols[2]).toBe("120px");
  expect(wide.align).toBe("end");

  await page.setViewportSize({ width: 390, height: 844 });
  await settleFrames(page);
  const narrow = await page.evaluate(() => {
    const row = document.querySelector(".md-eqsl-field") as HTMLElement;
    const source = document.querySelector(".md-eqsl-field-source") as HTMLElement;
    const value = document.querySelector(".md-eqsl-field-value") as HTMLElement;
    return {
      cols: getComputedStyle(row).gridTemplateColumns.split(" "),
      align: getComputedStyle(source).textAlign,
      sourceTop: source.getBoundingClientRect().top,
      valueBottom: value.getBoundingClientRect().bottom,
    };
  });
  expect(narrow.cols).toHaveLength(2);
  expect(narrow.cols[0]).toBe("78px");
  expect(narrow.align).toBe("start");
  expect(narrow.sourceTop).toBeGreaterThanOrEqual(narrow.valueBottom - 1);
});

test("现代风 电子 QSL：剪贴板写入失败时给错误 Toast 且不切完成态", async ({ page }) => {
  await page.addInitScript(() => {
    // 让 Clipboard API 稳定拒绝，验证失败路径不冒充成功（不依赖浏览器权限弹窗）。
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  await openEqsl(page, { station: true });
  await revealPanels(page);
  await expectStationComplete(page, "zh");
  const wrapper = page.locator("#md-eqsl-station .md-eqsl-copy");
  await expect(wrapper).toHaveAttribute("data-state", "idle");
  await page.getByRole("button", { name: "复制这几项" }).click();
  await expect(page.getByRole("status")).toContainText("复制失败：denied");
  await expect(wrapper).toHaveAttribute("data-state", "idle");
  await expect(page.getByRole("status")).not.toContainText("已复制到剪贴板");
});

test("现代风 电子 QSL：各档宽度版式、读数与账本重排", async ({ page }) => {
  await openEqsl(page);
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
            ".md-eqsl-head-side .md-badge",
            ".md-eqsl-scope",
            ".md-eqsl-readout-cell span",
            ".md-eqsl-service-no",
            ".md-eqsl-service-name",
            ".md-eqsl-service-type",
            ".md-eqsl-service-head .md-badge",
            ".md-eqsl-service-body",
            ".md-eqsl-step-no",
            ".md-eqsl-step-lane",
            ".md-eqsl-step-title",
            ".md-eqsl-step-body",
            ".md-eqsl-step-foot .md-label",
            ".md-eqsl-chain-key .md-badge",
            ".md-eqsl-empty p",
            ".md-eqsl-ledger-title .md-label",
            ".md-eqsl-ledger-count",
            ".md-eqsl-ledger-no",
            ".md-eqsl-ledger-item p",
            ".md-panel-head-title",
            ".md-panel-head-meta",
            ".md-panel-foot",
          ].join(", "),
        ),
      );
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-eqsl-scope, .md-eqsl-head-side, .md-eqsl-readout-cell, .md-eqsl-service, .md-eqsl-service-head, .md-eqsl-step, .md-eqsl-empty, .md-eqsl-ledger-col, .md-panel-head, .md-panel-foot",
        ),
        (el) => ({
          cls: (el as HTMLElement).className,
          overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        }),
      );
      const serviceCols = cs(".md-eqsl-service").gridTemplateColumns.split(" ");
      const station = rect("#md-eqsl-station");
      const ledger = rect("#md-eqsl-ledger");
      const ledgerColRects = Array.from(document.querySelectorAll(".md-eqsl-ledger-col"), (el) =>
        el.getBoundingClientRect(),
      );
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headRect: rect(".md-page-head").toJSON(),
        sideRect: rect(".md-eqsl-head-side").toJSON(),
        scopeBottom: rect(".md-eqsl-scope").bottom,
        sideJustify: cs(".md-eqsl-head-side").justifyContent,
        sideMaxWidth: cs(".md-eqsl-head-side").maxWidth,
        readoutCols: cols(".md-eqsl-readout"),
        serviceFirstCol: serviceCols[0],
        servicePad: cs(".md-eqsl-service").padding,
        stepsCols: cols(".md-eqsl-steps"),
        midCols: cols(".md-eqsl-mid"),
        stationLeft: station.left,
        stationBottom: station.bottom,
        ledgerLeft: ledger.left,
        ledgerTop: ledger.top,
        ledgerCols: cols(".md-eqsl-ledger"),
        ledgerColSameRow:
          Math.abs(ledgerColRects[0].top - ledgerColRects[1].top) < 2,
        bodyPad: Array.from(
          document.querySelectorAll(".md-eqsl-page .md-panel-body"),
          (el) => getComputedStyle(el).padding,
        ),
        metaPos: Array.from(
          document.querySelectorAll(".md-eqsl-page .md-panel-head-meta"),
          (el) => getComputedStyle(el).position,
        ),
        metaVisible: Array.from(
          document.querySelectorAll(".md-eqsl-page .md-panel-head-meta"),
          (el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden";
          },
        ),
        hanCount: han.length,
        minHan: han.length
          ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
          : null,
      };
    });
    const tag = `@ ${width}`;
    expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
    expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
    expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideJustify, `${tag} 右栏标签右对齐`).toBe("flex-end");
      expect(layout.sideRect.right, `${tag} 右栏标签贴页头右沿`).toBeCloseTo(
        layout.headRect.right,
        0,
      );
      expect(layout.sideRect.top, `${tag} 右栏标签在标题行内`).toBeLessThan(layout.scopeBottom);
    } else {
      expect(layout.sideJustify, `${tag} 窄屏右栏标签左对齐`).toBe("flex-start");
      expect(layout.sideMaxWidth, `${tag} 窄屏右栏不限宽`).toBe("100%");
      expect(layout.sideRect.left, `${tag} 窄屏右栏标签落页头左沿`).toBeCloseTo(
        layout.headRect.left,
        0,
      );
      expect(layout.sideRect.top, `${tag} 窄屏右栏标签落在范围说明之后`).toBeGreaterThan(
        layout.scopeBottom,
      );
    }
    expect(layout.readoutCols, `${tag} 读数格数`).toBe(
      width >= 1024 ? 4 : width >= 480 ? 2 : 1,
    );
    expect(layout.serviceFirstCol, `${tag} 服务编号列`).toBe(width < 480 ? "26px" : "34px");
    expect(layout.servicePad, `${tag} 服务行内距`).toBe(
      width < 480 ? "8px" : "12px 14px",
    );
    expect(layout.stepsCols, `${tag} 六拍列数`).toBe(
      width >= 900 ? 3 : width >= 720 ? 2 : 1,
    );
    expect(layout.midCols, `${tag} 03/04 双栏`).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.stationLeft, `${tag} 03 在左栏`).toBeLessThan(layout.ledgerLeft);
      expect(layout.ledgerTop, `${tag} 03/04 同排`).toBeLessThan(layout.stationBottom);
    } else {
      expect(layout.stationLeft, `${tag} 03/04 上下堆叠同左沿`).toBeCloseTo(
        layout.ledgerLeft,
        0,
      );
      expect(layout.ledgerTop, `${tag} 04 在 03 下方`).toBeGreaterThanOrEqual(
        layout.stationBottom - 1,
      );
    }
    expect(layout.ledgerCols, `${tag} 账本栏数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.ledgerColSameRow, `${tag} 账本 A/B 同排`).toBe(width >= 720);
    // 01 服务分诊是 flush 正文（行内距由行给唯一一份），其余三块走默认正文 14px。
    expect(layout.bodyPad, `${tag} 面板正文内距`).toEqual([
      "0px",
      "14px",
      "14px",
      "14px",
    ]);
    expect(layout.metaPos, `${tag} 面板 meta 不隐藏`).toEqual([
      "static",
      "static",
      "static",
      "static",
    ]);
    expect(layout.metaVisible, `${tag} 面板 meta 可见`).toEqual([true, true, true, true]);
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风 电子 QSL：原地切换语言时四枚标签、读数与四块面板同步更新", async ({ page }) => {
  await openEqsl(page, { width: 390, height: 844 });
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

test("现代风 电子 QSL：首帧挂页头、读数与 01，02–04 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /eqsl 观察首帧。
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
        ".md-eqsl-page .md-page-head",
        "#md-eqsl-services .md-eqsl-service",
        "#md-eqsl-steps .md-eqsl-step",
        "#md-eqsl-station .md-eqsl-empty",
        "#md-eqsl-ledger .md-eqsl-ledger-col",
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
              root.querySelectorAll<HTMLElement>(
                ".md-eqsl-page > [aria-hidden='true'], .md-eqsl-mid > [aria-hidden='true']",
              ),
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
        link.href = "/eqsl";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、读数、01 与服务端状态都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 服务分诊应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 六拍链路不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 Station 填单不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 边界账本不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#md-eqsl-steps, #md-eqsl-station, #md-eqsl-ledger"),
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
  test(`现代风 电子 QSL：${locale} 译文与各档版式`, async ({ page }) => {
    await openEqsl(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of LOCALE_WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const cs = (sel: string) => getComputedStyle(document.querySelector(sel) as HTMLElement);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-eqsl-page .md-page-head, .md-eqsl-scope, .md-eqsl-head-side, .md-eqsl-readout-cell, .md-eqsl-service, .md-eqsl-step, .md-eqsl-empty, .md-eqsl-ledger-col, .md-panel-head, .md-panel-foot",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          readoutCols: cols(".md-eqsl-readout"),
          stepsCols: cols(".md-eqsl-steps"),
          midCols: cols(".md-eqsl-mid"),
          ledgerCols: cols(".md-eqsl-ledger"),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.readoutCols, `${tag} 读数格数`).toBe(
        width >= 1024 ? 4 : width >= 480 ? 2 : 1,
      );
      expect(layout.stepsCols, `${tag} 六拍列数`).toBe(
        width >= 900 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.midCols, `${tag} 03/04 双栏`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.ledgerCols, `${tag} 账本栏数`).toBe(width >= 720 ? 2 : 1);
    }
  });
}

// 台站齐全时 03 面板的五项填单也要在三语 × 窄屏下不裁切、不溢出。
test("现代风 电子 QSL：台站齐全时三语译文与窄屏版式", async ({ page }) => {
  for (const locale of LOCALES) {
    await openEqsl(page, { locale, station: true, width: 390, height: 844 });
    await revealPanels(page);
    await expectStationComplete(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-eqsl-field-head, .md-eqsl-fields, .md-eqsl-field, .md-eqsl-field-warn, #md-eqsl-station .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
        };
      });
      const tag = `${locale} @ ${width} 台站齐全`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 字段或提示裁切`).toEqual([]);
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风 电子 QSL：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openEqsl(page, { theme, locale });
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

test("像素风 电子 QSL：保留旧版服务表、流程、Station Location 与两张要点卡", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/eqsl");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.eqsl") }),
  ).toBeVisible();
  await expect(page.locator(".md-eqsl-page")).toHaveCount(0);
  // 像素风分区标题走 CSS 大写转换，这里比对原始文本内容。
  const mainText = await page.locator("main").evaluate((el) => el.textContent ?? "");
  expect(mainText).toContain("主要服务");
  expect(mainText).toContain("LoTW 签名上传流程");
  expect(mainText).toContain("LoTW 的边界与常见坑");
  expect(mainText).toContain("说明要点");
  expect(mainText).toContain("本站不做代签");
});
