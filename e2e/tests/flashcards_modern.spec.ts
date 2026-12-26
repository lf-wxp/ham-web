import AxeBuilder from "@axe-core/playwright";
import type { Page, Route } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风闪卡刷题（`/flashcards`，S9 闪卡过题台）。
 *
 * 覆盖：页头范围行与切题库提示、会话带（题号 / 进度轨 / 三计数 / 阶段标签）、
 * 共享题卡（正面不渲染选项、思考提示、揭晓不重建、折叠解析）、自评与跳过、
 * 卡组四块、右栏读数与自评口径、结算卡与再来一轮、加载骨架、空题库；
 * 以及三语 × 多宽度版式、原地切语言、深浅色 axe 与像素风保留旧版式。
 */

type Locale = "zh" | "en" | "es";

const QUESTIONS = [
  {
    id: "A-901",
    question: "闪卡测试题一：144MHz 业余频段中留给卫星业余业务的频段是？",
    options: [
      { key: "A", text: "145.8MHz 至 146MHz" },
      { key: "B", text: "144.8MHz 至 145MHz" },
      { key: "C", text: "144.2MHz 至 144.5MHz" },
      { key: "D", text: "145.0MHz 至 145.4MHz" },
    ],
    answer_keys: ["A"],
    type: "single",
    imageUrl: null,
    explanation: "选 A：145.8–146MHz 留给卫星业余业务，本地通联与话音通信不应占用。",
  },
  {
    id: "A-902",
    question: "闪卡测试题二：缩短的垂直接地天线串联电感后，加感位置越靠顶部发射效率如何？",
    options: [
      { key: "A", text: "越低" },
      { key: "B", text: "不变" },
      { key: "C", text: "越高" },
      { key: "D", text: "无法判断" },
    ],
    answer_keys: ["C"],
    type: "single",
    imageUrl: null,
    explanation: "选 C：加感越靠振子顶部，电流分布越均匀，发射效率越高。",
  },
  {
    id: "A-903",
    question: "闪卡测试题三：以下哪一项属于无线电管理行政法规？",
    options: [
      { key: "A", text: "《中华人民共和国无线电管理条例》" },
      { key: "B", text: "某地方通知" },
      { key: "C", text: "某厂商手册" },
      { key: "D", text: "某论坛置顶" },
    ],
    answer_keys: ["A"],
    type: "single",
    imageUrl: null,
    explanation: "选 A：条例是我国专门针对无线电管理的行政法规。",
  },
];

const COPY: Record<
  Locale,
  {
    title: string;
    kicker: string;
    subtitle: string;
    scopeNote: string;
    session: string;
    deck: string;
    deckMeta: string;
    deckBank: string;
    deckTotal: string;
    deckTotalNote: string;
    deckOrder: string;
    deckOrderNote: string;
    deckRound: string;
    deckRoundNote: string;
    deckNote: string;
    shuffled: string;
    railTitle: string;
    seen: string;
    remaining: string;
    railNote: string;
    rulesTitle: string;
    rulesMeta: string;
    knownRule: string;
    unknownRule: string;
    skipRule: string;
    rulesNote: string;
    front: string;
    back: string;
    done: string;
    thinkMark: string;
    think: string;
    gesture: string;
    showAnswer: string;
    skip: string;
    knowIt: string;
    dontKnow: string;
    frontNote: string;
    backNote: string;
    explanation: string;
    anotherRound: string;
    retryNote: string;
    emptyTag: string;
    empty: string;
    emptyHint: string;
    localSave: string;
    questionUnit: string;
    questionUnitOne: string;
    finishCounts: string;
  }
> = {
  zh: {
    title: "闪卡刷题",
    kicker: "PRACTICE / FLASHCARDS",
    subtitle: "快速过题 · 自评掌握 · 「不会」自动加入错题本",
    scopeNote: "切换题库会重新洗牌，本轮计数清零",
    session: "本轮进度 / CARD",
    deck: "卡组 / DECK",
    deckMeta: "A 类 · 洗牌整库",
    deckBank: "题库",
    deckTotal: "题量",
    deckTotalNote: "整库",
    deckOrder: "出题顺序",
    deckOrderNote: "每轮重排",
    deckRound: "本轮",
    deckRoundNote: "刷新重来",
    deckNote: "本轮计数与进度不写入存档，刷新后重新洗牌。",
    shuffled: "洗牌",
    railTitle: "本轮读数 / SESSION",
    seen: "已过题目",
    remaining: "剩余",
    railNote: "本轮计数只在内存，刷新后重新洗牌。",
    rulesTitle: "自评口径 / RULES",
    rulesMeta: "两态自评 · 跳过不计",
    knownRule: "计入统计；这题若在错题本里，连胜推进，达到目标即移出。",
    unknownRule: "加入错题本，并计为答错；下次复习从这道题开始。",
    skipRule: "只计本轮跳过，不写入统计与错题本。",
    rulesNote: "会 / 不会都会写入本机学习统计（含本题耗时）。",
    front: "待揭晓 · FRONT",
    back: "已揭晓 · REVEALED",
    done: "本轮完成 · DONE",
    thinkMark: "THINK FIRST",
    think: "先在心里过一遍答案，再揭晓核对；揭晓后自评「会 / 不会」。",
    gesture: "右划揭晓 · 左划跳过",
    showAnswer: "显示答案",
    skip: "跳过",
    knowIt: "会 ✓",
    dontKnow: "不会 ✗",
    frontNote: "右划揭晓 · 左划跳过；跳过不计分",
    backNote: "会 → 计入统计；不会 → 加入错题本",
    explanation: "答案解析",
    anotherRound: "再来一轮",
    retryNote: "同一题库重新洗牌，本轮计数从 0 开始",
    emptyTag: "无可用题目",
    empty: "这个题库暂时没有可用题目",
    emptyHint: "换一个题库，或稍后重新加载。",
    localSave: "本地存档",
    questionUnit: "题",
    questionUnitOne: "题",
    finishCounts: "共 3 题 · 会 2 · 不会 0 · 跳过 1",
  },
  en: {
    title: "Flashcards",
    kicker: "PRACTICE / FLASHCARDS",
    subtitle: "Quick review · self-rate · Don't know adds to mistakes automatically",
    scopeNote: "Switching banks reshuffles and resets this round",
    session: "ROUND / CARD",
    deck: "DECK",
    deckMeta: "Class A · full bank shuffled",
    deckBank: "Bank",
    deckTotal: "TOTAL",
    deckTotalNote: "Full bank",
    deckOrder: "Order",
    deckOrderNote: "Reshuffled each round",
    deckRound: "This round",
    deckRoundNote: "Reload restarts",
    deckNote: "Round counts and progress are not saved; reloading reshuffles.",
    shuffled: "Shuffled",
    railTitle: "SESSION",
    seen: "Seen",
    remaining: "Remaining",
    railNote: "Round counts live in memory only; reload reshuffles.",
    rulesTitle: "RATING RULES",
    rulesMeta: "Two-state rating · skips not counted",
    knownRule:
      "Counts as correct; if it is in the mistake book, its streak advances and it leaves once the goal is reached.",
    unknownRule: "Adds to the mistake book and counts as wrong; the next review starts here.",
    skipRule: "Only counts as skipped this round; nothing is written to stats or mistakes.",
    rulesNote:
      "Know / Don't know are both saved to local study stats (including time on this question).",
    front: "Pending · FRONT",
    back: "Revealed · REVEALED",
    done: "Round complete · DONE",
    thinkMark: "THINK FIRST",
    think: "Think the answer through first, then reveal to check and rate Know / Don't know.",
    gesture: "Swipe right to reveal · left to skip",
    showAnswer: "Show answer",
    skip: "Skip",
    knowIt: "Know it ✓",
    dontKnow: "Don't know ✗",
    frontNote: "Swipe right to reveal · left to skip; skips are not scored",
    backNote: "Know → counts as correct; Don't know → adds to mistakes",
    explanation: "Explanation",
    anotherRound: "Another round",
    retryNote: "Same bank, reshuffled; round counts start from 0",
    emptyTag: "No questions",
    empty: "This bank has no questions available right now",
    emptyHint: "Switch to another bank or reload later.",
    localSave: "Local save",
    questionUnit: "questions",
    questionUnitOne: "question",
    finishCounts: "Total 3 questions · Know 2 · Don't know 0 · Skipped 1",
  },
  es: {
    title: "Tarjetas",
    kicker: "PRÁCTICA / TARJETAS",
    subtitle: "Repaso rápido · autoevalúa · No sé lo añade a errores",
    scopeNote: "Cambiar de banco rebaraja y reinicia la ronda",
    session: "RONDA / CARD",
    deck: "MAZO / DECK",
    deckMeta: "Clase A · banco completo barajado",
    deckBank: "Banco",
    deckTotal: "TOTAL",
    deckTotalNote: "Banco completo",
    deckOrder: "Orden",
    deckOrderNote: "Se rebaraja cada ronda",
    deckRound: "Esta ronda",
    deckRoundNote: "Al recargar se reinicia",
    deckNote: "Los contadores y el progreso de la ronda no se guardan; al recargar se rebaraja.",
    shuffled: "Barajado",
    railTitle: "SESIÓN",
    seen: "Vistas",
    remaining: "Restantes",
    railNote: "Los contadores de ronda solo están en memoria; al recargar se rebaraja.",
    rulesTitle: "REGLAS DE VALORACIÓN",
    rulesMeta: "Doble valoración · saltar no cuenta",
    knownRule:
      "Cuenta como acierto; si está en el libro de errores, avanza su racha y sale al alcanzar el objetivo.",
    unknownRule: "Se añade al libro de errores y cuenta como fallo; el próximo repaso empieza aquí.",
    skipRule: "Solo cuenta como omitida en esta ronda; no se escribe en estadísticas ni errores.",
    rulesNote:
      "Sé / No sé se guardan en las estadísticas locales (incluido el tiempo de esta pregunta).",
    front: "Pendiente · FRONT",
    back: "Revelada · REVEALED",
    done: "Ronda completada · DONE",
    thinkMark: "PIENSA PRIMERO",
    think: "Piensa la respuesta primero, luego revela para comprobar y valora Sé / No sé.",
    gesture: "Desliza a la derecha para ver · izquierda para saltar",
    showAnswer: "Mostrar respuesta",
    skip: "Saltar",
    knowIt: "Sé ✓",
    dontKnow: "No sé ✗",
    frontNote: "Desliza a la derecha para ver · izquierda para saltar; saltar no puntúa",
    backNote: "Sé → cuenta como acierto; No sé → se añade a errores",
    explanation: "Explicación",
    anotherRound: "Otra ronda",
    retryNote: "Mismo banco, rebarajado; los contadores empiezan en 0",
    emptyTag: "Sin preguntas",
    empty: "Este banco no tiene preguntas disponibles por ahora",
    emptyHint: "Cambia de banco o vuelve a cargar más tarde.",
    localSave: "Guardado local",
    questionUnit: "preguntas",
    questionUnitOne: "pregunta",
    finishCounts: "Total 3 preguntas · Sé 2 · No sé 0 · Omitidas 1",
  },
};

async function openFlashcards(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    path?: string;
    settle?: boolean;
    fast?: boolean;
  } = {},
) {
  const { locale = "zh", theme = "dark", path = "/flashcards", settle = true, fast = false } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto(path, { waitUntil: fast ? "domcontentloaded" : "load" });
  await expect(page.locator(".md-flash-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  if (settle) {
    await waitSettled(page);
    await page.evaluate(() => document.fonts.ready);
  }
}

/** 用少量题 / 空题库替换 A 类题库，结算、空态与多宽度用例不必跑完整题库。 */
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

function positionText(locale: Locale, n: number, total: number) {
  if (locale === "zh") return `第 ${n} / ${total} 题`;
  if (locale === "en") return `No. ${n} / ${total} questions`;
  return `N.º ${n} / ${total} preguntas`;
}

function countsText(locale: Locale, known: number, unknown: number, skipped: number) {
  if (locale === "zh") return `会 ${known} · 不会 ${unknown} · 跳过 ${skipped}`;
  if (locale === "en") {
    return `Know ${known} · Don't know ${unknown} · Skipped ${skipped}`;
  }
  return `Sé ${known} · No sé ${unknown} · Omitidas ${skipped}`;
}

async function expectFrontCopy(page: Page, locale: Locale, total: number) {
  const copy = COPY[locale];
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-page-head .md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-flash-scope")).toContainText(copy.scopeNote);
  await expect(page.locator(".md-flash-session .md-label")).toHaveText(copy.session);
  await expect(page.locator(".md-flash-session-count b")).toHaveText(positionText(locale, 1, total));
  await expect(page.locator(".md-flash-session-state .md-badge")).toHaveText(copy.front);
  await expect(page.locator(".md-flash-counts")).toHaveText(countsText(locale, 0, 0, 0));
  await expect(page.locator(".md-flash-stage .md-q")).toBeVisible();
  await expect(
    page.locator(".md-flash-actions").getByRole("button", { name: copy.showAnswer }),
  ).toBeVisible();
  await expect(
    page.locator(".md-flash-actions").getByRole("button", { name: copy.skip, exact: true }),
  ).toBeVisible();
  await expect(page.locator(".md-flash-actions-note")).toHaveText(copy.frontNote);
  await expect(page.locator(".md-flash-think-mark")).toHaveText(copy.thinkMark);
  await expect(page.locator(".md-flash-think-copy")).toHaveText(copy.think);
  await expect(page.locator(".md-flash-think-gesture")).toHaveText(copy.gesture);
  // 卡组
  await expect(page.locator(".md-flash-deck .md-panel-head-title")).toHaveText(copy.deck);
  await expect(page.locator(".md-flash-deck .md-panel-head-meta")).toHaveText(copy.deckMeta);
  await expect(page.locator(".md-flash-deck .md-tile")).toHaveCount(4);
  await expect(page.locator(".md-flash-deck .md-tile .md-label")).toHaveText([
    copy.deckBank,
    copy.deckTotal,
    copy.deckOrder,
    copy.deckRound,
  ]);
  await expect(page.locator(".md-flash-deck .md-tile-note")).toHaveText([
    "A / B / C",
    copy.deckTotalNote,
    copy.deckOrderNote,
    copy.deckRoundNote,
  ]);
  await expect(page.locator(".md-flash-deck .md-flash-note")).toHaveText(copy.deckNote);
  // 右栏
  await expect(page.locator(".md-flash-rail .md-panel-head-title").first()).toHaveText(copy.railTitle);
  await expect(page.locator(".md-flash-rail .md-flash-trio-item .md-label")).toHaveText(
    locale === "zh"
      ? ["会", "不会", "跳过"]
      : locale === "en"
        ? ["Know", "Don't know", "Skip"]
        : ["Sé", "No sé", "Saltar"],
  );
  const railLines = page.locator(".md-flash-rail .md-flash-rail-line");
  await expect(railLines).toHaveCount(2);
  await expect(railLines.first()).toContainText(copy.seen);
  await expect(railLines.first().locator("b")).toHaveText(`0 ${copy.questionUnit}`);
  await expect(railLines.last()).toContainText(copy.remaining);
  await expect(railLines.last().locator("b")).toHaveText(`${total - 1} ${copy.questionUnit}`);
  await expect(page.locator(".md-flash-rail .md-flash-note").first()).toHaveText(copy.railNote);
  await expect(page.locator(".md-flash-rail .md-panel-head-title").last()).toHaveText(copy.rulesTitle);
  await expect(page.locator(".md-flash-rail .md-panel-head-meta").last()).toHaveText(copy.rulesMeta);
  await expect(page.locator(".md-flash-rule p")).toHaveText([
    copy.knownRule,
    copy.unknownRule,
    copy.skipRule,
  ]);
  await expect(page.locator(".md-flash-rules > .md-flash-note")).toHaveText(copy.rulesNote);
}

test("现代风闪卡：页头、会话带、卡组、右栏读数与口径，正面不渲染选项", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFlashcards(page);
  await expect(page.getByText(/第 1 \/ 683 题/).first()).toBeVisible();
  await expectFrontCopy(page, "zh", 683);
  await expect(page.locator(".md-flash-deck .md-tile-value")).toHaveText([
    "A 类",
    "683",
    "洗牌",
    "不落盘",
  ]);
  // 正面不渲染选项（题卡里保留隐藏的选项节点，字由题卡承担）。
  await expect(page.locator(".md-flash-stage .md-opt").first()).toBeHidden();
  await expect(page.getByRole("button", { name: "检查答案" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "提交答案" })).toHaveCount(0);
  // 进度轨语义与初值。
  const tape = page.getByRole("progressbar", { name: "本轮进度" });
  await expect(tape).toHaveAttribute("aria-valuemin", "1");
  await expect(tape).toHaveAttribute("aria-valuemax", "683");
  await expect(tape).toHaveAttribute("aria-valuenow", "1");
  await expect(tape).toHaveAttribute("style", /--md-flash-fill: 0\.0015/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const tapeMotion = await page.locator(".md-flash-tape-fill").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { property: cs.transitionProperty, duration: cs.transitionDuration };
  });
  expect(tapeMotion.property, "进度轨过渡只动 transform").toContain("transform");
  expect(tapeMotion.duration, "进度轨过渡走 --md-dur").toBe("0.18s");
  const frontBar = await page.locator(".md-flash-cardzone[data-face='front'] .md-q").evaluate((el) => {
    const cs = getComputedStyle(el);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--md-accent").trim();
    const probe = document.createElement("span");
    probe.style.color = accent;
    document.body.append(probe);
    const accentRgb = getComputedStyle(probe).color;
    probe.remove();
    return { width: cs.borderLeftWidth, color: cs.borderLeftColor, accentRgb };
  });
  expect(frontBar.width, "正面题卡 3px 左状态条").toBe("3px");
  expect(frontBar.color, "正面题卡左边条用行动色").toBe(frontBar.accentRgb);
  await expect(page.locator(".md-flash-split .md-split-part")).toHaveCount(0);
  // 设计期说明文字不进产品页。
  const body = await page.locator("main").innerText();
  for (const banned of [
    "LOCAL SAVE",
    "不写 URL",
    "SIG · PRACTICE",
    "示意样本",
    "非业务读数",
    "数据契约",
  ]) {
    expect(body, `页面不该出现设计期说明「${banned}」`).not.toContain(banned);
  }
});

test("现代风闪卡：揭晓不重建题卡、折叠解析、自评与跳过推进并更新读数", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFlashcards(page);
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 1 / 3 题");
  const card = page.locator(".md-flash-stage .md-q");
  await card.evaluate((el) => {
    (el as HTMLElement & { __mark?: number }).__mark = 1;
  });

  await page.getByRole("button", { name: "显示答案" }).click();
  await expect(page.getByRole("button", { name: "会 ✓" })).toBeVisible();
  await expect(page.getByRole("button", { name: "不会 ✗" })).toBeVisible();
  await expect(page.locator(".md-flash-actions-note")).toHaveText(
    "会 → 计入统计；不会 → 加入错题本",
  );
  await expect(page.locator(".md-flash-session-state .md-badge")).toHaveText("已揭晓 · REVEALED");
  const backBar = await page.locator(".md-flash-cardzone[data-face='back'] .md-q").evaluate((el) => {
    const cs = getComputedStyle(el);
    const blue = getComputedStyle(document.documentElement).getPropertyValue("--md-blue").trim();
    const probe = document.createElement("span");
    probe.style.color = blue;
    document.body.append(probe);
    const blueRgb = getComputedStyle(probe).color;
    probe.remove();
    return { width: cs.borderLeftWidth, color: cs.borderLeftColor, blueRgb };
  });
  expect(backBar.width, "背面题卡 3px 左状态条").toBe("3px");
  expect(backBar.color, "背面题卡左边条用揭晓蓝").toBe(backBar.blueRgb);
  // 揭晓后题卡节点没有被销毁重建；答案区获得焦点。
  expect(await card.evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark)).toBe(1);
  await expect(page.locator(".md-flash-cardzone .md-expl")).toBeVisible();
  await expect(page.locator(".md-flash-cardzone .md-expl")).toBeFocused();
  // 折叠解析：默认收起、点开才露出正文。
  const explain = page.getByRole("button", { name: "答案解析" });
  await expect(explain).toHaveAttribute("aria-expanded", "false");
  const note = page.locator(".md-flash-cardzone .md-expl-note");
  await expect(note).toBeHidden();
  await explain.click();
  await expect(explain).toHaveAttribute("aria-expanded", "true");
  await expect(note).toBeVisible();
  expect((await note.innerText()).trim().length).toBeGreaterThan(0);
  // 选项只读：正确项有判分标记，原生控件不可交互。
  await expect(page.locator(".md-flash-stage .md-opt-right")).toHaveCount(1);
  await expect(page.locator(".md-flash-stage .md-opt-input").first()).toBeDisabled();
  // 正确答案文字通道（共享题卡答案行）。
  await expect(page.locator(".md-flash-stage [role='status']").first()).toContainText("正确答案");

  // 自评「会」→ 第 2 题：解析随卡片重建而收起，焦点回到主操作。
  await page.getByRole("button", { name: "会 ✓" }).click();
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 2 / 3 题");
  await expect(page.locator(".md-flash-counts")).toHaveText("会 1 · 不会 0 · 跳过 0");
  await expect(page.locator(".md-flash-session-state .md-badge")).toHaveText("待揭晓 · FRONT");
  await expect(page.locator(".md-flash-cardzone .md-expl")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "显示答案" })).toBeFocused();
  await expect(page.getByRole("progressbar", { name: "本轮进度" })).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText(["1 题", "1 题"]);
  await expect(page.locator(".md-flash-split .md-split-part")).toHaveCount(1);

  // 跳过 → 第 3 题：只加跳过、不改会 / 不会；构成条出现两段。
  await page.getByRole("button", { name: "跳过" }).click();
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 3 / 3 题");
  await expect(page.locator(".md-flash-counts")).toHaveText("会 1 · 不会 0 · 跳过 1");
  await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText(["2 题", "0 题"]);
  await expect(page.locator(".md-flash-split .md-split-part")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "显示答案" })).toBeFocused();
  await expect(page.locator(".md-flash-stage .md-q")).toBeVisible();
});

test("现代风闪卡：切题库重新洗牌、计数清零并提示，卡组题量与进度轨随之变化", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFlashcards(page);
  await expect(page.getByText(/第 1 \/ 683 题/).first()).toBeVisible();
  await page.getByRole("button", { name: "显示答案" }).click();
  await page.getByRole("button", { name: "会 ✓" }).click();
  await expect(page.locator(".md-flash-counts")).toHaveText("会 1 · 不会 0 · 跳过 0");

  const banks = page.getByRole("radiogroup", { name: "题库类别" });
  await banks.getByRole("radio", { name: "B 类" }).click();
  await expect(page.getByText("重新洗牌 · 本轮计数清零")).toBeVisible();
  await expect(page.getByText(/第 1 \/ 1143 题/).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".md-flash-counts")).toHaveText("会 0 · 不会 0 · 跳过 0");
  await expect(page.locator(".md-flash-session-note")).toHaveText("B 类 · 洗牌后整库过题");
  await expect(page.locator(".md-flash-deck .md-tile-value")).toHaveText([
    "B 类",
    "1143",
    "洗牌",
    "不落盘",
  ]);
  await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText(["0 题", "1142 题"]);
  await expect(page.getByRole("progressbar", { name: "本轮进度" })).toHaveAttribute(
    "aria-valuemax",
    "1143",
  );

  await banks.getByRole("radio", { name: "C 类" }).click();
  await expect(page.getByText(/第 1 \/ 1282 题/).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".md-flash-deck .md-tile-value")).toHaveText([
    "C 类",
    "1282",
    "洗牌",
    "不落盘",
  ]);
});

test("现代风闪卡：加载骨架、结算卡与再来一轮", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await stubBank(page, QUESTIONS.slice(0, 2), { delayMs: 2000 });
  await openFlashcards(page, { settle: false, fast: true });
  // 加载：骨架卡 + 口径栏，不伪造进度与读数。
  await expect(page.locator(".md-flash-loading")).toBeVisible();
  await expect(page.locator(".md-flash-loading .md-skel")).toHaveCount(3);
  await expect(page.locator(".md-flash-loading")).toContainText("正在加载题目…");
  await expect(page.locator(".md-flash-card-no")).toHaveText("CARD — / —");
  await expect(page.locator(".md-flash-card-cat")).toContainText("等待题库");
  await expect(page.locator(".md-flash-session")).toHaveCount(0);
  await expect(page.locator(".md-flash-trio")).toHaveCount(0);
  await expect(page.locator(".md-flash-rail .md-panel")).toHaveCount(1);
  await expect(page.locator(".md-flash-rail .md-panel-head-title")).toHaveText("自评口径 / RULES");

  // 两题加载完：进度轨按 2 题计。
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 1 / 2 题", {
    timeout: 15_000,
  });
  await expect(page.locator(".md-flash-deck .md-tile-value")).toHaveText([
    "A 类",
    "2",
    "洗牌",
    "不落盘",
  ]);
  await expect(page.getByRole("progressbar", { name: "本轮进度" })).toHaveAttribute(
    "aria-valuemax",
    "2",
  );

  // 跳过第 1 题；第 2 题揭晓后自评「会」→ 本轮完成。
  await page.getByRole("button", { name: "跳过" }).click();
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 2 / 2 题");
  await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText(["1 题", "0 题"]);
  await page.getByRole("button", { name: "显示答案" }).click();
  await page.getByRole("button", { name: "会 ✓" }).click();

  const finish = page.locator(".md-flash-finish");
  await expect(finish).toBeVisible();
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 2 / 2 题");
  await expect(page.locator(".md-flash-session-state .md-badge")).toHaveText("本轮完成 · DONE");
  await expect(page.getByRole("progressbar", { name: "本轮进度" })).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await expect(page.getByRole("progressbar", { name: "本轮进度" })).toHaveAttribute(
    "style",
    /--md-flash-fill: 1\.0000/,
  );
  await expect(finish.locator(".md-panel-head-title")).toHaveText("本轮完成 / ROUND COMPLETE");
  await expect(finish.locator(".md-panel-head-meta")).toHaveText("A 类 · 洗牌整库");
  await expect(finish.locator(".md-flash-finish-total")).toHaveText("2");
  await expect(finish.locator(".md-flash-trio-item b")).toHaveText(["1", "0", "1"]);
  await expect(finish.locator(".md-flash-finish-counts")).toHaveText(
    "共 2 题 · 会 1 · 不会 0 · 跳过 1",
  );
  await expect(finish.locator(".md-flash-split .md-split-part")).toHaveCount(2);
  await expect(finish.getByText("本地存档")).toBeVisible();
  await expect(finish.getByText("同一题库重新洗牌，本轮计数从 0 开始")).toBeVisible();
  await expect(finish.getByRole("button", { name: "再来一轮" })).toBeVisible();
  await expect(page.getByText(/正确率|复盘|查看题目/)).toHaveCount(0);
  // 结算态右栏仍是同一块读数，卡组面板不再出现。
  await expect(page.locator(".md-flash-deck")).toHaveCount(0);
  await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText(["2 题", "0 题"]);

  // 再来一轮：重新洗牌、计数归零、回到第 1 题。
  await finish.getByRole("button", { name: "再来一轮" }).click();
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 1 / 2 题");
  await expect(page.locator(".md-flash-counts")).toHaveText("会 0 · 不会 0 · 跳过 0");
  await expect(page.locator(".md-flash-session-state .md-badge")).toHaveText("待揭晓 · FRONT");
  await expect(page.locator(".md-flash-finish")).toHaveCount(0);
});

test("现代风闪卡：空题库是明确空态，不伪造进度与读数", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await stubBank(page, []);
  await openFlashcards(page);
  const empty = page.locator(".md-flash-empty");
  await expect(empty).toBeVisible();
  await expect(empty).toContainText("这个题库暂时没有可用题目");
  await expect(empty).toContainText("换一个题库，或稍后重新加载。");
  await expect(page.locator(".md-flash-card-no")).toHaveText("CARD 000 / 0");
  await expect(page.locator(".md-flash-card-cat")).toContainText("题库为空");
  await expect(page.locator(".md-flash-card-meta .md-badge")).toHaveText(["A 类", "无可用题目"]);
  await expect(page.locator(".md-flash-session")).toHaveCount(0);
  await expect(page.locator(".md-flash-trio")).toHaveCount(0);
  await expect(page.locator(".md-flash-rail .md-panel-head-title")).toHaveText("自评口径 / RULES");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风闪卡：${locale} 译文与各档版式`, async ({ page }) => {
    await stubBank(page, QUESTIONS);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openFlashcards(page, { locale });
    await expectFrontCopy(page, locale, 3);

    // 三语 × 多宽度：正面版式（双栏 / 会话带三行 / 操作按钮半宽 / 按钮首屏可见）。
    // 窄屏按设计 390×844 口径检查首屏；其余档高 1000。
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
        const cs = (sel: string) => getComputedStyle(q(sel)!);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel)!.getBoundingClientRect();
        const actions = Array.from(
          document.querySelectorAll<HTMLElement>(".md-flash-cardzone .md-flash-actions .md-btn"),
          (b) => b.getBoundingClientRect(),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          gridCols: cols(".md-flash-grid"),
          stageW: Math.round(rect(".md-flash-stage").width),
          railW: Math.round(rect(".md-flash-rail").width),
          sessionDisplay: cs(".md-flash-session").display,
          sessionMainLabel: cs(".md-flash-session-main .md-label").display,
          sessionNote: cs(".md-flash-session-note").display,
          scopeNote: cs(".md-flash-scope-note").display,
          thinkCopy: cs(".md-flash-think-copy").display,
          actionsNote: cs(".md-flash-actions-note").display,
          actionCols: cols(".md-flash-cardzone .md-flash-actions"),
          actionBoxes: actions.map((r) => [Math.round(r.width), Math.round(r.height)]),
          sessionBox: rect(".md-flash-session").toJSON(),
          actionBottom: Math.round(
            Math.max(...actions.map((r) => r.bottom)) + window.scrollY,
          ),
          viewportH: window.innerHeight,
          tapeFill: cs(".md-flash-tape-fill").transform,
          hanFont: Array.from(
            document.querySelectorAll<HTMLElement>(
              ".md-flash-page .md-label, .md-flash-page .md-flash-note, .md-flash-page .md-flash-rule p, .md-flash-page .md-flash-rule b, .md-flash-page .md-flash-deck .md-tile-note, .md-flash-page .md-flash-actions-note",
            ),
            (el) => [el.textContent ?? "", parseFloat(getComputedStyle(el).fontSize)],
          )
            .filter(([text]) => /\p{Script=Han}/u.test(text))
            .reduce<number | null>(
              (min, [, size]) => (min === null ? size : Math.min(min, size)),
              null,
            ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 640 ? "26px" : "30px");
      expect(layout.gridCols, `${tag} 8/4 双栏`).toBe(width >= 900 ? 2 : 1);
      if (width < 900) {
        expect(Math.abs(layout.stageW - layout.railW), `${tag} 单栏时左右同宽`).toBeLessThanOrEqual(1);
      } else {
        expect(layout.stageW, `${tag} 左列宽于右栏`).toBeGreaterThan(layout.railW);
      }
      expect(layout.sessionDisplay, tag).toBe(width < 640 ? "grid" : "flex");
      if (width < 640) {
        expect(layout.sessionMainLabel, tag).toBe("none");
        expect(layout.sessionNote, tag).toBe("none");
        expect(layout.scopeNote, tag).toBe("none");
        expect(layout.actionsNote, tag).toBe("none");
        expect(layout.thinkCopy, tag).toBe("none");
        // 两粒按钮等宽（各占一半），高度保持 40px。
        expect(layout.actionBoxes).toHaveLength(2);
        expect(layout.actionBoxes[0][0], `${tag} 按钮半宽`).toBeLessThan(
          Math.round(layout.sessionBox.width),
        );
        expect(Math.abs(layout.actionBoxes[0][0] - layout.actionBoxes[1][0])).toBeLessThanOrEqual(1);
        expect(layout.actionBoxes.map((b) => b[1])).toEqual([40, 40]);
      } else {
        expect(layout.scopeNote, tag).not.toBe("none");
        expect(layout.thinkCopy, tag).not.toBe("none");
        expect(layout.actionsNote, tag).not.toBe("none");
        expect(layout.actionBoxes.map((b) => b[1])).toEqual([40, 40]);
      }
      // 正面操作条在首屏内（桌面与窄屏都查：390×844 下按钮仍可见）。
      expect(layout.actionBottom, `${tag} 操作条在首屏内`).toBeLessThan(layout.viewportH);
      if (locale === "zh") {
        expect(layout.hanFont, `${tag} 含汉字标签最小字号`).not.toBeNull();
        expect(layout.hanFont!, `${tag} 含汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }

    // 揭晓 → 自评 → 跳过 → 揭晓 → 自评：3 题走完进入结算。
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole("button", { name: COPY[locale].showAnswer }).click();
    await expect(page.getByRole("button", { name: COPY[locale].knowIt })).toBeVisible();
    await expect(page.getByRole("button", { name: COPY[locale].dontKnow })).toBeVisible();
    await expect(page.locator(".md-flash-actions-note")).toHaveText(COPY[locale].backNote);
    await page.getByRole("button", { name: COPY[locale].knowIt }).click();
    // 1 题时读数用单数词形（en / es 走 `tp` 的 one 变体）；此刻已过 1、剩余 1。
    await expect(page.locator(".md-flash-rail .md-flash-rail-line b")).toHaveText([
      `1 ${COPY[locale].questionUnitOne}`,
      `1 ${COPY[locale].questionUnitOne}`,
    ]);
    await page.getByRole("button", { name: COPY[locale].skip, exact: true }).click();
    await page.getByRole("button", { name: COPY[locale].showAnswer }).click();
    await page.getByRole("button", { name: COPY[locale].knowIt }).click();
    await expect(page.locator(".md-flash-finish")).toBeVisible();
    await expect(page.locator(".md-flash-finish-counts")).toHaveText(COPY[locale].finishCounts);
    await expect(page.locator(".md-flash-finish .md-badge")).toHaveText(COPY[locale].localSave);
    await expect(page.locator(".md-flash-finish .md-flash-actions-note")).toHaveText(
      COPY[locale].retryNote,
    );
    await expect(
      page.locator(".md-flash-finish").getByRole("button", { name: COPY[locale].anotherRound }),
    ).toBeVisible();
  });
}

test("现代风闪卡：原地切换语言时读数、卡组与规则同步更新", async ({ page }) => {
  await stubBank(page, QUESTIONS);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFlashcards(page);
  await expect(page.locator(".md-flash-session-count b")).toHaveText("第 1 / 3 题");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expect(page.locator(".md-flash-session-count b")).toHaveText(
      positionText(locale, 1, 3),
    );
    await expect(page.locator(".md-flash-scope-note")).toHaveText(COPY[locale].scopeNote);
    await expect(page.locator(".md-flash-deck .md-tile .md-label")).toHaveText([
      COPY[locale].deckBank,
      COPY[locale].deckTotal,
      COPY[locale].deckOrder,
      COPY[locale].deckRound,
    ]);
    await expect(page.locator(".md-flash-rule p")).toHaveText([
      COPY[locale].knownRule,
      COPY[locale].unknownRule,
      COPY[locale].skipRule,
    ]);
    await expect(page.locator(".md-flash-actions .md-btn").first()).toContainText(
      COPY[locale].showAnswer,
    );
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
  test(`现代风闪卡：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await stubBank(page, QUESTIONS);
    await page.setViewportSize({ width, height: 1000 });
    await openFlashcards(page, { locale, theme });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await waitSettled(page);
    await page.getByRole("button", { name: COPY[locale].showAnswer }).click();
    await page.getByRole("button", { name: COPY[locale].explanation }).click();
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

test("像素风闪卡：保留旧版单列（进度小字、两粒按钮、旧版解析卡）", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/flashcards");
  await expect(page.getByRole("heading", { level: 1, name: "闪卡刷题" })).toBeVisible();
  await expect(page.getByText(/第 1 \/ 683 题/).first()).toBeVisible();
  await expect(page.locator(".md-flash-page")).toHaveCount(0);
  await expect(page.getByText(/^会 0 · 不会 0/)).toBeVisible();
  await page.getByRole("button", { name: "显示答案" }).click();
  await expect(page.getByRole("button", { name: "会 ✓" })).toBeVisible();
  await expect(page.getByRole("button", { name: "答案解析" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await page.getByRole("button", { name: "不会 ✗" }).click();
  await expect(page.getByText(/第 2 \/ 683 题/).first()).toBeVisible();
  await expect(page.getByText(/^会 0 · 不会 1/)).toBeVisible();
});
