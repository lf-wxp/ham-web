import AxeBuilder from "@axe-core/playwright";
import type { Page, Route } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, pickOption, settleFrames, test } from "./fixtures";

/**
 * 现代风听题模式（`/listen`，S9 听题收信机）。
 *
 * 覆盖：页头、接收机（题源 / 随机、第 N / M 题与只读进度、四段阶段轨、走带、行为注）、
 * 只读题面与解析揭示时机、调谐（语速 / 思考 / 解析）、开始 / 暂停 / 切题 / 位置恢复、
 * 随机的「不记位置」、加载 / 空来源 / 语音不可用三态；以及三语 × 多宽度版式、
 * 原地切语言、深浅色 axe 与像素风保留旧版式。
 */

type Locale = "zh" | "en" | "es";

const QUESTIONS = [
  {
    id: "A-901",
    codes: { P: "1.1.1" },
    question: "听题测试题一：144MHz 业余频段中留给卫星业余业务的频段是？",
    options: [
      { key: "A", text: "145.8MHz 至 146MHz" },
      { key: "B", text: "144.8MHz 至 145MHz" },
    ],
    answer_keys: ["A"],
    type: "single",
    imageUrl: null,
    explanation: "选 A：145.8–146MHz 留给卫星业余业务。",
  },
  {
    id: "A-902",
    question: "听题测试题二：缩短的垂直接地天线串联电感后，加感位置越靠顶部发射效率如何？",
    options: [
      { key: "A", text: "越低" },
      { key: "B", text: "越高" },
    ],
    answer_keys: ["B"],
    type: "single",
    imageUrl: null,
    explanation: "选 B：加感越靠振子顶部，电流分布越均匀。",
  },
];

const COPY: Record<
  Locale,
  {
    title: string;
    kicker: string;
    receiver: string;
    source: string;
    now: string;
    railAria: string;
    steps: [string, string, string, string];
    paused: string;
    saved: string;
    order: string;
    shuffle: string;
    positionNote: string;
    question: string;
    questionMeta: string;
    answerRevealed: string;
    tuning: string;
    rateLabel: string;
    thinkLabel: string;
    explainLabel: string;
    explainHelp: string;
    saveNote: string;
    pauseNote: string;
    lockNote: string;
    emptyHint: string;
    speechUnavailable: string;
    loading: string;
    empty: string;
    unsupportedAlert: string;
    prev: string;
    next: string;
    start: string;
    pause: string;
    shuffleName: string;
    explainName: string;
    speedName: string;
    thinkName: string;
    correctPrefix: string;
    statePaused: string;
    on: string;
    off: string;
    done: string;
    inProgress: string;
    ready: string;
    notEnabled: string;
  }
> = {
  zh: {
    title: "听题模式",
    kicker: "EXAM / LISTEN RECEIVER",
    receiver: "接收机 / LISTEN RECEIVER",
    source: "题源 / SOURCE",
    now: "NOW PLAYING / 正在播放",
    railAria: "播放阶段",
    steps: ["题目", "思考", "答案", "解析"],
    paused: "已暂停",
    saved: "位置已保存 · 顺序模式",
    order: "顺序模式 · 会记住位置",
    shuffle: "随机顺序 · 不记位置",
    positionNote: "顺序模式记住位置；随机顺序不记。",
    question: "题面 / CURRENT ITEM",
    questionMeta: "只读 · 不记作答",
    answerRevealed: "答案已公布",
    tuning: "调谐 / TUNING",
    rateLabel: "语速 / SPEED",
    thinkLabel: "思考时间 / THINK",
    explainLabel: "朗读解析 / EXPLAIN",
    explainHelp: "仅当题目有解析时朗读；关闭时第 04 步显示 OFF。",
    saveNote: "设置与播放位置自动保存；登录账号后随备份同步。",
    pauseNote: "暂停后再次开始，从本题开头重读。",
    lockNote: "锁屏后部分手机会暂停朗读，建议保持屏幕常亮。",
    emptyHint: "换一个题源，或先去练习积累错题 / 收藏。",
    speechUnavailable: "语音合成不可用",
    loading: "加载题目中…",
    empty: "这里还没有题目。",
    unsupportedAlert: "当前浏览器不支持语音合成，无法朗读。",
    prev: "上一题",
    next: "下一题",
    start: "开始听题",
    pause: "暂停",
    shuffleName: "随机顺序",
    explainName: "朗读解析",
    speedName: "语速",
    thinkName: "思考时间",
    correctPrefix: "正确答案：",
    statePaused: "已暂停",
    on: "已开启",
    off: "已关闭",
    done: "已完成",
    inProgress: "进行中",
    ready: "待播放",
    notEnabled: "未开启",
  },
  en: {
    title: "Listening",
    kicker: "EXAM / LISTEN RECEIVER",
    receiver: "LISTEN RECEIVER",
    source: "SOURCE",
    now: "NOW PLAYING",
    railAria: "Playback phases",
    steps: ["Question", "Think", "Answer", "Explanation"],
    paused: "Paused",
    saved: "Position saved · in order",
    order: "In order · position is remembered",
    shuffle: "Shuffled · position not saved",
    positionNote: "In order mode the position is remembered; shuffling does not save it.",
    question: "CURRENT ITEM",
    questionMeta: "Read-only · not recorded",
    answerRevealed: "Answer revealed",
    tuning: "TUNING",
    rateLabel: "SPEED",
    thinkLabel: "THINK TIME",
    explainLabel: "EXPLAIN",
    explainHelp:
      "Read aloud only when the question has an explanation; when off, step 04 shows OFF.",
    saveNote:
      "Settings and playback position save automatically; sign in to sync them with your backup.",
    pauseNote: "After pausing, resuming replays the question from the start.",
    lockNote: "Some phones pause speech when locked; keep the screen awake.",
    emptyHint: "Try another source, or practise first to build mistakes and bookmarks.",
    speechUnavailable: "Speech synthesis unavailable",
    loading: "Loading questions…",
    empty: "No questions here yet.",
    unsupportedAlert:
      "This browser does not support speech synthesis, so reading aloud is unavailable.",
    prev: "Previous",
    next: "Next",
    start: "Start listening",
    pause: "Pause",
    shuffleName: "Shuffle",
    explainName: "Read explanation aloud",
    speedName: "Speed",
    thinkName: "Think time",
    correctPrefix: "Correct answer: ",
    statePaused: "Paused",
    on: "On",
    off: "Off",
    done: "Done",
    inProgress: "In progress",
    ready: "Ready to play",
    notEnabled: "Not enabled",
  },
  es: {
    title: "Modo escucha",
    kicker: "EXAMEN / RECEPTOR",
    receiver: "RECEPTOR",
    source: "FUENTE",
    now: "SONANDO AHORA",
    railAria: "Fases de reproducción",
    steps: ["Pregunta", "Piensa", "Respuesta", "Explicación"],
    paused: "En pausa",
    saved: "Posición guardada · en orden",
    order: "En orden · se recuerda la posición",
    shuffle: "Aleatorio · sin posición",
    positionNote: "En orden se recuerda la posición; el orden aleatorio no la guarda.",
    question: "PREGUNTA ACTUAL",
    questionMeta: "Solo lectura · sin registrar",
    answerRevealed: "Respuesta revelada",
    tuning: "SINTONÍA",
    rateLabel: "VELOCIDAD",
    thinkLabel: "TIEMPO PARA PENSAR",
    explainLabel: "LEER EXPLICACIÓN",
    explainHelp:
      "Solo se lee si la pregunta tiene explicación; al desactivarlo, el paso 04 muestra OFF.",
    saveNote:
      "La configuración y la posición se guardan solas; al iniciar sesión se sincronizan con tu copia.",
    pauseNote: "Tras una pausa, reanudar vuelve a leer la pregunta desde el principio.",
    lockNote: "Algunos móviles pausan la lectura al bloquearse; mantén la pantalla encendida.",
    emptyHint: "Prueba otro origen o practica antes para reunir errores y favoritos.",
    speechUnavailable: "Síntesis de voz no disponible",
    loading: "Cargando preguntas…",
    empty: "Aún no hay preguntas aquí.",
    unsupportedAlert:
      "Este navegador no admite síntesis de voz; no se puede leer en voz alta.",
    prev: "Anterior",
    next: "Siguiente",
    start: "Empezar a escuchar",
    pause: "Pausa",
    shuffleName: "Aleatorio",
    explainName: "Leer la explicación",
    speedName: "Velocidad",
    thinkName: "Tiempo para pensar",
    correctPrefix: "Respuesta correcta: ",
    statePaused: "En pausa",
    on: "Activado",
    off: "Desactivado",
    done: "Hecho",
    inProgress: "En curso",
    ready: "Listo para reproducir",
    notEnabled: "Sin activar",
  },
};

/**
 * 语音合成桩：记录朗读内容并快速结束（不依赖系统语音）。
 * 答案与解析段落可单独拉长，便于断言「公布答案 / 朗读解析」阶段与揭示窗口。
 */
async function stubSpeech(
  page: Page,
  opts: { answerHoldMs?: number; explainHoldMs?: number } = {},
) {
  const { answerHoldMs = 5, explainHoldMs = 5 } = opts;
  await page.addInitScript(
    ([answerHold, explainHold]) => {
      const spoken: string[] = [];
      (window as unknown as { __spoken: string[] }).__spoken = spoken;
      const synth = {
        speak(u: SpeechSynthesisUtterance) {
          spoken.push(u.text);
          const delay = u.text.startsWith("解析：")
            ? explainHold
            : u.text.startsWith("正确答案：")
              ? answerHold
              : 5;
          setTimeout(() => u.onend?.(new Event("end") as SpeechSynthesisEvent), delay);
        },
        cancel() {},
      };
      Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    },
    [answerHoldMs, explainHoldMs],
  );
}

/** 把 `listen-settings` 预设进本地存储（位置 / 思考秒数 / 解析开关）。 */
async function seedSettings(
  page: Page,
  settings: Partial<{
    source: string;
    rate: number;
    think_secs: number;
    explain: boolean;
    shuffle: boolean;
    positions: Record<string, number>;
  }>,
) {
  const full = {
    source: "a",
    rate: 1,
    think_secs: 3,
    explain: false,
    shuffle: false,
    positions: {},
    ...settings,
  };
  await page.addInitScript((s) => {
    if (window !== window.top) return;
    // 只在首次进入时预设：刷新后保留页面自己写入的位置与设置。
    if (!localStorage.getItem("listen-settings")) {
      localStorage.setItem("listen-settings", JSON.stringify(s));
    }
  }, full);
}

async function openListen(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    settle?: boolean;
    pixel?: boolean;
  } = {},
) {
  const { locale = "zh", theme = "dark", settle = true, pixel = false } = opts;
  await page.addInitScript(
    ({ loc, th, style }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", style);
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme, style: pixel ? "pixel" : "modern" },
  );
  await page.goto("/listen");
  await expect(page.locator(pixel ? "main" : ".md-listen-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  if (settle) {
    await settleFrames(page);
  }
}

/** 用少量题 / 空题库替换 A 类题库，避免跑完整题库。 */
async function stubBank(
  page: Page,
  questions: unknown[],
  opts: { delayMs?: number } = {},
) {
  const { delayMs = 0 } = opts;
  await page.route("**/questions/A.json*", async (route: Route) => {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(questions),
    });
  });
}

/** 挂起 A 类题库响应：测试先断言加载态，再调用 `release()` 放行（不依赖固定延时）。 */
function heldBank(page: Page, questions: unknown[]) {
  let release!: () => void;
  let hit!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    hit = resolve;
  });
  void page.route("**/questions/A.json*", async (route: Route) => {
    hit();
    await gate;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(questions),
    });
  });
  return { requested, release: () => release() };
}

function positionText(locale: Locale, n: number, total: number) {
  if (locale === "zh") return `第 ${n} / ${total} 题`;
  if (locale === "en") return `No. ${n} / ${total} questions`;
  return `N.º ${n} / ${total} preguntas`;
}

async function lampMatchesAccent(lamp: ReturnType<Page["locator"]>) {
  return lamp.evaluate((el) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--md-accent)";
    document.body.appendChild(probe);
    const accent = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { lamp: getComputedStyle(el).backgroundColor, accent };
  });
}

test("现代风听题：页头、接收机、四段阶段轨与调谐的初始状态", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const copy = COPY.zh;
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-page-head .md-lede")).toContainText("自动朗读题干与选项");
  // 设计板的签名标签不进产品页。
  await expect(page.locator(".md-page-head-actions")).toHaveCount(0);

  // 接收机：题源行 + 读数 + 阶段轨 + 走带 + 行为注。
  const receiver = page.locator(".md-listen-receiver");
  await expect(receiver.locator(".md-panel-head-title")).toHaveText(copy.receiver);
  await expect(receiver.locator(".md-panel-head-meta")).toHaveText("A 类 · 2 题");
  await expect(receiver.locator(".md-listen-source-label")).toHaveText(copy.source);
  const chips = receiver.getByRole("radiogroup", { name: "题目来源" });
  await expect(chips.getByRole("radio")).toHaveText(["A 类", "B 类", "C 类", "错题集", "收藏集"]);
  await expect(chips.getByRole("radio", { name: "A 类" })).toHaveAttribute("aria-checked", "true");
  const shuffleSwitch = receiver.getByRole("switch", { name: copy.shuffleName });
  await expect(shuffleSwitch).toHaveAttribute("aria-checked", "false");
  await expect(receiver.locator(".md-listen-switch-state")).toHaveText(copy.off);

  await expect(receiver.locator(".md-listen-now-label")).toHaveText(copy.now);
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题");
  const countStyle = await receiver.locator(".md-listen-count-no").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { size: cs.fontSize, family: cs.fontFamily };
  });
  expect(countStyle.size).toBe("44px");
  expect(countStyle.family).toContain("Plex Mono");
  const meta = receiver.locator(".md-listen-meta");
  await expect(meta).toContainText("A 类 · 单选 · P 1.1.1 无线电管理法规体系");
  const metaCode = meta.locator(".md-listen-meta-code");
  await expect(metaCode).toHaveText("P 1.1.1");
  const metaCodeStyle = await metaCode.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { size: cs.fontSize, family: cs.fontFamily };
  });
  expect(metaCodeStyle.size).toBe("11px");
  expect(metaCodeStyle.family).toContain("Plex Mono");
  await expect(receiver.locator(".md-listen-progress")).toHaveAttribute("aria-hidden", "true");
  await expect(receiver.locator(".md-listen-progress")).toHaveAttribute(
    "style",
    /--md-listen-fill: 0\.5000/,
  );
  const state = receiver.locator(".md-listen-state");
  await expect(state).toHaveAttribute("aria-live", "polite");
  await expect(state).toContainText(copy.statePaused);
  await expect(state.locator(".md-listen-state-en")).toHaveText("PAUSED");
  const lampPaused = await lampMatchesAccent(receiver.locator(".md-listen-lamp"));
  expect(lampPaused.lamp).toBe(lampPaused.accent);
  const progressMotion = await receiver.locator(".md-listen-progress-fill").evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      animation: cs.animationName,
      duration: cs.animationDuration,
      transitionDuration: cs.transitionDuration,
    };
  });
  expect(progressMotion.animation).toContain("md-listen-fill");
  expect(progressMotion.duration).toBe("0.32s");
  expect(progressMotion.transitionDuration).toBe("0s");

  // 四段阶段轨：初始全部待播放，解析默认关闭 → 04 步 OFF + 虚线。
  const rail = receiver.getByRole("list", { name: copy.railAria });
  const steps = rail.getByRole("listitem");
  await expect(steps).toHaveCount(4);
  await expect(steps.locator(".md-listen-step-name")).toHaveText(copy.steps);
  await expect(steps.locator(".md-listen-step-meta")).toHaveText([
    "READ",
    "THINK · 5 秒",
    "ANSWER",
    "EXPLAIN · OFF",
  ]);
  for (let i = 0; i < 4; i += 1) {
    await expect(steps.nth(i)).toHaveAttribute("data-state", "next");
    await expect(steps.nth(i)).not.toHaveAttribute("aria-current", "step");
  }
  await expect(steps.nth(3)).toHaveAttribute("data-off", "1");
  await expect(steps.nth(3).locator(".md-sr-only, .sr-only")).toHaveText(copy.notEnabled);
  await expect(steps.nth(0).locator(".sr-only")).toHaveText(copy.ready);
  const offBorder = await steps.nth(3).evaluate((el) => getComputedStyle(el).borderStyle);
  expect(offBorder).toBe("dashed");
  // 阶段轨不是控件：不可点、不进 Tab 链。
  await expect(rail.getByRole("button")).toHaveCount(0);

  // 走带：唯一实心行动色是播放键；位置注在顺序模式给出「会记住位置」。
  await expect(receiver.getByRole("button", { name: copy.prev })).toBeEnabled();
  await expect(receiver.getByRole("button", { name: copy.next })).toBeEnabled();
  const play = receiver.getByRole("button", { name: copy.start });
  await expect(play).toBeEnabled();
  await expect(play).toHaveClass(/md-btn-accent/);
  await expect(receiver.getByRole("button", { name: copy.prev })).toHaveClass(/md-btn-line/);
  await expect(receiver.locator(".md-listen-save")).toHaveText(copy.order);
  await expect(receiver.locator(".md-listen-notes")).toHaveText(copy.positionNote);

  // 题面：只读共享题卡；答案行与解析在暂停态不出现。
  const question = page.locator(".md-listen-question");
  await expect(question).toHaveAttribute("aria-label", "当前题目");
  await expect(question.locator(".md-panel-head-title")).toHaveText(copy.question);
  await expect(question.locator(".md-panel-head-meta")).toHaveText(copy.questionMeta);
  await expect(question.locator(".md-q")).toBeVisible();
  await expect(question.locator(".md-q-lead")).toContainText("Q 01");
  await expect(question.locator(".md-q-meta")).toHaveText("A 类 · 单选");
  await expect(question.locator(".md-opt")).toHaveCount(2);
  await expect(question.locator(".md-opt-right")).toHaveCount(0);
  await expect(page.getByText(/正确答案：/)).toHaveCount(0);
  await expect(page.locator(".md-expl")).toHaveCount(0);

  // 调谐：三列 + 行为注（锁屏提示从页尾移到调谐面板底部）。
  const tuning = page.locator(".md-listen-tuning");
  await expect(tuning.locator(".md-panel-head-title")).toHaveText(copy.tuning);
  await expect(tuning.locator(".md-panel-head-meta")).toHaveText("改动即时保存 · 下一题生效");
  await expect(tuning.locator(".md-listen-field-label")).toHaveText([
    copy.rateLabel,
    copy.thinkLabel,
    copy.explainLabel,
  ]);
  await expect(tuning.getByRole("combobox", { name: copy.speedName })).toContainText("1×");
  await expect(tuning.getByRole("combobox", { name: copy.thinkName })).toContainText("5 秒");
  const explainSwitch = tuning.getByRole("switch", { name: copy.explainName });
  await expect(explainSwitch).toHaveAttribute("aria-checked", "false");
  await expect(tuning.locator(".md-listen-switch-row .md-listen-switch-state")).toHaveText(copy.off);
  await expect(tuning.locator(".md-listen-help")).toHaveText(copy.explainHelp);
  await expect(tuning.locator(".md-listen-notes span")).toHaveText([
    copy.saveNote,
    copy.pauseNote,
    copy.lockNote,
  ]);
  const tuneCols = await tuning
    .locator(".md-listen-tune")
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(tuneCols).toBe(3);

  // 走带先于题面，题面先于调谐（同一列自上而下）。
  const order = await page.evaluate(() => {
    const y = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().top;
    return {
      receiver: y(".md-listen-receiver"),
      transport: y(".md-listen-transport"),
      question: y(".md-listen-question"),
      tuning: y(".md-listen-tuning"),
    };
  });
  expect(order.transport).toBeLessThan(order.question);
  expect(order.question).toBeLessThan(order.tuning);
  expect(order.receiver).toBeLessThan(order.question);
});

test("现代风听题：调谐改设置即时保存，解析开关联动第 04 步", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const tuning = page.locator(".md-listen-tuning");
  await pickOption(tuning, COPY.zh.thinkName, "8 秒");
  await expect(tuning.getByRole("combobox", { name: COPY.zh.thinkName })).toContainText("8 秒");
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("listen-settings")!).think_secs))
    .toBe(8);

  await pickOption(tuning, COPY.zh.speedName, "1.2×");
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("listen-settings")!).rate))
    .toBe(1.2);

  const stepThink = page.locator(".md-listen-step").nth(1);
  await expect(stepThink.locator(".md-listen-step-meta")).toHaveText("THINK · 8 秒");

  const explainSwitch = tuning.getByRole("switch", { name: COPY.zh.explainName });
  await explainSwitch.click();
  await expect(explainSwitch).toHaveAttribute("aria-checked", "true");
  await expect(tuning.locator(".md-listen-switch-row .md-listen-switch-state")).toHaveText(
    COPY.zh.on,
  );
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("listen-settings")!).explain))
    .toBe(true);

  const stepExplain = page.locator(".md-listen-step").nth(3);
  await expect(stepExplain).not.toHaveAttribute("data-off", "1");
  await expect(stepExplain.locator(".md-listen-step-meta")).toHaveText("EXPLAIN · 已开启");
  // 设置项改动不重建题面（当前题不被改写）。
  await expect(page.locator(".md-listen-question .md-q")).toContainText("听题测试题一");

  await explainSwitch.click();
  await expect(stepExplain).toHaveAttribute("data-off", "1");
  await expect(stepExplain.locator(".md-listen-step-meta")).toHaveText("EXPLAIN · OFF");
});

test("现代风听题：朗读推进阶段、公布答案、切到下一题与暂停收起答案", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page, { answerHoldMs: 800, explainHoldMs: 1500 });
  await seedSettings(page, { think_secs: 3, explain: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  const state = receiver.locator(".md-listen-state");
  const steps = receiver.locator(".md-listen-step");

  await expect(receiver.locator(".md-listen-save")).toHaveText(COPY.zh.order);
  await receiver.getByRole("button", { name: COPY.zh.start }).click();
  await expect(receiver.getByRole("button", { name: COPY.zh.pause })).toBeVisible();
  const lampPlaying = await lampMatchesAccent(receiver.locator(".md-listen-lamp"));
  expect(lampPlaying.lamp).toBe(lampPlaying.accent);

  // 位置在开始时写入；题干与选项依次朗读。
  await expect(receiver.locator(".md-listen-save")).toHaveText(COPY.zh.saved);
  await expect
    .poll(async () =>
      page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length),
    )
    .toBeGreaterThan(2);

  // 02 思考：01 已完成、02 为当前步。
  await expect(steps.nth(1)).toHaveAttribute("data-state", "now", { timeout: 10_000 });
  await expect(steps.nth(1)).toHaveAttribute("aria-current", "step");
  await expect(state).toContainText("思考中…");
  await expect(state.locator(".md-listen-state-en")).toHaveText("THINK");
  await expect(steps.nth(0)).toHaveAttribute("data-state", "done");
  await expect(steps.nth(2)).toHaveAttribute("data-state", "next");

  await expect(steps.nth(2)).toHaveAttribute("data-state", "now", { timeout: 10_000 });
  await expect(state).toContainText("公布答案");
  await expect(state.locator(".md-listen-state-en")).toHaveText("ANSWER");
  await expect(steps.nth(1)).toHaveAttribute("data-state", "done");
  const answerLine = page.getByText(/^正确答案：/);
  await expect(answerLine).toBeVisible();
  await expect(answerLine).toContainText("A");
  await expect(page.locator(".md-listen-question .md-opt-right")).toHaveCount(1);
  await expect(page.locator(".md-listen-question .md-panel-head-meta")).toHaveText(
    "只读 · 不记作答 · 答案已公布",
  );
  await expect(page.locator(".md-expl")).toHaveCount(0);

  // 04 朗读解析：解析正文展开（先断言正文，避免解析阶段结束后被下一题覆盖）。
  await expect(steps.nth(3)).toHaveAttribute("data-state", "now", { timeout: 10_000 });
  await expect(page.locator(".md-expl")).toContainText("选 A：145.8–146MHz 留给卫星业余业务。");
  await expect(state).toContainText("朗读解析");
  await expect(state.locator(".md-listen-state-en")).toHaveText("EXPLAIN");
  await expect(steps.nth(2)).toHaveAttribute("data-state", "done");

  // 一题读完自动进入第 2 题；进度满格。
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题", { timeout: 10_000 });
  await expect(receiver.locator(".md-listen-progress")).toHaveAttribute(
    "style",
    /--md-listen-fill: 1\.0000/,
  );
  await expect(page.locator(".md-listen-question .md-q")).toContainText("听题测试题二");

  // 暂停：阶段回「已暂停」、阶段轨回待播放、答案与解析收起；位置仍保存。
  await receiver.getByRole("button", { name: COPY.zh.pause }).click();
  await expect(state).toContainText(COPY.zh.statePaused);
  await expect(state.locator(".md-listen-state-en")).toHaveText("PAUSED");
  for (let i = 0; i < 4; i += 1) {
    await expect(steps.nth(i)).toHaveAttribute("data-state", "next");
  }
  await expect(page.getByText(/正确答案：/)).toHaveCount(0);
  await expect(page.locator(".md-expl")).toHaveCount(0);
  await expect(page.locator(".md-listen-question .md-panel-head-meta")).toHaveText(
    COPY.zh.questionMeta,
  );
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeVisible();
  const spoken = await page.evaluate(
    () => (window as unknown as { __spoken: string[] }).__spoken,
  );
  expect(spoken[0]).toBe("第 1 题，单选题。");
  expect(spoken).toContain("正确答案：A。");
  expect(spoken.some((t) => t.startsWith("解析："))).toBe(true);

  // 刷新后仍在第 2 题（顺序模式按题源记位置）。
  await page.reload();
  await expect(page.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await expect(page.locator(".md-listen-save")).toHaveText(COPY.zh.saved);
});

test("现代风听题：上一题 / 下一题首尾夹住，播放中切题从新题开头重播", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await seedSettings(page, { think_secs: 3, explain: false });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  await receiver.getByRole("button", { name: COPY.zh.prev }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题");
  await receiver.getByRole("button", { name: COPY.zh.next }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  // 首帧增长结束后，切题只改读数，填充瞬时到位。
  await expect
    .poll(async () =>
      receiver.locator(".md-listen-progress-fill").evaluate((el) => getComputedStyle(el).transform),
    )
    .toBe("matrix(1, 0, 0, 1, 0, 0)");
  await receiver.getByRole("button", { name: COPY.zh.next }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await receiver.getByRole("button", { name: COPY.zh.prev }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题");

  // 播放中点「下一题」：立即停旧题、从新题开头重播。
  await receiver.getByRole("button", { name: COPY.zh.start }).click();
  await receiver.getByRole("button", { name: COPY.zh.next }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await expect(receiver.getByRole("button", { name: COPY.zh.pause })).toBeVisible();
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const spoken = (window as unknown as { __spoken: string[] }).__spoken;
          return spoken.filter((t) => t.startsWith("第 2 题")).length;
        }),
      { timeout: 10_000 },
    )
    .toBeGreaterThan(0);
  await receiver.getByRole("button", { name: COPY.zh.pause }).click();
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.statePaused);
});

test("现代风听题：随机顺序不记位置，切回顺序恢复上次位置", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await seedSettings(page, { positions: { a: 1 }, think_secs: 3 });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await expect(receiver.locator(".md-listen-save")).toHaveText(COPY.zh.saved);

  const shuffle = receiver.getByRole("switch", { name: COPY.zh.shuffleName });
  await shuffle.click();
  await expect(shuffle).toHaveAttribute("aria-checked", "true");
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题");
  await expect(receiver.locator(".md-listen-save")).toHaveText(COPY.zh.shuffle);
  await expect(receiver.locator(".md-listen-save-ico")).toHaveCount(0);
  // 随机模式不改写已保存的顺序位置。
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("listen-settings")!).positions.a as number,
      ),
    )
    .toBe(1);

  await shuffle.click();
  await expect(shuffle).toHaveAttribute("aria-checked", "false");
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await expect(receiver.locator(".md-listen-save")).toHaveText(COPY.zh.saved);
});

test("现代风听题：切到空题源（错题集）时进入空态，切回题库恢复", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  const chips = receiver.getByRole("radiogroup", { name: "题目来源" });
  await chips.getByRole("radio", { name: "错题集" }).click();
  await expect(chips.getByRole("radio", { name: "错题集" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(receiver.locator(".md-panel-head-meta")).toHaveText("错题集 · 0 题");
  await expect(receiver.locator(".md-listen-count")).toHaveText("— / —");
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.empty);
  await expect(receiver.locator(".md-listen-state-en")).toHaveCount(0);
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeDisabled();
  await expect(receiver.getByRole("button", { name: COPY.zh.prev })).toBeEnabled();
  await expect(receiver.getByRole("button", { name: COPY.zh.next })).toBeEnabled();
  await expect(receiver.locator(".md-listen-save")).toHaveText("");

  const empty = page.locator(".md-listen-question .md-empty-plain");
  await expect(empty).toContainText(COPY.zh.empty);
  await expect(empty).toContainText(COPY.zh.emptyHint);
  await expect(page.locator(".md-listen-question .md-q")).toHaveCount(0);

  await chips.getByRole("radio", { name: "A 类" }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题");
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeEnabled();
  await expect(page.locator(".md-listen-question .md-q")).toBeVisible();
});

test("现代风听题：语音不可用时告警、播放禁用、题面仍可读", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true });
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  const alert = receiver.getByRole("alert");
  await expect(alert).toHaveText(COPY.zh.unsupportedAlert);
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeDisabled();
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.speechUnavailable);
  await expect(receiver.locator(".md-listen-state-en")).toHaveCount(0);
  const lampUnsupported = await lampMatchesAccent(receiver.locator(".md-listen-lamp"));
  expect(lampUnsupported.lamp).toBe(lampUnsupported.accent);
  for (let i = 0; i < 4; i += 1) {
    await expect(receiver.locator(".md-listen-step").nth(i)).toHaveAttribute("data-state", "next");
  }
  // 题面仍可读、可手动换题，只是不朗读。
  await expect(page.locator(".md-listen-question .md-q")).toContainText("听题测试题一");
  await receiver.getByRole("button", { name: COPY.zh.next }).click();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 2 / 2 题");
  await expect(page.locator(".md-listen-question .md-q")).toContainText("听题测试题二");
});

test("现代风听题：空题库是明确空态，不伪造进度与读数", async ({ page }) => {
  await stubBank(page, []);
  await stubSpeech(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  const receiver = page.locator(".md-listen-receiver");
  await expect(receiver.locator(".md-panel-head-meta")).toHaveText("A 类 · 0 题");
  await expect(receiver.locator(".md-listen-count")).toHaveText("— / —");
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.empty);
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeDisabled();
  await expect(receiver.locator(".md-listen-save")).toHaveText("");
  const empty = page.locator(".md-listen-question .md-empty-plain");
  await expect(empty).toContainText(COPY.zh.empty);
  await expect(empty).toContainText(COPY.zh.emptyHint);
  // 空态不是告警。
  await expect(page.locator("[role=alert]")).toHaveCount(0);
});

test("现代风听题：加载中显示骨架与 — / —，不伪造进度", async ({ page }) => {
  const held = heldBank(page, QUESTIONS);
  await stubSpeech(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page, { settle: false });
  await held.requested;

  const receiver = page.locator(".md-listen-receiver");
  await expect(receiver.locator(".md-listen-count")).toHaveText("— / —");
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.loading);
  await expect(receiver.locator(".md-panel-head-meta")).toHaveText("A 类");
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeDisabled();
  await expect(page.locator(".md-listen-question .md-skel-block")).toBeVisible();
  await expect(page.locator(".md-listen-question .md-q")).toHaveCount(0);
  // 加载中状态行不重复播报（由 LoadingBlock 的 role=status 承担）。
  await expect(receiver.locator(".md-listen-state")).not.toHaveAttribute("aria-live", "polite");
  await expect(page.locator(".md-listen-question [role=status]")).toHaveCount(1);

  held.release();
  await expect(receiver.locator(".md-listen-count")).toHaveText("第 1 / 2 题", { timeout: 10_000 });
  await expect(receiver.locator(".md-panel-head-meta")).toHaveText("A 类 · 2 题");
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeEnabled();
  await expect(page.locator(".md-listen-question .md-q")).toBeVisible();
  await expect(receiver.locator(".md-listen-state")).toHaveAttribute("aria-live", "polite");
});

test("现代风听题：加载中即使语音不可用，状态行仍显示加载", async ({ page }) => {
  const held = heldBank(page, QUESTIONS);
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true });
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page, { settle: false });
  await held.requested;

  const receiver = page.locator(".md-listen-receiver");
  await expect(receiver.getByRole("alert")).toHaveText(COPY.zh.unsupportedAlert);
  await expect(receiver.locator(".md-listen-count")).toHaveText("— / —");
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.loading);
  await expect(receiver.locator(".md-listen-state")).not.toContainText(COPY.zh.speechUnavailable);

  held.release();
  await expect(receiver.locator(".md-listen-state")).toContainText(COPY.zh.speechUnavailable, {
    timeout: 10_000,
  });
  await expect(receiver.getByRole("button", { name: COPY.zh.start })).toBeDisabled();
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风听题：${locale} 译文与各档版式`, async ({ page }) => {
    await stubBank(page, QUESTIONS);
    await stubSpeech(page);
    await seedSettings(page, { think_secs: 5 });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openListen(page, { locale });

    const copy = COPY[locale];
    const receiver = page.locator(".md-listen-receiver");
    const tuning = page.locator(".md-listen-tuning");
    const question = page.locator(".md-listen-question");

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-page-head .md-lede")).toBeVisible();
    await expect(receiver.locator(".md-panel-head-title")).toHaveText(copy.receiver);
    await expect(receiver.locator(".md-panel-head-meta")).toHaveText(
      locale === "zh" ? "A 类 · 2 题" : locale === "en" ? "Class A · 2 questions" : "Clase A · 2 preguntas",
    );
    await expect(receiver.locator(".md-listen-source-label")).toHaveText(copy.source);
    await expect(receiver.locator(".md-listen-now-label")).toHaveText(copy.now);
    await expect(receiver.locator(".md-listen-count")).toHaveText(positionText(locale, 1, 2));
    await expect(receiver.locator(".md-listen-state")).toContainText(copy.statePaused);
    await expect(receiver.locator(".md-listen-step-name")).toHaveText(copy.steps);
    await expect(receiver.locator(".md-listen-save")).toHaveText(copy.order);
    await expect(receiver.locator(".md-listen-notes")).toHaveText(copy.positionNote);
    await expect(receiver.getByRole("button", { name: copy.prev })).toBeVisible();
    await expect(receiver.getByRole("button", { name: copy.next })).toBeVisible();
    await expect(receiver.getByRole("button", { name: copy.start })).toBeVisible();
    await expect(receiver.getByRole("switch", { name: copy.shuffleName })).toBeVisible();
    await expect(question.locator(".md-panel-head-title")).toHaveText(copy.question);
    await expect(question.locator(".md-panel-head-meta")).toHaveText(copy.questionMeta);
    await expect(tuning.locator(".md-panel-head-title")).toHaveText(copy.tuning);
    await expect(tuning.locator(".md-listen-field-label")).toHaveText([
      copy.rateLabel,
      copy.thinkLabel,
      copy.explainLabel,
    ]);
    await expect(tuning.getByRole("combobox", { name: copy.speedName })).toBeVisible();
    await expect(tuning.getByRole("combobox", { name: copy.thinkName })).toBeVisible();
    await expect(tuning.getByRole("switch", { name: copy.explainName })).toBeVisible();
    await expect(tuning.locator(".md-listen-help")).toHaveText(copy.explainHelp);
    await expect(tuning.locator(".md-listen-notes span")).toHaveText([
      copy.saveNote,
      copy.pauseNote,
      copy.lockNote,
    ]);

    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
        const cs = (sel: string) => getComputedStyle(q(sel)!);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel)!.getBoundingClientRect();
        const transportButtons = Array.from(
          document.querySelectorAll<HTMLElement>(".md-listen-transport .md-btn"),
          (b) => b.getBoundingClientRect(),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          statusCols: cols(".md-listen-status"),
          railCols: cols(".md-listen-rail"),
          sourceDisplay: cs(".md-listen-source").display,
          nowLabel: cs(".md-listen-now-label").display,
          meta: cs(".md-listen-meta").display,
          stepMeta: cs(".md-listen-step-meta").display,
          tuneCols: cols(".md-listen-tune"),
          transportDisplay: cs(".md-listen-transport").display,
          saveWrap: cs(".md-listen-save").whiteSpace,
          prevW: Math.round(transportButtons[0].width),
          playW: Math.round(transportButtons[1].width),
          nextW: Math.round(transportButtons[2].width),
          playBottom: Math.round(transportButtons[1].bottom + scrollY),
          viewportH: innerHeight,
          hanFont: Array.from(
            document.querySelectorAll<HTMLElement>(
              ".md-listen-page .md-label, .md-listen-page .md-listen-notes span, .md-listen-page .md-listen-step-name, .md-listen-page .md-listen-field-label, .md-listen-page .md-listen-help, .md-listen-page .md-listen-save",
            ),
            (el) => [el.textContent ?? "", parseFloat(getComputedStyle(el).fontSize)],
          )
            .filter(([text]) => /\p{Script=Han}/u.test(text))
            .reduce<number | null>((min, [, size]) => (min === null ? size : Math.min(min, size)), null),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 720 ? "26px" : "30px");
      expect(layout.statusCols, `${tag} 状态区列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.railCols, `${tag} 阶段轨始终 4 列`).toBe(4);
      expect(layout.tuneCols, `${tag} 调谐列数`).toBe(width >= 640 ? 3 : 1);
      expect(layout.sourceDisplay, tag).toBe(width < 640 ? "grid" : "flex");
      expect(layout.nowLabel, tag).toBe(width < 640 ? "none" : "block");
      expect(layout.meta, tag).toBe(width < 640 ? "none" : "flex");
      expect(layout.stepMeta, tag).toBe(width < 480 ? "none" : "block");
      expect(layout.transportDisplay, tag).toBe(width < 640 ? "grid" : "flex");
      expect(layout.saveWrap, `${tag} 位置注不折行`).toBe(width < 640 ? "normal" : "nowrap");
      if (width < 640) {
        // 三键同行；暂停键最宽。窄屏首屏就能看到暂停键。
        expect(Math.abs(layout.prevW - layout.nextW), `${tag} 两侧等宽`).toBeLessThanOrEqual(1);
        expect(layout.playW, `${tag} 暂停键更宽`).toBeGreaterThan(layout.prevW);
        expect(layout.playBottom, `${tag} 播放键在首屏内`).toBeLessThan(layout.viewportH);
      }
      if (width < 480) {
        // 上一题 / 下一题一行，暂停整行。
        expect(layout.playW, `${tag} 暂停整行`).toBeGreaterThan(layout.prevW * 2);
      }
      if (locale === "zh") {
        expect(layout.hanFont, `${tag} 含汉字标签最小字号`).not.toBeNull();
        expect(layout.hanFont!, `${tag} 含汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风听题：原地切换语言时读数、阶段轨与调谐同步更新", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await seedSettings(page, { think_secs: 5 });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);

  await expect(page.locator(".md-listen-count")).toHaveText("第 1 / 2 题");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    const copy = COPY[locale];
    await expect(page.locator(".md-listen-count")).toHaveText(positionText(locale, 1, 2));
    await expect(page.locator(".md-listen-receiver .md-panel-head-title")).toHaveText(
      copy.receiver,
    );
    await expect(page.locator(".md-listen-step-name")).toHaveText(copy.steps);
    await expect(page.locator(".md-listen-state")).toContainText(copy.statePaused);
    await expect(page.locator(".md-listen-question .md-panel-head-title")).toHaveText(
      copy.question,
    );
    await expect(page.locator(".md-listen-tuning .md-panel-head-title")).toHaveText(copy.tuning);
    await expect(page.locator(".md-listen-tuning .md-listen-field-label")).toHaveText([
      copy.rateLabel,
      copy.thinkLabel,
      copy.explainLabel,
    ]);
    await expect(page.locator(".md-listen-save")).toHaveText(copy.order);
  }
  await page.keyboard.press("Escape");
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
  ["dark", 390, "en"],
] as const) {
  test(`现代风听题：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await stubBank(page, QUESTIONS);
    await stubSpeech(page);
    await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
    await openListen(page, { locale, theme });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
  });
}

test("现代风听题：公布答案与解析展开后无 axe 违规", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page, { explainHoldMs: 30_000 });
  await seedSettings(page, { think_secs: 3, explain: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openListen(page);
  await page.getByRole("button", { name: COPY.zh.start }).click();
  await expect(page.locator(".md-expl")).toBeVisible({ timeout: 15_000 });
  await settleFrames(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(AXE_DISABLED_RULES)
    .analyze();
  const summary = results.violations
    .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
    .join(" | ");
  expect(summary).toBe("");
});

test("像素风听题：保留旧版式（题源 / 复选 / 下拉 → 题卡 → 三键）", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await stubSpeech(page);
  await seedSettings(page, { think_secs: 3, explain: false });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openListen(page, { pixel: true, settle: false });

  await expect(page.getByRole("heading", { level: 1, name: "听题模式" })).toBeVisible();
  await expect(page.locator(".md-listen-page")).toHaveCount(0);
  await expect(page.getByText(/第 1 \/ 2 题/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "开始听题" })).toBeVisible();
  await page.getByRole("button", { name: "开始听题" }).click();
  await expect(page.getByText("公布答案")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/^正确答案：/)).toBeVisible();
  await page.getByRole("button", { name: "暂停" }).click();
  await expect(page.getByText("已暂停")).toBeVisible();
  await page.reload();
  await expect(page.getByText(/第 1 \/ 2 题/).first()).toBeVisible();
});
