import { defineConfig, devices } from "@playwright/test";

// 默认用 release 服务器托管 ../dist（需先 `cargo make build-web`）；
// 设置 E2E_BASE_URL 可直接测已运行的站点，例如 trunk dev：E2E_BASE_URL=http://127.0.0.1:3000
const external = process.env.E2E_BASE_URL;
const port = Number(process.env.E2E_PORT ?? 4173);
const baseURL = external ?? `http://127.0.0.1:${port}`;
// 设计板静态服务（托管仓库根）：E2E_BASE_URL 未设置时由本文件启动，
// 端口与 `design_board_a11y.spec.ts` 的默认值保持一致。
const designPort = Number(process.env.E2E_DESIGN_PORT ?? 4174);

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  // 这几套用例（尤其 a11y 扫描）对本地 `trunk serve` 压力很大：worker 拉满时
  // 单个用例会偶发超时（同一批里失败的那条每次都不一样）。压到 2 个 worker 后稳定通过，
  // 总时长基本不变（瓶颈是页面渲染，不是并发度）。机器好 / 压力小时可用 E2E_WORKERS 调大。
  workers: Number(process.env.E2E_WORKERS ?? 2) || 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  // E2E_CHANNEL=chrome 可改用本机已安装的 Chrome，免去下载 Playwright 浏览器
  //
  // 跨内核冒烟默认关闭：需要先 `npx playwright install firefox webkit`，
  // 没装时打开这两个 project 会让每次 `npx playwright test` 都红。
  // 用 `E2E_CROSS=1 npx playwright test --project=firefox --project=webkit` 单独跑。
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], channel: process.env.E2E_CHANNEL } },
    ...(process.env.E2E_CROSS
      ? [
          // 全量用例依赖 Web Serial、假音频设备与 WebGL2，这两个内核跑不了；
          // 只跑 `cross_browser.spec.ts`：核心页面能开、无未捕获异常、三维图有 SVG 回退。
          {
            name: "firefox",
            use: { ...devices["Desktop Firefox"] },
            testMatch: /cross_browser\.spec\.ts/,
          },
          {
            name: "webkit",
            use: { ...devices["Desktop Safari"] },
            testMatch: /cross_browser\.spec\.ts/,
          },
        ]
      : []),
  ],
  // 两个服务：产品 release 服务器（dist/）只托管站点；设计板（docs/design/）不在 dist 里，
  // 由静态服务器按仓库根托管（`design_board_a11y.spec.ts` 经 `E2E_DESIGN_URL` 访问）。
  // E2E_BASE_URL 指到外部站点时两个服务都不起，设计板地址由调用方用 E2E_DESIGN_URL 给出。
  webServer: external
    ? undefined
    : [
        {
          command: "cargo run -q -p ham-web-server --release",
          cwd: "..",
          url: `${baseURL}/healthz`,
          reuseExistingServer: !process.env.CI,
          timeout: 600_000,
          env: { DIST_DIR: process.env.DIST_DIR ?? "dist", HOST: "127.0.0.1", PORT: String(port) },
        },
        {
          // cwd 已指向仓库根：`--directory .` 直接托管仓库根，设计板在 /docs/design/ 下。
          command: `python3 -m http.server ${designPort} --directory .`,
          cwd: "..",
          url: `http://127.0.0.1:${designPort}/docs/design/modern/s9-console-design.html`,
          reuseExistingServer: !process.env.CI,
          timeout: 30_000,
        },
      ],
});
