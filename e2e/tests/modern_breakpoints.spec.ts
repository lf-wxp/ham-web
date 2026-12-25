import type { Page } from "@playwright/test";

import { expect, test, waitSettled } from "./fixtures";

// 现代风的断点回归。
//
// 为什么单独一个文件：其余用例只覆盖 320 / 390（手机）与 1280 / 1440（桌面），
// 而实际出过的问题恰好都在中间 —— 808px 卡片已经三列、导航还是手机 dock；
// 390px 考试页的 dock 压在底栏上，把「交卷」挡成了导航项。
// 判据与 `crates/app/style/modern/kit.css` 头部的断点表一一对应。

async function seed(page: Page, locale = "zh") {
  await page.addInitScript((code) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", code);
  }, locale);
}

async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForSelector("main", { timeout: 15_000 });
  await waitSettled(page);
}

/**
 * 某个网格实际分了几列。
 *
 * 不看 `grid-template-columns` 的字符串：单列时浏览器会给 `minmax(0px, 1fr)`，
 * 里面本身就带一个空格，按空格拆会把「一列」数成两列。改用几何判据 ——
 * 与第一张卡片顶端对齐的卡片数就是列数，量的是真正排出来的版式。
 */
function gridColumns(page: Page, selector: string) {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return -1;
    const tops = Array.from(el.children)
      .filter((child) => child.getBoundingClientRect().height > 0)
      .map((child) => Math.round(child.getBoundingClientRect().top));
    if (tops.length === 0) return 0;
    const first = tops[0];
    return tops.filter((top) => Math.abs(top - first) <= 2).length;
  }, selector);
}

async function navListVisible(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector(".md-nav-list");
    return el ? getComputedStyle(el).display !== "none" : false;
  });
}

/** 速查页的贴合表格数：操作证 / 发射类别 / 标识构成 / 换算 / 功率 / RST / 短句 / 前缀 / 依据。 */
const EXPECTED_REFERENCE_TABLES = 9;

test.describe("现代风断点", () => {
  test("808px：平板紧凑档——导航已回顶栏，栅格仍是单列", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 808, height: 900 });
    await open(page, "/");

    // 808 属于「平板紧凑档」：导航已经回顶栏（768 起），但完整 5 项要 900 才放得下。
    expect(await navListVisible(page), "808px 应有顶栏导航").toBe(true);

    // 关键回归：`.md-bento` 曾同时有「视口 900」与「容器 760」两套阈值，
    // 容器宽 = 视口 − 2×24，于是 808px 就变成三列（卡片内容宽只剩 129px），
    // 而导航这一刻还是手机态的 dock —— 一屏里两套布局语言。
    expect(await gridColumns(page, ".md-bento"), "808px 的快速入口应是两列").toBe(2);

    // 紧凑档的前提是「顶栏放得下」，否则隐藏一项换来的只是溢出。
    const navOverflow = await page.evaluate(() => {
      const el = document.querySelector(".md-nav-inner");
      return el ? el.scrollWidth - el.clientWidth : -1;
    });
    expect(navOverflow, "顶栏在 808px 不得横向溢出").toBeLessThanOrEqual(1);
  });

  for (const [lang, main, bottom] of [
    ["zh", "主导航", "底部导航"],
    ["en", "Main navigation", "Bottom navigation"],
    ["es", "Navegación principal", "Navegación inferior"],
  ]) {
    test(`767px：${lang} 顶栏和底部 dock 有不同的导航地标名`, async ({ page }) => {
      await seed(page, lang);
      await page.setViewportSize({ width: 767, height: 900 });
      await open(page, "/");
      // 顶栏的链接行隐藏了，但站标与设置还在，两个导航地标必须能分别定位。
      await expect(page.getByRole("navigation", { name: main, exact: true })).toHaveClass(/\bmd-nav\b/);
      await expect(page.getByRole("navigation", { name: bottom, exact: true })).toHaveClass(/\bmd-dock\b/);
    });
  }

  test("768px：平板改用顶栏导航，底部 dock 退场", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 768, height: 1024 });
    await open(page, "/");

    await expect(page.locator(".md-nav-list")).toBeVisible();
    await expect(page.locator(".md-dock")).toBeHidden();
    // 链接行里没有「首页」：首页由站标承担（`docs/ui/modern.md` §4.4）。
    await expect(page.locator('.md-nav-list a[href="/"]')).toHaveCount(0);
    await expect(page.locator(".md-brand")).toHaveAttribute("href", "/");
    // 链接行不再有「首页」，站标成了唯一的首页入口：它必须有可读的无障碍名。
    await expect(page.locator(".md-brand")).toHaveAccessibleName(/\S/);
    // 紧凑档：完整的 5 项放不下西语，所以「日志」在这一档收进「更多」面板。
    await expect(page.locator('.md-nav-list a[href="/log"]')).toBeHidden();
  });

  test("900px：顶栏回到完整导航，行动卡三列", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 900, height: 900 });
    await open(page, "/");

    await expect(page.locator('.md-nav-list a[href="/log"]')).toBeVisible();
    // 第二块跨两列，按「首行有几个孩子」会数成 2；这里直接数网格轨道。
    const cols = await page
      .locator(".md-bento")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(cols, "900px 的快速入口应是三列").toBe(3);
  });

  test("顶栏调谐：「更多」当前、悬停与展开都有下划线，只有当前项竖指针", async ({ page }) => {
    await seed(page, "es");
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "/polarization");
    const more = page.locator(".md-frame-more-trigger");
    const tools = page.locator('.md-nav-link[href="/tools"]');
    const rx = page.locator(".md-nav-rx");
    const pointers = () => page.locator(".md-nav-link").evaluateAll((links) =>
      links.filter((el) => {
        const css = getComputedStyle(el, "::after");
        return css.content !== "none" && css.width === "2px" && css.height === "10px";
      }).map((el) => el.getAttribute("href") ?? "more"),
    );
    await expect(more).toHaveAttribute("data-current", "true");
    await expect(rx).toBeVisible();
    await expect(rx.locator(".md-nav-vfo-freq")).toHaveText("14.200.000");
    await expect(rx.locator(".md-nav-vfo-band")).toHaveText("20m");
    await expect(rx.locator(".md-nav-vfo-mode")).toHaveText("USB");
    expect(await pointers()).toEqual(["more"]);
    const accent = await more.evaluate((el) => getComputedStyle(el, "::after").backgroundColor);
    expect(accent).not.toBe("rgba(0, 0, 0, 0)");
    await expect(more).toHaveCSS("border-bottom", `2px solid ${accent}`);

    await tools.click();
    await expect(tools).toHaveAttribute("aria-current", "page");
    await expect(rx.locator(".md-nav-vfo-freq")).toHaveText("144.800.000");
    await expect(rx.locator(".md-nav-vfo-band")).toHaveText("2m");
    await expect(rx.locator(".md-nav-vfo-mode")).toHaveText("FM");
    await expect(more).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
    await more.hover();
    await expect(more).toHaveCSS("border-bottom", /^2px solid rgb\(/);
    expect(await pointers()).toEqual(["/tools"]);
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(more).toHaveCSS("border-bottom", `2px solid ${accent}`);
    expect(await pointers()).toEqual(["/tools"]);
    await page.keyboard.press("Escape");
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 1023, height: 900 });
    await expect(rx).toHaveCSS("display", "none");
  });

  // 首页首屏：900–1023 两栏；640–899 窄平板改成单列 + 专用布局（文案拆「主张 + 右侧信息栏」、
  // 传播模拟拆「左场景 + 右纵排滑杆」），避免两栏各只剩约 300px 时挤在一起；<640 手机档单列。
  test("首页首屏：900–1023 两栏，640–899 窄平板专用布局，<640 单列", async ({ page }) => {
    await seed(page);
    await open(page, "/");
    for (const width of [1023, 900]) {
      await page.setViewportSize({ width, height: 900 });
      await waitSettled(page);
      expect(await gridColumns(page, ".md-home-hero-grid"), `${width}px 首屏应是两栏`).toBe(2);
      const layout = await page.evaluate(() => {
        const grid = document.querySelector(".md-home-hero-grid") as HTMLElement;
        const copy = document.querySelector(".md-home-copy") as HTMLElement;
        const lab = document.querySelector(".md-home-lab") as HTMLElement;
        const g = grid.getBoundingClientRect();
        const c = copy.getBoundingClientRect();
        const l = lab.getBoundingClientRect();
        const head = document.querySelector(".md-lab-control-head") as HTMLElement;
        return {
          copyW: c.width,
          labW: l.width,
          labGapRight: g.right - l.right,
          headDirection: getComputedStyle(head).flexDirection,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(layout.copyW, `${width}px 左栏应有实际宽度`).toBeGreaterThan(260);
      expect(layout.labW, `${width}px 右栏应铺满所在列`).toBeGreaterThan(260);
      expect(layout.labGapRight, `${width}px 传播模拟不应缩在列中间`).toBeLessThanOrEqual(24);
      expect(layout.headDirection, `${width}px 滑杆标签与数值应纵排`).toBe("column");
      expect(layout.overflow, `${width}px 首屏不应横向溢出`).toBeLessThanOrEqual(1);
    }
    for (const width of [899, 768, 640]) {
      await page.setViewportSize({ width, height: 900 });
      await waitSettled(page);
      expect(await gridColumns(page, ".md-home-hero-grid"), `${width}px 首屏应是单列`).toBe(1);
      const layout = await page.evaluate(() => {
        const grid = document.querySelector(".md-home-hero-grid") as HTMLElement;
        const copy = document.querySelector(".md-home-copy") as HTMLElement;
        const side = document.querySelector(".md-home-copy-side") as HTMLElement;
        const band = document.querySelector(".md-home-band") as HTMLElement;
        const lab = document.querySelector(".md-home-lab") as HTMLElement;
        const art = document.querySelector(".md-home-art") as HTMLElement;
        const controls = document.querySelector(".md-lab-controls") as HTMLElement;
        const readouts = document.querySelector(".md-lab-readouts") as HTMLElement;
        const head = document.querySelector(".md-lab-control-head") as HTMLElement;
        const gr = grid.getBoundingClientRect();
        const cr = copy.getBoundingClientRect();
        const sr = side.getBoundingClientRect();
        const br = band.getBoundingClientRect();
        const lr = lab.getBoundingClientRect();
        const ar = art.getBoundingClientRect();
        const ctr = controls.getBoundingClientRect();
        return {
          gridW: gr.width,
          copyCols: getComputedStyle(copy).gridTemplateColumns.split(" ").length,
          copyW: cr.width,
          sideDisplay: getComputedStyle(side).display,
          sideW: sr.width,
          bandW: br.width,
          labDisplay: getComputedStyle(lab).display,
          labW: lr.width,
          artRight: ar.right,
          controlsLeft: ctr.left,
          controlsW: ctr.width,
          controlsCols: getComputedStyle(controls).gridTemplateColumns.split(" ").length,
          readoutCols: getComputedStyle(readouts).gridTemplateColumns.split(" ").length,
          headDirection: getComputedStyle(head).flexDirection,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(layout.copyCols, `${width}px 文案应拆成主张 + 右侧信息栏`).toBe(2);
      expect(layout.sideDisplay, `${width}px 右侧信息栏应独立成列`).toBe("flex");
      expect(layout.sideW, `${width}px 右侧信息栏应有足够宽度`).toBeGreaterThan(220);
      expect(layout.bandW, `${width}px BAND 行应通栏`).toBeCloseTo(layout.copyW, 0);
      expect(layout.labDisplay, `${width}px 传播模拟应是两栏网格`).toBe("grid");
      expect(layout.labW, `${width}px 传播模拟应占满整行`).toBeCloseTo(layout.gridW, 0);
      expect(layout.controlsCols, `${width}px 滑杆应纵排`).toBe(1);
      expect(layout.readoutCols, `${width}px 读数应四列`).toBe(4);
      expect(layout.headDirection, `${width}px 滑杆标签与数值应一行两端`).toBe("row");
      expect(layout.controlsW, `${width}px 每根滑杆应有整列宽度`).toBeGreaterThan(220);
      expect(layout.controlsLeft, `${width}px 场景与滑杆应左右分栏`).toBeGreaterThanOrEqual(
        layout.artRight - 1,
      );
      expect(layout.overflow, `${width}px 首屏不应横向溢出`).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 639, height: 900 });
    await waitSettled(page);
    expect(await gridColumns(page, ".md-home-hero-grid"), "639px 回到手机档单列").toBe(1);
  });

  // 手机档单列时传播模拟铺满整行：头部 / 读数 / 场景 / 滑杆与文案同宽，
  // 场景是 2:1 宽画幅并按宽度自适应高度，不再被固定高度压出左右两块空。
  test("首页首屏：手机档传播模拟满宽，场景按 2:1 铺满且无左右留白", async ({ page }) => {
    await seed(page);
    await open(page, "/");
    for (const width of [639, 560, 480, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await waitSettled(page);
      const layout = await page.evaluate(() => {
        const grid = document.querySelector(".md-home-hero-grid") as HTMLElement;
        const copy = document.querySelector(".md-home-copy") as HTMLElement;
        const side = document.querySelector(".md-home-copy-side") as HTMLElement;
        const lab = document.querySelector(".md-home-lab") as HTMLElement;
        const art = document.querySelector(".md-home-art") as HTMLElement;
        const svg = document.querySelector(".md-home-lab .md-lab-scene") as HTMLElement;
        const g = grid.getBoundingClientRect();
        const l = lab.getBoundingClientRect();
        const a = art.getBoundingClientRect();
        const s = svg.getBoundingClientRect();
        return {
          gridW: g.width,
          labW: l.width,
          labGap: Math.max(l.left - g.left, g.right - l.right),
          copyDisplay: getComputedStyle(copy).display,
          sideDisplay: getComputedStyle(side).display,
          artW: a.width,
          artH: a.height,
          svgW: s.width,
          svgH: s.height,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(layout.copyDisplay, `${width}px 手机档文案应回到单列 flex`).toBe("flex");
      expect(layout.sideDisplay, `${width}px 手机档分组外壳应还原为 contents`).toBe("contents");
      expect(Math.abs(layout.labW - layout.gridW), `${width}px 传播模拟应与文案同宽`).toBeLessThanOrEqual(1);
      expect(layout.labGap, `${width}px 传播模拟不应在单列里居中收窄`).toBeLessThanOrEqual(1);
      expect(Math.abs(layout.artW - layout.labW), `${width}px 场景应铺满传播模拟整行`).toBeLessThanOrEqual(1);
      expect(Math.abs(layout.svgW - layout.artW), `${width}px 场景 SVG 不应被限宽`).toBeLessThanOrEqual(1);
      expect(layout.svgH, `${width}px 场景高度应贴合 2:1 画幅`).toBeCloseTo(layout.svgW / 2, 0);
      expect(layout.overflow, `${width}px 首屏不应横向溢出`).toBeLessThanOrEqual(1);
    }
  });

  // 操作员行由 Deferred 延迟挂载：占位与真身共用 --md-home-operator-slot，各断点等高，
  // 下一帧填入不会推动图例 / BAND 行 / 传播模拟。
  test("首页操作员行：Deferred 占位与真身在各断点等高", async ({ page }) => {
    await seed(page);
    await open(page, "/");
    for (const width of [1440, 1024, 900, 768, 640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await waitSettled(page);
      const m = await page.evaluate(() => {
        const copy = document.querySelector(".md-home-copy") as HTMLElement;
        const op = document.querySelector(".md-home-operator") as HTMLElement;
        const probe = document.createElement("div");
        probe.style.cssText = "position:absolute;visibility:hidden;min-height:var(--md-home-operator-slot)";
        copy.appendChild(probe);
        const slot = probe.getBoundingClientRect().height;
        probe.remove();
        return {
          slot,
          op: op.getBoundingClientRect().height,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          opOverflow: op.scrollWidth - op.clientWidth,
        };
      });
      expect(m.slot, `${width}px 未定义占位高度`).toBeGreaterThan(0);
      expect(m.op, `${width}px 操作员行高度应等于占位槽高度`).toBeCloseTo(m.slot, 0);
      expect(Math.abs(m.op - m.slot), `${width}px 占位与实际高度差应 ≤ 0.5px`).toBeLessThanOrEqual(0.5);
      expect(m.overflow, `${width}px 不应横向溢出`).toBeLessThanOrEqual(1);
      expect(m.opOverflow, `${width}px 操作员行内容不应溢出`).toBeLessThanOrEqual(1);
    }
  });

  // 传播模拟场景是 2:1 宽画幅：正圆底盘 / 虚线内圈 / 月晕 / 天线环波按画幅收小半径落在 viewBox 内，
  // 最大、最小天线高度（信标最高 / 最低）下都不应贴到画布上下沿被生硬裁切，也不得拉成椭圆变形。
  test("首页传播场景：正圆几何收在 viewBox 内，极端天线高度下不被裁切也不变形", async ({ page }) => {
    await seed(page);
    await open(page, "/");
    expect(
      await page.locator(".md-lab-scene ellipse").count(),
      "场景几何应保持正圆，不用椭圆拉伸变形",
    ).toBe(0);
    const height = page.locator(".md-home-lab").getByRole("slider", { name: "天线高度" });
    for (const [value, top] of [["300", 60], ["10", 120]] as const) {
      await height.fill(String(value));
      await expect
        .poll(() =>
          page.evaluate(() =>
            parseFloat(
              document.querySelector(".md-lab-ring-echo")?.getAttribute("cy") ?? "0",
            ),
          ),
        )
        .toBeCloseTo(top, 0);
      const out = await page.evaluate(() => {
        const svg = document.querySelector(".md-lab-scene") as SVGSVGElement;
        const vb = svg.viewBox.baseVal;
        const num = (el: Element, attr: string) => Number(el.getAttribute(attr));
        const bad: string[] = [];
        const check = (name: string, topY: number, bottomY: number) => {
          if (topY < vb.y - 0.01 || bottomY > vb.y + vb.height + 0.01) {
            bad.push(`${name}: ${topY.toFixed(1)}..${bottomY.toFixed(1)}`);
          }
        };
        for (const el of Array.from(
          svg.querySelectorAll(".md-lab-chassis, .md-lab-chassis-dash, .md-lab-halo, .md-lab-ring-echo"),
        )) {
          const cy = num(el, "cy");
          const r = num(el, "r");
          check((el.getAttribute("class") ?? "").split(" ")[0], cy - r, cy + r);
        }
        // 环波放大动画最高到 1.35 倍：把缩放后的纵向范围也纳入判据。
        for (const el of Array.from(svg.querySelectorAll(".md-lab-ring"))) {
          const cy = num(el, "cy");
          const r = num(el, "r");
          check("md-lab-ring@1.35x", cy - r * 1.35, cy + r * 1.35);
        }
        for (const el of Array.from(svg.querySelectorAll(".md-lab-stars circle"))) {
          const cy = num(el, "cy");
          const r = num(el, "r");
          check("star", cy - r, cy + r);
        }
        const axis = svg.querySelector(".md-lab-axis");
        if (axis) check("axis", num(axis, "y1"), num(axis, "y2"));
        for (const el of Array.from(
          svg.querySelectorAll(".md-lab-tower, .md-lab-wave-group, .md-lab-rx, .md-lab-iono-line"),
        )) {
          const b = (el as SVGGraphicsElement).getBBox();
          check((el.getAttribute("class") ?? "").split(" ")[0], b.y, b.y + b.height);
        }
        return { y0: vb.y, y1: vb.y + vb.height, bad };
      });
      expect(out.bad, `天线高度 ${value} m 时越出 viewBox ${out.y0}..${out.y1}`).toEqual([]);
    }
  });

  test("390px 考试页：底栏按钮不被 dock 覆盖", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/exam");

    // 规则页 / 考前页：能点就点，已经在考试中就跳过。
    for (const name of [/我已了解/, /开始考试/]) {
      const button = page.getByRole("button", { name }).first();
      if ((await button.count()) > 0) {
        await button.click();
        await waitSettled(page);
        break;
      }
    }

    const bar = page.locator(".md-bar");
    await expect(bar).toBeVisible();

    // 两个层都 `position: fixed` 在同一个底边：dock 的 z-index 更高（55 vs 40），
    // 只要它没被收起，就会整条压住考试底栏 —— 交卷按钮的中心点会命中 dock 的格子。
    const probe = await page.evaluate(() => {
      const barEl = document.querySelector(".md-bar");
      if (!barEl) return { ok: false, reason: "没有考试底栏", dockVisible: false };
      const dock = document.querySelector(".md-dock");
      const dockVisible = dock ? getComputedStyle(dock).display !== "none" : false;
      const submit = Array.from(barEl.querySelectorAll("button")).find((b) =>
        /交卷/.test(b.textContent ?? ""),
      );
      if (!submit) return { ok: false, reason: "没有交卷按钮", dockVisible };
      const rect = submit.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.left + rect.width / 2,
        Math.min(rect.top + rect.height / 2, window.innerHeight - 1),
      );
      return {
        ok: !!hit && submit.contains(hit),
        reason: hit ? String(hit.className).slice(0, 40) : "视口外",
        dockVisible,
      };
    });

    expect(probe.dockVisible, "考试页必须收起 dock").toBe(false);
    expect(probe.ok, `交卷按钮被 ${probe.reason} 覆盖`).toBe(true);
  });

  // `.md-root` 是「字体作用域」，页面里、页脚里被反复嵌套；让位用的 `padding-bottom`
  // 以前写在它身上，嵌一层叠一次 —— 普通页尾多出 168–252px 空白，考试页（184px 一档）叠到 736px。
  // 判据不写死像素：看「同一条祖先链上所有 `.md-root` 的 padding-bottom 之和」不超过最大的单层，
  // 即只有一层承担让位；同时断言末行没被固定层盖住（只留一层也不能漏让位）。
  for (const [name, url, width, height] of [
    ["普通页（有页脚）", "/stats", 390, 844],
    ["普通页（有页脚，嵌套页根）", "/glossary", 390, 844],
    ["考试页（页脚隐藏，底栏两排）", "/exam", 320, 568],
    ["每日挑战（页脚隐藏，dock 仍在）", "/daily-challenge", 390, 844],
  ] as const) {
    test(`底部让位只算一次：${name}`, async ({ page }) => {
      await seed(page);
      await page.setViewportSize({ width, height });
      await open(page, url);
      // 练习 / 考试进入后有「规则页 / 考前页」：能点就点，已在作答中就跳过。
      for (const label of [/我已了解/, /开始考试/]) {
        const button = page.getByRole("button", { name: label }).first();
        if ((await button.count()) > 0) {
          await button.click();
          await waitSettled(page);
          break;
        }
      }
      await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: "instant" }));
      const r = await page.evaluate(() => {
        const pads = (el: Element) => {
          const chain: number[] = [];
          for (let p: Element | null = el; p; p = p.parentElement) {
            if (p.classList.contains("md-root")) {
              chain.push(parseFloat(getComputedStyle(p).paddingBottom));
            }
          }
          return chain;
        };
        const roots = Array.from(document.querySelectorAll(".md-root"));
        const chains = roots.map(pads);
        const worst = chains.reduce(
          (acc, c) => {
            const sum = c.reduce((a, b) => a + b, 0);
            return sum > acc.sum ? { sum, max: Math.max(...c, 0) } : acc;
          },
          { sum: 0, max: 0 },
        );
        // 固定层（dock / 底栏）的顶边与「最后一个有内容的叶子」的底边。
        const covers = Array.from(document.querySelectorAll(".md-dock, .md-bar")).filter(
          (b) => getComputedStyle(b).display !== "none" && getComputedStyle(b).position === "fixed",
        );
        const coverTop = covers.length
          ? Math.min(...covers.map((b) => b.getBoundingClientRect().top))
          : window.innerHeight;
        const leaves = Array.from(document.querySelectorAll("body *")).filter((e) => {
          if (e.closest(".md-bar, .md-dock, [data-modal-root], nav.md-nav, [data-skip-link]")) return false;
          const cs = getComputedStyle(e);
          if (cs.display === "none" || cs.visibility === "hidden" || cs.position === "fixed") return false;
          const b = e.getBoundingClientRect();
          if (b.height < 6 || b.width < 6) return false;
          return (
            Array.from(e.childNodes).some((n) => n.nodeType === 3 && (n.nodeValue ?? "").trim()) ||
            /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(e.tagName)
          );
        });
        const lastBottom = Math.max(...leaves.map((e) => e.getBoundingClientRect().bottom));
        return { ...worst, clear: Math.round(coverTop - lastBottom), roots: roots.length };
      });
      expect(r.roots, "没找到 .md-root，用例失去意义").toBeGreaterThan(0);
      expect(
        r.sum,
        `同一条祖先链上 .md-root 的 padding-bottom 叠加了 ${r.sum}px（单层最大 ${r.max}px）：让位只能算一次`,
      ).toBeLessThanOrEqual(r.max);
      expect(r.clear, "页面末行被固定层（dock / 底栏）盖住了").toBeGreaterThanOrEqual(0);
    });
  }

  test("320px：速查表格在容器内折行，不出现横向滚动条", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, "/reference");
    // 速查页不用 `Deferred`（瀑布流列高由整组面板决定，见 `modern_page.rs`），表格随页面同步挂载；
    // 这里仍用 poll 只是等 `open()` 之后的首轮布局，数量必须正好是九张：丢一张表不能悄悄通过。
    await expect
      .poll(() => page.locator(".md-table-fit .md-table").count(), { timeout: 5_000 })
      .toBe(EXPECTED_REFERENCE_TABLES);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, "整页不得横向滚动").toBeLessThanOrEqual(1);

    // 逐张量，不抽样 —— 四列（操作证）、三列长文本（RST / 发射类别 / 短句）与两列
    // （标识构成）在 320px 下都可能被不可断的长词撑开，漏一类就是回归。
    const tables = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>(".md-table-fit")).map((wrap) => {
        const el = wrap.querySelector<HTMLElement>(".md-table");
        return {
          label: el?.getAttribute("aria-label") ?? "(无表名)",
          wrap: wrap.clientWidth,
          content: wrap.scrollWidth,
          table: el ? Math.round(el.getBoundingClientRect().width) : 0,
          rows: el?.querySelectorAll("tbody tr").length ?? 0,
          overflowX: getComputedStyle(wrap).overflowX,
        };
      }),
    );
    expect(tables.length, `速查页应有 ${EXPECTED_REFERENCE_TABLES} 张贴合表格`).toBe(EXPECTED_REFERENCE_TABLES);
    for (const t of tables) {
      expect(t.rows, `${t.label} 没渲染出行`).toBeGreaterThan(0);
      // 横向滚动只作兜底（极长的公式串）；320px 下的正常路径是折行，不是横滚。
      expect(t.overflowX, `${t.label} 的容器要保留兜底横滚`).toBe("auto");
      expect(
        t.content - t.wrap,
        `${t.label} 在 320px 下出现横向滚动（内容 ${t.content} > 容器 ${t.wrap}）`,
      ).toBeLessThanOrEqual(1);
      expect(t.table, `${t.label} 比容器还宽`).toBeLessThanOrEqual(t.wrap + 1);
    }

    // 兜底：真被极长的公式串撑开时，那个容器必须能用键盘滚（axe: scrollable-region-focusable）。
    // 不筛 overflow 再循环 —— 九张表都不溢出时那会是一条空断言。这里对每张表断言
    // 「溢出 ⇔ 进 Tab 序 + 有区域语义」，两个方向都成立：不溢出时不进 Tab 序（`ui::Table`
    // 只在溢出时才加 `tabindex` / `role`），一旦溢出就必须能键盘滚且区域有名字。
    const regions = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>(".md-table-fit")).map((el) => ({
        overflow: el.scrollWidth > el.clientWidth,
        tabindex: el.getAttribute("tabindex"),
        role: el.getAttribute("role"),
        label: el.getAttribute("aria-label"),
      })),
    );
    expect(regions.length).toBe(EXPECTED_REFERENCE_TABLES);
    for (const r of regions) {
      const name = r.label ?? "(无表名)";
      expect(r.tabindex === "0", `${name} 的 tabindex 与是否溢出不一致`).toBe(r.overflow);
      expect(r.role === "region", `${name} 的 role 与是否溢出不一致`).toBe(r.overflow);
      if (r.overflow) expect(r.label, `${name} 溢出但没有可访问名`).toBeTruthy();
    }
  });

  // 320 下顶栏右侧的余量曾是 0，任何一个新入口都会立刻溢出（360 档收掉品牌文字，见 docs/ui/modern.md §3）。
  // 360 那一档把品牌**文字**收掉、只留站标，并靠 `aria-label` 保住可访问名。
  test("320px：顶栏品牌只留站标、链接仍可被读屏识别", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, "/");

    const narrow = await page.evaluate(() => {
      const brand = document.querySelector(".md-brand");
      const text = document.querySelector(".md-brand-text");
      const actions = document.querySelector(".md-nav-actions");
      const inner = document.querySelector(".md-nav-inner, .md-shell");
      const r = (el: Element | null) => (el ? el.getBoundingClientRect() : null);
      const a = r(actions);
      const i = r(inner);
      return {
        textShown: text ? getComputedStyle(text).display !== "none" : true,
        brandWidth: r(brand)?.width ?? 0,
        slack: a && i ? Math.round(i.right - a.right) : -1,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(narrow.textShown, "320 下品牌文字应收起").toBe(false);
    expect(narrow.brandWidth, "只剩站标，宽度应远小于带文字时（约 131px）").toBeLessThan(60);
    expect(narrow.slack, "右侧操作区与内容边界之间必须留出余量").toBeGreaterThanOrEqual(12);
    expect(narrow.overflow).toBeLessThanOrEqual(1);
    // 可访问名不能依赖被 `display:none` 的文字。
    await expect(page.getByRole("link", { name: "业余无线电" })).toHaveCount(1);
  });

  test("390px：品牌文字仍然显示（折叠只在 360 以下）", async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 390, height: 720 });
    await open(page, "/");
    const shown = await page.evaluate(() => {
      const text = document.querySelector(".md-brand-text");
      return text ? getComputedStyle(text).display !== "none" : false;
    });
    expect(shown, "390 是主流手机宽度，品牌名不该消失").toBe(true);
  });

  // 知识卡片的 7fr / 5fr 双栏（`.md-cols-7-5`）：900 起并排，899 回到单列。
  test("900 / 899px：知识卡片主辅双栏的分界", async ({ page }) => {
    await seed(page);
    await open(page, "/cards?deck=phonetic");
    await page.setViewportSize({ width: 900, height: 900 });
    await waitSettled(page);
    expect(await gridColumns(page, ".md-cols-7-5"), "900 应是两栏").toBe(2);
    await page.setViewportSize({ width: 899, height: 900 });
    await waitSettled(page);
    expect(await gridColumns(page, ".md-cols-7-5"), "899 应回到单列").toBe(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);
  });
});
