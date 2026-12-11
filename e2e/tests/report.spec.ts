import { expect, pickOption, test, type Page } from "./fixtures";

// `/report` 学习报告：两套皮肤是两份不同的 DOM（现代风「学习总账」/ 像素风卡片列表），各跑一遍。
// `E2E_UI_STYLE` 只对 `mobile_overflow` / `i18n_layout` 生效，这里必须在用例里显式切皮肤。
type Style = "pixel" | "modern";
const STYLES: Style[] = ["pixel", "modern"];

interface Seed {
  /** 直接写进 `localStorage` 的键值（值会被 `JSON.stringify`）。 */
  [key: string]: unknown;
}

/** 以指定皮肤、预置本地数据打开 `/report`。种子只在文档加载时写入，用例内不要 reload。 */
async function openReport(
  page: Page,
  style: Style,
  seed: Seed = {},
  lang = "zh",
  /** 需要原样写入（不 `JSON.stringify`）的键，例如 `log-stats-scope` 存的是裸短串。 */
  raw: Record<string, string> = {},
) {
  await page.addInitScript(
    ([s, data, code, rawData]) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", s);
      localStorage.setItem("locale", code);
      for (const [k, v] of Object.entries(data as Seed)) {
        localStorage.setItem(k, JSON.stringify(v));
      }
      for (const [k, v] of Object.entries(rawData as Record<string, string>)) {
        localStorage.setItem(k, v);
      }
    },
    [style, seed, lang, raw] as const,
  );
  await page.goto("/report");
  const title = { zh: "学习报告", en: "Study Report", es: "Informe de estudio" }[lang];
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
}

/** 现代风读数格（按稳定钩子 `data-kpi` 定位，不依赖标签文案）。 */
const kpi = (page: Page, key: string) => page.locator(`[data-kpi="${key}"]`);

/** 一条最小通联（只填必填字段，其余走 serde 默认值）。 */
function qso(id: number, stationId: number, call: string) {
  return {
    id,
    station_id: stationId,
    date: "2026-01-01",
    time: "12:00",
    freq: "14.200",
    mode: "SSB",
    callsign: call,
    remark: "",
  };
}

/** 两个台站（操作员不同）各一条通联：统计范围有得选。 */
const TWO_STATIONS: Seed = {
  "station-book": {
    next_id: 3,
    active_id: 1,
    profiles: [
      { id: 1, label: "本台", callsign: "BG4XXX", operator: "WXP" },
      { id: 2, label: "POTA", callsign: "BG4XXX", operator: "LZ" },
    ],
  },
  logbook: { entries: [qso(1, 1, "JA1AA"), qso(2, 2, "DL1AA"), qso(3, 2, "DL2AA")] },
};

/** 只有一个台站、一个操作员：统计范围没得选。 */
const ONE_STATION: Seed = {
  "station-book": {
    next_id: 2,
    active_id: 1,
    profiles: [{ id: 1, label: "本台", callsign: "BG4XXX", operator: "WXP" }],
  },
  logbook: { entries: [qso(1, 1, "JA1AA")] },
};

/** 单台站、台站名很长（档案名是自由文本）：只读范围要换行，不能把整页撑出横向滚动。 */
const LONG_STATION: Seed = {
  "station-book": {
    next_id: 2,
    active_id: 1,
    profiles: [
      {
        id: 1,
        label: "Estación portátil del Parque Nacional Sierra de Guadarrama",
        callsign: "BG4XXX",
        operator: "WXP",
      },
    ],
  },
  logbook: { entries: [qso(1, 1, "JA1AA")] },
};

/** 40 题答对 30 题（75%）、连续打卡 3 天、2 个收藏。 */
const STUDIED: Seed = {
  "study-stats": { answered: 40, correct: 30 },
  "daily-checkin": { streak: 3 },
  bookmarks: ["A-1", "A-2"],
};

for (const style of STYLES) {
  test(`学习报告（${style}）：空数据时读数为 0，仍可导出 PNG`, async ({ page }) => {
    await openReport(page, style);
    const main = page.locator("main");

    if (style === "modern") {
      // 没有作答：正确率写 `—` 而不是 `0%`（会被读成「一题没对」），并给一句说明。
      // 只比数值格本身：整格文本里还有量条刻度的「50%」，包含判断会被它带偏。
      await expect(kpi(page, "accuracy").locator(".md-readout-row-value")).toHaveText("—");
      await expect(main.getByText("首次作答后显示正确率。")).toBeVisible();
      await expect(main.getByText(/还没有记录；完成练习/)).toBeVisible();
      await expect(kpi(page, "answered")).toContainText("0");
      await expect(kpi(page, "qsos")).toContainText("0");
    } else {
      await expect(main.getByText("累计作答").first()).toBeVisible();
    }

    // 空报告也能导出：按钮不禁用，点了真的下载 `study-report.png`。
    const button = page.getByRole("button", { name: "导出报告 PNG" });
    await expect(button).toBeEnabled();
    const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
    expect(download.suggestedFilename()).toBe("study-report.png");
  });

  test(`学习报告（${style}）：学习读数来自本地数据，正确率为答对 ÷ 作答`, async ({ page }) => {
    await openReport(page, style, STUDIED);
    const main = page.locator("main");

    if (style === "modern") {
      await expect(kpi(page, "answered")).toContainText("40");
      await expect(kpi(page, "accuracy")).toContainText("75");
      await expect(kpi(page, "streak")).toContainText("3");
      await expect(kpi(page, "bookmarks")).toContainText("2");
      // 有作答就不再显示空态说明；量条是纯图形，不进无障碍树（数值与名称由读数格的文字承担）。
      await expect(main.getByText("首次作答后显示正确率。")).toHaveCount(0);
      await expect(page.getByRole("meter")).toHaveCount(0);
      await expect(main.locator(".md-scale-meter")).toHaveAttribute("aria-hidden", "true");
    } else {
      await expect(main.getByText("75%")).toBeVisible();
    }
  });
}

test("学习报告（modern）：统计范围只改通联两项，学习读数不变；导语与签发点名当前范围", async ({
  page,
}) => {
  await openReport(page, "modern", { ...STUDIED, ...TWO_STATIONS });
  const main = page.locator("main");

  // 全部：3 条通联，导语不点名范围。
  await expect(kpi(page, "qsos")).toContainText("3");
  await expect(main.getByText(/其中通联记录与 DXCC 取自统计范围/)).toHaveCount(0);

  await pickOption(main, "统计范围", "本台");
  await expect(kpi(page, "qsos")).toContainText("1");
  await expect(main.getByText("其中通联记录与 DXCC 取自统计范围「本台」。")).toBeVisible();
  await expect(main.getByText("通联两项按当前统计范围（本台）导出。")).toBeVisible();
  // 学习读数是累计值，切范围不动它。
  await expect(kpi(page, "answered")).toContainText("40");
  await expect(kpi(page, "accuracy")).toContainText("75");

  await pickOption(main, "统计范围", "POTA");
  await expect(kpi(page, "qsos")).toContainText("2");

  await pickOption(main, "统计范围", "全部");
  await expect(kpi(page, "qsos")).toContainText("3");
  await expect(main.getByText(/其中通联记录与 DXCC 取自统计范围/)).toHaveCount(0);
  await expect(main.getByText("通联两项按当前统计范围（全部）导出。")).toBeVisible();
});

test("学习报告（modern）：只有单台站单操作员时不造下拉，只读显示当前范围", async ({ page }) => {
  await openReport(page, "modern", ONE_STATION);
  const main = page.locator("main");

  await expect(main.getByRole("combobox", { name: "统计范围" })).toHaveCount(0);
  // 没有下拉也要让人知道通联读数按什么范围算。
  await expect(main.locator(".md-report-scope-readonly")).toContainText("统计范围");
  await expect(main.locator(".md-report-scope-readonly")).toContainText("全部");
  await expect(kpi(page, "qsos")).toContainText("1");
});

test("学习报告（modern）：英文界面的单复数跟着数量走", async ({ page }) => {
  await openReport(page, "modern", { "study-stats": { answered: 1, correct: 1 } }, "en");
  // 导语里的单复数：1 question，而不是 1 questions。
  await expect(page.locator(".md-report-lead")).toContainText("1 question answered");
  await expect(page.locator(".md-report-lead")).not.toContainText("1 questions");
});

test("学习报告（modern）：长台站名不撑破窄屏页面", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // 台站名是自由文本；把范围设到这台站上，只读范围要显示完整名字。
  await openReport(page, "modern", LONG_STATION, "es", { "log-stats-scope": "s:1" });
  const readonly = page.locator(".md-report-scope-readonly");
  await expect(readonly).toContainText("Estación portátil del Parque Nacional Sierra de Guadarrama");

  // 只读范围允许换行；整页不许出现横向滚动（`mobile_overflow.spec.ts` 的种子数据是短的，抓不到这条）。
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("学习报告（modern）：窄屏 02 两项读数与首行对齐", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openReport(page, "modern", TWO_STATIONS);
  // <640 收成一列后，「DXCC 实体」是第二行：内距要与第一行一致，不能贴到面板左边缘。
  const pads = await page
    .locator(".md-report-log .md-readout-row-cell")
    .evaluateAll((cells) => cells.map((c) => getComputedStyle(c).paddingLeft));
  expect(pads).toHaveLength(2);
  expect(pads[0]).toBe(pads[1]);
});
