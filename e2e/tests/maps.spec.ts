import type { Page } from "@playwright/test";

import { expect, seedLog, stubApi, test } from "./fixtures";

/**
 * `/reference` 的分区选择组。现代风页面上还有一组「速查分组」胶囊，同样带「全部」，
 * 所以按组名限定，别在整页上按 radio 名取（严格模式下会命中两个）。
 */
const areaGroup = (page: Page) => page.getByRole("radiogroup", { name: "分区号地图", exact: true });

/** 地图类页面。地图本体是 `<svg role="img">`，世界内容横向平铺三份，标记计数要按「至少」断言。 */

test("网格地图：查询网格中心、反查地名、统计日志里的网格", async ({ page }) => {
  await seedLog(page, [
    { callsign: "JA1AA", gridsquare: "PM95" },
    { callsign: "DL1AA", gridsquare: "JO62" },
    { callsign: "DL2AA", gridsquare: "JO62" },
  ]);
  const geocoded: string[] = [];
  await stubApi(page, {
    "/api/geocode": (url: URL) => {
      geocoded.push(url.search);
      return { country: "中国", city: "北京" };
    },
  });
  await page.goto("/grid-map");
  // 两条 JO62 去重后是 2 个网格。
  await expect(page.getByText("已通联 2 个网格")).toBeVisible();

  const input = page.getByRole("textbox", { name: "输入 Maidenhead 网格码" });
  await expect(page.getByText("输入网格码（≥4 位，如 OM89）查询其中心经纬度。")).toBeVisible();
  await input.fill("om8");
  await expect(page.getByText("无效网格码：需 4 或 6 位（如 OM89 / OM89EW）。")).toBeVisible();
  // 小写自动转大写；中心坐标是网格的几何中心，反查结果拼在后面。
  await input.fill("om89");
  await expect(input).toHaveValue("OM89");
  await expect(page.getByText(/OM89 中心：纬度 39\.5000°，经度 117\.0000°.*中国 · 北京/)).toBeVisible();
  expect(geocoded.at(-1)).toBe("?lat=39.5&lon=117");
});

test("灰线地图：时间偏移联动时钟、滑块与晨昏圈", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-20T12:00:00Z"));
  await page.goto("/grayline");
  const map = page.getByRole("img", { name: /^灰线地图/ });
  await expect(map).toBeVisible();
  await expect(page.getByText("12:00:00 UTC")).toBeVisible();
  await expect(page.getByText("当前时间")).toBeVisible();
  // 世界在 x 方向平铺三份：中间那份随页面建，左右两份在之后的帧里补（`map_view` 的 `tiles_built`）。
  // 快照必须等三份都在：否则「现在」的基线只有一份，回到现在时三份齐了，`toBe(before)` 就永远不等。
  await expect(
    map.locator('g[transform="translate(-720 0)"], g[transform="translate(0 0)"], g[transform="translate(720 0)"]'),
  ).toHaveCount(3);
  const before = await map.innerHTML();

  await page.getByRole("radio", { name: "+6h" }).click();
  await expect(page.getByRole("radio", { name: "+6h" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("18:00:00 UTC")).toBeVisible();
  await expect(page.getByText("偏移 +6.0h")).toBeVisible();
  const slider = page.getByRole("slider", { name: "时间偏移（小时）" });
  await expect(slider).toHaveAttribute("aria-valuenow", "6");
  // 晨昏圈与太阳直射点跟着时间走：地图内容必须变化。
  await expect.poll(() => map.innerHTML()).not.toBe(before);

  // 回到现在：时钟与地图都回到原样。
  await page.getByRole("radio", { name: "现在" }).click();
  await expect(page.getByText("12:00:00 UTC")).toBeVisible();
  await expect.poll(() => map.innerHTML()).toBe(before);
});

test("分区号地图：按分区号着色，选一个分区只留下它", async ({ page }) => {
  await page.goto("/reference");
  const map = page.getByRole("img", { name: /^中国业余电台分区号地图/ });
  await expect(map).toBeVisible();
  const all = areaGroup(page).getByRole("radio", { name: "全部" });
  const zone3 = areaGroup(page).getByRole("radio", { name: "3", exact: true });

  // 31 个省级行政区各有一块（多环的省份会画成多个 polygon，所以按「至少」断言）；
  // 每个省两个文本：省名 + 分区号。
  await expect.poll(() => map.locator("polygon").count()).toBeGreaterThanOrEqual(31);
  await expect(map.locator("text")).toHaveCount(62);
  await expect(map.getByText("内蒙古", { exact: true })).toHaveCount(1);
  await expect(map.getByText("北京", { exact: true })).toHaveCount(1);
  // 默认「全部」：没有选区，每块都是同一个状态；每块都带自己的分区号。
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(map.locator('polygon:not([data-state="all"])')).toHaveCount(0);
  await expect(map.locator("polygon:not([data-area])")).toHaveCount(0);

  // 选 3 区：天津 · 河北 · 内蒙古 · 山西 亮起，其余淡出。
  await zone3.click();
  await expect(zone3).toHaveAttribute("aria-checked", "true");
  await expect(map.locator('polygon[data-state="selected"]').first()).toBeAttached();
  await expect(map.locator('polygon[data-state="dimmed"]').first()).toBeAttached();
  await expect(map.locator('polygon[data-state="all"]')).toHaveCount(0);
  // 亮起的全部属于 3 区，3 区的全部都亮起：不多不少。
  await expect(map.locator('polygon[data-state="selected"]:not([data-area="3"])')).toHaveCount(0);
  await expect(map.locator('polygon[data-area="3"]:not([data-state="selected"])')).toHaveCount(0);

  // 「全部」清掉选区，回到全图。
  await all.click();
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(map.locator('polygon:not([data-state="all"])')).toHaveCount(0);
});

test("分区号地图：点省份选中它所属的分区，再点取消", async ({ page }) => {
  await page.goto("/reference");
  const map = page.getByRole("img", { name: /^中国业余电台分区号地图/ });
  await expect(map).toBeVisible();
  const all = areaGroup(page).getByRole("radio", { name: "全部" });
  const zone3 = areaGroup(page).getByRole("radio", { name: "3", exact: true });
  await expect(all).toHaveAttribute("aria-checked", "true");

  // 多边形互相相邻，真实鼠标点会落到最上层的邻省上：直接对目标元素派发 click。
  await map.locator('polygon[data-area="3"]').first().dispatchEvent("click");
  await expect(zone3).toHaveAttribute("aria-checked", "true");
  await expect(map.locator('polygon[data-state="selected"]').first()).toBeAttached();

  await map.locator('polygon[data-area="3"]').first().dispatchEvent("click");
  await expect(all).toHaveAttribute("aria-checked", "true");
  await expect(map.locator('polygon:not([data-state="all"])')).toHaveCount(0);

  // 悬停提示（`<title>`）是「省名（N 区）」。
  await expect(map.locator("polygon title", { hasText: "（3 区）" }).first()).toBeAttached();
});

test("分区号地图：选中的省画在淡出省的标签之上", async ({ page }) => {
  await page.goto("/reference");
  const map = page.getByRole("img", { name: /^中国业余电台分区号地图/ });
  await expect(map).toBeVisible();
  await expect.poll(() => map.locator("polygon").count()).toBeGreaterThanOrEqual(31);

  // 北京（1 区）的标注点落在河北（3 区）上：选 3 区后，淡出的「北京」标签必须在文档里排在
  // 所有选中多边形之前（SVG 后画的盖住先画的），否则它会浮在被点亮的河北之上、读起来像河北的字。
  await areaGroup(page).getByRole("radio", { name: "3", exact: true }).click();
  const order = await map.evaluate((svg) => {
    const nodes = [...svg.querySelectorAll("polygon, text[data-label]")];
    const firstSelected = nodes.findIndex(
      (n) => n.tagName.toLowerCase() === "polygon" && (n as SVGElement).dataset.state === "selected",
    );
    const beijing = nodes.findIndex((n) => (n as SVGElement).dataset.label === "BJ");
    const hebei = nodes.findIndex((n) => (n as SVGElement).dataset.label === "HE");
    return { firstSelected, beijing, hebei };
  });
  expect(order.firstSelected).toBeGreaterThan(-1);
  expect(order.beijing).toBeGreaterThan(-1);
  expect(order.beijing).toBeLessThan(order.firstSelected);
  // 选中省自己的标签仍在多边形之后，读得出来。
  expect(order.hebei).toBeGreaterThan(order.firstSelected);
});

test("SOTA / POTA 地图：按日志里的编号逐个定位，查不到的跳过", async ({ page }) => {
  await seedLog(page, [
    { callsign: "W6AA", my_sota_ref: "w6/ct-001" },
    { callsign: "K1AA", my_pota_ref: "K-0001" },
    // 重复编号只查一次；查不到的编号不计入。
    { callsign: "W6BB", my_sota_ref: "W6/CT-001" },
    { callsign: "K2AA", my_pota_ref: "K-9999" },
  ]);
  const asked: string[] = [];
  await stubApi(page, {
    "/api/sota": (url: URL) => {
      asked.push(`sota ${url.searchParams.get("ref")}`);
      return { reference: "W6/CT-001", name: "San Jacinto", latitude: 33.81, longitude: -116.68 };
    },
    "/api/pota": (url: URL) => {
      const r = url.searchParams.get("ref");
      asked.push(`pota ${r}`);
      if (r !== "K-0001") {
        // 打桩函数只能返回 200；用缺必填字段的响应模拟「查不到」（页面按解析失败跳过）。
        return { reference: r };
      }
      return { reference: "K-0001", name: "Acadia", latitude: 44.35, longitude: -68.21 };
    },
  });
  await page.goto("/portable-map");
  await expect(page.getByText("已激活 2 个")).toBeVisible();
  expect(asked.sort()).toEqual(["pota K-0001", "pota K-9999", "sota W6/CT-001"]);
  await expect(page.locator("circle title", { hasText: "W6/CT-001 · San Jacinto" }).first()).toBeAttached();
  await expect(page.locator("circle title", { hasText: "K-0001 · Acadia" }).first()).toBeAttached();
});

test("SOTA / POTA 地图：日志里没有编号时给出指引", async ({ page }) => {
  await stubApi(page, {});
  await page.goto("/portable-map");
  await expect(page.getByText(/暂无 SOTA \/ POTA 激活记录/)).toBeVisible();
});

test("SDR 在线接收站地图：定位到接收站并给出外链", async ({ page }) => {
  await page.goto("/sdr-map");
  const map = page.getByRole("img", { name: /^世界地图/ });
  await expect(map).toBeVisible();
  await expect(page.locator("circle title", { hasText: "特温特大学 WebSDR" }).first()).toBeAttached();

  const locate = page.getByRole("button", { name: "定位" });
  await expect(locate).toHaveCount(2);
  const view0 = await map.getAttribute("viewBox");
  await locate.first().click();
  await expect.poll(() => map.getAttribute("viewBox")).not.toBe(view0);
  const view1 = await map.getAttribute("viewBox");
  // 换一个站：视图再变（两站一个在荷兰、一个在加州）。
  await locate.nth(1).click();
  await expect.poll(() => map.getAttribute("viewBox")).not.toBe(view1);

  // 外链在新标签页打开且不泄露 opener。
  const open = page.getByRole("link", { name: "打开接收机" }).first();
  await expect(open).toHaveAttribute("target", "_blank");
  await expect(open).toHaveAttribute("rel", /noopener/);
});

// 区域叠加层（分区 / DXCC 着色）整层拼成一段标记、点击在外层 `<g>` 上委托（`map/svg_markup.rs`）。
// 下面三条守的是委托这条链：点击落在哪块区域上、取到的区域标识对不对。

test("分区地图：点多边形与点无几何实体的圆点，都定位到对应实体", async ({ page }) => {
  await page.goto("/zone-map");
  const map = page.getByRole("img", { name: /^CQ \/ ITU 分区地图/ });
  await expect(map).toBeVisible();
  // 区域标识写在每个节点的 `data-key` 上（DXCC 编号）；中国（318）是有几何的实体。
  const tile = map.locator('g[transform="translate(0 0)"]');
  const china = tile.locator('polygon[data-key="318"]').first();
  await expect(china).toBeAttached({ timeout: 15_000 });
  // 悬停提示是节点自己的 `<title>` 子节点（形状没变，样式的 `:has(> title)` 规则才认）。
  await expect(china.locator("> title")).toContainText("中国");
  // 必须经过浏览器的指针捕获流程，直接派发 click 会掩盖外层 SVG 截走事件的问题。
  await china.click();
  await expect(page.getByText("已定位：中国")).toBeVisible();

  // 无国界几何的实体画成圆点，走同一条委托。
  const dot = tile.locator('circle[data-key="47"]');
  await expect(dot).toHaveAttribute("r", "1.6");
  // 非分区台（像素风）不输出分区态属性，避免 3000 个节点的冗余属性。
  expect(await china.getAttribute("data-zn-on")).toBeNull();
  expect(await dot.getAttribute("data-zn-on")).toBeNull();
  await dot.click();
  await expect(page.getByText("已定位：复活节岛")).toBeVisible();
  await expect(dot).toHaveAttribute("r", "2.6");
});

test("DXCC 世界地图：点实体跳到日志并按实体名过滤", async ({ page }) => {
  await page.goto("/dxcc-map");
  const china = page.locator('#route-content svg[role="img"] g[transform="translate(0 0)"] polygon[data-key="318"]').first();
  await expect(china).toBeAttached({ timeout: 15_000 });
  // 点实体只展开下方详情，跳日志是详情里的显式按钮（见 `pages/dxcc_map.rs`）。
  await china.click();
  await expect(page.getByRole("heading", { name: "实体详情" })).toBeVisible();
  await page.getByRole("button", { name: "在日志中查看" }).click();
  await expect(page).toHaveURL(/\/log\?q=%E4%B8%AD%E5%9B%BD$/);
});

test("区域叠加层：每块区域各带一个 <title>，平铺的几份世界里标记形状一致", async ({ page }) => {
  await page.goto("/dxcc-map");
  const map = page.locator('#route-content svg[role="img"]');
  await expect(map.locator("polygon[data-key]").first()).toBeAttached({ timeout: 15_000 });
  const shape = await map.evaluate((svg) => {
    const polys = [...svg.querySelectorAll("polygon[data-key]")];
    return {
      n: polys.length,
      // 每个多边形恰有一个 `<title>` 子节点，且 `points` 非空（拼标记时少拼一段就会是空串）。
      allTitled: polys.every((p) => p.querySelectorAll(":scope > title").length === 1),
      allPoints: polys.every((p) => (p.getAttribute("points") ?? "").includes(",")),
      noScript: svg.querySelectorAll("script").length,
    };
  });
  expect(shape.n, "DXCC 世界地图应有几百块区域").toBeGreaterThan(300);
  expect(shape.allTitled).toBe(true);
  expect(shape.allPoints).toBe(true);
  expect(shape.noScript).toBe(0);
});
