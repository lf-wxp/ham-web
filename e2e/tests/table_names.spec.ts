import type { Locator } from "@playwright/test";
import { expect, seedLog, settleFrames, stubApi, test } from "./fixtures";
import { expectScrollRegion, expectVerticalScroll } from "./scroll_region";

// 明列预期表名：按现有 region 或 [aria-label] 统计会把整个缺失的滚动区漏掉。
const shared = {
  "/portable": ["主要项目"],
  "/grid": ["网格层级"],
  "/logging-software": ["主要软件"],
  "/organizations": ["主要组织"],
  "/beginner": ["设备类型"],
};

const pixelOnly = {
  "/awards": ["主要国际奖状"],
  "/microwave": ["微波频段"],
  "/rig-reviews": ["Yaesu FT-710", "Icom IC-7300", "Xiegu G90", "Elecraft KX2", "Baofeng UV-5R"]
    .map((model) => `${model} · 指标实测`),
  "/power": ["常见电池类型"],
  "/power-supply": ["电源类型"],
  "/transceiver": ["接收机关键指标"],
  "/receiver": ["接收机关键指标"],
  "/electronics": ["常见电子元件"],
  "/filters": ["器件类型"],
  "/antenna-modeling": ["常用软件"],
  "/practical-antennas": ["天线对比"],
  "/antenna-diy": ["经典自制天线"],
  "/tools": ["滤波器设计", "路径剖面", "谐波 · 互调", "时区 · 当前时间"],
  "/modes": ["数字模式"],
  "/cw-operating": ["常用 CW 缩语"],
  "/exam-comparison": [
    "中国 · A / B / C 类操作技术能力验证",
    "美国 · FCC 业余无线电执照",
    "英国 · Ofcom 业余无线电执照",
  ],
  "/license-classes": ["A/B/C 类操作证权限"],
  "/analog-modes": ["模拟模式"],
  "/rtty": ["模式要点"],
  "/gnuradio": ["硬件选型"],
  "/sstv": ["SSTV 模式"],
  "/weather-sat": ["卫星频率表"],
  "/feedline": ["常见馈线"],
};

async function scrollRight(box: Locator) {
  await expect(box).toHaveAttribute("tabindex", "0");
  await box.scrollIntoViewIfNeeded();
  await box.focus();
  await expect(box).toBeFocused();
  const left = await box.evaluate((el) => el.scrollLeft);
  await box.press("ArrowRight");
  await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(left);
}

test.use({ viewport: { width: 390, height: 844 } });

for (const style of ["pixel", "modern"] as const) {
  test.describe(style === "modern" ? "现代风" : "像素风", () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((skin) => localStorage.setItem("ui:uiStyle", skin), style);
    });

    const pages = style === "pixel" ? { ...shared, ...pixelOnly } : shared;
    for (const [path, names] of Object.entries(pages)) {
      test(`${path}：390px 下每张宽表和横滚区同名`, async ({ page }) => {
        await page.goto(path);
        for (const name of names) {
          const table = page.getByRole("table", { name, exact: true });
          await expect(table).toBeVisible();
          const box = table.locator("..");
          expect(await expectScrollRegion(box, name), name).toBe(true);
          if (path === "/antenna-diy") {
            // 从可见标题出发，验证是真能 Tab 到表，不能只靠脚本调用 focus。
            const heading = page.getByRole("heading", { name, exact: true });
            await heading.evaluate((el) => el.setAttribute("tabindex", "-1"));
            await heading.press("Tab");
            await expect(box).toBeFocused();
            await scrollRight(box);
          }
        }
      });
    }

    test("卫星频率表：宽屏退出 Tab 序，表名保留；缩窄后可再滚动", async ({ page }) => {
      await stubApi(page, {});
      await page.goto("/satellites");
      const name = "卫星频率表";
      const table = page.getByRole("table", { name, exact: true });
      const box = table.locator("..");
      expect(await expectScrollRegion(box, name)).toBe(true);
      await page.setViewportSize({ width: 1440, height: 900 });
      await settleFrames(page);
      expect(await expectScrollRegion(box, name)).toBe(false);
      await expect(table).toHaveAccessibleName(name);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(box).toHaveRole("region");
      await scrollRight(box);
    });

    test("NEC 方向表：宽屏只需纵滚时可从模式组进入", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/nec");
      const panel = style === "modern" ? "nec-direction-panel" : "nec-direction-body";
      await page.locator(`button[aria-controls="${panel}"]`).click();
      await page.locator("#nec-direction-grid").fill("OM89");
      const name = "方向增益（对比 DXCC 实体）";
      const table = page.getByRole("table", { name, exact: true });
      await expect(table.getByRole("row").nth(1)).toContainText("dBi");
      await expectVerticalScroll(table.locator(".."), page.getByRole("radio", { name: "水平面切面" }), name);
    });

    test("分区地图：图像保留说明，外层可用方向键横滚", async ({ page }) => {
      await page.goto("/reference");
      const map = page.getByRole("img", { name: /^中国业余电台分区号地图/ });
      await expect(map).toBeVisible();
      const box = map.locator("..");
      expect(await expectScrollRegion(box, "分区号地图")).toBe(true);
      await scrollRight(box);
    });

    test("通联统计：窄屏日历可横滚，日期格仍可聚焦", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 844 });
      await seedLog(page, [{ callsign: "JA1AA", band: "20m" }]);
      await page.goto("/stats");
      const calendar = page.getByRole("region", { name: "通联日历热力图" });
      await scrollRight(calendar);
      await page.keyboard.press("Tab");
      await expect(calendar.getByRole("img").first()).toBeFocused();
      if (style === "modern") {
        const weeks = calendar.locator(".md-cal-grid > .md-cal-week");
        await expect(weeks).toHaveCount(26);
        // 仅验证可聚焦会漏掉整周被日期选择器的 24px 标题规则压扁的情况。
        const week = weeks.first();
        const cells = week.getByRole("img");
        await expect(cells).toHaveCount(7);
        await expect(week).toHaveCSS("height", "89px");
        expect(await cells.evaluateAll(items => items.map(el => el.getBoundingClientRect().height)))
          .toEqual(Array(7).fill(11));
        await scrollRight(page.getByRole("region", { name: "时段 × 波段热力图" }));
      }
    });
  });
}

test("现代风：日期选择器的星期标题仍然居中且高 24px", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.goto("/countdown");
  await page.getByRole("combobox", { name: "目标日期" }).click();
  const headers = page.locator('[data-slot="date-picker"] .md-cal-week');
  await expect(headers).toHaveCount(7);
  await expect(headers.first()).toHaveCSS("height", "24px");
  await expect(headers.first()).toHaveCSS("align-items", "center");
  await expect(headers.first()).toHaveCSS("flex-direction", "row");
});

for (const [locale, name] of [
  ["en", "Classic home-built antennas"],
  ["es", "Antenas caseras clásicas"],
] as const) {
  test(`${locale}：表格与滚动区都使用本地化的标题`, async ({ page }) => {
    await page.addInitScript((code) => localStorage.setItem("locale", code), locale);
    await page.goto("/antenna-diy");
    const table = page.getByRole("table", { name, exact: true });
    await expect(table).toBeVisible();
    expect(await expectScrollRegion(table.locator(".."), name)).toBe(true);
  });
}

test("像素风：切换语言时表名和横滚区名称同步更新，宽屏只保留表名", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  await page.goto("/antenna-diy");
  const table = page.locator('main table[data-slot="table"]');
  const box = table.locator("..");
  await expect(table).toHaveAccessibleName("经典自制天线");
  expect(await expectScrollRegion(box, "经典自制天线")).toBe(true);
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const dialog = page.getByRole("dialog");
  for (const [language, name] of [
    ["English", "Classic home-built antennas"],
    ["Español", "Antenas caseras clásicas"],
  ]) {
    await dialog.getByRole("radio", { name: language, exact: true }).click();
    // 对话框打开时背景处于 inert，先检查 DOM 属性，关闭后再查计算名称。
    await expect(table).toHaveAttribute("aria-label", name);
    await expect(box).toHaveAttribute("aria-label", name);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await settleFrames(page);
  expect(await expectScrollRegion(box)).toBe(false);
  await expect(table).toHaveAccessibleName("Antenas caseras clásicas");
});

test.describe("像素风特殊滚动区", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  });

  test("波段跨行表：平板能横滚，手机切回卡片", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/bands");
    const table = page.getByRole("table", { name: "频谱波段划分表" });
    await expect(table.locator("tbody [rowspan]").first()).toBeVisible();
    const box = table.locator("..");
    expect(await expectScrollRegion(box, "频谱波段划分表")).toBe(true);
    await scrollRight(box);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("main article h2").first()).toBeVisible();
    await expect(page.locator("main table")).toHaveCount(0);
  });

  test("NVIS：可横滚覆盖图，图像名仍独立", async ({ page }) => {
    await page.goto("/nec");
    const chart = page.getByRole("img", { name: "仰角-距离覆盖图", exact: true });
    await expect(chart).toBeVisible();
    const box = chart.locator("..");
    expect(await expectScrollRegion(box, "NVIS 仰角-距离覆盖图")).toBe(true);
    await scrollRight(box);
  });

  test("MUF：热图可横滚且不吞掉单元格按钮", async ({ page }) => {
    await stubApi(page, {});
    await page.goto("/muf");
    const box = page.getByRole("region", { name: "可靠度矩阵（可横向滚动）" });
    await scrollRight(box);
    await page.keyboard.press("Tab");
    await expect(box.getByRole("button").first()).toBeFocused();
  });
});

test("现代风复盘：分类始终为具名列表，只有溢出时停靠", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    const items = Array.from({ length: 6 }, (_, i) => ({
      id: `A-${i + 1}`, code: `LK000${i + 1}`, question: `第 ${i + 1} 题`,
      options: ["A. 甲", "B. 乙"], answer: ["A"], given: ["B"], explanation: "",
      category: `${i + 1}.1.1`,
    }));
    localStorage.setItem("exam:last-review", JSON.stringify({
      bank: "A", finished_at_ms: 1_700_000_000_000, items,
    }));
  });
  await page.goto("/exam-review");
  const chips = page.getByRole("list", { name: "分类诊断", exact: true });
  await expect(chips.getByRole("listitem")).toHaveCount(6);
  await scrollRight(chips);
  await page.setViewportSize({ width: 960, height: 844 });
  await expect(chips).toBeVisible();
  await expect(chips).not.toHaveAttribute("tabindex");
  await expect(chips).toHaveAccessibleName("分类诊断");
  expect(await chips.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
