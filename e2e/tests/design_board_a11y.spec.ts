import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { AXE_DISABLED_RULES, expect, settleFrames, test } from "./fixtures";
import { expectScrollRegion, expectVerticalScroll } from "./scroll_region";
import { boundaries, changedColumns, gridColumns, gridSelector, phoneGrids } from "./board_layout";

// S9 设计板独立预览的 axe 抽样：覆盖手绘路由板、pg_* 生成板、亮 / 暗主题与三档移动预览。
// 设计板不在产品 dist 里（release 服务器只托管站点），默认 e2e / CI 由 playwright.config.ts
// 起第二个静态服务按仓库根托管它；E2E_BASE_URL 指到外部站点时该服务不起，改由
// E2E_DESIGN_URL 给出设计板服务的地址（例如 `E2E_DESIGN_URL=http://127.0.0.1:8000`，
// 服务用 `python3 -m http.server 8000` 在仓库根起）。
// 325 个模块脚本只加载一次，后续板切换走 S9.setBoard，避免并发下把静态服务压成排队。

// 每张板的首载要并发拉 341 个静态文件；多 worker 同时首载会让本地静态服务重置连接
// （net::ERR_CONNECTION_RESET，板内容挂不齐 → waitForFunction 超时）。这份 spec 串行跑，
// 一次只加载一张板，整份约 24s，换来稳定。
test.describe.configure({ mode: "serial" });

const DESIGN_ORIGIN =
  process.env.E2E_DESIGN_URL ?? `http://127.0.0.1:${process.env.E2E_DESIGN_PORT ?? "4174"}`;
const DESIGN_BOARD = `${DESIGN_ORIGIN}/docs/design/modern/s9-console-design.html`;
const THEMES = ["dark", "light"] as const;
const MOBILE_WIDTHS = [360, 390, 480] as const;
const BOARD_IDS = [
  "home",
  "practice",
  "dashboard",
  // 原来写的是 "license"，但 S9.pages 里没有这个 id：setBoard 会静默留在上一块板，
  // 断言看似通过、实际没测到目标板。换成同属手绘板、且 id 确定存在的 exam。
  "exam",
  "pg_solar",
  "pg_cheat_sheet",
] as const;

type Theme = (typeof THEMES)[number];

type DesignRuntime = {
  pages: unknown[];
  /// 板 id → 渲染函数；某支页面脚本没加载完时会缺键，`render` 只画「待补设计板」。
  B?: Record<string, unknown>;
  state: {
    theme: Theme;
    mobile: 0 | 1;
    mobileWidth: number;
  };
  setBoard: (id: string) => void;
  routeDataContract: (path: string, key: string) => unknown;
};

function collectProblems(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  return problems;
}

/** 首载失败最多整页重来几次（每次约 15s 等就绪，比一次赌 60s 稳）。 */
const PREPARE_ATTEMPTS = 3;
/**
 * 等运行时就绪的上限。**必须明显短于用例超时**：不设上限时，一次坏加载会把整个用例的 60s
 * 吃光，后面的重试永远轮不到（超时后 `page.reload` 只会拿到 browser closed）。
 */
const RUNTIME_READY_TIMEOUT = 15_000;

/**
 * 首载 325 支脚本时，本地静态服务偶尔会 reset 其中一支（`net::ERR_CONNECTION_RESET`，
 * 见文件头注释）。页面脚本缺了还有 `ensureBoardScript` 兜底；**片段脚本**缺了更隐蔽：
 * 运行时照样就绪，直到某张板调用 `F.spectrum()` 才炸成 `F.spectrum is not a function`。
 * 样式表被 reset 同样不会阻塞 load，运行时照样就绪，但页面会按无样式排版，
 * 移动预览宽度直接失守（`responsive.css` 缺失时 detectOverflow 返回 doc/screen 双 true）。
 * 资源错误不冒泡，只能在捕获阶段听到，所以首载前挂监听记下没加载成功的脚本与样式表地址。
 */
function trackFailedAssets() {
  const scope = window as unknown as { __failedAssets?: string[] };
  scope.__failedAssets = [];
  window.addEventListener(
    "error",
    (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "SCRIPT") {
        scope.__failedAssets?.push((target as HTMLScriptElement).src);
      } else if (
        target?.tagName === "LINK"
        && (target as HTMLLinkElement).rel === "stylesheet"
      ) {
        scope.__failedAssets?.push((target as HTMLLinkElement).href);
      }
    },
    true,
  );
}

async function prepareBoard(
  page: Page,
  theme: Theme,
  problems: string[],
  mobileWidth?: number,
) {
  await page.addInitScript(trackFailedAssets);
  let failedAssets: string[] = [];
  for (let attempt = 1; attempt <= PREPARE_ATTEMPTS; attempt += 1) {
    // 失败那一轮记下的 console 错误不算数：重试后干净加载才是这块板的样子。
    // 最后一轮（成功的那一轮）的错误会留着，交互期的异常仍然会被抓到。
    problems.length = 0;
    await page.setViewportSize({
      width: mobileWidth ?? 1280,
      height: mobileWidth ? 844 : 900,
    });
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(DESIGN_BOARD, { timeout: 30_000 });
    const ready = await waitForBoardRuntime(page)
      .then(() => true)
      .catch(() => false);
    if (!ready) continue;
    failedAssets = await page.evaluate(
      () => (window as unknown as { __failedAssets?: string[] }).__failedAssets ?? [],
    );
    // 掉了一支片段脚本时运行时仍然「就绪」，但这块板渲染到缺的那支就会抛异常；
    // 这条 console 错误也会留在 problems 里，所以整页重来，别把半截页面带进断言。
    // 掉了样式表同理：运行时与安全树都看不出问题，失守的是排版。
    if (failedAssets.length > 0) continue;
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    return;
  }
  throw new Error(
    `${PREPARE_ATTEMPTS} 次加载后设计板仍未就绪（首载 325 支脚本，静态服务重置连接见文件头注释）`
      + (failedAssets.length > 0 ? `；最后一次没加载成功的资源：${failedAssets.join("、")}` : ""),
  );
}

async function waitForBoardRuntime(page: Page) {
  await page.waitForFunction(() => {
    const runtime = (
      window as unknown as {
        S9?: {
          pages?: unknown[];
          setBoard?: unknown;
          routeDataContract?: unknown;
        };
      }
    ).S9;
    return (
      Array.isArray(runtime?.pages)
      && runtime.pages.length >= 186
      && typeof runtime.setBoard === "function"
      && typeof runtime.routeDataContract === "function"
      && !!document.querySelector("#board .s9-page")
    );
  }, undefined, { timeout: RUNTIME_READY_TIMEOUT });
}

/**
 * 341 支脚本并发首载，本地静态服务偶尔会 reset 其中一支（`net::ERR_CONNECTION_RESET`，
 * 见文件头注释）。被 reset 的恰好是某张板的页面脚本时，`S9.B` 里就缺这个键，
 * `render` 只画一行「待补设计板」，`.s9-page` 永远等不到。单支脚本按需重拉即可，
 * 比整页重载（再拉 341 个文件）便宜，也不会动到其它已加载的板。
 */
async function ensureBoardScript(page: Page, board: string) {
  const loaded = await page.evaluate(async (id) => {
    const runtime = (window as unknown as { S9: DesignRuntime }).S9;
    if (typeof runtime.B?.[id] === "function") return true;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const ok = await new Promise<boolean>((resolve) => {
        const script = document.createElement("script");
        script.src = `s9/src/pages/${id}.js?retry=${attempt}`;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
      if (ok && typeof runtime.B?.[id] === "function") return true;
    }
    return false;
  }, board);
  if (!loaded) {
    throw new Error(`设计板脚本 ${board}.js 连续重试后仍未加载（静态服务连接被重置）`);
  }
}

async function renderBoard(page: Page, board: string, theme: Theme, mobileWidth?: number) {
  // 板 id 不存在时 setBoard 会静默留在上一块板，断言照样过 —— 先点名，别让用例空转。
  const known = await page.evaluate(
    (id) => (window as unknown as { S9: { pages: { id: string }[] } }).S9.pages.some((p) => p.id === id),
    board,
  );
  if (!known) throw new Error(`设计板 ${board} 不在 S9.pages 里：BOARD_IDS 已过期`);
  await ensureBoardScript(page, board);
  await page.evaluate(
    ({ board, theme, mobileWidth }) => {
      const runtime = (window as unknown as { S9: DesignRuntime }).S9;
      runtime.state.mobile = mobileWidth ? 1 : 0;
      runtime.state.mobileWidth = mobileWidth ?? 390;
      runtime.state.theme = theme;
      runtime.setBoard(board);
    },
    { board, theme, mobileWidth },
  );

  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  // setBoard 是同步的：直接读运行时当前板，别让「设置了没生效」也被算通过。
  const active = await page.evaluate(
    () => (window as unknown as { S9: { state: { board: string } } }).S9.state.board,
  );
  expect(active).toBe(board);
  await expect(page.locator("#board .s9-page")).toBeVisible();
  await settleFrames(page);
}

async function switchBoard(page: Page, board: string, theme: Theme, mobileWidth?: number) {
  await page.emulateMedia({ colorScheme: theme });
  await renderBoard(page, board, theme, mobileWidth);
  if (board.startsWith("pg_")) {
    // 三个契约属性由 `S9.render()` 统一补齐（见 s9-console-design-spec.md），每个 pg_* 都必须有；
    // 以前只有手写的少数页输出，断言因此被删过一次，这里恢复并改为全量守住。
    const root = page.locator("#board .s9-page");
    await expect(root).toHaveAttribute("data-route-board", board);
    await expect(root).toHaveAttribute("data-data-source", /.+/);
    await expect(root).toHaveAttribute("data-availability", /.+/);
    await expect(page.getByText("数据契约 / DATA CONTRACT").first()).toBeVisible();
  } else {
    await expect(
      page.getByText("示意样本 · 非业务读数", { exact: false }).first(),
    ).toBeVisible();
  }
}

function detectOverflow() {
  const root = document.documentElement;
  const screen = document.querySelector("#board .s9-mobile-screen") as HTMLElement | null;
  return {
    // innerWidth 含滚动条；clientWidth 不含，拿它比较会把竖向滚动条误判成横向溢出。
    doc: root.scrollWidth > window.innerWidth + 1,
    // offsetWidth 含边框与滚动条，scrollWidth 超过它才是真的横向溢出。
    screen: screen ? screen.scrollWidth > screen.offsetWidth + 1 : false,
  };
}

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(detectOverflow);
  expect(overflow).toEqual({ doc: false, screen: false });
}

async function expectClean(page: Page) {
  const board = await page.evaluate(
    () => (window as unknown as { S9: { state: { board: string } } }).S9.state.board,
  );
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(AXE_DISABLED_RULES)
    .analyze();
  const summary = results.violations
    .map((violation) => {
      const targets = violation.nodes
        .slice(0, 3)
        .map((node) => node.target.join(" "))
        .join(" | ");
      return `${violation.id}(${violation.nodes.length}): ${violation.help} [${targets}]`;
    })
    .join(" | ");
  expect(summary, `板 ${board}`).toBe("");
}

test("S9 设计板 axe 抽样 · 宽度判据自测与变异验证", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.setContent(`
    <style>
      html, body { margin: 0; }
      #board { width: 320px; }
      .s9-mobile-screen { width: 300px; height: 120px; overflow: auto; }
      .baseline { width: 280px; height: 20px; }
    </style>
    <div id="board"><div class="s9-mobile-screen"><div class="baseline"></div></div></div>
  `);
  await expect(page.locator("#board .s9-mobile-screen")).toHaveCount(1);
  const clean = await page.evaluate(detectOverflow);
  expect(clean).toEqual({ doc: false, screen: false });

  await page.evaluate(() => {
    const screen = document.querySelector("#board .s9-mobile-screen");
    const wide = document.createElement("div");
    wide.id = "screen-probe";
    wide.style.width = "600px";
    wide.style.height = "20px";
    screen?.appendChild(wide);
  });
  await expect(page.locator("#screen-probe")).toHaveCount(1);
  const screenDirty = await page.evaluate(detectOverflow);
  expect(screenDirty.screen).toBe(true);

  await page.evaluate(() => {
    document.getElementById("screen-probe")?.remove();
    const docProbe = document.createElement("div");
    docProbe.id = "doc-probe";
    docProbe.style.width = "1000px";
    docProbe.style.height = "1px";
    document.body.appendChild(docProbe);
  });
  await expect(page.locator("#doc-probe")).toHaveCount(1);
  const docDirty = await page.evaluate(detectOverflow);
  expect(docDirty.doc).toBe(true);

  await page.evaluate(() => document.getElementById("doc-probe")?.remove());
  const restored = await page.evaluate(detectOverflow);
  expect(restored).toEqual({ doc: false, screen: false });
});

for (const theme of THEMES) {
  test(`S9 设计板 axe 抽样 · ${theme} 主题：六个代表板零违规`, async ({ page }) => {
    // 超时要容得下 prepareBoard 的整页重试（3 × 15s），否则重试又会变成「一次赌完」。
    test.setTimeout(180_000);
    const problems = collectProblems(page);
    await prepareBoard(page, theme, problems);
    for (const board of BOARD_IDS) {
      await switchBoard(page, board, theme);
      await expectNoOverflow(page);
      await expectClean(page);
    }
    expect(problems).toEqual([]);
  });
}

for (const width of MOBILE_WIDTHS) {
  test(`S9 设计板 axe 抽样 · ${width}px 移动预览零违规`, async ({ page }) => {
    test.setTimeout(180_000);
    const problems = collectProblems(page);
    await prepareBoard(page, "dark", problems, width);
    for (const [board, theme] of [
      ["pg_solar", "dark"],
      ["home", "light"],
    ] as const) {
      await switchBoard(page, board, theme, width);
      await expectNoOverflow(page);
      await expectClean(page);
    }
    expect(problems).toEqual([]);
  });
}

// PIXEL PRESS 与 S9 是两套独立实现（外壳 / 页面 / token 都不共享），各守一份。
// 抽 4 张代表页 × 日 / 夜：首页（完整设计）、设计总版、结构页、索引页。
const PIXEL_BOARD = `${DESIGN_ORIGIN}/docs/design/pixel/pixel-press.html`;
test("PIXEL PRESS 首页：900+ 两栏、640–899 窄平板专用布局、<640 满宽单列，场景不退形不裁切", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto(`${PIXEL_BOARD}?theme=day#/`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!document.querySelector("#board .pp-hero .pp-lab .pp-lab-scene svg"),
    undefined,
    { timeout: 30_000 },
  );
  await settleFrames(page);
  expect(
    await page.locator(".pp-lab-scene svg ellipse").count(),
    "Pixel 传播场景应保持正圆，不用椭圆拉伸变形",
  ).toBe(0);
  for (const width of [1024, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const hero = document.querySelector(".pp-hero") as HTMLElement;
      return {
        cols: getComputedStyle(hero).gridTemplateColumns.split(" ").length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(layout.cols, `${width}px Pixel 首页首屏应是两栏`).toBe(2);
    expect(layout.overflow, `${width}px Pixel 首页不应横向溢出`).toBeLessThanOrEqual(1);
  }
  for (const width of [899, 768, 640]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const hero = document.querySelector(".pp-hero") as HTMLElement;
      const copy = document.querySelector(".pp-hero-copy") as HTMLElement;
      const side = document.querySelector(".pp-hero-copy-side") as HTMLElement;
      const band = document.querySelector(".pp-band") as HTMLElement;
      const lab = document.querySelector(".pp-lab") as HTMLElement;
      const scene = document.querySelector(".pp-lab-scene") as HTMLElement;
      const sliders = document.querySelector(".pp-lab-sliders") as HTMLElement;
      const readouts = document.querySelector(".pp-lab-readouts") as HTMLElement;
      const head = document.querySelector(".pp-lab-field-head") as HTMLElement;
      const r = (el: Element) => el.getBoundingClientRect();
      const hr = r(hero);
      const cr = r(copy);
      const sr = r(side);
      const br = r(band);
      const lr = r(lab);
      const scr = r(scene);
      const slr = r(sliders);
      return {
        heroCols: getComputedStyle(hero).gridTemplateColumns.split(" ").length,
        copyCols: getComputedStyle(copy).gridTemplateColumns.split(" ").length,
        copyW: cr.width,
        sideDisplay: getComputedStyle(side).display,
        sideW: sr.width,
        bandW: br.width,
        labDisplay: getComputedStyle(lab).display,
        labW: lr.width,
        heroW: hr.width,
        sceneRight: scr.right,
        slidersLeft: slr.left,
        slidersW: slr.width,
        slidersCols: getComputedStyle(sliders).gridTemplateColumns.split(" ").length,
        readoutCols: getComputedStyle(readouts).gridTemplateColumns.split(" ").length,
        headDirection: getComputedStyle(head).flexDirection,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(layout.heroCols, `${width}px Pixel 窄平板应是单列`).toBe(1);
    expect(layout.copyCols, `${width}px 文案应拆成主张 + 右侧信息栏`).toBe(2);
    expect(layout.sideDisplay, `${width}px 右侧信息栏应独立成列`).toBe("flex");
    expect(layout.sideW, `${width}px 右侧信息栏应有足够宽度`).toBeGreaterThan(220);
    expect(layout.bandW, `${width}px BAND 行应通栏`).toBeCloseTo(layout.copyW, 0);
    expect(layout.labDisplay, `${width}px 传播模拟应是两栏网格`).toBe("grid");
    expect(layout.labW, `${width}px 传播模拟应占满整行`).toBeCloseTo(layout.heroW, 0);
    expect(layout.slidersCols, `${width}px 滑杆应纵排`).toBe(1);
    expect(layout.readoutCols, `${width}px 读数应四列`).toBe(4);
    expect(layout.headDirection, `${width}px 滑杆标签与数值应一行两端`).toBe("row");
    expect(layout.slidersW, `${width}px 每根滑杆应有整列宽度`).toBeGreaterThan(220);
    expect(layout.slidersLeft, `${width}px 场景与滑杆应左右分栏`).toBeGreaterThanOrEqual(
      layout.sceneRight - 1,
    );
    expect(layout.overflow, `${width}px Pixel 首页不应横向溢出`).toBeLessThanOrEqual(1);
  }
  for (const width of [480, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const stack = document.querySelector("#board .pp-stack") as HTMLElement;
      const hero = document.querySelector(".pp-hero") as HTMLElement;
      const copy = document.querySelector(".pp-hero-copy") as HTMLElement;
      const side = document.querySelector(".pp-hero-copy-side") as HTMLElement;
      const lab = document.querySelector(".pp-lab") as HTMLElement;
      const scene = document.querySelector(".pp-lab-scene") as HTMLElement;
      const svg = scene.querySelector("svg") as SVGSVGElement;
      const sliders = document.querySelector(".pp-lab-sliders") as HTMLElement;
      const readouts = document.querySelector(".pp-lab-readouts") as HTMLElement;
      const head = document.querySelector(".pp-lab-field-head") as HTMLElement;
      const r = (el: Element) => el.getBoundingClientRect();
      const cr = r(copy);
      const lr = r(lab);
      const sr = r(scene);
      const vr = r(svg);
      return {
        heroCols: getComputedStyle(hero).gridTemplateColumns.split(" ").length,
        copyDisplay: getComputedStyle(copy).display,
        sideDisplay: getComputedStyle(side).display,
        copyW: cr.width,
        labW: lr.width,
        sceneW: sr.width,
        svgW: vr.width,
        svgH: vr.height,
        slidersCols: getComputedStyle(sliders).gridTemplateColumns.split(" ").length,
        readoutCols: getComputedStyle(readouts).gridTemplateColumns.split(" ").length,
        headDirection: getComputedStyle(head).flexDirection,
        stackOverflow: stack.scrollWidth - stack.clientWidth,
      };
    });
    expect(layout.heroCols, `${width}px Pixel 手机档应是单列`).toBe(1);
    expect(layout.copyDisplay, `${width}px 手机档文案应回到单列 flex`).toBe("flex");
    expect(layout.sideDisplay, `${width}px 手机档分组外壳应还原为 contents`).toBe("contents");
    expect(layout.labW, `${width}px 传播模拟应与文案同宽铺满`).toBeCloseTo(layout.copyW, 0);
    expect(layout.sceneW, `${width}px 场景应铺满传播模拟整行`).toBeCloseTo(layout.labW, 0);
    expect(layout.svgH, `${width}px 场景应按 2:1 满宽铺满不变形`).toBeCloseTo(layout.svgW / 2, 0);
    expect(layout.slidersCols, `${width}px 滑杆应三列`).toBe(3);
    expect(layout.readoutCols, `${width}px 读数应两列`).toBe(2);
    expect(layout.headDirection, `${width}px 滑杆标签与数值应上下排`).toBe("column");
    expect(layout.stackOverflow, `${width}px Pixel 页面不应横向溢出`).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 768, height: 900 });
  await settleFrames(page);
  await page.locator('.pp-lab-range[data-lab-range="height"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = "300";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const scene = await page.evaluate(() => {
    const svg = document.querySelector(".pp-lab-scene svg") as SVGSVGElement;
    const vb = svg.viewBox.baseVal;
    const bad: string[] = [];
    for (const el of Array.from(svg.querySelectorAll("g"))) {
      const b = (el as SVGGraphicsElement).getBBox();
      if (b.y < vb.y - 0.5 || b.y + b.height > vb.y + vb.height + 0.5) {
        bad.push(
          `${el.getAttribute("class") ?? "g"}: ${b.y.toFixed(1)}..${(b.y + b.height).toFixed(1)}`,
        );
      }
    }
    return { viewBox: [vb.x, vb.y, vb.width, vb.height], bad };
  });
  expect(scene.bad, `Pixel 场景在最大天线高度下越出 viewBox ${scene.viewBox.join(",")}`).toEqual([]);
  expect(problems).toEqual([]);
});

const PIXEL_ROUTES = ["/", "/_spec", "/practice", "/browse"] as const;
const PIXEL_THEMES = ["day", "night"] as const;

async function openPixelRoute(page: Page, route: string, theme: string) {
  await page.goto(`${PIXEL_BOARD}?theme=${theme}#${route}`, { timeout: 30_000 });
  // 清单 197 条就绪 + 页面已装配（首页的 .pp-stack / 总版的 .pp-master）。
  await page.waitForFunction(
    () => {
      const runtime = (window as unknown as { PRESS?: { manifest?: unknown[] } }).PRESS;
      return (
        Array.isArray(runtime?.manifest)
        && runtime.manifest.length >= 197
        && !!document.querySelector("#board .pp-stack, #board .pp-master")
      );
    },
    undefined,
    { timeout: 30_000 },
  );
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth > window.innerWidth + 1,
  }));
  expect(overflow, `页 ${route} 横向溢出`).toEqual({ doc: false });
}

test("S9 与 PIXEL 设计板：路由只点亮一个调谐指针，波段与产品一致", async ({ page }) => {
  const cases = [
    // 知识页原先把「工具」传给 F.frame，而「更多」又按板 id 独立点亮。
    ["pg_polarization", "/polarization", "更多", "14.200.000", "20m", "USB"],
    ["tools", "/tools", "工具", "144.800.000", "2m", "FM"],
    ["exam", "/exam", "模拟考", "21.150.000", "15m", "USB"],
    ["review", "/cards", "复习", "10.120.000", "30m", "CW"],
    ["mistakes", "/mistakes", "复习", "10.120.000", "30m", "CW"],
    ["dashboard", "/dashboard", "数据", "28.074.000", "10m", "FT8"],
    ["browse", "/browse", "练题", "14.200.000", "20m", "USB"],
    ["home", "/", "首页", "7.040.000", "40m", "CW"],
  ] as const;
  await prepareBoard(page, "dark", []);
  for (const skin of ["s9-frame", "pp-site"] as const) {
    const s9 = skin === "s9-frame";
    const nav = page.locator(`#board .${skin}-nav`);
    const rx = page.locator(`#board .${skin}-rx`);
    for (const [board, route, active, freq, band, mode] of cases) {
      if (s9) await switchBoard(page, board, "dark");
      else await openPixelRoute(page, route, "night");
      await expect(page.locator(s9 ? "#crumb-route" : "#path")).toHaveText(route);
      await expect(rx).toBeVisible();
      if (route === "/polarization") {
        await expect(page.locator("#board .s9-pol-align-note")).toContainText("见第 1 条要点");
      }
      const keys = nav.locator(s9
        ? ":scope > button, .s9-frame-more-trigger"
        : ":scope > a, .pp-site-more-trigger");
      await expect(keys).toHaveCount(7);
      const state = await keys.evaluateAll((els) => els.map((el) => {
        const pointer = getComputedStyle(el, "::after");
        return {
          label: el.textContent!.trim(),
          current: el.hasAttribute("aria-current"),
          height: pointer.content === "none" ? 0 : parseFloat(pointer.height),
        };
      }));
      const tag = `${skin} ${route}`;
      expect(state.filter((key) => key.current).map((key) => key.label), tag).toEqual([active]);
      expect(state.filter((key) => key.height > 0), tag).toEqual([
        { label: active, current: true, height: s9 ? 10 : 8 },
      ]);
      await expect(rx.locator(`.${skin}-vfo-freq`)).toHaveText(freq);
      await expect(rx.locator(`.${skin}-vfo-band`)).toHaveText(s9 ? band : band.toUpperCase());
      await expect(rx.locator(`.${skin}-vfo-mode`)).toHaveText(mode);
    }
    await page.setViewportSize({ width: 1279, height: 900 });
    await expect(rx).toHaveCSS("display", "none");
    await page.setViewportSize({ width: 1280, height: 900 });
  }
});

for (const theme of PIXEL_THEMES) {
  test(`PIXEL PRESS 设计板 axe 抽样 · ${theme} 主题：代表页零违规`, async ({ page }) => {
    test.setTimeout(180_000);
    const problems = collectProblems(page);
    for (const route of PIXEL_ROUTES) {
      await openPixelRoute(page, route, theme);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .disableRules(AXE_DISABLED_RULES)
        .analyze();
      const summary = results.violations
        .map((violation) => {
          const targets = violation.nodes
            .slice(0, 3)
            .map((node) => node.target.join(" "))
            .join(" | ");
          return `${violation.id}(${violation.nodes.length}): ${violation.help} [${targets}]`;
        })
        .join(" | ");
      expect(summary, `页 ${route}`).toBe("");
    }
    expect(problems).toEqual([]);
  });
}

test("设计板首页视口预览：900–1023 两栏，640–899 窄平板专用布局，<640 满宽单列", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(`${DESIGN_BOARD}?embed=1&board=home&theme=dark`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!document.querySelector(".s9-home-hero .s9-lab"),
    undefined,
    { timeout: 30_000 },
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await settleFrames(page);
  const scene = await page.evaluate(() => {
    const svg = document.querySelector(".s9-lab-scene") as SVGSVGElement;
    const vb = svg.viewBox.baseVal;
    const bad: string[] = [];
    const check = (name: string, topY: number, bottomY: number) => {
      if (topY < vb.y - 0.01 || bottomY > vb.y + vb.height + 0.01) bad.push(name);
    };
    for (const el of Array.from(
      svg.querySelectorAll(".s9-lab-chassis, .s9-lab-chassis-dash, .s9-lab-halo, .s9-lab-ring-echo"),
    )) {
      const cy = Number(el.getAttribute("cy"));
      const r = Number(el.getAttribute("r"));
      check((el.getAttribute("class") ?? "").split(" ")[0], cy - r, cy + r);
    }
    for (const el of Array.from(svg.querySelectorAll(".s9-lab-ring"))) {
      const cy = Number(el.getAttribute("cy"));
      const r = Number(el.getAttribute("r"));
      check("md-lab-ring@1.35x", cy - r * 1.35, cy + r * 1.35);
    }
    return { ellipses: svg.querySelectorAll("ellipse").length, bad };
  });
  expect(scene.ellipses, "设计板场景应保持正圆，不用椭圆拉伸变形").toBe(0);
  expect(scene.bad, "设计板场景圆形几何应完整收在 2:1 viewBox 内").toEqual([]);
  for (const width of [1023, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const grid = document.querySelector(".s9-home-hero") as HTMLElement;
      const copy = document.querySelector(".s9-home-copy") as HTMLElement;
      const lab = document.querySelector(".s9-lab") as HTMLElement;
      const g = grid.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      const l = lab.getBoundingClientRect();
      return {
        cols: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        copyW: c.width,
        labW: l.width,
        labGapRight: g.right - l.right,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(layout.cols, `${width}px 设计板首页首屏应是两栏`).toBe(2);
    expect(layout.copyW, `${width}px 左栏应有实际宽度`).toBeGreaterThan(260);
    expect(layout.labW, `${width}px 右栏应铺满所在列`).toBeGreaterThan(260);
    expect(layout.labGapRight, `${width}px 传播模拟不应缩在列中间`).toBeLessThanOrEqual(24);
    expect(layout.overflow, `${width}px 设计板首屏不应横向溢出`).toBeLessThanOrEqual(1);
  }
  for (const width of [899, 768, 640]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const grid = document.querySelector(".s9-home-hero") as HTMLElement;
      const copy = document.querySelector(".s9-home-copy") as HTMLElement;
      const side = document.querySelector(".s9-home-copy-side") as HTMLElement;
      const band = document.querySelector(".s9-home-band") as HTMLElement;
      const lab = document.querySelector(".s9-lab") as HTMLElement;
      const art = document.querySelector(".s9-lab-art") as HTMLElement;
      const controls = document.querySelector(".s9-lab-controls") as HTMLElement;
      const readouts = document.querySelector(".s9-lab-readouts") as HTMLElement;
      const head = document.querySelector(".s9-lab-control-head") as HTMLElement;
      const gr = grid.getBoundingClientRect();
      const cr = copy.getBoundingClientRect();
      const sr = side.getBoundingClientRect();
      const br = band.getBoundingClientRect();
      const lr = lab.getBoundingClientRect();
      const ar = art.getBoundingClientRect();
      const ctr = controls.getBoundingClientRect();
      return {
        cols: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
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
    expect(layout.cols, `${width}px 窄平板应是单列`).toBe(1);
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
    expect(layout.overflow, `${width}px 设计板首屏不应横向溢出`).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 639, height: 900 });
  await settleFrames(page);
  const single = await page.evaluate(() => {
    const grid = document.querySelector(".s9-home-hero") as HTMLElement;
    return getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  });
  expect(single, "639px 回到手机档单列").toBe(1);
  for (const width of [560, 480, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const mobile = await page.evaluate(() => {
      const hero = document.querySelector(".s9-home-hero") as HTMLElement;
      const copy = document.querySelector(".s9-home-copy") as HTMLElement;
      const side = document.querySelector(".s9-home-copy-side") as HTMLElement;
      const lab = document.querySelector(".s9-lab") as HTMLElement;
      const art = document.querySelector(".s9-lab-art") as HTMLElement;
      const a = art.getBoundingClientRect();
      const l = lab.getBoundingClientRect();
      return {
        cols: getComputedStyle(hero).gridTemplateColumns.split(" ").length,
        copyDisplay: getComputedStyle(copy).display,
        sideDisplay: getComputedStyle(side).display,
        labW: l.width,
        artW: a.width,
        artH: a.height,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(mobile.cols, `${width}px 应是单列`).toBe(1);
    expect(mobile.copyDisplay, `${width}px 手机档文案应回到单列 flex`).toBe("flex");
    expect(mobile.sideDisplay, `${width}px 手机档分组外壳应还原为 contents`).toBe("contents");
    expect(Math.abs(mobile.artW - mobile.labW), `${width}px 场景应铺满传播模拟整行`).toBeLessThanOrEqual(1);
    expect(mobile.artH, `${width}px 场景高度应贴合 2:1 画幅`).toBeCloseTo(mobile.artW / 2, 0);
    expect(mobile.overflow, `${width}px 设计板首屏不应横向溢出`).toBeLessThanOrEqual(1);
  }
  expect(problems).toEqual([]);
});

test("S9 与 PIXEL 设计板：巴伦材质表始终具名，仅溢出时提供键盘滚动区", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  for (const skin of ["S9", "PIXEL"]) {
    if (skin === "PIXEL") await page.goto(`${PIXEL_BOARD}?embed=1#/balun`);
    for (const width of [390, 479, 480, 1440]) {
      if (skin === "S9") await switchBoard(page, "pg_balun", "dark", width < 720 ? width : undefined);
      else await page.setViewportSize({ width, height: 900 });
      const wrapper = page.locator(".s9-bn-mix");
      const table = wrapper.getByRole("table", { name: "磁环材质表" });
      await expect(table).toBeVisible();
      await settleFrames(page);
      const tag = `${skin} @ ${width}`;
      expect(await expectScrollRegion(wrapper, "磁环材质表"), tag).toBe(width < 720);
      if (width < 720) {
        const path = page.locator(".s9-bn-readpath");
        await expect(path.getByRole("listitem")).toHaveCount(3);
        const columns = await path.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
        expect(columns, `${tag} 读法索引与产品断点一致`).toBe(width < 480 ? 1 : 3);
        if (skin === "S9") {
          const cell = page.locator(".s9-bn-readout-cell").first();
          await expect(cell, tag).toHaveCSS("padding", width < 480 ? "8px 12px" : "8px 14px");
          await expect(cell.locator("b"), tag).toHaveCSS("font-size", width < 480 ? "21px" : "24px");
        }
      }
      if (skin === "S9") await expect(table.locator("td").first(), tag).toHaveCSS("padding", "4px 8px 4px 14px");
    }
  }
  expect(problems).toEqual([]);
});

test("S9 与 PIXEL 设计板：读法索引、读数带、概念卡和要点行在断点处恢复宽档", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  const columns = (el: Element) => {
    const style = getComputedStyle(el);
    return style.display === "grid" ? style.gridTemplateColumns.split(" ").length : 0;
  };
  const samples = [
    ["balun", "pg_balun", "bn", "readout", 1024],
    ["feedline", "pg_feedline", "fl", "readout", 1024],
    ["antennas", "pg_antennas", "an", "readouts", 720],
    ["antenna-array", "pg_antenna_array", "aa", "readouts", 720],
    ["polarization", "pg_polarization", "pol", "readpath", 720],
    ["aurora", "pg_aurora", "au", "concept-grid", 720],
    ["meteor-scatter", "pg_meteor_scatter", "ms", "concept-grid", 900],
    ["eme", "eme", "eme", "concept-grid", 900],
  ] as const;
  for (const skin of ["S9", "PIXEL"]) {
    for (const [route, id, prefix, kind, breakpoint] of samples) {
      if (skin === "S9") await renderBoard(page, id, "dark");
      else await page.goto(`${PIXEL_BOARD}?embed=1#/${route}`);
      const grid = page.locator(`.s9-${prefix}-${kind}`);
      await expect(grid).toBeVisible();
      const widths = new Set([479, 480, 719, 720, breakpoint - 1, breakpoint]);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await settleFrames(page);
        const tag = `${skin} /${route} @ ${width}`;
        if (kind === "readouts") {
          // 嵌入版没有 S9 的中文字号兜底，不能只测末格的数字增益范围。
          const notes = grid.locator(`.s9-${prefix}-readout-sub`);
          const metrics = await notes.evaluateAll((els) => els.map((el) => {
            const style = getComputedStyle(el);
            return {
              padding: getComputedStyle(el.parentElement!).padding,
              size: style.fontSize,
              chinese: /[\u4e00-\u9fa5]/.test(el.textContent ?? ""),
              leading: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
            };
          }));
          expect(metrics, tag).toHaveLength(4);
          for (const note of metrics) {
            expect.soft(note.padding, tag).toBe("8px 14px 12px");
            expect.soft(note.size, tag).toBe(note.chinese ? "12px" : "10.5px");
            if (prefix === "aa") expect.soft(note.leading, tag).toBeCloseTo(1.4);
          }
          continue;
        }
        if (kind === "concept-grid") {
          expect.soft(await grid.evaluate(columns), tag).toBe(width < breakpoint ? 1 : 2);
          const row = page.locator(`.s9-${prefix}-op`).first();
          expect.soft(await row.evaluate(columns), `${tag} 要点`).toBe(width < 720 ? 2 : 3);
          if (skin === "S9") {
            const titleSize = await grid.locator("h4").first().evaluate((el) => getComputedStyle(el).fontSize);
            expect.soft(titleSize, `${tag} 概念标题`).toBe(width < 480 ? "16px" : "17px");
          }
          continue;
        }
        if (kind === "readout") {
          expect.soft(await grid.evaluate(columns), tag).toBe(width < breakpoint ? 2 : 4);
        }
        // 手机壳只模拟到 480px；在真实视口验证三页的读法索引何时恢复横排。
        const path = page.locator(`.s9-${prefix}-readpath`);
        await expect(path, tag).toHaveCSS("display", width < 720 ? "grid" : "flex");
        if (width < 720) {
          const expected = prefix === "pol" ? 2 : prefix === "bn" && width < 480 ? 1 : 3;
          expect.soft(await path.evaluate(columns), `${tag} 读法索引`).toBe(expected);
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test("S9 与 PIXEL 设计板：区际矩阵、时刻表与横滚区域遵循同一套断点和焦点规则", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  const matrices = [
    ["coordination", "pg_coordination", ".s9-co-matrix-wrap", "grouped"],
    ["eme", "eme", ".s9-eme-tbl-wrap", "pairs"],
    ["license-classes", "pg_license_classes", ".s9-lc-band-scroll", null],
    ["exam-comparison", "pg_exam_comparison", ".s9-ec-matrix-scroll", null],
    ["muf", "pg_muf", ".s9-muf-heat-scroll", null],
  ] as const;
  for (const skin of ["S9", "PIXEL"]) {
    for (const [route, id, selector, reflow] of matrices) {
      if (skin === "PIXEL") await page.goto(`${PIXEL_BOARD}?embed=1#/${route}`);
      for (const width of [1440, 390, 480]) {
        if (skin === "S9") await renderBoard(page, id, "dark", width <= 480 ? width : undefined);
        else await page.setViewportSize({ width, height: 900 });
        const wrapper = page.locator(`ham-scroll-region${selector}`);
        const tag = `${skin} /${route} @ ${width}`;
        await expect(wrapper, tag).toBeVisible();
        await settleFrames(page);
        const overflow = await expectScrollRegion(wrapper);
        if (route === "muf") {
          expect(overflow, tag).toBe(width < 720);
          continue;
        }
        const table = wrapper.getByRole("table");
        await expect(table, tag).toHaveAccessibleName(/\S/);
        if (!reflow) {
          const head = route === "license-classes" ? ".s9-lc-band-head" : ".s9-ec-grid-head";
          await expect(table.locator(head).getByRole("columnheader"), tag).toHaveCount(
            route === "license-classes" ? 5 : 4,
          );
          continue;
        }
        const paired = reflow === "pairs";
        const cards = width < (paired ? 900 : 480);
        await expect(table, tag).toHaveAttribute("data-reflow", reflow);
        await expect(table.getByRole("columnheader"), tag).toHaveCount(paired ? 6 : 3);
        await expect(table, tag).toHaveCSS("display", cards ? "block" : "table");
        if (skin === "S9") {
          const cell = table.locator("tbody td").first();
          const padding = paired ? (cards ? "0px" : "4px 8px") : (cards ? "8px 0px 0px" : "12px 16px");
          await expect(cell, tag).toHaveCSS("padding", padding);
          if (paired) await expect(cell, tag).toHaveCSS("text-align", cards ? "left" : "right");
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test("两套设计板：卫星过境表按实际高度停靠，窄屏保留六个列头", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  for (const skin of ["S9", "PIXEL"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (skin === "S9") await renderBoard(page, "satpass", "dark");
    else await page.goto(`${PIXEL_BOARD}?embed=1#/satellites`);
    const box = page.locator("ham-scroll-region.s9-sat-pass-scroll");
    const table = box.getByRole("table", { name: /^过境列表/ });
    const filter = page.locator(".s9-sat-pass-tools").getByRole("checkbox");
    await expect(table.getByRole("columnheader")).toHaveCount(6);
    // 固定样本只有五行。只增加表内容，验证限高和键盘滚动确实在同一层。
    await table.evaluate(el => {
      const row = el.querySelector(".s9-sat-pass-row")!;
      for (let i = 0; i < 12; i++) el.append(row.cloneNode(true));
    });
    await settleFrames(page);
    await expectVerticalScroll(box, filter, "过境列表");
    await table.evaluate(el => el.querySelectorAll(".s9-sat-pass-row").forEach((row, i) => {
      if (i > 0) row.remove();
    }));
    await settleFrames(page);
    expect(await expectScrollRegion(box)).toBe(false);
    await expect(table).toHaveAccessibleName(/^过境列表/);
    await page.setViewportSize({ width: 800, height: 900 });
    await settleFrames(page);
    const columns = await table.getByRole("row").evaluateAll(rows =>
      rows.map(row => getComputedStyle(row).gridTemplateColumns),
    );
    expect(columns).toHaveLength(2);
    expect(columns[0].split(" ")).toHaveLength(6);
    expect(columns[0]).toBe(columns[1]);
    await page.setViewportSize({ width: 1440, height: 900 });
    if (skin === "S9") await renderBoard(page, "satpass", "dark", 390);
    else await page.setViewportSize({ width: 390, height: 900 });
    await expect(box).toHaveCSS("max-height", "none");
    await expect(table.getByRole("columnheader")).toHaveCount(6);
  }
  expect(problems).toEqual([]);
});

test("设计板：测验判定与计数各自独立，呼号模式由方向键选中", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  for (const [id, key, choice] of [
    ["pg_prefixes", "pfx", "pfx-option"],
    ["pg_phonetic", "phon", "phon-answer"],
    ["pg_rst", "rst-quiz", "rst-quiz-option"],
  ]) {
    await renderBoard(page, id, "dark");
    const feedback = page.locator(`[data-${key}-feedback]`);
    const counter = page.locator(`[data-${key}-right], [data-${key}-wrong]`);
    const option = page.locator(`[data-act="${choice}"]`).first();
    const next = feedback.getByRole("button", { name: /下一题/ });
    await expect(counter).toHaveText(["0", "0"]);
    const gap = key === "phon" ? "4px 8px" : "8px";
    await expect(feedback).toHaveCSS("gap", gap);
    await expect(feedback.getByRole("status")).toHaveCSS("gap", gap);
    await expect(feedback.getByRole("status").getByRole("button")).toHaveCount(0);
    await option.click();
    await expect(next).toBeFocused();
    await expect(feedback.getByRole("status")).toContainText(/回答正确|回答错误/);
    const score = await counter.allTextContents();
    expect([...score].sort()).toEqual(["0", "1"]);
    await next.click();
    await expect(feedback).toHaveAttribute("data-tone", "idle");
    await expect(option).toBeEnabled();
    await expect(counter).toHaveText(score);
  }
  await renderBoard(page, "pg_callsign_copy", "dark");
  for (const skin of ["S9", "PIXEL"]) {
    if (skin === "PIXEL") await page.goto(`${PIXEL_BOARD}?embed=1#/callsign-copy`);
    const radios = page.locator(".s9-copy-sources").getByRole("radio");
    await expect(radios).toHaveCount(2);
    await expect(radios.first()).toBeChecked();
    await radios.first().press("ArrowRight");
    await expect(radios.last()).toBeFocused();
    await expect(radios.last()).toBeChecked();
    await expect(radios.first()).not.toBeChecked();
  }
  expect(problems).toEqual([]);
});

test("两套设计板：收藏筛选和删除可分别操作，删掉当前组回到全部", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  await renderBoard(page, "pg_bookmarks", "dark");
  for (const skin of ["S9", "PIXEL"]) {
    if (skin === "PIXEL") await page.goto(`${PIXEL_BOARD}?embed=1#/bookmarks`);
    const group = page.getByRole("group", { name: "分组", exact: true });
    const all = group.getByRole("button", { name: "全部", exact: true });
    const filter = group.getByRole("button", { name: /^必考/ });
    const remove = group.getByRole("button", { name: "删除分组 必考" });
    await expect(group.getByRole("button", { pressed: true })).toHaveText("全部");
    await filter.press("Enter");
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(all).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('[data-bm-row][data-g="必考"]:visible').first()).toBeVisible();
    await expect(page.locator('[data-bm-row]:not([data-g="必考"]):visible')).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(remove).toBeFocused();
    await remove.press("Enter");
    await expect(filter).toHaveCount(0);
    await expect(group.getByRole("button", { pressed: true })).toHaveText("全部");
    await expect(all).toBeFocused();
    await expect(page.locator('[data-bm-row][data-g="必考"]')).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});

test("设计板与产品：断点两侧及临界像素的可见网格一致", async ({ page, context }) => {
  test.setTimeout(360_000);
  await prepareBoard(page, "dark", []);
  const app = await context.newPage();
  const press = await context.newPage();
  await app.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  const boards = await page.evaluate(() => Object.fromEntries(
    (window as unknown as { S9: { pages: { route: string; id: string }[] } }).S9.pages.map(
      ({ route, id }) => [route, id],
    ),
  ));
  const differences: string[] = [];
  for (const [slug, specs] of Object.entries(boundaries)) {
    const route = `/${slug}`;
    await Promise.all([
      app.goto(route),
      renderBoard(page, boards[route], "dark"),
      press.goto(`${PIXEL_BOARD}?embed=1#${route}`),
    ]);
    const first = Object.values(specs)[0].split(" ")[0];
    await expect(app.locator(gridSelector(first, true)).first()).toBeVisible();
    await expect(press.locator(gridSelector(first, false)).first()).toBeVisible();
    for (const [edge, keys] of Object.entries(specs)) {
      const names = keys.split(" ");
      for (const width of [+edge - 1, +edge, +edge + 1]) {
        const [actual, design, pixel] = await Promise.all([
          gridColumns(app, width, names, true),
          gridColumns(page, width, names),
          gridColumns(press, width, names),
        ]);
        for (const key of names) {
          if (actual[key] !== design[key] || actual[key] !== pixel[key]) {
            differences.push(`${route} ${width} ${key} 产品/S9/Press ${actual[key]}/${design[key]}/${pixel[key]}`);
          }
        }
      }
    }
  }
  expect(differences).toEqual([]);
});

test("设计板网格判据：检测实际折列，排除跨格和设计说明", async ({ page }) => {
  await page.setContent(`
    <div id="board"><div class="s9-page">
      <div class="s9-check-grid" style="display:grid;grid-template-columns:1fr 1fr">
        <span>甲</span><span>乙</span><span hidden>丙</span>
      </div>
      <div class="s9-check-contract">
        <div class="s9-check-sample" style="display:grid"><span>甲</span><span>乙</span></div>
      </div>
    </div></div>`);
  const sample = async () => (await page.evaluate(phoneGrids)).grids;
  const original = await sample();
  expect(original).toEqual({ "s9-check-grid": [2, 2, 2] });
  const read = original["s9-check-grid"];
  expect(changedColumns(read, [2, 4, 2])).toBe(false);
  expect(changedColumns(read, [3, 1, 1])).toBe(false);
  await page.locator(".s9-check-grid").evaluate(el => el.style.gridTemplateColumns = "1fr");
  expect(changedColumns(read, (await sample())["s9-check-grid"])).toBe(true);
});

test("设计板全路由：390px 实宽与手机壳同列、标题引用有效且无横向越界", async ({ page }) => {
  test.setTimeout(240_000);
  await prepareBoard(page, "dark", []);
  // 测量终态几何；逐页等待数百次入场动效既拖慢回归，也会把位移当成横向越界。
  await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
  const routes = await page.evaluate(() =>
    (window as unknown as { S9: { pages: { route: string; id: string }[] } }).S9.pages
      .filter(p => p.route.startsWith("/")).map(({ route, id }) => ({ route, id })),
  );
  expect(routes.length).toBeGreaterThanOrEqual(186);
  const full = new Map<string, ReturnType<typeof phoneGrids>["grids"]>();
  const errors: string[] = [];
  for (const shell of [false, true]) {
    await page.setViewportSize({ width: shell ? 1440 : 390, height: 960 });
    for (const { route, id } of routes) {
      await renderBoard(page, id, "dark", shell ? 390 : undefined);
      const { grids, overflow } = await page.evaluate(phoneGrids);
      const tag = `${route} ${shell ? "手机壳" : "实宽"}`;
      if (overflow > 1) errors.push(`${tag} 越界 ${overflow}px`);
      const missing = await page.locator("#board .s9-page [aria-labelledby]").evaluateAll(
        nodes => nodes.flatMap(e => e.getAttribute("aria-labelledby")!.split(/\s+/))
          .filter(id => !document.getElementById(id)),
      );
      if (missing.length) errors.push(`${tag} 标题缺失 ${missing.join(" ")}`);
      if (!shell) {
        full.set(route, grids);
        continue;
      }
      for (const [key, layout] of Object.entries(grids)) {
        const ref = full.get(route)![key];
        if (ref && changedColumns(ref, layout)) {
          errors.push(`${route} ${key} 实宽/壳 ${ref[1]}/${layout[1]}`);
        }
      }
    }
  }
  expect.soft(full.get("/bandplan")?.["s9-bp-rack-rows"]?.[1]).toBe(1);
  expect.soft(full.get("/log")?.["s9-log-stats"]?.[1]).toBe(2);
  expect(errors).toEqual([]);
});

test("PIXEL PRESS 全路由：390px 实宽与手机壳同列、标题引用有效且无横向越界", async ({ page }) => {
  test.setTimeout(480_000);
  await page.addInitScript(() => {
    const style = document.createElement("style");
    style.textContent = "*, *::before, *::after { animation: none !important; transition: none !important; }";
    document.documentElement.append(style);
  });
  await page.goto(`${PIXEL_BOARD}?embed=1#/`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!(window as unknown as { PRESS?: { manifest?: unknown[] } }).PRESS?.manifest,
    undefined,
    { timeout: 30_000 },
  );
  const routes = await page.evaluate(() =>
    (window as unknown as { PRESS: { manifest: { path: string; master?: boolean }[] } }).PRESS.manifest
      .filter((entry) => entry.path.startsWith("/") && !entry.master && !entry.path.startsWith("/_"))
      .map((entry) => entry.path),
  );
  expect(routes.length).toBeGreaterThanOrEqual(186);
  const full = new Map<string, ReturnType<typeof phoneGrids>["grids"]>();
  const errors: string[] = [];

  for (const shell of [false, true]) {
    await page.setViewportSize({ width: shell ? 1440 : 390, height: 960 });
    for (const route of routes) {
      if (shell) {
        await page.goto(`${PIXEL_BOARD}?w=390#${route}`, { timeout: 30_000 });
        await page.waitForSelector(".pr-preview-iframe", { timeout: 15_000 });
        const frame = page.frames().find((item) => item.url().includes("embed=1"));
        expect(frame, `${route} 手机壳 iframe`).toBeTruthy();
        await frame!.waitForSelector("#board", { timeout: 15_000 });
        await settleFrames(page);
        const overflow = await frame!.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const tag = `${route} 手机壳`;
        if (overflow > 1) errors.push(`${tag} 越界 ${overflow}px`);
        const hasS9 = await frame!.locator("#board .s9-page").count();
        if (hasS9) {
          const { grids } = await frame!.evaluate(phoneGrids);
          const missing = await frame!.locator("#board .s9-page [aria-labelledby]").evaluateAll((nodes) =>
            nodes.flatMap((e) => e.getAttribute("aria-labelledby")!.split(/\s+/))
              .filter((id) => !document.getElementById(id)),
          );
          if (missing.length) errors.push(`${tag} 标题缺失 ${missing.join(" ")}`);
          for (const [key, layout] of Object.entries(grids)) {
            const ref = full.get(route)?.[key];
            if (ref && changedColumns(ref, layout)) {
              errors.push(`${route} ${key} 实宽/壳 ${ref[1]}/${layout[1]}`);
            }
          }
        }
        continue;
      }
      await page.goto(`${PIXEL_BOARD}?embed=1#${route}`, { timeout: 30_000 });
      await page.waitForSelector("#board", { timeout: 15_000 });
      await settleFrames(page);
      const tag = `${route} 实宽`;
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) errors.push(`${tag} 越界 ${overflow}px`);
      if (await page.locator("#board .s9-page").count()) {
        const { grids } = await page.evaluate(phoneGrids);
        const missing = await page.locator("#board .s9-page [aria-labelledby]").evaluateAll((nodes) =>
          nodes.flatMap((e) => e.getAttribute("aria-labelledby")!.split(/\s+/))
            .filter((id) => !document.getElementById(id)),
        );
        if (missing.length) errors.push(`${tag} 标题缺失 ${missing.join(" ")}`);
        full.set(route, grids);
      } else {
        full.set(route, {});
      }
    }
  }
  expect(errors).toEqual([]);
});

test("S9 与 PIXEL 设计板：波段架、正册构成轨和子段色条一致", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  await switchBoard(page, "pg_bandplan", "dark");
  await page.setViewportSize({ width: 768, height: 900 });
  for (const skin of ["S9", "PIXEL"]) {
    if (skin === "PIXEL") await page.goto(`${PIXEL_BOARD}?embed=1#/bandplan`);
    const board = page.locator(".s9-bp-page");
    await expect(board.locator(".s9-bp-segdot")).toHaveCount(33);
    await expect(board.locator(".s9-bp-readouts")).toContainText("15m 已扣除信标保护带");
    await expect(board.locator(".s9-bp-group-title").nth(1)).toHaveText("160m 与 HF 低段");
    await expect(board.locator(".s9-bp-group-en").first()).toHaveText("长波与中波");
    const bands = board.locator(".s9-bp-register").getByRole("article");
    await expect(bands).toHaveCount(15);
    const names = await bands.locator("h4").allTextContents();
    expect(new Set(names).size, skin).toBe(15);
    for (const [i, name] of names.entries()) {
      await expect(bands.nth(i)).toHaveAccessibleName(name);
    }
    const mf = board.getByRole("article", { name: "160m", exact: true });
    await expect(mf.locator(".s9-bp-chip").first()).toHaveText("MF · MHz");
    await settleFrames(page);
    const { dots, bars, rack, keys, note } = await board.evaluate((root) => {
      const paint = (selector: string) => Array.from(root.querySelectorAll(selector), (node) => {
        const style = getComputedStyle(node);
        return style.backgroundImage === "none" ? style.backgroundColor : style.backgroundImage;
      });
      const legend = root.querySelector(".s9-bp-rack-legend")!;
      return {
        dots: paint(".s9-bp-segdot"),
        bars: paint(".s9-bp-bar .s9-bp-seg"),
        rack: paint(".s9-bp-rack-track i"),
        keys: Array.from(legend.querySelectorAll("[data-modes]"), (el) => el.getBoundingClientRect().width),
        note: legend.querySelector(".s9-bp-rack-legend-note")!.getBoundingClientRect().width,
      };
    });
    expect(dots, skin).not.toContain("rgba(0, 0, 0, 0)");
    expect(dots.filter((paint) => paint.startsWith("repeating-linear-gradient")), skin).toHaveLength(9);
    expect(bars, skin).toEqual(dots);
    expect(rack, skin).toEqual(dots);
    expect(keys, skin).toHaveLength(3);
    expect(Math.max(...keys) - Math.min(...keys), skin).toBeLessThan(1);
    expect(note, skin).toBeCloseTo((await board.locator(".s9-bp-rack-legend").boundingBox())!.width, 0);
  }
  expect(problems).toEqual([]);
});

test("S9 与 PIXEL 设计板：China Ham 频段梯与 Cabrillo 样例卡在页头纵排时铺满整行", async ({ page }) => {
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  // Cabrillo 在 1024 仍纵排；China Ham 在 1024 已恢复桌面右栏。
  const samples = [
    ["china-ham", "chm", "band", 1023],
    ["cabrillo", "cb", "head-sample", 1024],
  ] as const;
  for (const skin of ["S9", "PIXEL"]) {
    for (const [route, prefix, card, stackedMax] of samples) {
      const board = `pg_${route.replaceAll("-", "_")}`;
      if (skin === "S9") await switchBoard(page, board, "dark");
      else await page.goto(`${PIXEL_BOARD}?embed=1#/${route}`);

      for (const width of [390, 768, 1000, 1001, 1023, 1024, 1025, "手机预览"] as const) {
        let root = page.locator("#board");
        if (width === "手机预览") {
          // 外层保持桌面宽度，分别走 S9 手机壳的属性规则和 PIXEL 的真实 iframe。
          await page.setViewportSize({ width: 1280, height: 900 });
          if (skin === "S9") {
            await switchBoard(page, board, "dark", 480);
            root = page.locator('#board[data-view="mobile"] .s9-mobile-screen');
          } else {
            await page.goto(`${PIXEL_BOARD}?w=480#/${route}`);
            root = page.frameLocator(".pr-preview-iframe").locator("#board");
          }
        } else {
          await page.setViewportSize({ width, height: 900 });
        }
        const tag = `${skin} ${route} @ ${width}`;
        const head = root.locator(`.s9-${prefix}-head`);
        const side = head.locator(`.s9-${prefix}-head-side`);
        const panel = side.locator(`.s9-${prefix}-${card}`);
        await expect(panel).toBeVisible();
        await settleFrames(page);
        const box = (await head.boundingBox())!;
        const main = (await head.locator(`.s9-${prefix}-head-main`).boundingBox())!;
        const rail = (await side.boundingBox())!;
        const actual = (await panel.boundingBox())!;
        if (width === "手机预览" || width <= stackedMax) {
          expect.soft(rail.y, `${tag} 右栏应在页头文字下方`).toBeGreaterThanOrEqual(main.y + main.height);
          expect.soft(rail.width, `${tag} 右栏宽度`).toBeCloseTo(box.width, 0);
          // 只测外栏会漏掉按内容宽度收缩的 QSO 样例卡。
          expect.soft(actual.width, `${tag} 卡片宽度`).toBeCloseTo(box.width, 0);
          expect.soft(actual.x, `${tag} 卡片左边缘`).toBeCloseTo(box.x, 0);
        } else {
          expect(rail.x, tag).toBeGreaterThanOrEqual(main.x + main.width);
          if (prefix === "chm") {
            expect(rail.width, tag).toBeCloseTo(320, 0);
            expect(actual.width, tag).toBeCloseTo(320, 0);
          } else {
            expect(rail.width, tag).toBeLessThanOrEqual(380);
          }
        }
        if (prefix === "chm" && (width === 1000 || width === 1001)) {
          const table = root.locator(".s9-chm-xw2-head");
          await expect(table, tag).toHaveCSS("display", width === 1000 ? "none" : "grid");
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test("S9 与 PIXEL 设计板：平板页头整宽重绘，测量实验室箭尖对齐线尾", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  // 分别覆盖右栏、内卡和图本身被限宽的情况。复用同一页改变宽度，验证重绘而非首帧快照。
  const samples = [
    ["antenna-farm", "af", "figure", 268],
    ["antenna-analyzer", "anz", "plate", 200],
    ["measurement-lab", "mlab", "bench", 187],
  ] as const;
  for (const skin of ["S9", "PIXEL"]) {
    for (const [route, prefix, card, maxHeight] of samples) {
      if (skin === "S9") {
        await switchBoard(page, `pg_${route.replaceAll("-", "_")}`, "dark");
      } else {
        await page.goto(`${PIXEL_BOARD}?embed=1#/${route}`);
      }
      const head = page.locator(`.s9-${prefix}-head`);
      const panel = head.locator(`.s9-${prefix}-${card}`);
      const svg = panel.locator("svg");
      await expect(svg).toBeVisible();
      let previous = 0;
      for (const width of [640, 768]) {
        await page.setViewportSize({ width, height: 900 });
        await settleFrames(page);
        const tag = `${skin} ${route} @ ${width}`;
        const headWidth = (await head.boundingBox())!.width;
        expect((await panel.boundingBox())!.width, tag).toBeCloseTo(headWidth, 0);
        const chart = await svg.evaluate((el: SVGSVGElement) => {
          const box = el.getBoundingClientRect();
          const parent = el.parentElement!;
          const style = getComputedStyle(parent);
          return {
            available: parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
            width: box.width,
            height: box.height,
            viewWidth: el.viewBox.baseVal.width,
          };
        });
        expect(Math.abs(chart.width - chart.available), tag).toBeLessThanOrEqual(1);
        expect(chart.height, tag).toBeLessThanOrEqual(maxHeight + 0.5);
        expect(chart.viewWidth, tag).toBeGreaterThan(previous);
        previous = chart.viewWidth;
        if (prefix === "mlab") {
          const delta = await svg.evaluate((el) => {
            const line = el.querySelector<SVGPathElement>(".s9-mlab-bench-fwd")!;
            const tip = el.querySelector<SVGPathElement>(".s9-mlab-bench-fwd-head")!.getBBox();
            const end = line.getPointAtLength(line.getTotalLength());
            return Math.hypot(tip.x + tip.width - end.x, tip.y + tip.height / 2 - end.y);
          });
          expect(delta, `${tag} 正向箭尖`).toBeLessThan(0.01);
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test("设计板视口宽度可自定义（S9 与 PIXEL 同口径）", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await prepareBoard(page, "dark", problems);
  // S9：VIEWPORT 进入预览 → 预设 768（嵌入 iframe，真实视口）→ 数值 / 手柄键盘调节宽度 → 桌面退出。
  await page.locator('[data-act="mobile-view"]').click();
  await expect(page.locator(".s9-viewport-bar")).toBeVisible();
  await expect(page.locator("#board .s9-mobile-shell")).toHaveCount(1);
  await page.locator('.s9-viewport-bar [data-act="mobile-width"][data-w="768"]').click();
  await expect(page.locator("#board .s9-preview-frame")).toHaveCount(1);
  await page.waitForFunction(
    () => {
      const frame = document.querySelector("#board .s9-preview-frame") as HTMLIFrameElement | null;
      const win = frame?.contentWindow as (Window & { S9?: unknown }) | null;
      return !!win?.S9 && frame?.clientWidth === 768;
    },
    undefined,
    { timeout: 30_000 },
  );
  const embedFrame = page.frames().find((frame) => frame.url().includes("embed=1"));
  expect(embedFrame).toBeTruthy();
  expect(await embedFrame!.evaluate(() => window.innerWidth)).toBe(768);
  const widthInput = page.locator(".s9-viewport-bar [data-vw-input]");
  await widthInput.fill("1024");
  await widthInput.dispatchEvent("change");
  await expect(page.locator("#board .s9-preview-frame")).toHaveJSProperty("clientWidth", 1024);
  await page.locator(".s9-vp-resize").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(widthInput).toHaveValue("1014");
  await page.locator('.s9-viewport-bar [data-act="viewport-desktop"]').click();
  await expect(page.locator("#board > .s9-frame")).toBeVisible();
  expect(problems).toEqual([]);

  // PIXEL：?w=768 恢复同宽 iframe；工具栏「桌面」退出。
  await page.goto(`${PIXEL_BOARD}?w=768#/`, { timeout: 30_000 });
  await page.waitForFunction(
    () => {
      const runtime = (window as unknown as { PRESS?: { manifest?: unknown[] } }).PRESS;
      return (
        Array.isArray(runtime?.manifest)
        && runtime.manifest.length >= 197
        && !!document.querySelector(".pr-preview-frame")
      );
    },
    undefined,
    { timeout: 30_000 },
  );
  await expect(page.locator(".pr-preview-iframe")).toHaveJSProperty("clientWidth", 768);
  await page.locator(".pr-preview-bar .pp-chip").last().click();
  await expect(page.locator(".pr-preview-stage")).toHaveCount(0);
  await expect(page.locator("#view-label")).toHaveText("VIEWPORT");
  expect(problems).toEqual([]);
});

test("S9 设计板嵌入预览：iframe 内键盘调滑杆有效，设置抽屉不再提供视口切换", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${DESIGN_BOARD}?board=home&theme=dark`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!document.querySelector("#board .s9-home"),
    undefined,
    { timeout: 30_000 },
  );
  await page.locator('[data-act="mobile-view"]').click();
  await page.locator('.s9-viewport-bar [data-act="mobile-width"][data-w="768"]').click();
  await page.waitForFunction(
    () => {
      const frame = document.querySelector("#board .s9-preview-frame") as HTMLIFrameElement | null;
      const win = frame?.contentWindow as (Window & { S9?: unknown }) | null;
      return !!win?.S9 && frame?.clientWidth === 768;
    },
    undefined,
    { timeout: 30_000 },
  );
  const embedFrame = page.frames().find((frame) => frame.url().includes("embed=1"));
  expect(embedFrame).toBeTruthy();
  await embedFrame!.waitForFunction(
    () => !!document.querySelector(".s9-home"),
    undefined,
    { timeout: 15_000 },
  );

  const slider = embedFrame!.locator('.s9-home .s9-slider[data-lab-range="freq"]');
  const before = await slider.getAttribute("aria-valuenow");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => slider.getAttribute("aria-valuenow")).not.toBe(before);

  await embedFrame!.locator('.s9-frame [data-act="drawer"]').first().click();
  await embedFrame!.waitForSelector(".s9-drawer");
  await expect(embedFrame!.locator('.s9-drawer [data-act="mobile-width"]')).toHaveCount(0);
  await embedFrame!.evaluate(() => {
    const runtime = (window as unknown as {
      S9: { setPreviewWidth: (width: number, option: { commit: boolean }) => void };
    }).S9;
    runtime.setPreviewWidth(640, { commit: true });
  });
  await expect(embedFrame!.locator(".s9-preview-shell")).toHaveCount(0);
  await expect(embedFrame!.locator(".s9-home")).toBeVisible();
  expect(problems).toEqual([]);
});

test("PIXEL PRESS 视口预览：嵌入 iframe 内按 M / 视口控制不白屏，embed+w 直接加载仍显示页面", async ({ page }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${PIXEL_BOARD}?theme=day#/`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!document.querySelector("#board .pp-hero"),
    undefined,
    { timeout: 30_000 },
  );
  await page.locator("#view").click();
  await page.waitForSelector(".pr-preview-iframe", { timeout: 15_000 });
  const embedFrame = page.frames().find((frame) => frame.url().includes("embed=1"));
  expect(embedFrame).toBeTruthy();
  await embedFrame!.waitForSelector("#board .pp-hero", { timeout: 15_000 });
  await embedFrame!.locator("body").click({ position: { x: 10, y: 200 } });
  await page.keyboard.press("m");
  await expect(embedFrame!.locator("#board .pp-hero")).toBeVisible();

  await embedFrame!.locator('[data-page-act="settings"]').first().click();
  await expect(embedFrame!.locator("#settings")).toBeVisible();
  await expect(embedFrame!.locator(".pr-embed-hide")).toHaveCount(2);
  await expect(embedFrame!.locator("#set-view")).toBeHidden();
  await embedFrame!.evaluate(() => {
    (document.getElementById("set-view") as HTMLButtonElement | null)?.click();
  });
  await expect(embedFrame!.locator("#board .pp-hero")).toBeVisible();

  await page.goto(`${PIXEL_BOARD}?embed=1&w=390#/`, { timeout: 30_000 });
  await page.waitForFunction(
    () => !!document.querySelector("#board .pp-hero"),
    undefined,
    { timeout: 15_000 },
  );
  await expect(page.locator("#board .pp-hero")).toBeVisible();
  expect(problems).toEqual([]);
});
