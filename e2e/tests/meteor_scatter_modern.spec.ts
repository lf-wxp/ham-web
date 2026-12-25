import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风流星散射（`/meteor-scatter`，S9 余迹剖面台 TRAIL PROFILE）。
 *
 * 覆盖：页头派生计数（4 概念 · 6 场流星雨 · 4 条要点）与 340px 余迹剖面仪（90–105 km 剖面 +
 * 15 格 burst；窄屏收成三段尺）/ 01 四概念卡 / 02 12 月年历 + 6 行台账 / 03 四行要点 /
 * 04 44px 活动日历出口 / 30 段原文与出口说明逐字 / 三语 × 多档宽度版式与不溢出 /
 * 深浅色 axe 扫描与标题顺序；像素风保留旧版，核对三语日历范围。
 */

type Locale = "zh" | "en" | "es";

const CONCEPTS = [
  {
    no: "01",
    en: "METEOR SCATTER",
    term: "流星散射",
    text: "流星进入大气层留下的电离余迹可反射 VHF 电波，形成数秒到数十秒的短时传播窗口。",
    readLabel: "窗口",
    read: "数秒到数十秒",
  },
  {
    no: "02",
    en: "MSK144",
    term: "MSK144",
    text: "专为流星散射设计的弱信号模式，15 秒周期，可在极短余迹内完成一次交换。",
    readLabel: "周期",
    read: "15 秒",
  },
  {
    no: "03",
    en: "BANDS",
    term: "适用波段",
    text: "6m（50 MHz）与 2m（144 MHz）为主，偶见 4m；远距离需借助余迹反射。",
    readLabel: "波段",
    read: "50 / 144 MHz",
  },
  {
    no: "04",
    en: "BURST TRAIL",
    term: "突发余迹",
    text: "大流星产生的强余迹可持续十几秒，足够完成一次完整 QSO。",
    readLabel: "余迹",
    read: "十几秒",
  },
] as const;

const SHOWERS = [
  {
    code: "S1",
    month: 1,
    monthLabel: "01",
    monthEn: "JAN",
    name: "象限仪座流星雨",
    peak: "1 月初（约 1 月 3–4 日）",
    note: "年初最稳定的流星雨之一，ZHR 可达 120。",
    read: "ZHR 120",
    tone: null,
  },
  {
    code: "S2",
    month: 4,
    monthLabel: "04",
    monthEn: "APR",
    name: "天琴座流星雨",
    peak: "4 月下旬（约 4 月 22 日）",
    note: "中等流量，适合北半球 6m 试通。",
    read: "北半球 6m",
    tone: null,
  },
  {
    code: "S3",
    month: 5,
    monthLabel: "05",
    monthEn: "MAY",
    name: "宝瓶座 η 流星雨",
    peak: "5 月上旬（约 5 月 5–6 日）",
    note: "哈雷彗星相关，南半球更佳。",
    read: "南半球更佳",
    tone: null,
  },
  {
    code: "S4",
    month: 8,
    monthLabel: "08",
    monthEn: "AUG",
    name: "英仙座流星雨",
    peak: "8 月中旬（约 8 月 12–13 日）",
    note: "北半球最壮观的流星雨，流星散射黄金窗口。",
    read: "黄金窗口",
    tone: "gold",
  },
  {
    code: "S5",
    month: 10,
    monthLabel: "10",
    monthEn: "OCT",
    name: "猎户座流星雨",
    peak: "10 月下旬（约 10 月 21 日）",
    note: "哈雷彗星相关，中等流量。",
    read: "哈雷彗星",
    tone: null,
  },
  {
    code: "S6",
    month: 12,
    monthLabel: "12",
    monthEn: "DEC",
    name: "双子座流星雨",
    peak: "12 月中旬（约 12 月 13–14 日）",
    note: "全年最强流星雨之一，ZHR 可达 150。",
    read: "ZHR 150",
    tone: null,
  },
] as const;

const TIPS = [
  { no: "01", tag: "时机", text: "最佳时段在流星雨峰值前后的清晨（当地 2–6 点），此时地球迎向流星群。" },
  {
    no: "02",
    tag: "频点",
    text: "用 6m（50.260 MHz 等约定频点）配合 MSK144 序列化交换呼号与信号报告。",
  },
  { no: "03", tag: "交换", text: "余迹短暂，交换要极简：呼号 + 网格 + 报告，一次 burst 完成。" },
  {
    no: "04",
    tag: "几何",
    text: "配合路径中点上方约 95km（90–105km）的电离余迹区判断双方共同可见窗口 —— 灰线是 HF 天波的概念，不适用于流星散射。",
  },
] as const;

// 独立于词典断言 /events 的实际范围，避免把错误承诺同时当成期望值。
const EXIT_TEXT = {
  zh: "活动日历列出正在活动或未来 30 天内达到峰值的流星雨，标明峰值日期和 ZHR。",
  en: "The event calendar shows peak dates and ZHR for showers that are active now or peak in the next 30 days.",
  es: "El calendario de eventos muestra la fecha del máximo y la ZHR de las lluvias que están activas o alcanzan su máximo en los próximos 30 días.",
};

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "../..", path), "utf8"));
}

const I18N: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/knowledge.json"),
  en: readJson("data/i18n/en/knowledge.json"),
  es: readJson("data/i18n/es/knowledge.json"),
};
const COMMON: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/common.json"),
  en: readJson("data/i18n/en/common.json"),
  es: readJson("data/i18n/es/common.json"),
};
const EXAM: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/exam.json"),
  en: readJson("data/i18n/en/exam.json"),
  es: readJson("data/i18n/es/exam.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/meteor_scatter.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/meteor_scatter.json") as Record<string, string>,
};

function fill(template: string, args: string[]): string {
  let i = 0;
  return template.replace(/\{\}/g, () => args[i++] ?? "{}");
}

function pluralText(entry: unknown, count: number): string {
  if (typeof entry === "string") return entry;
  return (entry as Record<string, string>)[count === 1 ? "one" : "other"] ?? "";
}

function copy(locale: Locale) {
  const d = I18N[locale];
  const c = COMMON[locale];
  const conceptCount = (n: number) =>
    fill(pluralText(d["knowledge.mdm-concept-count"], n), [String(n)]);
  const showerCount = (n: number) =>
    fill(pluralText(d["knowledge.ms-shower-count"], n), [String(n)]);
  const tipCount = (n: number) =>
    fill(pluralText(d["knowledge.cw-tip-count"], n), [String(n)]);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [String(n)]);
  const yearMeta = (n: number) => fill(pluralText(d["knowledge.ms-year-meta"], n), [String(n)]);
  const pair = (l: string, r: string) => fill(String(c["common.pair"]), [l, r]);
  return {
    title: String(d["knowledge.meteor-scatter"]),
    subtitle: String(d["knowledge.the-main-weak-signal"]),
    kicker: String(d["knowledge.ms-kicker"]),
    suffix: String(d["knowledge.ms-title-en"]),
    headCount: [conceptCount(4), showerCount(6), tipCount(4)].join(" · "),
    scope: fill(pluralText(d["knowledge.ms-scope"], 6), ["6"]),
    instTitle: String(d["knowledge.ms-inst-title"]),
    burstHead: String(d["knowledge.ms-burst-head"]),
    burstKey: String(d["knowledge.ms-burst-key"]),
    instNote: String(d["knowledge.ms-inst-note"]),
    liteTrail: String(d["knowledge.ms-lite-trail"]),
    liteCycle: String(d["knowledge.ms-lite-cycle"]),
    liteBurst: String(d["knowledge.ms-lite-burst"]),
    conceptsTitle: String(d["knowledge.ms-concepts-title"]),
    conceptsMeta: itemCount(4),
    yearTitle: String(d["knowledge.ms-year-title"]),
    yearMeta: yearMeta(6),
    yearCaption: fill(pluralText(d["knowledge.ms-year-caption"], 6), ["6"]),
    yearHead: String(d["knowledge.ms-year-head"]),
    opsTitle: String(d["knowledge.ms-ops-title"]),
    opsMeta: itemCount(4),
    exitTitle: String(d["knowledge.ms-exit-title"]),
    exitMeta: String(d["knowledge.event-calendar"]),
    exitNote: fill(pluralText(d["knowledge.ms-exit-note"], 6), ["6"]),
    exitLink: String(d["knowledge.open-the-event-calendar"]),
    conceptMeta: itemCount(4),
    pair,
  };
}

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data = KNOWLEDGE_I18N[locale];
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

async function openMeteorScatter(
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
  await page.goto("/meteor-scatter");
  await expect(page.locator(".md-ms-page")).toBeVisible();
  await expect(page.locator("#md-ms-concepts-title")).toBeAttached();
  await expect(page.locator(".md-ms-count")).toHaveText(copy(locale).headCount);
  if (locale !== "zh") {
    await expect
      .poll(
        () =>
          page
            .locator(".md-ms-concepts .md-knowledge-concept h3")
            .first()
            .evaluate((el) => el.textContent || ""),
        { message: `${locale} 概念卡标题译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const exit = page.locator(".md-ms-exit");
  await exit.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await settleReveal(page);
  await expect(exit).toHaveCSS("opacity", "1");
  await expect(page.locator(".md-ms-ops")).toHaveCSS("opacity", "1");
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

test("现代风流星散射：页头余迹剖面与 01 四概念卡", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMeteorScatter(page);
  const c = copy("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "流星散射" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / METEOR SCATTER");
  await expect(page.locator(".md-ms-title-en")).toHaveText("METEOR SCATTER");
  await expect(page.locator(".md-ms-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-ms-count")).toHaveText("4 概念 · 6 场流星雨 · 4 条要点");
  await expect(page.locator(".md-lede")).toHaveText("6m / 2m 弱信号 DX 的主力手段");

  const scope = page.locator(".md-ms-scope");
  await expect(scope).toHaveText(c.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "原文", "静态", "派生", "逐字", "数据契约"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头余迹剖面仪：340px、90–105 km 剖面 + 15 格 burst + 注。
  const sideWidth = (await page.locator(".md-ms-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  const inst = page.locator(".md-ms-inst");
  await expect(inst.locator(".md-ms-inst-head > span")).toHaveText([c.instTitle, "90–105 km"]);
  const full = inst.locator(".md-ms-inst-full");
  await expect(full).toHaveAttribute("aria-hidden", "true");
  await expect(inst.locator(".md-ms-inst-lite")).toHaveCSS("display", "none");
  const svg = full.locator(".md-ms-trace-svg");
  const trace = await svg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    const m = (el as SVGGraphicsElement).getScreenCTM();
    return {
      preserve: el.getAttribute("preserveAspectRatio"),
      vb,
      boxW: box.width,
      boxH: box.height,
      sx: m ? Math.abs(m.a) : 0,
      sy: m ? Math.abs(m.d) : 0,
    };
  });
  expect(trace.preserve, "剖面不从 preserveAspectRatio=none 拉伸").toBeNull();
  expect(trace.vb[2], "剖面 viewBox 宽度按盒子比例展开").toBeGreaterThan(340);
  expect(trace.vb[3]).toBe(138);
  expect(trace.boxW / trace.vb[2], "剖面 viewBox 比例跟随盒子").toBeCloseTo(
    trace.boxH / trace.vb[3],
    1,
  );
  expect(trace.sx, "剖面横纵缩放一致").toBeCloseTo(trace.sy, 2);
  expect(Math.round(trace.boxH)).toBe(112);
  await expect(svg.locator(".md-ms-trace-band")).toHaveCount(1);
  await expect(svg.locator(".md-ms-trace-guide")).toHaveCount(2);
  await expect(svg.locator(".md-ms-trace-mid")).toHaveCount(1);
  await expect(svg.locator(".md-ms-trace-ground")).toHaveCount(1);
  await expect(svg.locator(".md-ms-trace-beam")).toHaveCount(2);
  await expect(svg.locator(".md-ms-trace-mast")).toHaveCount(1);
  await expect(svg.locator(".md-ms-trace-streak")).toHaveCount(1);
  await expect(svg.locator(".md-ms-trace-dot")).toHaveCount(4);
  await expect(svg.locator(".md-ms-trace-t")).toHaveCount(5);
  await expect(svg.locator(".md-ms-trace-t")).toHaveText([
    "105 km",
    "90 km",
    "95 km",
    "A",
    "B",
  ]);

  await expect(full.locator(".md-ms-burst-head > span")).toHaveText([c.burstHead, c.burstKey]);
  const cells = full.locator(".md-ms-burst-track i");
  await expect(cells).toHaveCount(15);
  expect(await cells.evaluateAll((els) => els.map((el) => el.getAttribute("data-on")))).toEqual([
    "1",
    "1",
    ...Array(13).fill("0"),
  ]);
  await expect(full.locator(".md-ms-burst-foot > span")).toHaveText(["0 s", "15 s"]);
  await expect(inst.locator(".md-ms-inst-note")).toHaveText(c.instNote);

  const lite = inst.locator(".md-ms-inst-lite");
  await expect(lite).toHaveAttribute("aria-hidden", "true");
  await expect(lite.locator("span")).toHaveCount(3);
  await expect(lite.locator("b")).toHaveText(["90–105", "15", "burst"]);
  await expect(lite.locator("i")).toHaveText([c.liteTrail, c.liteCycle, c.liteBurst]);

  // 01 四概念卡。
  const concepts = page.locator(".md-ms-concepts");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-ms-concepts-title");
  const conceptsTitle = concepts.locator(".md-panel-head-title");
  await expect(conceptsTitle).toHaveText("01 核心概念 / CONCEPTS");
  await expect(conceptsTitle).toHaveJSProperty("tagName", "H2");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("4 条");
  const cards = concepts.locator(".md-knowledge-grid > article.md-knowledge-concept");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
  await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
  await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => x.term));
  await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => x.text));
  const read = cards.locator(".md-knowledge-read");
  await expect(read.locator("span.md-mono")).toHaveText(CONCEPTS.map((x) => x.readLabel));
  await expect(read.locator("b")).toHaveText(CONCEPTS.map((x) => x.read));
  await expect(read.first()).toHaveCSS("border-top-style", "solid");
  await expect(read.locator("b").first()).toHaveCSS("font-size", "12.5px");
  await expect(read.locator("b").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(cards.first()).toHaveCSS("border-top-width", "2px");
  await expect(cards.first()).toHaveCSS("border-top-color", await tokenColor(page, "--md-accent"));

  // 四张卡各自逐字命中概念术语 / 说明 / 读法键。
  const cardTexts = await cards.allInnerTexts();
  CONCEPTS.forEach((item, index) => {
    for (const text of [item.term, item.text, item.readLabel, item.read]) {
      expect(cardTexts[index], `${item.no} 应包含 ${text}`).toContain(text);
    }
  });
});

test("现代风流星散射：02 年历与 6 行台账、03 要点与 04 出口", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMeteorScatter(page);
  await revealAll(page);
  const c = copy("zh");

  const year = page.locator(".md-ms-year");
  await expect(year).toHaveAttribute("aria-labelledby", "md-ms-year-title");
  const yearTitle = year.locator(".md-panel-head-title");
  await expect(yearTitle).toHaveText("02 流星雨年历 / SHOWER YEAR");
  await expect(yearTitle).toHaveJSProperty("tagName", "H2");
  await expect(year.locator(".md-panel-head-meta")).toHaveText("6 场 · 按峰值月份");
  const band = year.locator(".md-ms-year-band");
  await expect(band).toHaveAttribute("aria-hidden", "true");
  await expect(band.locator(".md-ms-year-mark")).toHaveCount(6);
  await expect(band.locator(".md-ms-year-mark b")).toHaveText(SHOWERS.map((s) => s.code));
  expect(
    await band.locator(".md-ms-year-mark").evaluateAll((els) =>
      els.map((el) => ({
        row: el.getAttribute("data-row"),
        tone: el.getAttribute("data-tone"),
        m: (el as HTMLElement).style.getPropertyValue("--m"),
      })),
    ),
  ).toEqual(
    SHOWERS.map((s, i) => ({
      row: i % 2 === 0 ? "0" : "1",
      tone: s.tone,
      m: String(s.month),
    })),
  );
  await expect(band.locator(".md-ms-year-axis span")).toHaveCount(12);
  await expect(band.locator(".md-ms-year-months span")).toHaveText(
    Array.from({ length: 12 }, (_, i) => String(i + 1)),
  );
  await expect(year.locator(".md-ms-year-caption")).toHaveText(c.yearCaption);
  const shHead = year.locator(".md-ms-sh-head");
  await expect(shHead).toHaveAttribute("aria-hidden", "true");
  await expect(shHead.locator("span")).toHaveText(["S", "流星雨 / 峰值时段 / 说明"]);

  const rows = year.locator(".md-ms-shower");
  await expect(rows).toHaveCount(6);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    SHOWERS.map((s) => s.tone),
  );
  await expect(year.locator(".md-ms-sh-code")).toHaveText(SHOWERS.map((s) => s.code));
  expect(
    await year.locator(".md-ms-sh-month").evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).innerText.trim().replace(/\s+/g, " ")),
    ),
  ).toEqual(SHOWERS.map((s) => `${s.monthLabel} ${s.monthEn}`));
  await expect(year.locator(".md-ms-sh-top h3")).toHaveText(SHOWERS.map((s) => s.name));
  await expect(year.locator(".md-ms-sh-key")).toHaveText(SHOWERS.map((s) => s.read));
  await expect(year.locator(".md-ms-sh-peak")).toHaveText(SHOWERS.map((s) => s.peak));
  await expect(year.locator(".md-ms-sh-note")).toHaveText(SHOWERS.map((s) => s.note));
  await expect(year.locator('.md-ms-shower[data-tone="gold"] .md-ms-sh-code')).toHaveCSS(
    "color",
    await tokenColor(page, "--md-gold-ink"),
  );
  await expect(year.locator(".md-ms-shower").first().locator(".md-ms-sh-code")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-fg-muted"),
  );

  const ops = page.locator(".md-ms-ops");
  await expect(ops).toHaveAttribute("aria-labelledby", "md-ms-ops-title");
  const opsTitle = ops.locator(".md-panel-head-title");
  await expect(opsTitle).toHaveText("03 操作要点 / OPERATING");
  await expect(opsTitle).toHaveJSProperty("tagName", "H2");
  await expect(ops.locator(".md-panel-head-meta")).toHaveText("4 条");
  await expect(ops.locator(".md-panel-body")).toHaveCSS("padding", "0px");
  const tips = ops.locator("ol.md-knowledge-ops > li.md-ms-op");
  await expect(tips).toHaveCount(4);
  await expect(tips.last()).toHaveCSS("padding-bottom", "14px");
  await expect(tips.last()).toHaveCSS("padding-left", "14px");
  await expect(tips.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
  await expect(tips.locator(".md-knowledge-op-no").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-fg-muted"),
  );
  await expect(tips.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => x.tag));
  await expect(ops.locator(".md-ms-op p")).toHaveText(TIPS.map((x) => x.text));
  await expect(ops.locator(".md-ms-op p").last()).toContainText(
    "灰线是 HF 天波的概念，不适用于流星散射",
  );

  const exit = page.locator(".md-ms-exit");
  await expect(exit).toHaveAttribute("aria-labelledby", "md-ms-exit-title");
  const exitTitle = exit.locator(".md-panel-head-title");
  await expect(exitTitle).toHaveText("04 下一批流星雨峰值 / NEXT PEAKS");
  await expect(exitTitle).toHaveJSProperty("tagName", "H2");
  await expect(exit.locator(".md-panel-head-meta")).toHaveText("活动日历");
  await expect(exit.locator(".md-ms-exit-ico")).toHaveAttribute("aria-hidden", "true");
  await expect(exit.locator(".md-ms-exit-ico svg")).toHaveAttribute("aria-hidden", "true");
  await expect(exit.locator(".md-ms-exit-text")).toHaveText(EXIT_TEXT.zh);
  await expect(exit.locator(".md-ms-exit-note")).toHaveText(
    "本页按峰值月份列出 6 场主要流星雨；活动日历按距下次峰值的天数排序。",
  );
  const link = exit.locator(".md-ms-exit-link");
  await expect(link).toHaveText("打开活动日历 →");
  await expect(link).toHaveAttribute("href", "/events");
  const linkBox = await link.boundingBox();
  expect(linkBox!.height, "出口链接点击区至少 44px").toBeGreaterThanOrEqual(44);
  await expect(exit.locator(".md-ms-exit-route b")).toHaveText("/events");
  await expect(exit.locator(".md-ms-exit-route span")).toHaveText("活动日历");
  await expect(exit).toHaveCSS("border-left-width", "3px");
  await expect(exit).toHaveCSS("border-left-color", await tokenColor(page, "--md-accent"));

  // 30 段原文：每条说明 / 峰值 / 要点都在页面里出现且只出现一次；概念术语在各自卡里。
  const pageText = await page.locator(".md-ms-page").innerText();
  for (const text of [
    ...CONCEPTS.map((x) => x.text),
    ...SHOWERS.flatMap((s) => [s.name, s.peak, s.note]),
    ...TIPS.map((x) => x.text),
    EXIT_TEXT.zh,
  ]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  // 只有一个站内出口，没有输入 / 判分 / 按钮。
  await expect(page.locator(".md-ms-page").locator("a")).toHaveCount(1);
  await expect(page.locator(".md-ms-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 设计板专用面板与设计期说明不进产品页。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "本板",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  // 4 个概念和 6 场流星雨直接隶属于各自的二级面板标题。
  await expect(page.locator(".md-ms-page h1")).toHaveCount(1);
  await expect(page.locator(".md-ms-page h2")).toHaveCount(4);
  await expect(page.locator(".md-ms-page h3")).toHaveCount(10);
  expect(
    await page
      .locator(".md-ms-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风流星散射：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMeteorScatter(page, { locale });
    const c = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-ms-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-ms-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-ms-scope")).toHaveText(c.scope);

    await expect(page.locator(".md-ms-inst-head > span")).toHaveText([c.instTitle, "90–105 km"]);
    await expect(page.locator(".md-ms-burst-head > span")).toHaveText([c.burstHead, c.burstKey]);
    await expect(page.locator(".md-ms-inst-note")).toHaveText(c.instNote);
    await expect(page.locator(".md-ms-inst-lite i")).toHaveText([c.liteTrail, c.liteCycle, c.liteBurst]);

    await expect(page.locator(".md-ms-concepts .md-panel-head-title")).toHaveText(c.conceptsTitle);
    await expect(page.locator(".md-ms-concepts .md-panel-head-meta")).toHaveText(c.conceptsMeta);
    const cards = page.locator(".md-ms-concepts .md-knowledge-concept");
    await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
    await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
    await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => tr(x.term)));
    await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => tr(x.text)));
    await expect(cards.locator(".md-knowledge-read span")).toHaveText(
      CONCEPTS.map((x) => tr(x.readLabel)),
    );
    await expect(cards.locator(".md-knowledge-read b")).toHaveText(CONCEPTS.map((x) => tr(x.read)));

    await revealAll(page);
    await expect(page.locator(".md-ms-year .md-panel-head-title")).toHaveText(c.yearTitle);
    await expect(page.locator(".md-ms-year .md-panel-head-meta")).toHaveText(c.yearMeta);
    await expect(page.locator(".md-ms-year-caption")).toHaveText(c.yearCaption);
    await expect(page.locator(".md-ms-sh-head span")).toHaveText(["S", c.yearHead]);
    await expect(page.locator(".md-ms-sh-code")).toHaveText(SHOWERS.map((s) => s.code));
    await expect(page.locator(".md-ms-sh-top h3")).toHaveText(SHOWERS.map((s) => tr(s.name)));
    await expect(page.locator(".md-ms-sh-key")).toHaveText(SHOWERS.map((s) => tr(s.read)));
    await expect(page.locator(".md-ms-sh-peak")).toHaveText(SHOWERS.map((s) => tr(s.peak)));
    await expect(page.locator(".md-ms-sh-note")).toHaveText(SHOWERS.map((s) => tr(s.note)));
    await expect(page.locator(".md-ms-year-caption")).toContainText("ZHR");
    const rates = page.locator(".md-ms-shower").filter({
      has: page.locator(".md-ms-sh-key", { hasText: "ZHR" }),
    });
    await expect(rates.locator(".md-ms-sh-key")).toHaveText(["ZHR 120", "ZHR 150"]);
    await expect(rates.locator(".md-ms-sh-note")).toHaveText([/ZHR.*120/, /ZHR.*150/]);

    await expect(page.locator(".md-ms-ops .md-panel-head-title")).toHaveText(c.opsTitle);
    await expect(page.locator(".md-ms-ops .md-panel-head-meta")).toHaveText(c.opsMeta);
    await expect(page.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
    await expect(page.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => tr(x.tag)));
    await expect(page.locator(".md-ms-op p")).toHaveText(TIPS.map((x) => tr(x.text)));

    await expect(page.locator(".md-ms-exit .md-panel-head-title")).toHaveText(c.exitTitle);
    await expect(page.locator(".md-ms-exit .md-panel-head-meta")).toHaveText(c.exitMeta);
    await expect(page.locator(".md-ms-exit-text")).toHaveText(EXIT_TEXT[locale]);
    await expect(page.locator(".md-ms-exit-note")).toHaveText(c.exitNote);
    expect(`${c.scope} ${c.exitNote}`).not.toMatch(
      /完整|辐射点|full .*timetable|radiant|calendario completo/i,
    );
    await expect(page.locator(".md-ms-exit-link")).toHaveText(c.exitLink);
    await expect(page.locator(".md-ms-exit-route span")).toHaveText(c.exitMeta);

    await expect(page.locator(".md-ms-page")).not.toContainText("{}");
    await expect(page.locator(".md-ms-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      expect(await page.locator(".md-ms-page").innerText()).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => {
          const value = cs(sel).gridTemplateColumns;
          return value === "none" ? 1 : value.split(" ").length;
        };
        const root = q(".md-ms-page");
        const svg = root.querySelector<SVGGraphicsElement>(".md-ms-trace-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const vb = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const svgCtms = svg.getScreenCTM();
        const marks = Array.from(root.querySelectorAll<HTMLElement>(".md-ms-year-mark")).map(
          (mark) => mark.querySelector("b")!.getBoundingClientRect(),
        );
        let markOverlap = 0;
        for (let i = 0; i < marks.length; i++) {
          for (let j = i + 1; j < marks.length; j++) {
            const ox = Math.min(marks[i].right, marks[j].right) - Math.max(marks[i].left, marks[j].left);
            const oy = Math.min(marks[i].bottom, marks[j].bottom) - Math.max(marks[i].top, marks[j].top);
            if (ox > 0.5 && oy > 0.5) markOverlap = Math.max(markOverlap, ox);
          }
        }
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-concept"));
        const rows = Array.from(root.querySelectorAll<HTMLElement>(".md-ms-shower"));
        const overhang = (els: HTMLElement[], inner: string) =>
          Math.max(
            0,
            ...els.flatMap((el) => {
              const style = getComputedStyle(el);
              const box = el.getBoundingClientRect();
              const innerLeft = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
              const innerRight = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
              return Array.from(el.querySelectorAll<HTMLElement>(inner)).map((node) => {
                const r = node.getBoundingClientRect();
                return Math.max(innerLeft - r.left, r.right - innerRight, 0);
              });
            }),
          );
        const chipScroll = Math.max(
          0,
          ...Array.from(root.querySelectorAll<HTMLElement>(".md-ms-sh-key"), (el) =>
            Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight - 1),
          ),
        );
        const zhLeaves = Array.from(root.querySelectorAll<HTMLElement>("*")).filter(
          (el) => el.children.length === 0 && /\p{Script=Han}/u.test(el.textContent || ""),
        );
        const head = q(".md-page-head");
        const tags = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-op-tag"));
        const lite = q(".md-ms-inst-lite");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headTrack: parseFloat(getComputedStyle(head).gridTemplateColumns),
          headSideWidth: q(".md-ms-head-side").getBoundingClientRect().width,
          fullDisplay: cs(".md-ms-inst-full").display,
          liteDisplay: cs(".md-ms-inst-lite").display,
          liteOverflow: lite.scrollHeight - lite.clientHeight,
          traceHeight: Math.round(svgBox.height),
          vbWidth: vb[2],
          vbHeight: vb[3],
          preserve: svg.getAttribute("preserveAspectRatio"),
          sx: svgCtms ? Math.abs(svgCtms.a) : 0,
          sy: svgCtms ? Math.abs(svgCtms.d) : 0,
          conceptCols: cols(".md-knowledge-grid"),
          opCols: cols(".md-ms-op"),
          tagLines: tags.map((tag) => {
            const style = getComputedStyle(tag);
            const height =
              tag.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            return Math.round(height / parseFloat(style.lineHeight));
          }),
          opLeft: Array.from(root.querySelectorAll(".md-ms-op p"), (p) =>
            p.getBoundingClientRect().left,
          ),
          opsHeight: q(".md-ms-ops").offsetHeight,
          exitHeight: q(".md-ms-exit").offsetHeight,
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
          linkHeight: q(".md-ms-exit-link").getBoundingClientRect().height,
          markOverlap,
          cardOverhang: overhang(cards, "h3, p, .md-knowledge-read > *, .md-knowledge-top > *"),
          rowOverhang: overhang(rows, ".md-ms-sh-top > *, .md-ms-sh-peak, .md-ms-sh-note, .md-ms-sh-rail > *"),
          chipScroll,
          cardTitle: cs(".md-knowledge-concept h3").fontSize,
          rowTitle: cs(".md-ms-sh-top h3").fontSize,
          panelTitleMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-title"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          panelMetaMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-meta"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          zhLeafMin: zhLeaves.length
            ? Math.min(...zhLeaves.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 99,
          hanInText: /\p{Script=Han}/u.test(root.innerText),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headTrack, 0);
      }
      if (width < 720) {
        expect(layout.fullDisplay, `${tag} 窄屏收起剖面`).toBe("none");
        expect(layout.liteDisplay, `${tag} 窄屏显示三段尺`).toBe("grid");
        expect(layout.liteOverflow, `${tag} 三段尺容纳全部译文`).toBeLessThanOrEqual(1);
      } else {
        expect(layout.fullDisplay, `${tag} 剖面可见`).not.toBe("none");
        expect(layout.liteDisplay, `${tag} 三段尺隐藏`).toBe("none");
        expect(layout.traceHeight, tag).toBe(width < 900 ? 104 : 112);
        expect(layout.vbWidth, `${tag} 剖面 viewBox 随容器展开`).toBeGreaterThan(340);
      }
      expect(layout.vbHeight, `${tag} 剖面 viewBox 高度`).toBe(138);
      expect(layout.preserve, `${tag} 不用 preserveAspectRatio=none`).toBeNull();
      if (width >= 720) {
        expect(layout.sx, `${tag} 剖面横纵缩放一致`).toBeCloseTo(layout.sy, 2);
      }
      expect(layout.conceptCols, tag).toBe(width < 900 ? 1 : 2);
      expect(layout.opCols, tag).toBe(width < 720 ? 2 : 3);
      expect(layout.tagLines, `${tag} 操作标签不拆词`).toEqual([1, 1, 1, 1]);
      expect(new Set(layout.opLeft).size, `${tag} 四行操作正文对齐`).toBe(1);
      expect(layout.opsHeight, `${tag} 要点不矮于占位`).toBeGreaterThanOrEqual(14 * layout.rem);
      expect(layout.exitHeight, `${tag} 出口不矮于占位`).toBeGreaterThanOrEqual(10 * layout.rem);
      expect(layout.linkHeight, `${tag} 出口链接高度`).toBeGreaterThanOrEqual(44);
      expect(layout.markOverlap, `${tag} 年历相邻标号不重叠`).toBeLessThanOrEqual(0.5);
      expect(layout.cardOverhang, `${tag} 概念卡内容越界`).toBeLessThanOrEqual(1);
      expect(layout.rowOverhang, `${tag} 台账行内容越界`).toBeLessThanOrEqual(1);
      expect(layout.chipScroll, `${tag} 读法键 chip 溢出`).toBeLessThanOrEqual(1);
      expect(layout.cardTitle, tag).toBe(width < 480 ? "16px" : "17px");
      expect(layout.rowTitle, tag).toBe(width < 480 ? "16px" : "17px");
      if (locale === "zh") {
        expect(layout.panelTitleMin, `${tag} 面板标题字号`).toBeGreaterThanOrEqual(12);
        expect(layout.panelMetaMin, `${tag} 面板计数字号`).toBeGreaterThanOrEqual(12);
        expect(layout.zhLeafMin, `${tag} 中文最小字号`).toBeGreaterThanOrEqual(12);
      } else {
        expect(layout.hanInText, `${tag} 不应残留中文`).toBe(false);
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
  test(`现代风流星散射：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMeteorScatter(page, { theme, locale });
    await revealAll(page);
    const exit = page.locator(".md-ms-exit");
    await expect(exit).toHaveCSS("border-left-width", "3px");
    await expect(exit).toHaveCSS("border-left-color", await tokenColor(page, "--md-accent"));
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
    // heading-order 属于最佳实践，不在上面的 WCAG 标签内。
    const outline = await new AxeBuilder({ page }).withRules(["heading-order"]).analyze();
    expect(outline.violations).toEqual([]);
    expect(outline.passes.map((rule) => rule.id)).toContain("heading-order");
  });
}

test("像素风流星散射：保留旧版表格与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/meteor-scatter");
  await expect(page.getByRole("heading", { level: 1, name: "流星散射" })).toBeVisible();
  await expect(page.locator(".md-ms-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "核心概念",
    "主要流星雨",
    "操作要点",
    "流星雨",
    "峰值时段",
    "说明",
    "象限仪座流星雨",
    EXIT_TEXT.zh,
    "打开活动日历 →",
  ]) {
    expect(mainText).toContain(text);
  }

  for (const locale of ["en", "es"] as const) {
    await page.evaluate((loc) => localStorage.setItem("locale", loc), locale);
    await page.reload();
    await expect(page.locator("main")).toContainText(copy(locale).title);
    await expect(page.locator("main")).toContainText(dict(locale)(SHOWERS[0].name));
    await expect(page.locator("main")).toContainText(EXIT_TEXT[locale]);
    await expect(page.locator(".md-ms-page")).toHaveCount(0);
  }
});
