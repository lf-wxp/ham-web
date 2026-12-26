import type { Page } from "@playwright/test";
import {
  bankQuestions,
  expect,
  fromThirdParty,
  mistakeRecord,
  option,
  seedLog,
  settleFrames,
  settleReveal,
  test,
} from "./fixtures";

// 「点了要等一会」的回归守卫。判据都是**结构性**的（某件重活是否被挪到了首帧之后、某个请求是否只发一次），
// 不断言毫秒数：dev 构建比 release 慢一个量级，CI 的机器也不固定，写死阈值只会制造抖动。
// 背景与实测见 `docs/ui/interaction.md` §2 与 `docs/ui/motion.md`「长列表优先分页」。

async function seedModern(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
}

/** 站内导航（路由器拦截的是真实的链接点击，这里放一个临时链接点一下）。 */
async function clientNav(page: Page, href: string) {
  await page.evaluate((h) => {
    const a = document.createElement("a");
    a.href = h;
    document.body.append(a);
    a.click();
    a.remove();
  }, href);
}

/**
 * 站内跳到 `href`，返回新页面**第一次被画出来**那一刻 `selector`（相对 `#route-content`）命中的节点数。
 *
 * 用 `MutationObserver` 记第一次出现，不用逐帧轮询：机器繁忙（并发跑全量）时两帧间隔会被拖长，
 * 轮询一次就可能越过「首帧只有前几张」的中间态，用例间歇红。观察器每次 DOM 变动都回调，不会漏。
 * 「点链接 → 等第一次出现」必须在同一次 `evaluate` 里：跨一次 Playwright 往返就看不到首帧了。
 *
 * - 默认：命中数第一次大于 0 时返回；
 * - `readyText`：改为等路由容器里出现这段文字（如页头），返回那一刻的命中数 —— 可以是 0，
 *   用来断言「页头已在、下面的块还没挂」；
 * - `mark`：在第一个命中的节点上写 `data-mark="1"`，之后断言「补齐只追加、已建好的不重建」。
 * 15 秒内没等到返回 -1。
 */
async function firstFrame(
  page: Page,
  href: string,
  selector: string,
  opts: { readyText?: string; mark?: boolean } = {},
): Promise<number> {
  return page.evaluate(
    ({ href, selector, readyText, mark }) => {
      const root = document.getElementById("route-content") as HTMLElement;
      return new Promise<number>((resolve) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const obs = new MutationObserver(() => {
          if (readyText && !(root.textContent ?? "").includes(readyText)) return;
          const nodes = root.querySelectorAll(selector);
          if (!readyText && nodes.length === 0) return;
          if (mark && nodes[0]) nodes[0].setAttribute("data-mark", "1");
          obs.disconnect();
          clearTimeout(timer);
          resolve(nodes.length);
        });
        obs.observe(root, { childList: true, subtree: true, characterData: true });
        timer = setTimeout(() => {
          obs.disconnect();
          resolve(-1);
        }, 15_000);
        const a = document.createElement("a");
        a.href = href;
        document.body.append(a);
        a.click();
        a.remove();
      });
    },
    { href, selector, readyText: opts.readyText ?? null, mark: opts.mark ?? false },
  );
}

test.describe("响应：重活不挡首帧", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("现代风数字模式：图谱首帧可读，用途索引随后挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const count = await firstFrame(page, "/modes", ".md-dm-use", { readyText: "模式图谱" });
    expect(count, "图谱首次出现时尚未构建用途卡").toBe(0);
    await expect(page.locator(".md-dm-mode")).toHaveCount(19);
    await expect(page.locator(".md-dm-use")).toHaveCount(7);
  });

  test("现代风调制理论：调制链与方式首帧可读，后四块分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 先安装观察器再导航，记录每块首次出现的回调批次；不能只检验最终有六块。
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-mdt-page .md-page-head",
        ".md-mdt-chain .md-mdt-depth-card",
        ".md-mdt-scheme[data-param='phase']",
        ".md-mdt-bw-panel",
        ".md-mdt-fm-panel",
        ".md-mdt-demod-panel",
        ".md-mdt-tips-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/modulation";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和六块面板都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "调制链和方式与页头同步出现").toEqual([batches[0], batches[0]]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "后四块不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `后四块不应合并挂载：${batches}`).toBe(4);
  });

  test("现代风数字通信原理：概念对读与调制阶梯首帧可读，后五块分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-dcm-page .md-page-head",
        ".md-dcm-pairs-panel .md-dcm-pair[data-tone='accent']",
        ".md-dcm-ladder-panel .md-dcm-scheme[data-scheme='16qam']",
        ".md-dcm-formulas-panel",
        ".md-dcm-coding-panel",
        ".md-dcm-weak-panel",
        ".md-dcm-chain-panel",
        ".md-dcm-tips-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/digital-comms";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和七块面板都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "概念对读和调制阶梯与页头同步出现").toEqual([
      batches[0],
      batches[0],
    ]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "后五块不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `后五块不应合并挂载：${batches}`).toBe(5);
  });

  test("现代风 LoRa 专题：身份三读与调制台首帧可读，频段与要点分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-lor-page .md-page-head",
        ".md-lor-identities-panel .md-lor-identity[data-tone='gold']",
        ".md-lor-bench-panel .md-lor-knob[data-key='CR']",
        ".md-lor-bands-panel",
        ".md-lor-tips-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/lora";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和四块面板都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "身份三读和调制台与页头同步出现").toEqual([
      batches[0],
      batches[0],
    ]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "频段与要点不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `频段与要点不应合并挂载：${batches}`).toBe(2);
  });

  test("现代风数字信号处理基础：四个站首帧可读，后五块分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-dsp-page .md-page-head",
        ".md-dsp-stations-panel .md-dsp-station[data-tone='green']",
        ".md-dsp-formulas-panel",
        ".md-dsp-windows-panel",
        ".md-dsp-filters-panel",
        ".md-dsp-chain-panel",
        ".md-dsp-tips-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/dsp";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和六块面板都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "四个站与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "后五块不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `后五块不应合并挂载：${batches}`).toBe(5);
  });

  test("现代风数字语音组网：页头与两块面板首帧可读，后三块分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-dvn-page .md-page-head",
        ".md-dvn-nets-panel .md-dvn-net[data-net='dstar']",
        ".md-dvn-dmr-panel .md-dvn-tier[data-tier='t2']",
        ".md-dvn-tips-digital",
        ".md-dvn-gw-panel",
        ".md-dvn-tips-analog",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/dv-network";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和五块面板都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "数字语音网络与 DMR 机理与页头同步出现").toEqual([
      batches[0],
      batches[0],
    ]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "后三块不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `后三块不应合并挂载：${batches}`).toBe(3);
  });

  test("现代风 RTTY / PSK31：页头与模式带首帧可读，下半版两块分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-rt-page .md-page-head",
        ".md-rt-rack .md-rt-mode[data-mode='rtty']",
        ".md-rt-bands .md-rt-band[data-band='40m']",
        ".md-rt-tips .md-rt-tip[data-domain='power']",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/rtty";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头和模式带都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "模式带与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "波段梯与操作纸条不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `波段梯与操作纸条不应合并挂载：${batches}`).toBe(2);
  });

  test("现代风 FT8 / FT4：页头、主时基与序列台首帧可读，模式盘 / 频段尺 / 四检分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-ft8-page .md-page-head",
        ".md-ft8-time .md-ft8-lane[data-mode='ft8']",
        ".md-ft8-bench .md-ft8-choice",
        ".md-ft8-modes .md-ft8-plate[data-mode='time']",
        ".md-ft8-bands .md-ft8-band[data-band='2m']",
        ".md-ft8-checks .md-ft8-check[data-domain='log']",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/ft8";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、主时基与序列台都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "主时基与序列台与页头同步出现").toEqual([batches[0], batches[0]]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "模式盘、频段尺与四检不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `模式盘、频段尺与四检不应合并挂载：${batches}`).toBe(3);
  });

  test("现代风软件定义无线电 SDR：页头与概念链首帧可读，软件台与在线收听分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-sdr-page .md-page-head",
        ".md-sdr-chain-panel .md-sdr-node[data-tone='gold']",
        ".md-sdr-software-panel",
        ".md-sdr-web-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/sdr";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、概念链、软件台与在线收听都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "概念链与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "软件台与在线收听不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `软件台与在线收听不应合并挂载：${batches}`).toBe(2);
  });

  test("现代风 SDR 硬件与 GNU Radio：页头与选型架首帧可读，流图台与上手链分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-gnu-page .md-page-head",
        ".md-gnu-rack-panel .md-gnu-rig[data-rig='6']",
        ".md-gnu-flow-panel",
        ".md-gnu-tips-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/gnuradio";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、选型架、流图台与上手链都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "选型架与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "流图台与上手链不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `流图台与上手链不应合并挂载：${batches}`).toBe(2);
  });

  test("现代风 Packet Radio：页头与协议栈首帧可读，台站链 / 速率台 / 载荷 / 纪律分别挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-pkt-page .md-page-head",
        ".md-pkt-protocol .md-pkt-frame-cell[data-tone='blue']",
        ".md-pkt-station-panel .md-pkt-station[data-tone='gold']",
        ".md-pkt-rate-panel .md-pkt-modem[data-modem='g3ruh']",
        ".md-pkt-apps-panel .md-pkt-app[data-glyph='mail']",
        ".md-pkt-tips-panel .md-pkt-tip[data-tone='gold']",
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
              root.querySelectorAll<HTMLElement>(".md-pkt-page > [aria-hidden='true']"),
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
        link.href = "/packet";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、协议栈、台站链、速率台、载荷与操作纪律都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "协议栈与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "台站链、速率台、载荷与操作纪律不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `四块不应合并挂载：${batches}`).toBe(4);
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-pkt-station-panel", ".md-pkt-rate-panel", ".md-pkt-apps-panel", ".md-pkt-tips-panel"];
    expect(placeholders).toHaveLength(panels.length);
    for (const [i, selector] of panels.entries()) {
      const height = await page.locator(selector).evaluate((el: HTMLElement) => el.offsetHeight);
      expect(placeholders[i], `${selector} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[i], `${selector} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风常用频率：页头与应急频带首帧可读，频道台延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-fr-page .md-page-head",
        ".md-fr-watch .md-fr-watch-read b",
        ".md-fr-deck .md-fr-guard",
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
              root.querySelectorAll<HTMLElement>(".md-fr-page > [aria-hidden='true']"),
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
        link.href = "/frequencies";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、应急频带与频道台都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "应急频带与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "频道台不得挤进首帧").toBeGreaterThan(batches[0]);
    await page.evaluate(() => document.fonts.ready);
    const height = await page.locator(".md-fr-deck").evaluate((el: HTMLElement) => el.offsetHeight);
    expect(placeholders).toHaveLength(1);
    expect(placeholders[0], "频道台首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "频道台挂载后不应收缩").toBeLessThanOrEqual(height);
  });

  test("现代风频谱波段划分表：页头、读数与 01 正册首帧可读，02–04 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-bd-page .md-page-head",
        ".md-bd-register .md-bd-note",
        ".md-bd-empty .md-bd-erow",
        ".md-bd-fnpanel .md-bd-fnrow",
        ".md-bd-drill .md-bd-option",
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
              root.querySelectorAll<HTMLElement>(".md-bd-page > [aria-hidden='true']"),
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
        link.href = "/bands";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、正册、空带、脚注索引与换算台都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "正册与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "空带不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "脚注索引不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[4], "换算台不得挤进首帧").toBeGreaterThan(batches[0]);
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const empty = document.querySelector(".md-bd-empty") as HTMLElement;
      const fn = document.querySelector(".md-bd-fnpanel") as HTMLElement;
      const drill = document.querySelector(".md-bd-drill") as HTMLElement;
      const prov = document.querySelector(".md-provenance") as HTMLElement;
      return {
        empty: empty.offsetHeight,
        fn: fn.offsetHeight,
        last: prov.getBoundingClientRect().bottom - drill.getBoundingClientRect().top,
      };
    });
    expect(placeholders).toHaveLength(3);
    expect(placeholders[0], "空带首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "空带挂载后不应收缩").toBeLessThanOrEqual(heights.empty);
    expect(placeholders[1], "脚注索引挂载后不应收缩").toBeLessThanOrEqual(heights.fn);
    expect(placeholders[2], "换算台与溯源挂载后不应收缩").toBeLessThanOrEqual(heights.last);
  });

  test("现代风波段规划：页头、读数与 01 窗口首帧可读，02 避让与 03 正册分别挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-bp-page .md-page-head",
        ".md-bp-page .md-readout-band[data-layout='label-first'] > div",
        "#md-bp-windows .md-bp-window",
        "#md-bp-avoids .md-bp-avoid",
        "#md-bp-register .md-bp-band",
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
              root.querySelectorAll<HTMLElement>(".md-bp-page > [aria-hidden='true']"),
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
        link.href = "/bandplan";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、读数、窗口、避让与正册都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "读数与窗口应与页头同步出现").toEqual([batches[0], batches[0]]);
    expect(batches[3], "避让不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[4], "正册不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "避让与正册不应合并挂载").not.toBe(batches[4]);
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const avoids = document.querySelector("#md-bp-avoids") as HTMLElement;
      const register = document.querySelector("#md-bp-register") as HTMLElement;
      const prov = document.querySelector(".md-provenance") as HTMLElement;
      return {
        avoids: avoids.offsetHeight,
        register: prov.getBoundingClientRect().bottom - register.getBoundingClientRect().top,
      };
    });
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "避让首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "正册首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "避让挂载后不应收缩").toBeLessThanOrEqual(heights.avoids);
    expect(placeholders[1], "正册与溯源挂载后不应收缩").toBeLessThanOrEqual(heights.register);
  });

  test("现代风天线型式：页头、读数与 01 型式册首帧可读，02 用途索引与 03 理论要点分别挂载", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-an-page .md-page-head",
        ".md-an-page .md-readout-band[data-layout='measured'] > div",
        "#md-an-register .md-an-card",
        "#md-an-picker .md-an-pickrow",
        "#md-an-theory .md-an-titem",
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
              root.querySelectorAll<HTMLElement>(".md-an-page > [aria-hidden='true']"),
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
        link.href = "/antennas";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、读数、型式册、用途索引与理论要点都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "读数与型式册应与页头同步出现").toEqual([batches[0], batches[0]]);
    expect(batches[3], "用途索引不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[4], "理论要点不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "用途索引与理论要点不应合并挂载").not.toBe(batches[4]);
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const picker = document.querySelector("#md-an-picker") as HTMLElement;
      const theory = document.querySelector("#md-an-theory") as HTMLElement;
      return { picker: picker.offsetHeight, theory: theory.offsetHeight };
    });
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "用途索引首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "理论要点首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "用途索引挂载后不应收缩").toBeLessThanOrEqual(heights.picker);
    expect(placeholders[1], "理论要点挂载后不应收缩").toBeLessThanOrEqual(heights.theory);
  });

  for (const locale of ["zh", "en", "es"] as const) {
    test(`现代风天线阵列与相控阵：${locale} 原理链首帧可读，图谱与设计要点分别挂载且不收缩`, async ({ page }) => {
      await checkArrayMount(page, locale);
    });
  }

  async function checkArrayMount(page: Page, locale: "zh" | "en" | "es") {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.addInitScript((lang) => localStorage.setItem("locale", lang), locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-aa-page .md-page-head",
        ".md-aa-page .md-readout-band[data-layout='measured'] > div",
        "#md-aa-primer .md-aa-cstep",
        "#md-aa-atlas .md-aa-type",
        "#md-aa-alignment .md-aa-tip",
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
              root.querySelectorAll<HTMLElement>(".md-aa-page > [aria-hidden='true']"),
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
        link.href = "/antenna-array";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、读数、原理链、五型图谱与设计要点都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "读数与原理链应与页头同步出现").toEqual([
      batches[0],
      batches[0],
    ]);
    expect(batches[3], "五型图谱不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[4], "设计要点不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "五型图谱与设计要点不应合并挂载").not.toBe(batches[4]);
    // 语言包早于知识库译文加载，不能把临时中文的高度当成英、西语的下限。
    if (locale !== "zh") {
      await expect(page.locator("#md-aa-atlas .md-aa-type-main p").first()).toHaveText(/^[^\p{Script=Han}]+$/u);
    }
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const atlas = document.querySelector("#md-aa-atlas") as HTMLElement;
      const alignment = document.querySelector("#md-aa-alignment") as HTMLElement;
      return { atlas: atlas.offsetHeight, alignment: alignment.offsetHeight };
    });
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "五型图谱首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "设计要点首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "五型图谱挂载后不应收缩").toBeLessThanOrEqual(heights.atlas);
    expect(placeholders[1], "设计要点挂载后不应收缩").toBeLessThanOrEqual(heights.alignment);
  }

  for (const locale of ["zh", "en", "es"] as const) {
    test(`现代风天线极化：${locale} 页头与 01 首帧可读，02 与 03 分别挂载且不收缩`, async ({ page }) => {
      await checkPolarizationMount(page, locale);
    });
  }

  async function checkPolarizationMount(page: Page, locale: "zh" | "en" | "es") {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.addInitScript((lang) => localStorage.setItem("locale", lang), locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-pol-page .md-page-head",
        "#md-pol-types .md-pol-type",
        "#md-pol-align .md-pol-tip",
        "#md-pol-chain .md-pol-step",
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
              root.querySelectorAll<HTMLElement>(".md-pol-page > [aria-hidden='true']"),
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
        link.href = "/polarization";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、四类极化、极化匹配与判断四问都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "四类极化应与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "极化匹配不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "判断四问不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[2], "极化匹配与判断四问不应合并挂载").not.toBe(batches[3]);
    // 语言包早于知识库译文加载，不能把临时中文的高度当成英、西语的下限。
    if (locale !== "zh") {
      await expect(page.locator("#md-pol-types .md-pol-type h3").first()).toHaveText(/^[^\p{Script=Han}]+$/u);
    }
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const align = document.querySelector("#md-pol-align") as HTMLElement;
      const chain = document.querySelector("#md-pol-chain") as HTMLElement;
      return { align: align.offsetHeight, chain: chain.offsetHeight };
    });
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "极化匹配首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "判断四问首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "极化匹配挂载后不应收缩").toBeLessThanOrEqual(heights.align);
    expect(placeholders[1], "判断四问挂载后不应收缩").toBeLessThanOrEqual(heights.chain);
  }

  for (const locale of ["zh", "en", "es"] as const) {
    test(`现代风天线匹配与馈线：${locale} 页头与 01 首帧可读，02 与 03 分别挂载且不收缩`, async ({ page }) => {
      await checkFeedlineMount(page, locale);
    });
  }

  async function checkFeedlineMount(page: Page, locale: "zh" | "en" | "es") {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.addInitScript((lang) => localStorage.setItem("locale", lang), locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-fl-page .md-page-head",
        "#md-fl-lines .md-fl-line",
        "#md-fl-match .md-fl-device",
        "#md-fl-ladder .md-fl-step",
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
              root.querySelectorAll<HTMLElement>(".md-fl-page > [aria-hidden='true']"),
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
        link.href = "/feedline";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、馈线册、匹配与读数、失配阶梯都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "馈线册应与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "匹配与读数不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "失配阶梯不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[2], "匹配与读数与失配阶梯不应合并挂载").not.toBe(batches[3]);
    // 语言包早于知识库译文加载，不能把临时中文的高度当成英、西语的下限。
    if (locale !== "zh") {
      await expect(page.locator("#md-fl-lines .md-fl-line p").first()).toHaveText(/^[^\p{Script=Han}]+$/u);
    }
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() => {
      const match = document.querySelector("#md-fl-match") as HTMLElement;
      const ladder = document.querySelector("#md-fl-ladder") as HTMLElement;
      return { match: match.offsetHeight, ladder: ladder.offsetHeight };
    });
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "匹配与读数首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "失配阶梯首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "匹配与读数挂载后不应收缩").toBeLessThanOrEqual(heights.match);
    expect(placeholders[1], "失配阶梯挂载后不应收缩").toBeLessThanOrEqual(heights.ladder);
  }

  for (const locale of ["zh", "en", "es"] as const) {
    test(`现代风巴伦与不平衡变压器：${locale} 页头与 01 首帧可读，02 与 03 分别挂载且不收缩`, async ({ page }) => {
      await checkBalunMount(page, locale);
    });
  }

  async function checkBalunMount(page: Page, locale: "zh" | "en" | "es") {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.addInitScript((lang) => localStorage.setItem("locale", lang), locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-CN" : locale);
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-bn-page .md-page-head",
        "#md-bn-identify .md-bn-dir",
        "#md-bn-ratios .md-bn-row",
        "#md-bn-build .md-bn-mix",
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
              root.querySelectorAll<HTMLElement>(".md-bn-page > [aria-hidden='true']"),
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
        link.href = "/balun";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、类型判读、阻抗比与用途、绕制与选型都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "类型判读应与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "阻抗比与用途不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[3], "绕制与选型不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(batches[2], "阻抗比与用途与绕制与选型不应合并挂载").not.toBe(batches[3]);
    // 语言包早于知识库译文加载，不能把临时中文的高度当成英、西语的下限。
    if (locale !== "zh") {
      await expect(page.locator(".md-bn-dir p").first()).toHaveText(/^[^\p{Script=Han}]+$/u);
    }
    await page.evaluate(() => document.fonts.ready);
    expect(placeholders).toHaveLength(2);
    expect(placeholders[0], "阻抗比与用途首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[1], "绕制与选型首帧应有占位").toBeGreaterThan(0);
    // 紧凑表格在宽屏折行最少。只量首帧用的 1023px 会漏掉桌面档向上收缩。
    const widths = [1023, 1440, 1280, 1024, 900, 899, 720, 719, 640, 540, 480, 479, 390, 360, 320];
    const heights = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const [ratios, build] = await page.evaluate(() => [
        document.getElementById("md-bn-ratios")!.offsetHeight,
        document.getElementById("md-bn-build")!.offsetHeight,
      ]);
      heights.push({ width, ratios, build });
      expect(ratios, `${locale} @ ${width} 阻抗比与用途挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
      expect(build, `${locale} @ ${width} 绕制与选型挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[1]);
    }
    test.info().annotations.push({ type: "巴伦面板高度", description: JSON.stringify(heights) });
  }

  test("现代风传播与电离层：页头与 01 剖面首帧可读，02–04 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-pr-page .md-page-head",
        ".md-pr-layer .md-pr-layer-code",
        ".md-pr-paths .md-pr-path",
        ".md-pr-concepts .md-pr-concept",
        ".md-pr-low .md-pr-low-item",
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
              root.querySelectorAll<HTMLElement>(".md-pr-page > [aria-hidden='true']"),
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
        link.href = "/propagation";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、剖面、路径、概念与低频段都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "01 剖面与页头同步出现").toEqual([batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 3} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-pr-paths", ".md-pr-concepts", ".md-pr-low"];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    expect(placeholders).toHaveLength(panels.length);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风国际信标网络：页头与 01 当前时隙首帧可读，02–06 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-bc-page .md-page-head",
        ".md-bc-live .md-bc-now-call",
        ".md-bc-rot .md-bc-item",
        ".md-bc-bands .md-bc-band",
        ".md-bc-sig .md-bc-dash",
        ".md-bc-how .md-bc-step",
        ".md-bc-acc .md-bc-acc-text",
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
              root.querySelectorAll<HTMLElement>(".md-bc-page > [aria-hidden='true']"),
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
        link.href = "/beacons";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、当前时隙、轮询表、波段、信号、怎么看与精度说明都应挂载").not.toContain(
      0,
    );
    expect(batches.slice(1, 2), "01 当前时隙与页头同步出现").toEqual([batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 3} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [
      ".md-bc-rot",
      ".md-bc-bands",
      ".md-bc-sig",
      ".md-bc-how",
      ".md-bc-acc",
    ];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    expect(placeholders).toHaveLength(panels.length);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风流星散射：页头 / 01 / 02 首帧可读，03–04 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-ms-page .md-page-head",
        ".md-ms-concepts .md-knowledge-concept",
        ".md-ms-year .md-ms-shower",
        ".md-ms-ops .md-ms-op",
        ".md-ms-exit .md-ms-exit-link",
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
              root.querySelectorAll<HTMLElement>(".md-ms-page > [aria-hidden='true']"),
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
        link.href = "/meteor-scatter";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、概念卡、年历、要点与出口都应挂载").not.toContain(0);
    expect(batches.slice(0, 3), "页头、01 概念卡与 02 年历同步出现").toEqual([
      batches[0],
      batches[0],
      batches[0],
    ]);
    for (const [index, marker] of batches.slice(3).entries()) {
      expect(marker, `第 ${index + 4} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-ms-ops", ".md-ms-exit"];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    expect(placeholders).toHaveLength(panels.length);
    expect(placeholders[0], "要点首帧占位为 14rem").toBeCloseTo(14 * rem, 0);
    expect(placeholders[1], "出口首帧占位为 10rem").toBeCloseTo(10 * rem, 0);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风极光通信：页头与 01 概念首帧可读，02–04 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-au-page .md-page-head",
        ".md-au-concepts .md-knowledge-concept",
        ".md-au-bands .md-au-band",
        ".md-au-forecast .md-au-fc",
        ".md-au-ops .md-au-op",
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
              root.querySelectorAll<HTMLElement>(".md-au-page > [aria-hidden='true']"),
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
        link.href = "/aurora";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、概念卡、波段台、判据与要点都应挂载").not.toContain(0);
    expect(batches.slice(0, 2), "页头与 01 概念卡同步出现").toEqual([batches[0], batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 3} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-au-bands", ".md-au-forecast", ".md-au-ops"];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    expect(placeholders).toHaveLength(panels.length);
    expect(placeholders[0], "波段台首帧占位为 24rem").toBeCloseTo(24 * rem, 0);
    expect(placeholders[1], "判据首帧占位为 26rem").toBeCloseTo(26 * rem, 0);
    expect(placeholders[2], "要点首帧占位为 17rem").toBeCloseTo(17 * rem, 0);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  async function checkEmeFirstFrame(page: Page, grid: string, tableRem: number, windowsRem: number) {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.clock.setFixedTime(new Date("2026-11-10T00:00:00Z"));
    await page.addInitScript((gridsquare) => {
      if (window !== window.top) return;
      localStorage.setItem(
        "station-book",
        JSON.stringify({
          next_id: 2,
          active_id: 1,
          profiles: [
            { id: 1, label: "", callsign: "", operator: "", gridsquare, rig: "", antenna: "" },
          ],
        }),
      );
    }, grid);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate((grid) => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-eme-page .md-page-head",
        grid ? ".md-eme-planner .md-eme-now-head" : ".md-eme-planner .md-eme-need",
        grid && grid !== "OR89" ? ".md-eme-horizon .md-eme-tbl tbody tr" : ".md-eme-horizon .md-eme-empty",
        !grid ? ".md-eme-windows .md-eme-empty" : grid === "OM89"
          ? ".md-eme-windows .md-eme-window"
          : ".md-eme-windows .md-eme-window-none",
        ".md-eme-concepts-panel .md-knowledge-concept",
        ".md-eme-reqs .md-eme-req",
        ".md-eme-tips-panel .md-eme-op",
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
              root.querySelectorAll<HTMLElement>(".md-eme-page > [aria-hidden='true']"),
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
        link.href = "/eme";
        document.body.append(link);
        link.click();
        link.remove();
      });
    }, grid);
    expect(batches, "页头、计划器、时刻表、窗口、概念、要求与要点都应挂载").not.toContain(0);
    expect(batches.slice(0, 2), "页头与 01 计划器同步出现").toEqual([batches[0], batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 3} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [
      ".md-eme-horizon",
      ".md-eme-windows",
      ".md-eme-concepts-panel",
      ".md-eme-reqs",
      ".md-eme-tips-panel",
    ];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    expect(placeholders).toHaveLength(panels.length);
    expect(placeholders[0], "时刻表按数据量占位").toBeCloseTo(tableRem * rem, 0);
    expect(placeholders[1], "窗口按有无计划与窗口占位").toBeCloseTo(windowsRem * rem, 0);
    expect(placeholders[2], "概念首帧占位为 30rem").toBeCloseTo(30 * rem, 0);
    expect(placeholders[3], "要求首帧占位为 18rem").toBeCloseTo(18 * rem, 0);
    expect(placeholders[4], "要点首帧占位为 11rem").toBeCloseTo(11 * rem, 0);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  }

  test("现代风 EME：页头与 01 计划器首帧可读，02–06 延迟挂载", async ({ page }) => {
    await checkEmeFirstFrame(page, "OM89", 42, 14);
  });

  test("现代风 EME：未设本台网格时首帧占位不高于空态", async ({ page }) => {
    await checkEmeFirstFrame(page, "", 5, 5);
  });

  test("现代风 EME：高纬无可见时刻时首帧占位不高于实高", async ({ page }) => {
    await checkEmeFirstFrame(page, "OR89", 5, 10);
  });

  test("现代风 EME：可见时刻不足十行且未过门槛时使用短表占位", async ({ page }) => {
    await checkEmeFirstFrame(page, "OP80", 16, 10);
    const rows = await page.locator(".md-eme-tbl tbody tr").count();
    expect(rows).toBeGreaterThan(0);
    expect(rows).toBeLessThan(10);
  });

  test("现代风传播预测：页头与 01 开窗矩阵首帧可读，02–04 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-muf-page .md-page-head",
        ".md-muf-matrix .md-muf-cell",
        ".md-muf-p2p .md-muf-p2p-form",
        ".md-muf-concepts .md-muf-concept",
        ".md-muf-advice .md-muf-adv",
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
              root.querySelectorAll<HTMLElement>(".md-muf-page > [aria-hidden='true']"),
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
        link.href = "/muf";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、矩阵、点对点、概念与建议都应挂载").not.toContain(0);
    expect(batches.slice(0, 2), "页头与 01 开窗矩阵同步出现").toEqual([batches[0], batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 3} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-muf-p2p", ".md-muf-concepts", ".md-muf-advice"];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    expect(placeholders).toHaveLength(panels.length);
    expect(placeholders[0], "点对点首帧占位为 13rem").toBeCloseTo(13 * rem, 0);
    expect(placeholders[1], "概念首帧占位为 21rem").toBeCloseTo(21 * rem, 0);
    expect(placeholders[2], "建议首帧占位为 19rem").toBeCloseTo(19 * rem, 0);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风 WSPR：页头与 01 三概念链首帧可读，02–03 延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-wp-page .md-page-head",
        ".md-wp-concepts .md-wp-concept",
        ".md-wp-path-panel .md-wp-step",
        ".md-wp-ops .md-wp-note",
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
              root.querySelectorAll<HTMLElement>(".md-wp-page > [aria-hidden='true']"),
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
        link.href = "/wspr";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、概念链、报告链与使用要点都应挂载").not.toContain(0);
    expect(batches.slice(0, 2), "页头与 01 三概念链同步出现").toEqual([batches[0], batches[0]]);
    for (const [index, marker] of batches.slice(2).entries()) {
      expect(marker, `第 ${index + 2} 块应晚于首帧`).toBeGreaterThan(batches[0]);
    }
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-wp-path-panel", ".md-wp-ops"];
    const heights = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => document.querySelector(selector)?.offsetHeight ?? 0),
      panels,
    );
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    expect(placeholders).toHaveLength(panels.length);
    expect(placeholders[0], "报告链首帧占位为 15rem").toBeCloseTo(15 * rem, 0);
    expect(placeholders[1], "使用要点首帧占位为 22rem").toBeCloseTo(22 * rem, 0);
    for (const [index, height] of heights.entries()) {
      expect(placeholders[index], `${panels[index]} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风分区地图：页头与分区台首帧可读，常识与要点延迟挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-zn-page .md-page-head",
        "#md-zn-console .md-zn-map",
        "#md-zn-notes .md-zn-concept-no",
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
              root.querySelectorAll<HTMLElement>(".md-zn-page > [aria-hidden='true']"),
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
        link.href = "/zone-map";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、分区台与常识要点都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "分区台与页头同步出现").toEqual([batches[0]]);
    expect(batches[2], "常识与要点不得挤进首帧").toBeGreaterThan(batches[0]);
    await page.evaluate(() => document.fonts.ready);
    const height = await page.locator(".md-zn-notes").evaluate((el: HTMLElement) => el.offsetHeight);
    expect(placeholders).toHaveLength(1);
    expect(placeholders[0], "常识与要点首帧应有占位").toBeGreaterThan(0);
    expect(placeholders[0], "常识与要点挂载后不应收缩").toBeLessThanOrEqual(height);
  });

  test("现代风频率协调：页头与概念台首帧可读，层级梯 / 矩阵 / 流程 / 要点分别挂载", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-co-page .md-page-head",
        "#md-co-concepts .md-co-concept-no",
        "#md-co-tiers .md-co-tier-no",
        "#md-co-matrix .md-co-band",
        "#md-co-flows .md-co-lane",
        "#md-co-guard .md-co-tip",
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
              root.querySelectorAll<HTMLElement>(".md-co-page > [aria-hidden='true']"),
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
        link.href = "/coordination";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、概念台、层级梯、矩阵、三条流程与要点边界都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "概念台与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "四块不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `四块不应合并挂载：${batches}`).toBe(4);
    await page.evaluate(() => document.fonts.ready);
    const panels = ["#md-co-tiers", "#md-co-matrix", "#md-co-flows", "#md-co-guard"];
    expect(placeholders).toHaveLength(panels.length);
    for (const [i, selector] of panels.entries()) {
      const height = await page.locator(selector).evaluate((el: HTMLElement) => el.offsetHeight);
      expect(placeholders[i], `${selector} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[i], `${selector} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风 APRS：页头与报告链首帧可读，频率台与用法台分别挂载", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const batches = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-apr-page .md-page-head",
        ".md-apr-chain-panel .md-apr-node[data-role='gate']",
        ".md-apr-freq-panel",
        ".md-apr-uses-panel",
      ];
      return new Promise<number[]>((resolve) => {
        const seen = markers.map(() => 0);
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve(seen);
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/aprs";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、报告链、频率台与用法台都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "报告链与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "频率台与用法台不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `频率台与用法台不应合并挂载：${batches}`).toBe(2);
  });

  test("现代风 SSTV 慢扫描电视：页头与扫描解剖首帧可读，模式尺 / 波段梯 / 接收条分别挂载", async ({ page }) => {
    // 单列最宽处中文接收条折行最少，最容易出现占位比内容高的回跳。
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-sv-page .md-page-head",
        ".md-sv-anatomy .md-sv-concept[data-glyph='vis']",
        ".md-sv-ruler .md-sv-mode[data-family='pd']",
        ".md-sv-bands .md-sv-band[data-band='40m']",
        ".md-sv-notes-panel .md-sv-tip[data-domain='etiquette']",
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
                ".md-sv-page > [aria-hidden='true'], .md-sv-deck > [aria-hidden='true']",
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
        link.href = "/sstv";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、扫描解剖、模式尺、波段梯与接收条都应挂载").not.toContain(0);
    expect(batches.slice(1, 2), "扫描解剖与页头同步出现").toEqual([batches[0]]);
    const deferred = batches.slice(2);
    expect(Math.min(...deferred), "模式尺、波段梯与接收条不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `模式尺、波段梯与接收条不应合并挂载：${batches}`).toBe(3);
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-sv-ruler", ".md-sv-bands", ".md-sv-notes-panel"];
    expect(placeholders).toHaveLength(panels.length);
    for (const [i, selector] of panels.entries()) {
      const height = await page.locator(selector).evaluate((el: HTMLElement) => el.offsetHeight);
      expect(placeholders[i], `${selector} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[i], `${selector} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风气象卫星接收：页头 / 解码台 / 过境序列首帧可读，卫星架 / 术语 / 接收条件分别挂载", async ({ page }) => {
    // 单列最宽处中文接收条件折行最少，最容易出现占位比内容高的回跳。
    await page.setViewportSize({ width: 1023, height: 1000 });
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-ws-page .md-page-head",
        ".md-ws-dock",
        ".md-ws-sequence .md-ws-step[data-phase='capture']",
        ".md-ws-rack .md-ws-sat[data-signal='hrit']",
        ".md-ws-terms .md-ws-term[data-tone='green']",
        ".md-ws-conds .md-ws-cond[data-domain='site']",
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
                ".md-ws-page > [aria-hidden='true'], .md-ws-deck > [aria-hidden='true']",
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
        link.href = "/weather-sat";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, "页头、解码台、过境序列、卫星架、术语与接收条件都应挂载").not.toContain(0);
    expect(batches.slice(1, 3), "解码台与过境序列与页头同步出现").toEqual([batches[0], batches[0]]);
    const deferred = batches.slice(3);
    expect(Math.min(...deferred), "卫星架、术语与接收条件不得挤进首帧").toBeGreaterThan(batches[0]);
    expect(new Set(deferred).size, `卫星架、术语与接收条件不应合并挂载：${batches}`).toBe(3);
    await page.evaluate(() => document.fonts.ready);
    const panels = [".md-ws-rack", ".md-ws-terms", ".md-ws-conds"];
    expect(placeholders).toHaveLength(panels.length);
    for (const [i, selector] of panels.entries()) {
      const height = await page.locator(selector).evaluate((el: HTMLElement) => el.offsetHeight);
      expect(placeholders[i], `${selector} 首帧应有占位`).toBeGreaterThan(0);
      expect(placeholders[i], `${selector} 挂载后不应收缩`).toBeLessThanOrEqual(height);
    }
  });

  test("现代风页头监看小图：窄屏按容器宽度重绘，高度锁紧凑上限", async ({ page }) => {
    await seedModern(page);
    const cases = [
      { path: "/dsp", selector: ".md-dsp-trace", cap: 22 },
      { path: "/modulation", selector: ".md-mdt-monitor .md-mdt-wave", cap: 18 },
      { path: "/digital-comms", selector: ".md-dcm-const", cap: 38 },
      { path: "/rtty", selector: ".md-rt-monitor-trace svg", cap: 26 },
      { path: "/sdr", selector: ".md-sdr-iq-svg", cap: 26 },
    ] as const;
    for (const item of cases) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(item.path);
      const svg = page.locator(item.selector).first();
      await expect(svg).toBeVisible();
      await settleFrames(page);
      const before = await svg.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        return { vbWidth: vb[2], width: box.width };
      });
      await page.setViewportSize({ width: 768, height: 1000 });
      await expect
        .poll(() =>
          svg.evaluate((el) => Number((el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/)[2])),
        )
        .toBeGreaterThan(before.vbWidth + 1);
      await settleFrames(page);
      const after = await svg.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const m = (el as SVGGraphicsElement).getScreenCTM();
        return {
          vbWidth: vb[2],
          vbHeight: vb[3],
          width: box.width,
          height: box.height,
          sx: m ? Math.abs(m.a) : 0,
          sy: m ? Math.abs(m.d) : 0,
        };
      });
      expect(after.vbWidth, `${item.path} 窄屏 viewBox 随容器展开`).toBeGreaterThan(before.vbWidth + 1);
      expect(after.height, `${item.path} 高度不超过紧凑上限`).toBeLessThanOrEqual(item.cap + 0.5);
      expect(after.width, `${item.path} 铺满容器宽`).toBeGreaterThan(before.width * 1.5);
      expect(after.width / after.vbWidth, `${item.path} 横向比例`).toBeCloseTo(
        after.height / after.vbHeight,
        2,
      );
      expect(after.sx, `${item.path} 不横向拉伸变形`).toBeCloseTo(after.sy, 2);
    }
  });

  test("现代风页内示意小图：按卡片宽度重绘，正形图元不被拉伸", async ({ page }) => {
    await seedModern(page);
    const cases = [
      { path: "/special-prop", selector: '[data-mode="eme"] .md-sp-trace-svg', vh: 120, moon: true },
      { path: "/meteor-scatter", selector: ".md-ms-trace-svg", vh: 138 },
      { path: "/dsp", selector: ".md-dsp-filter-glyph", vh: 44 },
      { path: "/dsp", selector: ".md-dsp-stage-trace", vh: 44 },
      { path: "/modulation", selector: ".md-mdt-fm-glyph", vh: 46 },
      { path: "/packet", selector: ".md-pkt-afsk-wave", vh: 18 },
      { path: "/packet", selector: ".md-pkt-direct-wave", vh: 34 },
      { path: "/progress", selector: ".md-stat-card-spark", vh: 18 },
    ] as const;
    const measure = (el: Element) => {
      const svg = el as SVGGraphicsElement;
      const box = svg.getBoundingClientRect();
      const vb = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
      const m = svg.getScreenCTM();
      const moon = svg.querySelector(".md-sp-body");
      const moonBox = moon ? moon.getBBox() : null;
      return {
        preserve: svg.getAttribute("preserveAspectRatio"),
        vbWidth: vb[2],
        vbHeight: vb[3],
        width: box.width,
        height: box.height,
        sx: m ? Math.abs(m.a) : 0,
        sy: m ? Math.abs(m.d) : 0,
        moonW: moonBox?.width ?? 0,
        moonH: moonBox?.height ?? 0,
      };
    };
    for (const item of cases) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(item.path);
      const svg = page.locator(item.selector).first();
      await expect(svg).toBeVisible();
      await settleFrames(page);
      const before = await svg.evaluate(measure);
      expect(before.preserve, `${item.selector} 不再用 preserveAspectRatio=none`).toBeNull();
      expect(before.vbHeight, `${item.selector} viewBox 高度保持设计高度`).toBe(item.vh);
      expect(before.sx, `${item.selector} 桌面横纵缩放一致`).toBeCloseTo(before.sy, 2);
      expect(before.width / before.vbWidth, `${item.selector} 桌面 viewBox 比例`).toBeCloseTo(
        before.height / before.vbHeight,
        1,
      );
      await page.setViewportSize({ width: 768, height: 1000 });
      await expect
        .poll(() => svg.evaluate((el) => Number((el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/)[2])))
        .not.toBeCloseTo(before.vbWidth, 0);
      await settleFrames(page);
      const after = await svg.evaluate(measure);
      expect(after.preserve, `${item.selector} 窄屏仍不横向拉伸`).toBeNull();
      expect(after.vbHeight, `${item.selector} 窄屏 viewBox 高度`).toBe(item.vh);
      expect(after.sx, `${item.selector} 窄屏横纵缩放一致`).toBeCloseTo(after.sy, 2);
      expect(after.width / after.vbWidth, `${item.selector} 窄屏 viewBox 比例`).toBeCloseTo(
        after.height / after.vbHeight,
        1,
      );
      if (item.moon) {
        expect(before.moonW, "月牙在桌面宽度下有尺寸").toBeGreaterThan(5);
        expect(before.moonH, "月牙在桌面宽度下有尺寸").toBeGreaterThan(5);
        expect(after.moonW, "宽度变化后月牙宽度不变").toBeCloseTo(before.moonW, 2);
        expect(after.moonH, "宽度变化后月牙高度不变").toBeCloseTo(before.moonH, 2);
      }
      // 再跨一次 CSS 断点（高度随断点变矮），确认宽高信号都触发重绘、正形图元仍不变形。
      await page.setViewportSize({ width: 390, height: 1000 });
      await expect
        .poll(() => svg.evaluate((el) => Number((el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/)[2])))
        .not.toBeCloseTo(after.vbWidth, 0);
      await settleFrames(page);
      const narrow = await svg.evaluate(measure);
      expect(narrow.preserve, `${item.selector} 跨断点仍不横向拉伸`).toBeNull();
      expect(narrow.vbHeight, `${item.selector} 跨断点 viewBox 高度`).toBe(item.vh);
      expect(narrow.sx, `${item.selector} 跨断点横纵缩放一致`).toBeCloseTo(narrow.sy, 2);
      expect(narrow.width / narrow.vbWidth, `${item.selector} 跨断点 viewBox 比例`).toBeCloseTo(
        narrow.height / narrow.vbHeight,
        1,
      );
      if (item.moon) {
        expect(narrow.moonW, "跨断点后月牙宽度不变").toBeCloseTo(before.moonW, 2);
        expect(narrow.moonH, "跨断点后月牙高度不变").toBeCloseTo(before.moonH, 2);
      }
    }
  });

  test("现代风固定比例小图：元素盒与 viewBox 同比例", async ({ page }) => {
    await seedModern(page);
    const cases = [
      { path: "/sdr", selector: ".md-sdr-glyph" },
      { path: "/aprs", selector: ".md-apr-use-glyph" },
      { path: "/packet", selector: ".md-pkt-app-glyph" },
    ] as const;
    for (const item of cases) {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(item.path);
        const svg = page.locator(item.selector).first();
        await expect(svg).toBeVisible();
        await settleFrames(page);
        const box = await svg.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
          const matrix = (el as SVGGraphicsElement).getScreenCTM();
          return {
            width: rect.width,
            height: rect.height,
            viewWidth: vb[2],
            viewHeight: vb[3],
            scaleX: matrix ? Math.abs(matrix.a) : 0,
            scaleY: matrix ? Math.abs(matrix.d) : 0,
          };
        });
        const tag = `${item.path} ${item.selector} @ ${width}`;
        expect(box.width / box.height, `${tag} 盒比例`).toBeCloseTo(
          box.viewWidth / box.viewHeight,
          1,
        );
        expect(box.scaleX, `${tag} 横纵缩放一致`).toBeCloseTo(box.scaleY, 1);
      }
    }
  });

  test("现代风换页：首屏内容不会先显示再变暗", async ({ page }) => {
    await seedModern(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settleReveal(page);

    // 换页后逐帧采样视口内内容块的不透明度：一旦超过 0.5 之后又往下掉，就是「出现 → 消失 → 再浮上来」。
    const { dip, frames } = await page.evaluate(async () => {
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      const a = document.createElement("a");
      a.href = "/glossary";
      document.body.append(a);
      a.click();
      a.remove();
      let peak = 0;
      let dip = 0;
      let frames = 0;
      // 采到足够多的帧才收工：只采一两帧的话，「出现 → 消失 → 再来」根本来不及被看到，
      // 判据会退化成「什么都没发生」而恒绿。150 帧给慢机器上的导航留余量。
      for (let i = 0; i < 150 && frames < 30; i++) {
        await frame();
        if (location.pathname !== "/glossary") continue;
        const vh = innerHeight;
        const rc = document.getElementById("route-content");
        const rcOp = rc ? Number(getComputedStyle(rc).opacity) : 1;
        const blocks = [...document.querySelectorAll("#route-content .md-page > *, #route-content .md-gloss-entry")].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.height > 8 && r.top < vh * 0.85 && r.bottom > 60;
        });
        if (!blocks.length) continue;
        frames++;
        const min = Math.min(...blocks.map((el) => Number(getComputedStyle(el).opacity))) * rcOp;
        peak = Math.max(peak, min);
        if (peak > 0.5) dip = Math.max(dip, peak - min);
      }
      return { dip, frames };
    });
    expect(
      frames,
      "换页后采不到 30 帧内容块：要么选择器失效，要么采样窗口太短 —— 两种情况判据都等于没跑",
    ).toBeGreaterThanOrEqual(30);
    expect(dip, "首屏内容出现之后又被藏起来重播了一次").toBeLessThan(0.05);
    await expect(page.locator(".md-gloss-query")).toHaveAttribute("data-reveal", "in");
  });

  test("现代风换页：LoRa 折叠线以下的要点面板滚入后才浮现", async ({ page }) => {
    // 术语表的长列表高于视口，按 motion.rs 的规则直接入场。用屏下短面板验证等待态。
    await seedModern(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settleReveal(page);
    await clientNav(page, "/lora");
    const tips = page.locator(".md-lor-tips-panel");
    await expect(tips).toHaveAttribute("data-reveal", "");
    await expect(tips).not.toBeInViewport();
    await expect(page.locator(".md-lor-identities-panel")).toHaveAttribute("data-reveal", "in");
    const styles = await page.evaluate(() => {
      const pending = document.querySelector<HTMLElement>(".md-lor-tips-panel");
      const shown = document.querySelector<HTMLElement>(".md-lor-identities-panel");
      const read = (el: HTMLElement | null) =>
        el && {
          transform: getComputedStyle(el).transform,
          duration: getComputedStyle(el).transitionDuration,
          timing: getComputedStyle(el).transitionTimingFunction,
        };
      return {
        dir: document.getElementById("route-content")?.getAttribute("data-nav-dir") ?? "",
        pending: read(pending),
        shown: read(shown),
      };
    });
    const expected: Record<string, string> = {
      forward: "matrix(1, 0, 0, 1, 0, 12)",
      back: "matrix(1, 0, 0, 1, 0, -10)",
      lateral: "none",
    };
    expect(Object.keys(expected), `未知的换页方向 ${styles.dir}`).toContain(styles.dir);
    expect(styles.pending, "LoRa 要点面板等待浮现").not.toBeNull();
    expect(styles.shown, "LoRa 首屏身份面板已入场").not.toBeNull();
    expect(styles.pending?.transform, `待浮现的块（${styles.dir}）位移不对`).toBe(expected[styles.dir]);
    expect(styles.pending?.duration, "藏起来的那一下不该播过渡").toBe("0s");
    expect(styles.shown?.timing, "浮现应是平滑曲线，不是逐格跳变").not.toContain("steps");
    await tips.scrollIntoViewIfNeeded();
    await expect(tips).toHaveAttribute("data-reveal", "in");
    await expect(tips).toHaveCSS("opacity", "1");
  });

  test("「更多」目录：打开的第一帧只挂第一块入口，其余随后补齐", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.locator("button.md-dock-item")).toBeVisible();
    const counts = await page.evaluate(async () => {
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      document.querySelector<HTMLButtonElement>("button.md-dock-item")!.click();
      const out: number[] = [];
      for (let i = 0; i < 60; i++) {
        await frame();
        out.push(document.querySelectorAll(".md-menu-item").length);
      }
      return out;
    });
    const first = counts.find((n) => n > 0) ?? 0;
    expect(first, "面板出现时一个入口都没有").toBeGreaterThan(0);
    expect(first, "第一帧就挂了整份目录（分块失效）").toBeLessThanOrEqual(24);
    await expect.poll(() => page.locator(".md-menu-item").count()).toBeGreaterThan(100);
  });

  test("术语表：题库已在内存时，出现次数也在首帧之后才统计", async ({ page }) => {
    await seedModern(page);
    // 先进题库浏览：三个题库都进了内存。没有这一步，首帧「统计中」只说明题库还在路上，证明不了统计被推迟了。
    await page.goto("/browse");
    await expect(page.locator(".md-qcard").first()).toBeVisible();
    const pendingAtFirstCards = await page.evaluate(async () => {
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      const a = document.createElement("a");
      a.href = "/glossary";
      document.body.append(a);
      a.click();
      a.remove();
      for (let i = 0; i < 120; i++) {
        await frame();
        if (document.querySelector(".md-gloss-entry")) break;
      }
      return [...document.querySelectorAll(".md-gloss-entry")].filter((el) =>
        el.textContent?.includes("统计中…"),
      ).length;
    });
    expect(pendingAtFirstCards, "卡片出来的那一帧，出现次数已经全部算完了（统计挤进了首帧）").toBeGreaterThan(0);
    // 最终全部统计完：有胶囊、没有残留的「统计中」。
    await expect(page.locator('a[href^="/browse?bank="]').first()).toBeVisible();
    await expect(page.getByText("统计中…")).toHaveCount(0);
  });
});

test.describe("响应：题库预热与去重", () => {
  test("空闲时预热 A 类题库，之后进练习页不再请求", async ({ page }) => {
    await seedModern(page);
    const requests: string[] = [];
    page.on("request", (r) => {
      if (/\/questions\/[ABC]\.json/.test(r.url())) requests.push(new URL(r.url()).pathname);
    });
    // 工具页本身不需要题库：这里出现的 A.json 只能来自启动 3 秒后的空闲预热（`bank_updates::prewarm`）。
    await page.goto("/tools");
    await expect.poll(() => requests.includes("/questions/A.json"), { timeout: 15_000 }).toBe(true);
    expect(requests, "没用过的 B / C 类不该预热").toEqual(["/questions/A.json"]);
    await clientNav(page, "/practice");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    expect(requests, "预热过的题库进练习页时又请求了一次").toEqual(["/questions/A.json"]);
  });

  test("分区地图与 DXCC 地图共用在途边界请求和会话缓存", async ({ page }) => {
    await seedModern(page);
    let requests = 0;
    let release!: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/dxcc-entities.bin", async (route) => {
      requests += 1;
      await held;
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), "cache-control": "no-store" } });
    });
    // 首个调用方卸载时请求仍在途。第二个页面必须能收到结果，且不能再发请求。
    try {
      await page.goto("/dxcc-map");
      await expect.poll(() => requests).toBe(1);
      await clientNav(page, "/zone-map");
      await expect(page.locator('.md-zn-map[aria-busy="true"]')).toBeVisible();
    } finally {
      release();
    }
    await expect(page.locator(".md-zn-map polygon[data-key]").first()).toBeAttached();
    expect(requests).toBe(1);
    await clientNav(page, "/dxcc-map");
    await expect(page).toHaveURL(/\/dxcc-map$/);
    await expect(page.locator(".md-zn-page")).toHaveCount(0);
    await expect(page.locator('polygon[data-key="318"]').first()).toBeAttached();
    await expect(page.locator("[data-map-zoom] button").first()).toHaveCSS("width", "32px");
    expect(requests).toBe(1);
  });

  test("同一份题库同时只请求一次（题库浏览还没拿到，就进了术语表）", async ({ page }) => {
    await seedModern(page);
    const requests: string[] = [];
    page.on("request", (r) => {
      if (/\/questions\/B\.json/.test(r.url())) requests.push(r.url());
    });
    // 用 B 类：题库浏览按 A → B → C 依次加载，扣住 B 的响应 3 秒，就能在「B 已请求、还没到」时进术语表，
    // 两处对 B 的请求一定重叠（扣 A 的话，等到页面能操作时 A 早就到了）。
    // 响应标成 `no-store`：否则浏览器的 HTTP 缓存会把两个同址请求在网络层合并成一个，
    // 用例看到「只请求一次」，应用里却照样解析了两遍 —— 那样这条用例就没有牙齿。
    await page.route(/\/questions\/B\.json/, async (route) => {
      await new Promise((r) => setTimeout(r, 3000));
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), "cache-control": "no-store" } });
    });
    await page.goto("/browse");
    await expect.poll(() => requests.length, { timeout: 15_000 }).toBe(1);
    await clientNav(page, "/glossary");
    await expect(page.locator('a[href^="/browse?bank="]').first()).toBeVisible({ timeout: 20_000 });
    expect(requests, "B 类在下载途中被第二个页面又请求了一次").toHaveLength(1);
  });
});

/** 一本日志：`n` 条通联，全部寄出纸卡、都还没收到（= 全部待回卡）。 */
function pendingLog(n: number): string {
  const entries = Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    date: `2025-01-${String((i % 28) + 1).padStart(2, "0")}`,
    time: "12:00",
    freq: "14.074",
    band: "20m",
    mode: "FT8",
    callsign: `BG${i % 10}T${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i * 7) % 26))}`,
    gridsquare: "OM89",
    qsl_sent: true,
    // `remark` 没有 serde 默认值：缺了它整本日志反序列化失败，页面拿到的是空日志。
    remark: "",
  }));
  return JSON.stringify({ entries });
}

type Counts = { setBook: number; getLog: number };

test.describe("响应：用得越久越慢的那一类", () => {
  test("作答：答对不在错题本里的题不整本写回错题本，也不再去读整本日志", async ({ page }) => {
    // 计数 `localStorage` 的读写：作答链路此前每答一题都整本写回错题本（答对且不在本里时内容根本没变），
    // 还要从存储里解析整本通联日志做成就判定。现在前者跳过、后者读日志 store 上的摘要 Memo。
    await page.addInitScript(() => {
      if (window !== window.top) return;
      const counts = { setBook: 0, getLog: 0 };
      (window as unknown as { __counts: Counts }).__counts = counts;
      const set = Storage.prototype.setItem;
      const get = Storage.prototype.getItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (this === localStorage && k === "mistake-book") counts.setBook++;
        return set.call(this, k, v);
      };
      Storage.prototype.getItem = function (k: string) {
        if (this === localStorage && k === "logbook") counts.getLog++;
        return get.call(this, k);
      };
    });
    await page.addInitScript((log) => {
      if (window !== window.top) return;
      if (!localStorage.getItem("logbook")) localStorage.setItem("logbook", log);
    }, pendingLog(30));
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.goto("/practice");
    await expect(page.getByText(/第 1 \/ \d+ 题/)).toBeVisible();
    // 启动阶段的读取（日志快照、空闲时算的摘要）不算：等它们都过去再清零。
    await page.waitForTimeout(1500);
    // 按题库文件作答，不点「显示正确答案」：看过答案的题不计入作答记录，那样什么都不会写。
    const stemText = (await page.locator("main [data-slot=card-content] .whitespace-pre-line").first().innerText()).trim();
    const q = bankQuestions("A").find((x) => x.question.trim() === stemText);
    expect(q, `题库里找不到这道题：${stemText}`).toBeTruthy();
    await page.evaluate(() => {
      const c = (window as unknown as { __counts: Counts }).__counts;
      c.setBook = 0;
      c.getLog = 0;
    });
    for (const letter of q!.answer_keys) await option(page, letter).click();
    const check = page.getByRole("button", { name: "检查答案" });
    if (await check.count()) await check.first().click();
    // 作答在翻到下一题时才记进错题本 / 统计。
    await page.getByRole("button", { name: "下一题" }).first().click();
    await expect(page.getByText(/第 2 \/ \d+ 题/)).toBeVisible();
    await page.waitForTimeout(500);
    const counts = await page.evaluate(() => (window as unknown as { __counts: Counts }).__counts);
    expect(counts.setBook, "答对一道不在错题本里的题，错题本内容没变，不该整本写回").toBe(0);
    expect(counts.getLog, "作答时又从存储里读了整本日志").toBe(0);
  });

  test("日志页：首屏以下的统计明细在首帧之后挂载，待回卡先列 4 条", async ({ page }) => {
    await seedModern(page);
    await page.addInitScript((log) => {
      if (window !== window.top) return;
      if (!localStorage.getItem("logbook")) localStorage.setItem("logbook", log);
    }, pendingLog(60));
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 「站内跳进来 → 第一帧看明细在不在」放在同一次 evaluate 里：跨一次 Playwright 往返就看不到首帧了。
    const atFirstFrame = await page.evaluate(async () => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
      const a = document.createElement("a");
      a.href = "/log";
      document.body.append(a);
      a.click();
      a.remove();
      // 在「页头第一次出现」的那个帧回调里看：它之后紧跟着的就是新页面的第一帧绘制。
      // 不要先等路径变化再多等一帧 —— 路由是异步落位的，多等的那一帧里延后挂载早已完成。
      for (let i = 0; i < 120; i++) {
        await frame();
        const text = document.getElementById("route-content")?.textContent ?? "";
        if (text.includes("通联日志")) return { header: true, pending: text.includes("待确认 QSL") };
      }
      return { header: false, pending: false };
    });
    expect(atFirstFrame.header, "日志页的首帧应已有页头").toBe(true);
    expect(atFirstFrame.pending, "待回卡在首屏以下，首帧不该同步建好").toBe(false);

    // 外层还套着一层 `section`：按文档顺序取最后一个，即离标题最近的那一节。
    const pending = page
      .locator("section", { has: page.getByRole("heading", { name: /待确认 QSL/ }) })
      .last();
    await expect(pending).toBeVisible();
    // 现代风的待回卡是 <ul><li>，先列 4 条（设计板 `log.js`）；像素风仍是 20 条。
    const rows = pending.locator("ul > li");
    await expect(rows).toHaveCount(4);
    await pending.getByRole("button", { name: "显示全部 60 条" }).click();
    await expect(rows).toHaveCount(60);
  });
});

test.describe("响应：首屏看不到的不先建", () => {
  test("分页签：只挂当前面板，切到别的面板才挂、切回来状态还在", async ({ page }) => {
    await page.goto("/morse");
    const panels = page.locator('main [role="tabpanel"]');
    await expect(panels).toHaveCount(4);
    const filled = () => panels.evaluateAll((els) => els.map((el) => el.childElementCount > 0));
    expect(await filled(), "进页面时只有当前面板有内容").toEqual([true, false, false, false]);
    await page.getByRole("tab", { name: "解码练习" }).click();
    await expect.poll(filled).toEqual([true, false, true, false]);
    await page.getByRole("tab", { name: "Koch 训练" }).click();
    // 切回来：两块都还在（已挂载的面板只切显隐，不卸载）。
    expect(await filled()).toEqual([true, false, true, false]);
    // 面板外壳始终在：`aria-controls` 指向的节点必须真实存在。
    const controls = await page.getByRole("tab").evaluateAll((els) => els.map((el) => el.getAttribute("aria-controls")));
    for (const id of controls) expect(await page.locator(`[id="${id}"]`).count()).toBe(1);
  });

  test("/bands：桌面表格与手机卡片只建当前宽度那一套，跨断点时切换", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/bands");
    const table = page.locator("main table");
    const cards = page.locator('main [class~="md:hidden"]');
    await expect(table).toHaveCount(1);
    await expect(cards).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(table).toHaveCount(0);
    await expect(cards).toHaveCount(1);
  });

  test("世界地图：首帧只建中间那份，左右两份随后补上", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const TILES =
      'svg g[transform="translate(-720 0)"], svg g[transform="translate(0 0)"], svg g[transform="translate(720 0)"]';
    const atFirstFrame = await page.evaluate(async (tiles) => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
      const a = document.createElement("a");
      a.href = "/zone-map";
      document.body.append(a);
      a.click();
      a.remove();
      for (let i = 0; i < 120 && !document.querySelector(tiles); i++) await frame();
      return document.querySelectorAll(tiles).length;
    }, TILES);
    expect(atFirstFrame, "第一帧就建了三份世界").toBe(1);
    await expect(page.locator(TILES)).toHaveCount(3);
  });

  test("首页：首屏滚出视口后暂停循环动画，滚回来继续", async ({ page }) => {
    await seedModern(page);
    await page.goto("/");
    const band = page.locator(".md-hero-band");
    await expect(band).toBeVisible();
    await expect(band).not.toHaveAttribute("data-offscreen");
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(band).toHaveAttribute("data-offscreen", "");
    const state = await page.locator(".md-aurora").evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(state, "首屏滚走之后极光动画还在跑").toBe("paused");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(band).not.toHaveAttribute("data-offscreen");
  });

  test("像素风首页：题库选择器不为点亮按钮下载 B / C 类题库", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => {
      if (/\/questions\/[ABC]\.json/.test(r.url())) requests.push(r.url());
    });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 启动 3 秒后的空闲预热只拉 A 类（见上面那条预热用例）；在那之前看选择器有没有自己去拉。
    await page.waitForTimeout(2500);
    test.skip(
      requests.length > 0 && !requests.some((u) => u.includes("?v=")),
      "开发构建的题库地址没有修订号，选择器仍要逐个加载判断可用性",
    );
    const bc = requests.filter((u) => /\/questions\/[BC]\.json/.test(u));
    expect(bc, "选择器为判断可用性下载了 B / C 类").toEqual([]);
  });
});

test.describe("响应：输入", () => {
  // 两套皮肤各一遍：像素风走 `ui::Input`，现代风的搜索框是另一个控件 `ModernInput`，
  // 组字门控要两边都有（只测像素风时，现代风漏掉也看不出来）。
  for (const style of ["pixel", "modern"] as const) {
    test(`输入法组字期间不重算搜索，选字结束才算一次（${style}）`, async ({ page }) => {
      if (style === "modern") await seedModern(page);
      await page.goto("/glossary");
      const input = page.locator('main input[type="search"]').first();
      await expect(input).toBeVisible();
      const terms = page.locator("main article");
      await expect(terms.first()).toBeVisible();
      const before = await terms.count();
      // 模拟拼音输入「tian」还没选字：浏览器派发的是 `isComposing: true` 的 input 事件。
      await input.evaluate((el: HTMLInputElement) => {
        el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
        el.value = "tian";
        el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true, data: "tian" }));
      });
      await page.waitForTimeout(500);
      expect(await terms.count(), "组字中的拼音被当成关键词搜了").toBe(before);
      // 选字：组字结束，这时才按「天线」搜一次。
      await input.evaluate((el: HTMLInputElement) => {
        el.value = "天线";
        el.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "天线" }));
      });
      await expect.poll(() => terms.count()).toBeLessThan(before);
      expect(await terms.count(), "选字结束后应按「天线」筛出至少一条").toBeGreaterThan(0);
    });

    // 「尾随的重复 input 只派发一次」由 core 的 `ime_gate` 单元测试逐条钉住（页面上数不出派发次数）；
    // 这里守的是端到端的结果：Safari 的事件顺序下搜索结果正确，而且门控不会卡在「组字中」，之后照常输入。
    test(`Safari 的事件顺序：compositionend 后紧跟同值 input，结果正确且之后继续输入照常生效（${style}）`, async ({ page }) => {
      if (style === "modern") await seedModern(page);
      await page.goto("/glossary");
      const input = page.locator('main input[type="search"]').first();
      await expect(input).toBeVisible();
      const terms = page.locator("main article");
      await expect(terms.first()).toBeVisible();
      const before = await terms.count();
      await input.evaluate((el: HTMLInputElement) => {
        el.value = "天线";
        el.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "天线" }));
        // 紧跟其后的 input：`isComposing` 已为 false、值相同（Safari 的顺序）。
        el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: false, data: "天线" }));
      });
      await expect.poll(() => terms.count()).toBeLessThan(before);
      const filtered = await terms.count();
      expect(filtered, "按「天线」应筛出至少一条").toBeGreaterThan(0);
      // 门控没有卡住：之后一次普通的 input（非组字、值不同）必须生效。
      await input.evaluate((el: HTMLInputElement) => {
        el.value = "天线zzzzqq";
        el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: false, data: "q" }));
      });
      await expect.poll(() => terms.count()).toBe(0);
    });
  }

  test("非搜索的输入框不受组字门控：组字期间也逐字回调（字段依赖逐字回调才能即时联动）", async ({ page }) => {
    await page.goto("/callsign");
    // 呼号查询框的 on_change 会把值转大写再写回：回调一旦被门控吞掉，DOM 里的小写就不会变大写。
    const input = page.getByLabel("呼号", { exact: true });
    await expect(input).toBeVisible();
    await input.evaluate((el: HTMLInputElement) => {
      el.value = "bg4xyz";
      el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true, data: "bg4xyz" }));
    });
    await expect(input).toHaveValue("BG4XYZ");
  });
});

test.describe("响应：首帧只建一部分，其余分批补齐", () => {
  test("错题本：首帧只建前几张卡，之后分批补到一页（40 张）", async ({ page }) => {
    await seedModern(page);
    // 60 条错题，超过一页；题目取自题库，快照与题库一致。
    const records = bankQuestions("A").slice(0, 60).map((q) => mistakeRecord(q));
    await page.addInitScript((book) => {
      if (window !== window.top) return;
      if (!localStorage.getItem("mistake-book")) localStorage.setItem("mistake-book", book);
    }, JSON.stringify({ records }));
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const atFirst = await firstFrame(page, "/mistakes", ".md-qcard");
    expect(atFirst, "进页面后一直没有出现错题卡").toBeGreaterThan(0);
    expect(atFirst, "首帧不该一次把一页 40 张卡都建出来").toBeLessThan(12);
    // 补齐之后正好一页，不多不少；「加载更多」仍可用。
    await expect(page.locator("#route-content .md-qcard")).toHaveCount(40);
    await page.getByRole("button", { name: /加载更多/ }).click();
    await expect(page.locator("#route-content .md-qcard")).toHaveCount(60);
  });

  test("术语表：首帧只建前几张卡，之后分批补到一页（60 张）", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const atFirst = await firstFrame(page, "/glossary", "article");
    expect(atFirst, "进页面后一直没有出现术语卡").toBeGreaterThan(0);
    expect(atFirst, "首帧不该一次把一页 60 张卡都建出来").toBeLessThan(30);
    await expect(page.locator("#route-content article")).toHaveCount(60);
    // 补齐过程中已建好的卡不重建：在第一张卡上做个记号，补齐之后记号还在。
    // （此前整体 `collect_view`，每补一批都会把全部卡片重建一遍。）
    await page.evaluate(() => document.querySelector("#route-content article")?.setAttribute("data-mark", "1"));
    await page.getByRole("button", { name: /加载更多/ }).click();
    await expect(page.locator("#route-content article")).toHaveCount(120);
    await expect(page.locator('#route-content article[data-mark="1"]')).toHaveCount(1);
  });

  test("题库浏览：首帧只建前几行，之后分批补到一页；加载更多、换关键词后行跟着对", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 站内跳进来（题库已在内存里）；题库还在路上的整页打开见下一条。同时在第一行上做记号。
    const atFirst = await firstFrame(page, "/browse?bank=A", ".md-qcard", { mark: true });
    expect(atFirst, "进页面后一直没有出现题目行").toBeGreaterThan(0);
    expect(atFirst, "第一批不该一次把一页 40 道题都建出来").toBeLessThan(40);
    const rows = page.locator("#route-content .md-qcard");
    await expect(rows).toHaveCount(40);
    // 补齐只追加：已建好的第一行还是原来那个节点。
    await expect(page.locator('#route-content .md-qcard[data-mark="1"]')).toHaveCount(1);
    const firstText = await rows.first().innerText();
    await page.getByRole("button", { name: /加载更多/ }).click();
    await expect(rows).toHaveCount(80);
    await expect(page.locator('#route-content .md-qcard[data-mark="1"]')).toHaveCount(1);
    // 换关键词：第一行要换成新的题（只断言内容：节点是原地改还是换新的，是实现细节）。
    await page.locator('main input[type="search"]').first().fill("天线");
    await expect
      .poll(async () => (await rows.count()) > 0 && (await rows.first().innerText()) !== firstText)
      .toBe(true);
  });

  test("日志页：通联表首帧就有第一页 50 行，奖状区在首帧之后挂载", async ({ page }) => {
    await seedModern(page);
    await page.addInitScript((log) => {
      if (window !== window.top) return;
      if (!localStorage.getItem("logbook")) localStorage.setItem("logbook", log);
    }, pendingLog(80));
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 「站内跳进来 → 第一帧看两块在不在」放在同一次 evaluate 里：跨一次 Playwright 往返就看不到首帧了。
    const atFirstFrame = await page.evaluate(async () => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
      const a = document.createElement("a");
      a.href = "/log";
      document.body.append(a);
      a.click();
      a.remove();
      for (let i = 0; i < 120; i++) {
        await frame();
        const text = document.getElementById("route-content")?.textContent ?? "";
        if (text.includes("通联日志")) {
          return {
            header: true,
            rows: document.querySelectorAll(
              '#route-content table[aria-label="QSO LOG / 通联记录"] tbody tr',
            ).length,
            awards: document.querySelectorAll("#route-content #awards").length,
          };
        }
      }
      return { header: false, rows: 0, awards: 0 };
    });
    expect(atFirstFrame.header, "日志页的首帧应已有页头").toBe(true);
    expect(atFirstFrame.rows, "通联表在首屏，首帧就该有第一页 50 行").toBe(50);
    expect(atFirstFrame.awards, "奖状区在首屏以下，首帧不该同步建好").toBe(0);
    await expect(page.locator("#route-content #awards")).toBeVisible();
  });
});

test.describe("响应：补齐循环必须能结束", () => {
  // `grow_cap` 的步进是个有限步内必然结束的循环；它曾经在「现在没东西可显示」时原地等，
  // 靠外部状态（数据到达）才能结束：加载失败时永不收工，页面隐藏（帧回调同步执行）时变成无终止的同步递归。

  /** 让 `document.hidden` 恒为 true：后台标签页里 rAF 暂停，应用的帧回调改为同步执行。 */
  async function pretendHidden(page: Page) {
    await page.addInitScript(() => {
      if (window !== window.top) return;
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    });
  }

  /**
   * 收集页面上的 `pageerror`，返回可断言的数组。
   *
   * 只收本站的：第三方脚本（AdSense）在无外网环境里会抛自己的 unhandled rejection
   * （`Uncaught (in promise) undefined`，消息里没有线索、堆栈指向外域），与本组要验的补齐循环无关。
   */
  function siteErrors(page: Page, baseURL: string | undefined) {
    const errors: string[] = [];
    page.on("pageerror", (e) => {
      if (!fromThirdParty(e.stack ?? "", baseURL ?? "")) errors.push(e.message);
    });
    return errors;
  }

  test("页面隐藏时打开题库浏览，题库还在路上：不递归、不报错，数据到了照常出题", async ({ page, baseURL }) => {
    await seedModern(page);
    await pretendHidden(page);
    const errors = siteErrors(page, baseURL);
    await page.route(/\/questions\/[ABC]\.json/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.goto("/browse?bank=A");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("#route-content .md-qcard").first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("#route-content .md-qcard")).toHaveCount(40);
    expect(errors, "补齐循环不该把栈撑爆").toEqual([]);
  });

  test("页面隐藏时打开空的错题本：不递归、不报错", async ({ page, baseURL }) => {
    await seedModern(page);
    await pretendHidden(page);
    const errors = siteErrors(page, baseURL);
    await page.goto("/mistakes");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 给循环几帧的时间：旧写法在这里同步递归到栈溢出。
    await page.waitForTimeout(500);
    expect(errors, "补齐循环不该把栈撑爆").toEqual([]);
  });

  test("题库浏览整页直接打开（题库慢到）：第一批仍只建前几行，随后补满一页", async ({ page }) => {
    await seedModern(page);
    // 扣住题库 1.5 秒：补齐不能在数据到达之前就把上限走完，否则数据一到就是一整页一次建完。
    await page.route(/\/questions\/[ABC]\.json/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.addInitScript(() => {
      if (window !== window.top) return;
      // 记下行数的第一个非零值（见 `firstFrame` 的说明：观察器不会像轮询那样漏掉中间态）。
      (window as unknown as { __firstRows: number }).__firstRows = 0;
      // 整页打开时 `#route-content` 要等 wasm 起来才有：观察整个文档，每次变动再去找它。
      document.addEventListener("DOMContentLoaded", () => {
        const obs = new MutationObserver(() => {
          const n = document.querySelectorAll("#route-content .md-qcard").length;
          if (n > 0) {
            (window as unknown as { __firstRows: number }).__firstRows = n;
            obs.disconnect();
          }
        });
        obs.observe(document.documentElement, { childList: true, subtree: true });
      });
    });
    await page.goto("/browse?bank=A");
    await expect(page.locator("#route-content .md-qcard")).toHaveCount(40, { timeout: 20_000 });
    const first = await page.evaluate(() => (window as unknown as { __firstRows: number }).__firstRows);
    expect(first, "进页面后一直没有出现题目行").toBeGreaterThan(0);
    expect(first, "数据到达后的第一批不该一次把一页 40 道题都建出来").toBeLessThan(40);
  });
});

test.describe("响应：会话级缓存要跟着数据失效", () => {
  /** 在日志页的表单里记一条（只填呼号，其余走默认）。 */
  async function addQso(page: Page, call: string) {
    const form = page.locator("section", { hasText: "添加通联记录" });
    await form.locator('input[placeholder="BG4XXX"]').fill(call);
    await page.getByRole("button", { name: "添加记录" }).click();
  }

  test("记一条新实体的通联后，站内跳到统计页立刻看到新数字（奖项进度缓存会失效）", async ({ page }) => {
    await seedLog(page, [{ callsign: "JA1AA", band: "20m" }]);
    await page.goto("/stats");
    // 奖项进度由 store 上的会话级缓存提供：第一次读到 1 个实体。
    await expect(page.getByText(/^1 \/ 100$/)).toBeVisible();

    // 站内（不重载）去日志页记一条另一个国家的通联，再站内回统计页。
    await clientNav(page, "/log");
    await expect(page.locator("section", { hasText: "添加通联记录" })).toBeVisible();
    await addQso(page, "DL1AA");
    // 记录列表标题上的条数：写进了日志才会变（添加记录没有 toast，不能等它）。
    await expect(page.getByText("共 2 条", { exact: true })).toBeVisible();
    await clientNav(page, "/stats");
    await expect(page.getByText(/^2 \/ 100$/)).toBeVisible();
    // 日志页的概览与奖项面板读的是同一份缓存，同样要跟上。
    await clientNav(page, "/log");
    await expect(page.locator("#awards")).toBeVisible();
    await expect(page.getByText("2 / 100").first()).toBeVisible();
  });

  test("统计口径：另一个标签页改了口径，站内换页后本页跟上（口径信号只在启动读一次存储的话会过期）", async ({ page }) => {
    // 两个操作员：BA1AA 两条、BG1BB 一条。口径按操作员过滤，统计页的总数跟着变。
    const qso = (id: number, operator: string, callsign: string) => ({
      id,
      operator,
      date: "2026-01-01",
      time: "00:00",
      freq: "14.074",
      band: "20m",
      mode: "FT8",
      callsign,
      gridsquare: "",
      remark: "",
    });
    const log = JSON.stringify({
      entries: [qso(1, "BA1AA", "JA1AA"), qso(2, "BA1AA", "DL1AA"), qso(3, "BG1BB", "W1AW")],
    });
    await page.addInitScript((json) => {
      if (window !== window.top) return;
      if (!sessionStorage.getItem("e2e:seeded-log")) {
        localStorage.setItem("logbook", json);
        sessionStorage.setItem("e2e:seeded-log", "1");
      }
    }, log);
    const total = page.getByText("总 QSO", { exact: true }).locator("..");

    await page.goto("/stats");
    await expect(total).toHaveText(/^3\s*总 QSO$/);

    // 模拟另一个标签页把口径改成「只看 BA1AA」：这个页面的内存信号并不知道，只有存储里的值变了。
    await page.evaluate(() => localStorage.setItem("log-stats-scope", "o:BA1AA"));
    await clientNav(page, "/log");
    await expect(page.locator("section", { hasText: "添加通联记录" })).toBeVisible();
    await clientNav(page, "/stats");
    await expect(total).toHaveText(/^2\s*总 QSO$/);
  });
});

test.describe("响应：重块各排各的任务", () => {
  test("/nec：结果区、三维方向图、扫频、传输线、NVIS、方向表不在同一个任务里挂上", async ({ page }) => {
    await seedModern(page);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 同一个任务里挂上的节点，会在 `MutationObserver` 的**同一次回调**里一起送到；分在不同任务里则是不同的回调。
    // 记下每块的标记第一次出现在第几次回调里 —— 六块各自的回调序号必须互不相同。
    const firstSeen = await page.evaluate(async () => {
      const root = document.getElementById("route-content") as HTMLElement;
      const markers: Record<string, () => boolean> = {
        // 结果面板（`ModernResultPanels`）在下拉读数条 `.md-readout-row`；用结构定位而不是旧文案，
        // 「馈电点阻抗」那行已在现代风改版中拆成了面板读数格。
        结果区: () => !!root.querySelector("#nec-readout .md-readout-row"),
        三维方向图: () => !!root.querySelector('[role="img"][data-renderer]'),
        扫频: () => (root.textContent ?? "").includes("频带扫描（SWR 曲线）"),
        传输线: () => (root.textContent ?? "").includes("传输线（TL）"),
        NVIS: () => (root.textContent ?? "").includes("NVIS 仰角-距离覆盖图"),
        方向表: () => (root.textContent ?? "").includes("方向增益（对比 DXCC 实体）"),
      };
      return new Promise<Record<string, number>>((resolve) => {
        const seen: Record<string, number> = {};
        let call = 0;
        const obs = new MutationObserver(() => {
          call++;
          for (const [name, present] of Object.entries(markers)) if (!(name in seen) && present()) seen[name] = call;
          if (Object.keys(seen).length === Object.keys(markers).length) {
            obs.disconnect();
            resolve(seen);
          }
        });
        obs.observe(root, { childList: true, subtree: true, characterData: true });
        setTimeout(() => {
          obs.disconnect();
          resolve(seen);
        }, 20_000);
        const a = document.createElement("a");
        a.href = "/nec";
        document.body.append(a);
        a.click();
        a.remove();
      });
    });
    expect(Object.keys(firstSeen), "六块都应在 20 秒内挂上").toHaveLength(6);
    const calls = Object.values(firstSeen);
    expect(new Set(calls).size, `六块应各自在不同的任务里挂上，实际回调序号：${JSON.stringify(firstSeen)}`).toBe(6);
  });
});

for (const style of ["pixel", "modern"] as const) {
  test(`答题页滚到底：最后一行内容不会被贴底操作栏压住（${style}）`, async ({ page }) => {
    // 贴底固定层的高度随文案折行 / 安全区 / 语言变（手机档操作栏是两行按钮，实测 140px），
    // 页面底部留白必须跟着实测值 `--fixed-bottom-h` 走。写死 `pb-28`(112px) 时答题卡最后一行
    // 正好被压住、滚到底也看不全（2026-11-14 修）。判据：滚到底后，正文里**有文字**的块
    // 底边都要在操作栏上沿之上；两套皮肤各一个用例（现代风的留白在 CSS 里，走的是另一条路径；
    // 各用各的 page，不在同一个 page 上叠 `addInitScript`）。
    await page.addInitScript((s) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", s);
      localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
    }, style);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/exam?bank=A");
    await expect(page.locator("main [data-slot='exam-clock']")).toBeVisible({ timeout: 30_000 });
    // 等固定层量完（`ui::ScrollBar` 在挂载与字体落位后各量一次）
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fixed-bottom-h").trim()))
      .toMatch(/^\d+px$/);
    // 每轮判定前都重新滚到底：底栏的实测高度在字体落位 / 文案折行后会变，页面底部留白
    // 跟着变、文档随之变长 —— 只滚一次的话，几帧后就不在底部了（并发跑整批时字体更慢，
    // 每次都能踩到），量到的余量于是越来越负。判据是「**滚到底时**最后一行不被压住」，
    // 所以把「到底」当成每轮的前置条件；留白真的不够时，重滚之后余量照样为负，检测力不变。
    await expect
      .poll(() =>
        page.evaluate(() => {
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
          const bar = [...document.querySelectorAll<HTMLElement>("[data-fixed-bottom]")].find(
            (el) => el.offsetHeight > 0,
          );
          if (!bar) return -1;
          const barTop = bar.getBoundingClientRect().top;
          let worst = 0;
          for (const el of document.querySelectorAll("#route-content *")) {
            const r = el.getBoundingClientRect();
            if (r.height < 8) continue;
            // 只看真正画着文字的块：容器自己会撑到页底，量它没有意义
            const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
            if (hasText) worst = Math.max(worst, r.bottom);
          }
          return Math.round(barTop - worst);
        }),
      )
      .toBeGreaterThan(8);
  });
}
