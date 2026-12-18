import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, focusRingSlack, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风 RST 信号报告（`/rst`，S9 三通道判读台 RST READOUT BENCH）。
 *
 * 覆盖：页头派生计数 / 5 项吸顶通道索引 / 报告结构（599 数字位、试听 S9、三条常用报告）/
 * R 5 格横条 / S 9 柱 + T 9 点双列 / 判读练习（听辨 9 键 + 测验 4 选 1）/
 * 索引与数字位跳转（焦点移交、2s 高亮清除、不写 URL）/ 试听与听辨、测验三态与计数 /
 * 三语 × 多档宽度版式 / 深浅色 axe 扫描。两套皮肤共验音频失败、重试和判分。
 */

const S_MEANINGS = [
  "极微弱信号",
  "很弱信号",
  "弱信号",
  "较弱信号",
  "中等信号",
  "中等偏强",
  "较强信号",
  "很强信号",
  "极强信号",
] as const;

const CODE_MEANINGS: Record<string, string> = {
  R1: "无法辨别",
  R2: "偶尔可辨个别字",
  R3: "有相当困难才能辨别",
  R4: "基本可辨，略有困难",
  R5: "完全清晰可辨",
  S1: "极微弱信号",
  S2: "很弱信号",
  S3: "弱信号",
  S4: "较弱信号",
  S5: "中等信号",
  S6: "中等偏强",
  S7: "较强信号",
  S8: "很强信号",
  S9: "极强信号",
  T1: "极粗糙的交流声",
  T2: "很粗糙的交流声",
  T3: "粗糙、带交流声",
  T4: "略带粗糙",
  T5: "轻微滤波的交流声",
  T6: "滤波音，略有波纹",
  T7: "接近纯音，稍有波纹",
  T8: "接近纯音",
  T9: "纯净音调",
};

interface ToneRecord {
  freq: number;
  level: number;
  stopAt: number;
}

interface AudioStub {
  __tones: ToneRecord[];
  __fault?: "create" | "resume" | "start" | "pending";
  __finishResume?: () => void;
}

async function stubAudio(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const w = window as unknown as AudioStub;
    w.__tones = [];
    class FakeParam {
      value = 0;
      peak = 0;
      private update(v: number) {
        this.value = v;
        this.peak = Math.max(this.peak, v);
      }
      setValue(v: number) {
        this.update(v);
      }
      setValueAtTime(v: number) {
        this.update(v);
      }
      linearRampToValueAtTime(v: number) {
        this.update(v);
      }
      exponentialRampToValueAtTime(v: number) {
        this.update(v);
      }
    }
    class FakeGain {
      gain = new FakeParam();
      connect() {}
      disconnect() {}
    }
    class FakeOsc {
      type = "sine";
      frequency = new FakeParam();
      onended: (() => void) | null = null;
      private gainNode: FakeGain | null = null;
      private started = false;
      connect(target: unknown) {
        if (target && typeof target === "object" && "gain" in target) {
          this.gainNode = target as FakeGain;
        }
        return target;
      }
      disconnect() {}
      start() {
        if (w.__fault === "start") throw new Error("无法启动振荡器");
        this.started = true;
      }
      stop(when = 0) {
        if (!this.started) return;
        w.__tones.push({
          freq: this.frequency.value,
          level: this.gainNode?.gain.peak ?? 0,
          stopAt: when,
        });
      }
    }
    class FakeAudioContext {
      currentTime = 0;
      state = "running";
      destination = {};
      constructor() {
        if (w.__fault === "create") throw new Error("音频不可用");
      }
      resume() {
        if (w.__fault === "resume") return Promise.reject(new Error("恢复被拒绝"));
        if (w.__fault === "pending") {
          return new Promise<void>((resolve) => { w.__finishResume = resolve; });
        }
        return Promise.resolve();
      }
      createOscillator() {
        return new FakeOsc();
      }
      createGain() {
        return new FakeGain();
      }
    }
    Object.defineProperty(window, "AudioContext", {
      value: FakeAudioContext,
      configurable: true,
    });
    Object.defineProperty(window, "webkitAudioContext", {
      value: FakeAudioContext,
      configurable: true,
    });
  });
}

async function tones(page: Page): Promise<ToneRecord[]> {
  return page.evaluate(() => (window as unknown as AudioStub).__tones);
}

async function openRst(page: Page, style: "modern" | "pixel" = "modern") {
  // 皮肤只从一个脚本写入；明暗和语言由各用例控制，刷新不能把它们覆盖回初始值。
  await page.addInitScript((s) => {
    if (window === window.top) localStorage.setItem("ui:uiStyle", s);
  }, style);
  await page.goto("/rst");
  await expect(page.locator("html")).toHaveAttribute("data-ui-style", style);
  await page.waitForSelector(style === "modern" ? ".md-rst-page" : '[data-slot="quiz-option"]');
  await waitSettled(page);
}

function answerOption(options: Locator, meaning: string) {
  // 选项按钮还包含字母和答后标记。只在含义子节点上做全等匹配。
  return options.filter({ has: options.page().getByText(meaning, { exact: true }) });
}

test.beforeEach(async ({ page }) => {
  await stubAudio(page);
});

test("现代风 RST：页头、通道索引、报告结构、R/S/T 与判读练习由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRst(page);

  // 页头：眉标 / 30px 标题 / 派生计数 / 副标题 / 范围说明 / 静态标签。
  await expect(page.getByRole("heading", { level: 1, name: "RST 信号报告" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / RST");
  await expect(page.locator(".md-rst-count")).toHaveText(
    "R 5 级 · S 9 级 · T 9 级 · 3 条常用报告 · 2 项判读",
  );
  await expect(page.locator(".md-lede")).toHaveText("可懂度 R · 信号强度 S · 音调 T");
  await expect(page.locator(".md-rst-scope")).toHaveText(
    "话音常用 RS，CW 用 RST；T 只描述音调，不用于话音。",
  );
  await expect(page.locator(".md-rst-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · INDEX",
  ]);
  expect(
    await page.locator(".md-page-head h1").evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "标题 30px",
  ).toBe(30);

  // 通道索引：5 项锚点、计数派生、吸顶。
  const index = page.locator(".md-rst-index");
  await expect(index.locator(".md-rst-index-label")).toHaveText("通道 / CHANNELS");
  const nav = page.getByRole("navigation", { name: "RST 页内索引" });
  const rows = nav.locator("a.md-rst-index-row");
  await expect(rows).toHaveCount(5);
  await expect(rows.locator(".md-rst-index-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(rows).toHaveText([
    "01报告结构3 条",
    "02R 可懂度5 级",
    "03S 信号强度9 级",
    "04T 音调9 级",
    "05判读练习2 项",
  ]);
  const targets = ["rst-anatomy", "rst-r", "rst-s", "rst-t", "rst-drills"];
  for (let i = 0; i < targets.length; i += 1) {
    await expect(rows.nth(i)).toHaveAttribute("href", `#${targets[i]}`);
    await expect(rows.nth(i)).toHaveAttribute("aria-controls", targets[i]);
    await expect(rows.nth(i)).not.toHaveAttribute("aria-current");
  }
  await expect(rows.nth(0)).toHaveAttribute("aria-label", "跳到「报告结构」，3 条");
  await expect(rows.nth(1)).toHaveAttribute("aria-label", "跳到「R 可懂度」，5 级");
  await expect(rows.nth(4)).toHaveAttribute("aria-label", "跳到「判读练习」，2 项");
  // 页面上只有一个「判读练习 ↓」入口（索引右端），不在页头重复。
  await expect(page.locator(".md-rst-page .md-rst-jump")).toHaveCount(0);
  const indexJump = index.locator(".md-rst-index-jump");
  await expect(page.locator(".md-rst-index-jump")).toHaveCount(1);
  await expect(indexJump).toHaveText("判读练习");
  await expect(indexJump).toHaveAttribute("href", "#rst-drills");

  // 报告结构：599 三个数字位 + 试听 S9 + 三条常用报告。
  const anatomy = page.locator(".md-rst-anatomy");
  await expect(anatomy).toHaveAttribute("id", "rst-anatomy");
  await expect(anatomy).toHaveAttribute("tabindex", "-1");
  await expect(anatomy.locator(".md-panel-head-title")).toHaveText("报告结构 / REPORT ANATOMY");
  await expect(anatomy.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(anatomy.locator(".md-panel-head-meta")).toHaveText("示例 599 · 3 条常用报告");
  await expect(anatomy.locator(".md-rst-report-kicker")).toHaveText("CW · 示例读数");
  await expect(anatomy.locator(".md-badge")).toHaveText("SAMPLE · 599");
  const digits = anatomy.locator(".md-rst-digit");
  await expect(digits).toHaveCount(3);
  await expect(digits.locator(".md-rst-digit-no")).toHaveText(["5", "9", "9"]);
  await expect(digits.locator(".md-rst-digit-label")).toHaveText([
    "R · 可懂度",
    "S · 信号强度",
    "T · 音调",
  ]);
  await expect(digits.locator(".md-rst-digit-range")).toHaveText(["1–5", "1–9", "1–9"]);
  await expect(digits.nth(0)).toHaveAttribute("href", "#rst-r");
  await expect(digits.nth(1)).toHaveAttribute("href", "#rst-s");
  await expect(digits.nth(2)).toHaveAttribute("href", "#rst-t");

  const playS9 = anatomy.locator(".md-rst-report-actions .md-btn");
  await expect(playS9).toHaveText("试听 S9");
  await expect(playS9).toHaveAttribute("aria-label", "试听 S9，700 赫兹，0.7 秒");
  await expect(anatomy.locator(".md-rst-report-note")).toHaveText(
    "700 Hz · 0.7 s · 音量 85% · 与 S9 行同一音量",
  );
  await expect(anatomy.locator(".md-rst-report-foot")).toHaveText(
    "示例读数只说明读法，不是信号实测。",
  );
  await playS9.click();
  await expect.poll(async () => (await tones(page)).length).toBe(1);
  const s9Tone = (await tones(page))[0];
  expect(s9Tone.freq).toBe(700);
  expect(s9Tone.level).toBeCloseTo(0.85, 5);
  expect(s9Tone.stopAt).toBeCloseTo(0.77, 5);

  const forms = anatomy.locator(".md-rst-form");
  await expect(forms).toHaveCount(3);
  await expect(forms.locator(".md-rst-form-token")).toHaveText(["59", "599", "RS(T)"]);
  await expect(forms.nth(0).locator(".md-rst-form-main b")).toHaveText("话音 / SSB · FM");
  await expect(forms.nth(1).locator(".md-rst-form-main b")).toHaveText("CW / 等幅电报");
  await expect(forms.nth(2).locator(".md-rst-form-main b")).toHaveText("报法 / 位数");
  await expect(forms.nth(0).locator(".md-rst-form-main span")).toHaveText(
    "语音通联的完美报告（R5 + S9）",
  );
  await expect(forms.nth(1).locator(".md-rst-form-main span")).toHaveText(
    "CW 通联的完美报告（R5 + S9 + T9）",
  );
  await expect(forms.nth(2).locator(".md-rst-form-main span")).toHaveText(
    "语音报 R+S 两位，CW 报 R+S+T 三位",
  );
  await expect(forms.locator(".md-rst-form-len")).toHaveText(["两位", "三位", "规则"]);
  await expect(anatomy.locator(".md-rst-forms-foot")).toHaveText(
    "T 只用于 CW；话音报告不报 T。示例取自 core::rst::RST_EXAMPLES。",
  );

  // R 可懂度：5 格横条 + 5 格 pips。
  const r = page.locator("#rst-r");
  await expect(r.locator(".md-panel-head-title")).toHaveText("R · 可懂度 / READABILITY");
  await expect(r.locator(".md-panel-head-meta")).toHaveText("5 级 · 1–5");
  const rCells = r.locator(".md-rst-r-cell");
  await expect(rCells).toHaveCount(5);
  await expect(r.locator(".md-rst-r-code")).toHaveText(["R1", "R2", "R3", "R4", "R5"]);
  await expect(r.locator(".md-rst-r-meaning")).toHaveText([
    "无法辨别",
    "偶尔可辨个别字",
    "有相当困难才能辨别",
    "基本可辨，略有困难",
    "完全清晰可辨",
  ]);
  const rPips = r.locator(".md-step-meter--pip i");
  await expect(rPips).toHaveCount(25);
  for (let i = 0; i < 5; i += 1) {
    const lit = await rCells
      .nth(i)
      .locator(".md-step-meter--pip i[data-on='true']")
      .count();
    expect(lit, `R${i + 1} 点亮 ${i + 1} 格`).toBe(i + 1);
  }
  await expect(r.locator(".md-rst-channel-foot")).toHaveText(
    "R 只描述“听懂多少”；S 与 T 各 9 级，R 只有 5 级。",
  );

  // S / T 双列：9 行竖梯、9 柱 / 9 点。
  const stGrid = page.locator(".md-rst-st-grid");
  await expect(stGrid.locator(".md-rst-channel")).toHaveCount(2);
  const s = page.locator("#rst-s");
  await expect(s.locator(".md-panel-head-title")).toHaveText("S · 信号强度 / STRENGTH");
  await expect(s.locator(".md-panel-head-meta")).toHaveText("9 级 · 可试听");
  await expect(s.locator(".md-rst-row")).toHaveCount(9);
  const playButtons = s.locator(".md-rst-play");
  await expect(playButtons).toHaveCount(9);
  for (let i = 0; i < 9; i += 1) {
    await expect(playButtons.nth(i)).toHaveAttribute("aria-label", `试听 S${i + 1}`);
  }
  await expect(s.locator(".md-rst-code")).toHaveText(
    Array.from({ length: 9 }, (_, i) => `S${i + 1}`),
  );
  await expect(s.locator(".md-rst-meaning")).toHaveText([...S_MEANINGS]);
  const sBars = s.locator(".md-step-meter--bar i");
  await expect(sBars).toHaveCount(81);
  for (let i = 0; i < 9; i += 1) {
    const lit = await s.locator(".md-rst-row").nth(i).locator("[data-on='true']").count();
    expect(lit, `S${i + 1} 点亮 ${i + 1} 柱`).toBe(i + 1);
  }
  await expect(s.locator(".md-rst-channel-foot")).toHaveText(
    "点击播放对应强度 · 700 Hz 纯音 · 0.7 s · 音量 5% → 85%",
  );
  for (let i = 0; i < 9; i += 1) {
    await playButtons.nth(i).click();
    await expect.poll(async () => (await tones(page)).length).toBe(i + 2);
    const sample = (await tones(page))[i + 1];
    expect(sample.freq).toBe(700);
    expect(sample.level).toBeCloseTo(0.05 + 0.1 * i, 5);
    expect(sample.stopAt).toBeCloseTo(0.77, 5);
  }

  const t = page.locator("#rst-t");
  await expect(t.locator(".md-panel-head-title")).toHaveText("T · 音调 / TONE");
  await expect(t.locator(".md-panel-head-meta")).toHaveText("9 级 · 仅 CW");
  await expect(t.locator(".md-rst-row")).toHaveCount(9);
  await expect(t.locator(".md-rst-play")).toHaveCount(0);
  await expect(t.locator(".md-rst-code")).toHaveText(
    Array.from({ length: 9 }, (_, i) => `T${i + 1}`),
  );
  await expect(t.locator(".md-rst-meaning")).toHaveText([
    "极粗糙的交流声",
    "很粗糙的交流声",
    "粗糙、带交流声",
    "略带粗糙",
    "轻微滤波的交流声",
    "滤波音，略有波纹",
    "接近纯音，稍有波纹",
    "接近纯音",
    "纯净音调",
  ]);
  await expect(t.locator(".md-step-meter--dot")).toHaveCount(9);
  await expect(t.locator(".md-step-meter--dot i")).toHaveCount(81);
  await expect(t.locator(".md-rst-channel-foot")).toHaveText(
    "T 只出现在 CW 报告里；话音报 RS。",
  );

  // 判读练习：一块面板两台仪器。
  const drills = page.locator("#rst-drills");
  await expect(drills).toHaveAttribute("tabindex", "-1");
  await expect(drills.locator(".md-panel-head-title")).toHaveText("判读练习 / DRILLS");
  await expect(drills.locator(".md-panel-head-meta")).toHaveText(
    "2 项 · 随机抽题 · 成绩只在内存",
  );
  await expect(drills.locator(".md-rst-drill")).toHaveCount(2);
  await expect(drills.locator(".md-rst-drills-foot")).toHaveText(
    "听辨与测验互不影响：听辨随机播放一个 S 档，测验随机抽一个 R/S/T 代码；两者都不写 URL / 存储。",
  );

  // 左：听辨。
  const listen = drills.locator(".md-rst-drill").nth(0);
  await expect(listen.locator("h3")).toHaveText("听信号判断 S 值");
  await expect(listen.locator(".md-rst-drill-meta")).toHaveText("9 档 · 听音判读");
  await expect(listen.locator(".md-rst-drill-hint")).toHaveText(
    "播放后凭响度判断信号强度；每轮随机 S1–S9。",
  );
  const audioBtn = listen.locator(".md-rst-audio .md-btn");
  await expect(audioBtn).toHaveText("播放信号");
  await expect(listen.locator(".md-rst-audio-status")).toHaveText("点击播放一段信号");
  await expect(listen.locator(".md-rst-audio-status")).toHaveAttribute("data-tone", "idle");
  const keys = listen.locator(".md-rst-skey");
  await expect(keys).toHaveCount(9);
  await expect(keys.locator(".md-rst-skey-label")).toHaveText(
    Array.from({ length: 9 }, (_, i) => `S${i + 1}`),
  );
  for (let i = 0; i < 9; i += 1) {
    await expect(keys.nth(i)).toHaveAttribute("aria-label", `判断为 S${i + 1}`);
    await expect(keys.nth(i)).toHaveAttribute("data-live", "0");
    await expect(keys.nth(i)).toBeEnabled();
  }
  const listenFeedback = listen.locator(".md-judge-band");
  await expect(listenFeedback).toHaveAttribute("data-tone", "idle");
  const listenLive = listenFeedback.locator(".md-judge-live");
  await expect(listenLive).toHaveAttribute("role", "status");
  await expect(listenLive).toHaveAttribute("aria-live", "polite");
  await expect(listenLive).toHaveAttribute("aria-atomic", "true");
  await expect(listenFeedback.locator('[role="status"]')).toHaveCount(1);
  await expect(listenLive).toContainText("—");
  await expect(listenLive.locator(".md-judge-answer")).toHaveText("播放后凭响度判断信号强度");
  const listenNext = listenFeedback.locator(".md-judge-next .md-btn");
  await expect(listenNext).toHaveText("下一题");
  expect(await listenNext.getAttribute("class")).toContain("md-btn-ghost");
  await expect(listenLive.locator("button")).toHaveCount(0);
  await expect(listen.locator(".md-judge-score")).toHaveCount(2);
  await expect(listen.locator(".md-judge-score b")).toHaveText(["0", "0"]);
  await expect(listen.locator(".md-judge-score-note")).toHaveText("播放次数不限 · 刷新清零");

  // 右：测验。
  const quiz = drills.locator(".md-rst-drill").nth(1);
  await expect(quiz.locator("h3")).toHaveText("RST 测验");
  await expect(quiz.locator(".md-rst-drill-meta")).toHaveText("23 个代码 · 4 选 1");
  await expect(quiz.locator(".md-rst-drill-hint")).toHaveText("这个信号报告的含义是？");
  const quizCode = (await quiz.locator(".md-rst-quiz-code").textContent())!.trim();
  expect(CODE_MEANINGS[quizCode], `题面代码 ${quizCode}`).toBeTruthy();
  const channel = quizCode[0];
  const expectedChannel =
    channel === "R" ? "R · 可懂度" : channel === "S" ? "S · 信号强度" : "T · 音调（CW）";
  await expect(quiz.locator(".md-rst-quiz-channel")).toHaveText(expectedChannel);
  await expect(quiz.locator(".md-rst-quiz-channel")).toHaveAttribute("data-ch", channel);
  await expect(quiz.locator(".md-rst-quiz-hint")).toHaveText(
    channel === "R" ? "从 1–5 中选择" : "从 1–9 中选择",
  );
  const options = quiz.locator(".md-rst-option");
  await expect(options).toHaveCount(4);
  await expect(options.locator(".md-rst-option-letter")).toHaveText(["A", "B", "C", "D"]);
  const optionTexts = await options.locator(".md-rst-option-text").allTextContents();
  expect(new Set(optionTexts).size, "4 个不同含义").toBe(4);
  expect(optionTexts).toContain(CODE_MEANINGS[quizCode]);
  for (const opt of await options.all()) await expect(opt).toBeEnabled();
  const quizFeedback = quiz.locator(".md-judge-band");
  await expect(quizFeedback).toHaveAttribute("data-tone", "idle");
  await expect(quizFeedback.locator(".md-judge-live")).toContainText("—");
  await expect(quizFeedback.locator(".md-judge-answer")).toHaveText("选择一个含义后判分");
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["0", "0"]);
  await expect(quiz.locator(".md-judge-score-note")).toHaveText(
    "判分后显示正确项 · 刷新清零",
  );

  // 桌面版式：版心 1200 / 内容 1136 / 吸顶索引 48 / 5 列 R / 2 列 S·T 与练习。
  const layout = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const box = (sel: string) => q(sel).getBoundingClientRect();
    return {
      pageW: Math.round(box(".md-rst-page").width),
      panelW: Math.round(box(".md-rst-anatomy").width),
      indexPos: cs(".md-rst-index").position,
      indexH: Math.round(box(".md-rst-index").height),
      anatomyCols: cs(".md-rst-anatomy-body").gridTemplateColumns.split(" ").length,
      rCols: cs(".md-rst-r-grid").gridTemplateColumns.split(" ").length,
      stCols: cs(".md-rst-st-grid").gridTemplateColumns.split(" ").length,
      drillsCols: cs(".md-rst-drills-body").gridTemplateColumns.split(" ").length,
      skeyCols: cs(".md-rst-skeys").gridTemplateColumns.split(" ").length,
      optionCols: cs(".md-rst-options").gridTemplateColumns.split(" ").length,
      skeyH: Math.round(box(".md-rst-skey").height),
      playSize: Math.round(box(".md-rst-play").width),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(layout.pageW).toBe(1200);
  expect(layout.panelW).toBe(1136);
  expect(layout.indexPos).toBe("sticky");
  expect(layout.indexH).toBe(48);
  expect(layout.anatomyCols).toBe(2);
  expect(layout.rCols).toBe(5);
  expect(layout.stCols).toBe(2);
  expect(layout.drillsCols).toBe(2);
  expect(layout.skeyCols).toBe(9);
  expect(layout.optionCols).toBe(2);
  expect(layout.skeyH).toBe(44);
  expect(layout.playSize).toBe(28);
  expect(layout.overflow).toBeLessThanOrEqual(1);

  const mainText = await page.locator("main").innerText();
  for (const banned of ["状态矩阵", "数据契约", "族级参考", "页尾 / AFTER", "DATA CONTRACT"]) {
    expect(mainText).not.toContain(banned);
  }
});

test("现代风 RST：索引跳转 2s 高亮、听辨与测验三态、计数与下一题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRst(page);

  // 索引跳转：焦点交给目标、目标与索引项亮 2s 后清除、不写 URL。
  const rows = page.locator(".md-rst-index-row");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await rows.nth(1).click();
  const r = page.locator("#rst-r");
  await expect(r).toBeFocused();
  await expect(r).toHaveAttribute("data-on", "1");
  await expect(rows.nth(1)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(1)).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => window.location.hash)).toBe("");
  await expect
    .poll(async () => r.getAttribute("data-on"), { timeout: 5000 })
    .toBeNull();
  await expect(rows.nth(1)).not.toHaveAttribute("aria-current");
  await expect(rows.nth(1)).not.toHaveAttribute("data-on");

  // 报告结构数字位跳转走同一套高亮与索引联动。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator(".md-rst-digit").nth(1).click();
  const s = page.locator("#rst-s");
  await expect(s).toBeFocused();
  await expect(s).toHaveAttribute("data-on", "1");
  await expect(s).toHaveCSS("box-shadow", /(?=.*inset)(?=.*2px 0px)/);
  await expect(rows.nth(2)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(2)).toHaveAttribute("aria-current", "location");
  await rows.nth(3).click();
  const t = page.locator("#rst-t");
  await expect(t).toBeFocused();
  await expect(t).toHaveCSS("box-shadow", /(?=.*inset)(?=.*2px 0px)/);
  await expect(s).toHaveCSS("box-shadow", "none");
  await expect(t).toHaveCSS("box-shadow", "none", { timeout: 5000 });
  await expect(rows.nth(3)).not.toHaveAttribute("aria-current");
  expect(await page.evaluate(() => window.location.hash)).toBe("");

  // 索引右端的「判读练习 ↓」入口走同一套跳转 / 高亮 / 焦点。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator(".md-rst-index-jump").click();
  const drillsSection = page.locator("#rst-drills");
  await expect(drillsSection).toBeFocused();
  await expect(drillsSection).toHaveAttribute("data-on", "1");
  await expect(rows.nth(4)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(4)).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => window.location.hash)).toBe("");

  // 听辨：播放 → 状态切已播放；答对三态、计数、下一题与焦点。
  const listen = page.locator(".md-rst-drill").nth(0);
  const audioBtn = listen.locator(".md-rst-audio .md-btn");
  const status = listen.locator(".md-rst-audio-status");
  const keys = listen.locator(".md-rst-skey");
  const feedback = listen.locator(".md-judge-band");
  const nextBtn = feedback.locator(".md-judge-next .md-btn");

  async function playAndTarget() {
    const before = (await tones(page)).length;
    await audioBtn.click();
    await expect.poll(async () => (await tones(page)).length).toBeGreaterThan(before);
    const tone = (await tones(page)).at(-1)!;
    expect(tone.freq).toBe(700);
    expect(tone.stopAt).toBeCloseTo(0.87, 5);
    return Math.round((tone.level - 0.05) / 0.1) + 1;
  }

  const target1 = await playAndTarget();
  await expect(status).toHaveAttribute("data-tone", "played");
  await expect(status).toHaveText("已播放 · 等待选择");
  expect(target1).toBeGreaterThanOrEqual(1);
  expect(target1).toBeLessThanOrEqual(9);

  await page.getByRole("button", { name: `判断为 S${target1}` }).click();
  await expect(feedback).toHaveAttribute("data-tone", "right");
  await expect(feedback.locator(".md-judge-verdict")).toContainText("回答正确");
  await expect(feedback.locator(".md-judge-answer")).toHaveText(
    `S${target1} · ${S_MEANINGS[target1 - 1]}`,
  );
  await expect(status).toHaveText("已作答 · 正确");
  await expect(status).toHaveAttribute("data-tone", "idle");
  for (const key of await keys.all()) await expect(key).toBeDisabled();
  await expect(keys.nth(target1 - 1)).toHaveAttribute("data-state", "right");
  await expect(keys.nth(target1 - 1)).toHaveAttribute("data-live", "1");
  await expect(keys.nth(target1 - 1)).toHaveAttribute(
    "aria-label",
    `你的选择 S${target1} · ${S_MEANINGS[target1 - 1]} · 正确`,
  );
  for (let i = 0; i < 9; i += 1) {
    const live = i + 1 <= target1 ? "1" : "0";
    await expect(keys.nth(i)).toHaveAttribute("data-live", live);
  }
  await expect(listen.locator(".md-judge-score b")).toHaveText(["1", "0"]);
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-accent");
  await expect(nextBtn).toBeFocused();

  // 下一题：重置状态、计数保留、焦点回播放键。
  await nextBtn.click();
  await expect(status).toHaveText("点击播放一段信号");
  await expect(feedback).toHaveAttribute("data-tone", "idle");
  await expect(feedback.locator(".md-judge-answer")).toHaveText("播放后凭响度判断信号强度");
  await expect(listen.locator(".md-judge-score b")).toHaveText(["1", "0"]);
  await expect(audioBtn).toBeFocused();
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-ghost");
  for (let i = 0; i < 9; i += 1) {
    await expect(keys.nth(i)).toBeEnabled();
    await expect(keys.nth(i)).toHaveAttribute("data-state", "");
    await expect(keys.nth(i)).toHaveAttribute("data-live", "0");
    await expect(keys.nth(i)).toHaveAttribute("aria-label", `判断为 S${i + 1}`);
  }

  // 答错：错选红 / 目标绿 / 其余 muted，判定带写正确答案。
  const target2 = await playAndTarget();
  const wrongPick = target2 === 9 ? 1 : target2 + 1;
  await page.getByRole("button", { name: `判断为 S${wrongPick}` }).click();
  await expect(feedback).toHaveAttribute("data-tone", "wrong");
  await expect(feedback.locator(".md-judge-verdict")).toContainText("回答错误");
  await expect(feedback.locator(".md-judge-answer")).toHaveText(
    `正确答案 S${target2} · ${S_MEANINGS[target2 - 1]}`,
  );
  await expect(keys.nth(wrongPick - 1)).toHaveAttribute("data-state", "wrong");
  await expect(keys.nth(wrongPick - 1)).toHaveAttribute(
    "aria-label",
    `你的选择 S${wrongPick} · ${S_MEANINGS[wrongPick - 1]}`,
  );
  await expect(keys.nth(target2 - 1)).toHaveAttribute("data-state", "right");
  await expect(keys.nth(target2 - 1)).toHaveAttribute(
    "aria-label",
    `正确答案 S${target2} · ${S_MEANINGS[target2 - 1]}`,
  );
  await expect(listen.locator(".md-judge-score b")).toHaveText(["1", "1"]);
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-accent");
  await expect(nextBtn).toBeFocused();

  // 测验：按题面代码查真实含义答对，再答错。
  const quiz = page.locator(".md-rst-drill").nth(1);
  const quizCodeEl = quiz.locator(".md-rst-quiz-code");
  const options = quiz.locator(".md-rst-option");
  const quizFeedback = quiz.locator(".md-judge-band");
  const quizNext = quizFeedback.locator(".md-judge-next .md-btn");
  const questionBox = quiz.locator(".md-rst-quiz-q");
  await quizNext.click();
  await expect(questionBox).toBeFocused();
  await expect(quizFeedback).toHaveAttribute("data-tone", "idle");
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["0", "0"]);

  const code1 = (await quizCodeEl.textContent())!.trim();
  const meaning1 = CODE_MEANINGS[code1];
  const correctOpt = answerOption(options, meaning1);
  await correctOpt.click();
  await expect(quizFeedback).toHaveAttribute("data-tone", "right");
  await expect(quizFeedback.locator(".md-judge-verdict")).toContainText("回答正确");
  await expect(quizFeedback.locator(".md-judge-answer")).toHaveText(`${code1} · ${meaning1}`);
  for (const opt of await options.all()) await expect(opt).toBeDisabled();
  await expect(correctOpt).toHaveAttribute("data-state", "right");
  await expect(correctOpt.locator(".md-rst-option-flag")).toHaveText("你的选择 · 正确");
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["1", "0"]);
  expect(await quizNext.getAttribute("class")).toContain("md-btn-accent");
  await expect(quizNext).toBeFocused();

  await quizNext.click();
  await expect(questionBox).toBeFocused();
  await expect(quizFeedback).toHaveAttribute("data-tone", "idle");
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["1", "0"]);

  const code2 = (await quizCodeEl.textContent())!.trim();
  const meaning2 = CODE_MEANINGS[code2];
  const optionTexts = await options.locator(".md-rst-option-text").allTextContents();
  const wrongIndex = optionTexts.findIndex((text) => text !== meaning2);
  expect(wrongIndex).toBeGreaterThanOrEqual(0);
  await options.nth(wrongIndex).click();
  const wrongMeaning = optionTexts[wrongIndex];
  await expect(quizFeedback).toHaveAttribute("data-tone", "wrong");
  await expect(quizFeedback.locator(".md-judge-verdict")).toContainText("回答错误");
  await expect(quizFeedback.locator(".md-judge-answer")).toHaveText(
    `正确答案 ${code2} · ${meaning2}`,
  );
  await expect(options.nth(wrongIndex)).toHaveAttribute("data-state", "wrong");
  await expect(options.nth(wrongIndex).locator(".md-rst-option-flag")).toHaveText("你的选择");
  const correct2 = answerOption(options, meaning2);
  await expect(correct2).toHaveAttribute("data-state", "right");
  await expect(correct2.locator(".md-rst-option-flag")).toHaveText("正确答案");
  for (let i = 0; i < 4; i += 1) {
    if (i === wrongIndex || optionTexts[i] === meaning2) continue;
    await expect(options.nth(i)).toHaveAttribute("data-state", "muted");
    await expect(options.nth(i).locator(".md-rst-option-flag")).toHaveCount(0);
  }
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["1", "1"]);
  expect(await quizNext.getAttribute("class")).toContain("md-btn-accent");
  await expect(quizNext).toBeFocused();
  expect(wrongMeaning).not.toBe(meaning2);

  // 刷新清零（本轮只在内存）。
  await page.reload();
  await page.waitForSelector(".md-rst-page");
  await expect(listen.locator(".md-judge-score b")).toHaveText(["0", "0"]);
  await expect(status).toHaveText("点击播放一段信号");
  await expect(quiz.locator(".md-judge-score b")).toHaveText(["0", "0"]);
  await expect(quizFeedback).toHaveAttribute("data-tone", "idle");
});

test("现代风 RST：三语 × 多档宽度版式与不溢出", async ({ page }) => {
  const langs = [
    {
      code: "zh",
      title: "RST 信号报告",
      preview: "试听 S9",
      count: "R 5 级 · S 9 级 · T 9 级 · 3 条常用报告 · 2 项判读",
      anatomyMeta: "示例 599 · 3 条常用报告",
      drillsMeta: "2 项 · 随机抽题 · 成绩只在内存",
      indexCounts: ["3 条", "5 级", "9 级", "9 级", "2 项"],
    },
    {
      code: "en",
      title: "RST Report",
      preview: "Preview S9",
      count: "R 5 levels · S 9 levels · T 9 levels · 3 common reports · 2 drills",
      anatomyMeta: "Sample 599 · 3 common reports",
      drillsMeta: "2 items · random question · kept in memory",
      indexCounts: ["3 items", "5 levels", "9 levels", "9 levels", "2 items"],
    },
    {
      code: "es",
      title: "Informe RST",
      preview: "Escuchar S9",
      count: "R 5 niveles · S 9 niveles · T 9 niveles · 3 informes comunes · 2 prácticas",
      anatomyMeta: "Ejemplo 599 · 3 informes comunes",
      drillsMeta: "2 elementos · pregunta aleatoria · puntuación solo en memoria",
      indexCounts: ["3 entradas", "5 niveles", "9 niveles", "9 niveles", "2 elementos"],
    },
  ];
  const widths = [1440, 1024, 1023, 800, 720, 719, 640, 639, 480, 479, 390, 320] as const;

  await openRst(page);
  for (const { code, title, preview, count, anatomyMeta, drillsMeta, indexCounts } of langs) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.reload();
    await page.waitForSelector(".md-rst-page");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe(code === "zh" ? "zh-CN" : code);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    const button = page.locator(".md-rst-report-actions .md-btn");
    await expect(button).toHaveText(preview);
    await expect(button).toHaveAccessibleName(new RegExp(`^${preview}`));
    await expect(page.locator(".md-rst-count")).toHaveText(count);
    await expect(page.locator(".md-rst-index .md-rst-index-count")).toHaveText(indexCounts);
    await expect(page.locator(".md-rst-anatomy .md-panel-head-meta")).toHaveText(anatomyMeta);
    await expect(page.locator(".md-rst-drills .md-panel-head-meta")).toHaveText(drillsMeta);
    await expect(page.locator(".md-rst-scope")).not.toContainText("{}");

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const meta = q(".md-rst-anatomy .md-panel-head-meta");
        const drillsMeta = q(".md-rst-drills .md-panel-head-meta");
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          drillsMetaOverflow: Math.max(
            drillsMeta.scrollWidth - drillsMeta.clientWidth,
            drillsMeta.getBoundingClientRect().right - q(".md-rst-drills").getBoundingClientRect().right,
          ),
          titleSize: cs(".md-article-title").fontSize,
          countGap: q(".md-rst-count").getBoundingClientRect().top -
            q(".md-article-title").getBoundingClientRect().bottom,
          anatomyCols: cs(".md-rst-anatomy-body").gridTemplateColumns.split(" ").length,
          rCols: cs(".md-rst-r-grid").gridTemplateColumns.split(" ").length,
          stCols: cs(".md-rst-st-grid").gridTemplateColumns.split(" ").length,
          drillsCols: cs(".md-rst-drills-body").gridTemplateColumns.split(" ").length,
          skeyCols: cs(".md-rst-skeys").gridTemplateColumns.split(" ").length,
          optionCols: cs(".md-rst-options").gridTemplateColumns.split(" ").length,
          headActionsDisplay: cs(".md-page-head-actions").display,
          indexJumpDisplay: cs(".md-rst-index-jump").display,
          indexLabelDisplay: cs(".md-rst-index-label").display,
          metaPosition: getComputedStyle(meta).position,
          metaDisplay: getComputedStyle(meta).display,
          digitSize: cs(".md-rst-digit-no").fontSize,
          formCols: cs(".md-rst-form").gridTemplateColumns.split(" ").length,
          rowCols: cs(".md-rst-row").gridTemplateColumns.split(" ").length,
          rowTCols: cs(".md-rst-row--t").gridTemplateColumns.split(" ").length,
        };
      });
      const tag = `${code} @ ${width}`;
      expect(layout.overflow, tag).toBeLessThanOrEqual(1);
      expect(layout.drillsMetaOverflow, `${tag} 练习说明`).toBeLessThanOrEqual(1);
      if (width < 720) expect(layout.countGap, tag).toBeGreaterThanOrEqual(0);
      expect(layout.headActionsDisplay, tag).not.toBe("none");
      expect(layout.indexJumpDisplay, tag).not.toBe("none");
      if (width >= 1024) {
        expect(layout.titleSize, tag).toBe("30px");
        expect(layout.anatomyCols, tag).toBe(2);
        expect(layout.rCols, tag).toBe(5);
        expect(layout.stCols, tag).toBe(2);
        expect(layout.drillsCols, tag).toBe(2);
        expect(layout.skeyCols, tag).toBe(9);
        expect(layout.optionCols, tag).toBe(2);
        expect(layout.indexLabelDisplay, tag).not.toBe("none");
        expect(layout.digitSize, tag).toBe("58px");
        expect(layout.rowCols, tag).toBe(4);
        expect(layout.rowTCols, tag).toBe(3);
      } else if (width >= 720) {
        expect(layout.titleSize, tag).toBe("30px");
        expect(layout.anatomyCols, tag).toBe(2);
        expect(layout.rCols, tag).toBe(5);
        expect(layout.stCols, tag).toBe(2);
        expect(layout.drillsCols, tag).toBe(2);
        expect(layout.skeyCols, tag).toBe(9);
        expect(layout.optionCols, tag).toBe(2);
        expect(layout.indexLabelDisplay, tag).not.toBe("none");
      } else if (width >= 640) {
        expect(layout.titleSize, tag).toBe("26px");
        expect(layout.anatomyCols, tag).toBe(1);
        expect(layout.rCols, tag).toBe(2);
        expect(layout.stCols, tag).toBe(1);
        expect(layout.drillsCols, tag).toBe(1);
        expect(layout.skeyCols, tag).toBe(9);
        expect(layout.optionCols, tag).toBe(1);
        expect(layout.indexLabelDisplay, tag).not.toBe("none");
        expect(layout.formCols, tag).toBe(3);
      } else if (width >= 480) {
        expect(layout.titleSize, tag).toBe("26px");
        expect(layout.anatomyCols, tag).toBe(1);
        expect(layout.rCols, tag).toBe(2);
        expect(layout.stCols, tag).toBe(1);
        expect(layout.drillsCols, tag).toBe(1);
        expect(layout.skeyCols, tag).toBe(3);
        expect(layout.optionCols, tag).toBe(1);
        expect(layout.indexLabelDisplay, tag).toBe("none");
        expect(layout.digitSize, tag).toBe("58px");
        expect(layout.rowCols, tag).toBe(4);
      } else {
        expect(layout.titleSize, tag).toBe("24px");
        expect(layout.anatomyCols, tag).toBe(1);
        expect(layout.rCols, tag).toBe(2);
        expect(layout.stCols, tag).toBe(1);
        expect(layout.drillsCols, tag).toBe(1);
        expect(layout.skeyCols, tag).toBe(3);
        expect(layout.optionCols, tag).toBe(1);
        expect(layout.indexLabelDisplay, tag).toBe("none");
        expect(layout.digitSize, tag).toBe("44px");
        expect(layout.rowCols, tag).toBe(4);
        expect(layout.rowTCols, tag).toBe(3);
        expect(layout.formCols, tag).toBe(3);
        expect(layout.metaPosition, tag).toBe("static");
        expect(layout.metaDisplay, tag).not.toBe("none");
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    expect(mainText).not.toContain("undefined");
  }
});

test("现代风 RST：深浅色静置与作答后零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRst(page);
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-rst-page");
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-ui-style", "modern");
    await expect.poll(() => root.evaluate((el) => el.classList.contains("dark")))
      .toBe(theme === "dark");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    for (const selector of [".md-rst-skey", ".md-rst-option"]) {
      const button = page.locator(selector).first();
      await expect(button).toHaveAttribute("data-slot", "button");
      const border = await button.evaluate((el) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--md-border-control)";
        el.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      });
      await expect(button).toHaveCSS("border-top-color", border);
    }
    const idle = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const idleSummary = idle.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(idleSummary, `${theme} idle`).toBe("");

    await page.locator(".md-rst-skey").first().click();
    await page.locator(".md-rst-option").first().click();
    await expect(page.locator('.md-judge-band:is([data-tone="right"], [data-tone="wrong"])'))
      .toHaveCount(2);
    await settleFrames(page);
    const answered = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const answeredSummary = answered.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(answeredSummary, `${theme} answered`).toBe("");
  }
});

test("现代风 RST：横滑索引首尾项的键盘焦点环不被裁切", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openRst(page);
  const nav = page.locator(".md-rst-index-list");
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(5);
  expect(await nav.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  for (const [from, key, to] of [[1, "Shift+Tab", 0], [3, "Tab", 4]] as const) {
    await links.nth(from).focus();
    // 让相邻链接只露出半截，浏览器原生 Tab 不保证滚到完整可见。
    await links.nth(to).evaluate((link, i) => {
      const list = link.parentElement!;
      const half = link.getBoundingClientRect().width / 2;
      list.scrollLeft = i === 0 ? half : list.scrollWidth - list.clientWidth - half;
    }, to);
    await page.keyboard.press(key);
    const link = links.nth(to);
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS("outline-width", "2px");
    await settleFrames(page);
    const { ring, slack } = await focusRingSlack(link);
    expect(slack, "左 / 上沿").toBeGreaterThanOrEqual(1);
    const endSlack = await link.evaluate((el, outer) => {
      const list = el.parentElement!;
      const clip = list.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return Math.min(clip.left + list.clientWidth - r.right, clip.top + list.clientHeight - r.bottom) - outer;
    }, ring);
    expect(endSlack, "右 / 下沿").toBeGreaterThanOrEqual(1);
  }
});

test("现代风 RST：短含义与含它的干扰项同时出现仍唯一命中", async ({ page }) => {
  await openRst(page);
  const quiz = page.locator(".md-rst-drill").nth(1);
  const options = quiz.locator(".md-rst-option");
  const codes = Object.keys(CODE_MEANINGS);
  for (const picks of [["S3", "S1", "S2", "S4"], ["T8", "T7", "T6", "T9"]]) {
    // 只替换单次换题同步抽样的前四次随机数，不影响页面初始化或洗牌。
    const draws = picks.map((code) => (codes.indexOf(code) + 0.5) / codes.length);
    await quiz.getByRole("button", { name: "下一题" }).evaluate((el, values) => {
      const random = Math.random;
      try {
        Math.random = () => values.shift() ?? random();
        (el as HTMLButtonElement).click();
      } finally {
        Math.random = random;
      }
    }, draws);
    await expect(quiz.locator(".md-rst-quiz-code")).toHaveText(picks[0]);
    const meaning = CODE_MEANINGS[picks[0]];
    await expect(options.filter({ hasText: meaning })).toHaveCount(picks[0] === "S3" ? 4 : 2);
    const option = answerOption(options, meaning);
    await expect(option).toHaveCount(1);
    await option.click();
    await expect(option).toHaveAttribute("data-state", "right");
    await expect(quiz.locator(".md-judge-band")).toHaveAttribute("data-tone", "right");
  }
});

for (const fault of ["create", "resume", "start"] as const) {
  test(`现代风 RST：听辨播放失败可重试（${fault}）`, async ({ page }) => {
    await openRst(page);
    const play = page.getByRole("button", { name: "播放信号", exact: true });
    const status = page.locator(".md-rst-audio-status");
    await page.evaluate((f) => { (window as unknown as AudioStub).__fault = f; }, fault);
    await play.click();
    await expect(page.locator('[data-slot="toast-text"]')).toHaveText("信号播放失败，请检查音频设置后重试。");
    await expect(status).toHaveText("点击播放一段信号");
    expect(await tones(page)).toHaveLength(0);
    await page.evaluate(() => { delete (window as unknown as AudioStub).__fault; });
    await play.click();
    await expect(status).toHaveText("已播放 · 等待选择");
    expect(await tones(page)).toHaveLength(1);
    await expect(page.locator(".md-rst-drill").first().locator(".md-judge-score b")).toHaveText(["0", "0"]);
  });
}

test("现代风 RST：恢复音频前换题不会播放上一题", async ({ page }) => {
  await openRst(page);
  const listen = page.locator(".md-rst-drill").first();
  await page.evaluate(() => { (window as unknown as AudioStub).__fault = "pending"; });
  await listen.getByRole("button", { name: "播放信号" }).click();
  await page.waitForFunction(() => !!(window as unknown as AudioStub).__finishResume);
  await listen.getByRole("button", { name: "下一题" }).click();
  await expect(listen.getByRole("button", { name: "播放信号" })).toBeFocused();
  await page.evaluate(() => { (window as unknown as AudioStub).__finishResume!(); });
  await settleFrames(page);
  expect(await tones(page)).toHaveLength(0);
  await expect(listen.locator(".md-rst-audio-status")).toHaveText("点击播放一段信号");
});

test("像素风 RST：保留旧卡片版式与练习", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openRst(page, "pixel");
  await expect(page.locator("main h1")).toHaveText("RST 信号报告");
  await expect(page.locator(".md-rst-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常用报告");
  expect(mainText).toContain("听信号判断 S 值");
  expect(mainText).toContain("RST 测验");
  await expect(page.locator('[data-slot="quiz-option"]')).toHaveCount(13);

  const preview = page.getByRole("button", { name: "试听 S9", exact: true });
  await page.evaluate(() => { (window as unknown as AudioStub).__fault = "resume"; });
  await preview.click();
  await expect(page.locator('[data-slot="toast-text"]')).toHaveText("信号播放失败，请检查音频设置后重试。");
  await page.evaluate(() => { delete (window as unknown as AudioStub).__fault; });
  await preview.click();
  await expect.poll(async () => (await tones(page)).length).toBe(1);
  const sample = (await tones(page))[0];
  expect(sample.freq).toBe(700);
  expect(sample.level).toBeCloseTo(0.85, 5);
  expect(sample.stopAt).toBeCloseTo(0.77, 5);

  const listen = page.getByRole("heading", { name: /听信号判断/ }).locator("..");
  await listen.getByRole("button", { name: "播放信号" }).click();
  await expect.poll(async () => (await tones(page)).length).toBe(2);
  const signal = (await tones(page))[1];
  expect(signal.stopAt).toBeCloseTo(0.87, 5);
  const target = Math.round((signal.level - 0.05) / 0.1) + 1;
  await listen.getByRole("button", { name: `S${target}`, exact: true }).click();
  await expect(listen.locator('[data-slot="quiz-option"]:disabled')).toHaveCount(9);
  await expect(listen).toContainText(/正确\s*1\s*错误\s*0/);
  const quiz = page.getByRole("heading", { name: "RST 测验", exact: true }).locator("..");
  const code = (await quiz.getByText(/^[RST][1-9]$/).innerText()).trim();
  expect(CODE_MEANINGS[code]).toBeTruthy();
  await quiz.getByRole("button", { name: CODE_MEANINGS[code], exact: true }).click();
  await expect(quiz.locator('[data-slot="quiz-option"]:disabled')).toHaveCount(4);
  await quiz.getByRole("button", { name: "下一题" }).click();
  await expect(quiz.locator('[data-slot="quiz-option"]:enabled')).toHaveCount(4);
  await expect(quiz).toContainText(/正确\s*1\s*错误\s*0/);
});
