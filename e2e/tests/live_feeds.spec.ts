import { expect, seedLog, stubApi, test } from "./fixtures";

/**
 * 依赖 `/api/*` 实时数据的页面：接口全部打桩成固定数据，断言页面对数据的**处理**
 * （筛选、补全、格式化、降级），而不是上游此刻有什么。
 */

const SPOTS = [
  { spotter: "DL1AA", freq_khz: 14025, dx: "JA1ABC", country: "", comment: "CW 599", time: "1230Z" },
  { spotter: "W1AW", freq_khz: 7074, dx: "VK2XX", country: "Australia", comment: "FT8 -10", time: "1231Z" },
  { spotter: "G4ABC", freq_khz: 21200, dx: "PY2AA", country: "Brazil", comment: "SSB 59", time: "1232Z" },
];

test("DX 热点：按波段 / 模式筛选、对照日志标出需要的实体、点呼号记入日志", async ({ page }) => {
  // 日志里已经在 20m 联过日本：JA1ABC 应标「已联」，其余两个是新实体。
  await seedLog(page, [{ callsign: "JA1XYZ", band: "20m", freq: "14.074" }]);
  await stubApi(page, { "/api/spots": SPOTS });
  await page.goto("/dx-spots");

  // 呼号按钮的可访问名 = 呼号 + 国家（如「JA1ABC 日本」）。
  const rows = page.getByRole("button", { name: /^(JA1ABC|VK2XX|PY2AA) / });
  await expect(rows).toHaveCount(3);
  await expect(page.getByText("3 条", { exact: true })).toBeVisible();
  // 上游没给国家的那条，按呼号前缀从内置 DXCC 表补上。
  await expect(page.getByRole("button", { name: "JA1ABC 日本" })).toBeVisible();

  // 波段筛选：只剩 20m 那条；总数不随筛选变化。
  await page.getByRole("button", { name: "20m", exact: true }).click();
  await expect(page.getByRole("button", { name: "20m", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("JA1ABC");
  // 20m + FT8：没有这样的报告，给出空态而不是空白。
  await page.getByRole("button", { name: "FT8", exact: true }).click();
  await expect(page.getByText("当前筛选下暂无报告，试试其他波段或模式。")).toBeVisible();
  // 模式从注释推断：波段放开后 FT8 只命中 VK2XX。
  await page.getByRole("button", { name: "全部", exact: true }).first().click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("VK2XX");
  await page.getByRole("button", { name: "全部", exact: true }).nth(1).click();
  await expect(rows).toHaveCount(3);

  // 只看需要的：已联的 JA1ABC 被滤掉。
  await page.getByRole("button", { name: "只看需要的（2）" }).click();
  await expect(rows).toHaveCount(2);
  await expect(page.getByRole("button", { name: /^JA1ABC / })).toHaveCount(0);

  // 点呼号记入日志：之后 VK2XX 的实体也算联过了，「需要的」只剩 PY2AA。
  // 记入结果走全局 Toast（`role="status"`）。
  await page.getByRole("button", { name: /^VK2XX / }).click();
  await expect(page.getByRole("status")).toContainText(/已加入日志：VK2XX/);
  await expect(page.getByRole("button", { name: "只看需要的（1）" })).toBeVisible();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("PY2AA");
});

test("DX 热点：频率缺失显示「—」而不是 0 MHz，记入日志时频率留空；备注完整可读", async ({ page }) => {
  await stubApi(page, {
    "/api/spots": [
      { spotter: "N1MIW", freq_khz: 0, dx: "KI4R", country: "United States", comment: "FN41<F2>EM63 FT8  Sent: -20  Rcvd: -05", time: "0344z", age: 1 },
      { spotter: "DL1AA", freq_khz: 14294, dx: "ZZ5UNO", country: "Brazil", comment: "", time: "0354z", age: 2 },
    ],
  });
  await page.goto("/dx-spots");

  const missing = page.getByRole("button", { name: /^KI4R / });
  const row = page.locator('[data-slot="spot-row"]', { has: missing });
  await expect(row).toContainText("—");
  // 「0 MHz」是看着合法的错误数据：整页都不许出现。
  await expect(page.locator("main")).not.toContainText(/(^|\s)0 MHz/);
  // 没有频率就不画波段徽标（以前会画一个「其他」）。
  await expect(row).not.toContainText("其他");
  // 备注是完整的一段文字，不被压成「FT8…」。
  await expect(row.locator("p")).toHaveText("FN41<F2>EM63 FT8  Sent: -20  Rcvd: -05");
  // 有频率的那条照常显示 MHz 与波段。
  await expect(page.locator("main")).toContainText("14.294 MHz");

  // 点呼号记入日志：频率留空，提示里也不出现 0 MHz。
  await missing.click();
  await expect(page.getByRole("status")).toContainText("已加入日志：KI4R");
  await expect(page.getByRole("status")).not.toContainText("0 MHz");
  const freq = await page.evaluate(() => {
    const raw = localStorage.getItem("logbook");
    const entries = raw ? (JSON.parse(raw).entries as { callsign: string; freq: string }[]) : [];
    return entries.find((e) => e.callsign === "KI4R")?.freq;
  });
  expect(freq).toBe("");
});

test("DX 热点：接口不可用时给出降级提示", async ({ page }) => {
  await stubApi(page, {});
  await page.goto("/dx-spots");
  await expect(page.getByText("实时热点暂不可用（可能因网络受限），稍后重试。")).toBeVisible();
});

test("DX 热点：拉取失败可就地重试；接口正常但没有报告是另一种提示", async ({ page }) => {
  await stubApi(page, {});
  await page.goto("/dx-spots");
  await expect(page.getByText("实时热点暂不可用（可能因网络受限），稍后重试。")).toBeVisible();

  // 网络恢复后点「重试」：不用刷新整页就能拿到数据。
  await page.unroute("**/api/**");
  await stubApi(page, { "/api/spots": SPOTS });
  await page.getByRole("button", { name: "重试", exact: true }).click();
  await expect(page.getByRole("button", { name: /^JA1ABC / })).toBeVisible();
  await expect(page.getByText("实时热点暂不可用（可能因网络受限），稍后重试。")).toHaveCount(0);

  // 接口正常、列表为空：这是正常结果，不是失败 —— 没有「重试」，文案也不同。
  await page.unroute("**/api/**");
  await stubApi(page, { "/api/spots": [] });
  await page.reload();
  await expect(page.getByText("暂时没有实时 DX 报告")).toBeVisible();
  await expect(page.getByRole("button", { name: "重试", exact: true })).toHaveCount(0);
});

/** `YYYY-MM-DD HH:MM UTC`，与页面同一口径（秒级时间戳按 UTC 格式化）。 */
function utc(seconds: number): string {
  const iso = new Date(seconds * 1000).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

test("PSK Reporter：呼号规整后查询、报告表格式化、空结果与失败分开提示", async ({ page }) => {
  const asked: string[] = [];
  const t0 = 1_790_000_000;
  await stubApi(page, {
    "/api/psk-reporter": (url: URL) => {
      const call = url.searchParams.get("callsign") ?? "";
      asked.push(call);
      if (call === "BG4XXX") {
        return {
          reports: [
            { receiver: "JA1RX", freq_khz: 14074.5, band: "20m", mode: "FT8", snr: -12, flow_start_seconds: t0, receiver_locator: "PM95" },
            { receiver: "VK2RX", freq_khz: 7074.1, band: "40m", mode: "FT8", snr: 3, flow_start_seconds: t0 + 600, receiver_locator: "QF56" },
          ],
        };
      }
      return { reports: [] };
    },
  });
  await page.goto("/psk-reporter");

  // 空呼号：不发请求，直接 Toast 提示（`role="status"`）。
  await page.getByRole("textbox", { name: "呼号" }).fill("");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByRole("status")).toContainText("请输入呼号");
  expect(asked).toHaveLength(0);

  // 小写 + 空白 → 大写去空格后再查。
  await page.getByRole("textbox", { name: "呼号" }).fill(" bg4xxx ");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByRole("heading", { name: "接收报告（2 条）" })).toBeVisible();
  expect(asked).toEqual(["BG4XXX"]);
  // 报告非空时页面上还有一块「接收方向分布」表，报告表是最后一个。
  const table = page.getByRole("table").last();
  await expect(table.getByText("14074.5 kHz")).toBeVisible();
  await expect(table.getByText("-12 dB")).toBeVisible();
  await expect(table.getByText("3 dB", { exact: true })).toBeVisible();
  await expect(table.getByText(utc(t0))).toBeVisible();
  await expect(table.getByText("PM95")).toBeVisible();

  // 查无记录与接口失败是两种提示。
  await page.getByRole("textbox", { name: "呼号" }).fill("BA1ZZZ");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByText(/最近没有查询到该呼号的接收报告/)).toBeVisible();
  // 失败路径换一个**没查过**的呼号：成功的响应会进离线缓存（`api-cache:<url>`），
  // 同一个 URL 再失败时页面会用缓存兜底 —— 那是设计行为，不是这里要测的。
  await page.unroute("**/api/**");
  await stubApi(page, {});
  await page.getByRole("textbox", { name: "呼号" }).fill("BA2NEW");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByText(/查询暂不可用/)).toBeVisible();
});

test("Toast：同一条提示连点只留一条并带 ×N，不同提示各是各的", async ({ page }) => {
  await stubApi(page, {});
  await page.goto("/psk-reporter");
  await page.getByRole("textbox", { name: "呼号" }).fill("");

  // 空呼号 → 错误 Toast「请输入呼号」。连点两次：队列里仍只有这一条，计数变成 ×2。
  const query = page.getByRole("button", { name: "查询" });
  await query.click();
  await query.click();
  const toast = page.locator('[data-slot="toast"]');
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText("请输入呼号");
  await expect(toast).toContainText("×2");
});

test("PSK Reporter：接收方向分布按本台网格落扇区，可切波段", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "station-info",
      JSON.stringify({
        callsign: "BG4XXX",
        operator: "",
        gridsquare: "OM89",
        rig: "",
        antenna: "",
      }),
    );
  });
  await stubApi(page, {
    "/api/psk-reporter": {
      reports: [
        { receiver: "JA1RX", freq_khz: 14074.5, band: "20m", mode: "FT8", snr: -12, flow_start_seconds: 1_790_000_000, receiver_locator: "PM95" },
        { receiver: "VK2RX", freq_khz: 7074.1, band: "40m", mode: "FT8", snr: 3, flow_start_seconds: 1_790_000_600, receiver_locator: "QF56" },
      ],
    },
  });
  await page.goto("/psk-reporter");
  await page.getByRole("button", { name: "查询" }).click();

  const coverage = page.locator("section", { hasText: "接收方向分布" });
  await expect(coverage.getByText(/参与统计 2 条/)).toBeVisible();
  await expect(
    coverage.getByRole("row", { name: /东（E）/ }),
  ).toContainText("1");
  await expect(
    coverage.getByRole("row", { name: /东南（SE）/ }),
  ).toContainText("1");
  // 两条报告的时间戳都落在 14:00 UTC 那个小时。
  await expect(coverage.getByText(/最忙时段：14:00 UTC/)).toBeVisible();

  // 地图：两个接收台各一个点（MapView 在 x 方向平铺三份，点数会翻倍）。
  const map = page.locator("section", { hasText: "接收台分布" });
  await expect(map.getByText("共 2 个接收台")).toBeVisible();
  expect(await map.locator('circle[data-spot="receiver"]').count()).toBeGreaterThanOrEqual(2);

  // 切到 40m：只剩东南那一条，东扇区归零。
  await coverage.getByRole("radio", { name: "40m" }).click();
  await expect(coverage.getByText(/参与统计 1 条/)).toBeVisible();
  await expect(
    coverage.getByRole("row", { name: /东（E）/ }),
  ).toContainText("0");
  await expect(
    coverage.getByRole("row", { name: /东南（SE）/ }),
  ).toContainText("1");
});

test("PSK Reporter：没有本台网格时不硬算方位", async ({ page }) => {
  await stubApi(page, {
    "/api/psk-reporter": {
      reports: [
        { receiver: "JA1RX", freq_khz: 14074.5, band: "20m", mode: "FT8", snr: -12, flow_start_seconds: 1_790_000_000, receiver_locator: "PM95" },
      ],
    },
  });
  await page.goto("/psk-reporter");
  await page.getByRole("textbox", { name: "呼号" }).fill("BG4XXX");
  await page.getByRole("button", { name: "查询" }).click();

  // 提示同时出现在「方位覆盖率」摘要与「接收方向分布」两块，按区块取才不会撞到 strict mode。
  const summary = page.locator("section", { hasText: "方位覆盖率" });
  await expect(summary.getByText(/还没有本台网格/)).toBeVisible();
});

test("RBN：信标报告带 SNR 与速率，空结果给出说明", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "station-info",
      JSON.stringify({ callsign: "BG4XXX", operator: "", gridsquare: "OM89", rig: "", antenna: "" }),
    );
  });
  await stubApi(page, {
    "/api/rbn": (url: URL) =>
      url.searchParams.get("callsign") === "BG4XXX"
        ? { spots: [{ spotter: "DK8NE", freq_khz: 14023.9, band: "20m", mode: "CW", snr: 18, wpm: 24 }] }
        : { spots: [] },
  });
  await page.goto("/rbn");
  await page.getByRole("textbox", { name: "呼号" }).fill("bg4xxx");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByRole("heading", { name: "信标报告（1 条）" })).toBeVisible();
  const row = page.getByRole("row", { name: /DK8NE/ });
  await expect(row).toContainText("14023.9 kHz");
  await expect(row).toContainText("18 dB");
  await expect(row).toContainText("24");

  // 覆盖区：RBN 没有网格，只能按实体中心做粗方位，页面必须标注，且不画时段条（没有时间戳）。
  const coverage = page.locator("section", { hasText: "接收方向分布" });
  await expect(coverage.getByText(/属粗定位/)).toBeVisible();
  await expect(coverage.getByText("时段分布（UTC）")).toHaveCount(0);
  await expect(coverage.getByRole("row", { name: /西北（NW）/ })).toContainText("1");

  await page.getByRole("textbox", { name: "呼号" }).fill("BA1ZZZ");
  await page.getByRole("button", { name: "查询" }).click();
  await expect(page.getByText(/监听期间没有收到该呼号的信标报告/)).toBeVisible();
});

test("实时仪表盘：五张卡各自解析自己的接口，并链到详情页", async ({ page }) => {
  await stubApi(page, {
    "/api/solar": { k_index: 3, solar_flux: 152, sunspots: 98 },
    "/api/alerts": [{ level: "WATCH", product_id: "A20F" }],
    "/api/spots": SPOTS,
    "/api/iss": { latitude: 39.9123, longitude: 116.4049, altitude: 420, velocity: 7.66, visibility: "daylight" },
    "/api/most-wanted": { entries: [{ rank: 1, adif: 246 }, { rank: 2, adif: 24 }] },
  });
  await page.goto("/dashboard");

  const card = (href: string, title: string) => page.locator(`a[href="${href}"]`, { hasText: title });
  const solar = card("/solar", "太阳活动");
  await expect(solar).toContainText("152");
  await expect(solar).toContainText("98");
  await expect(card("/solar", "空间天气警报")).toContainText("WATCH");
  const spots = card("/dx-spots", "DX 实时热点");
  await expect(spots).toContainText("JA1ABC");
  await expect(spots).toContainText("14.025 MHz");
  await expect(card("/satellites", "ISS")).toContainText("39.91°, 116.40°");
  const wanted = card("/most-wanted", "DXCC 最稀有");
  await expect(wanted).toContainText("#1");
  await expect(wanted).toContainText("DXCC 246");
});

test("实时仪表盘：接口全挂时各卡降级而不是整页报错", async ({ page }) => {
  await stubApi(page, {});
  await page.goto("/dashboard");
  await expect(page.locator('a[href="/dx-spots"]')).toContainText("暂不可用");
  await expect(page.locator('a[href="/satellites"]')).toContainText("暂不可用");
  await expect(page.locator("#fatal")).toHaveCount(0);
});
