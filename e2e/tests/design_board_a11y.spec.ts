import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { AXE_DISABLED_RULES, expect, settleFrames, test } from "./fixtures";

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
 * 资源错误不冒泡，只能在捕获阶段听到，所以首载前挂监听记下没加载成功的脚本地址。
 */
function trackFailedScripts() {
  const scope = window as unknown as { __failedScripts?: string[] };
  scope.__failedScripts = [];
  window.addEventListener(
    "error",
    (event) => {
      const target = event.target as HTMLScriptElement | null;
      if (target?.tagName === "SCRIPT") scope.__failedScripts?.push(target.src);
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
  await page.addInitScript(trackFailedScripts);
  let failedScripts: string[] = [];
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
    failedScripts = await page.evaluate(
      () => (window as unknown as { __failedScripts?: string[] }).__failedScripts ?? [],
    );
    // 掉了一支片段脚本时运行时仍然「就绪」，但这块板渲染到缺的那支就会抛异常；
    // 这条 console 错误也会留在 problems 里，所以整页重来，别把半截页面带进断言。
    if (failedScripts.length > 0) continue;
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    return;
  }
  throw new Error(
    `${PREPARE_ATTEMPTS} 次加载后设计板仍未就绪（首载 325 支脚本，静态服务重置连接见文件头注释）`
      + (failedScripts.length > 0 ? `；最后一次没加载成功的脚本：${failedScripts.join("、")}` : ""),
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

async function switchBoard(page: Page, board: string, theme: Theme, mobileWidth?: number) {
  await page.emulateMedia({ colorScheme: theme });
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
