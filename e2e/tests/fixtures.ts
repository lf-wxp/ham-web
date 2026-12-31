import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  expect,
  test as base,
  type Locator,
  type Page,
} from "@playwright/test";

export { expect };

/**
 * 全站 axe 扫描明示豁免的规则（`AxeBuilder.disableRules` 用）。
 *
 * `link-in-text-block`（WCAG 1.4.1）：要求正文里的行内链接除了颜色之外还有下划线 / 字重 / 描边
 * 这类视觉区分。本产品**全站 `<a>` 一律不带下划线**（`crates/app/style/input.css` 的 `a` 兜底、
 * `docs/ui/modern.md` 的 `.md-link`），可点性只由「行动色 + 悬停换色」表达，两边不可能同时成立。
 * 靠提高对比度也走不通：亮色配色下「链接对卡片 ≥ 4.5:1」与「链接与周围正文相差 ≥ 3:1」没有交集。
 *
 * 所以这是一次**明示的取舍**，不是漏扫：其余规则照旧全开，新页面不需要再各自写一遍豁免。
 */
export const AXE_DISABLED_RULES = ["link-in-text-block"];

/**
 * 部署方自行提供的可选静态配置：文件缺失时对应功能保持关闭，请求必然 404。
 *
 * `push-config.json` 由部署方生成并托管 VAPID 公钥（见 `crates/app/src/push.rs` 的模块注释），
 * 仓库不带这份文件，测试环境就是「未配置」这个正常状态；release 服务器对缺失文件返回 404，
 * 浏览器随即在控制台留一条 `Failed to load resource`。两者都属预期降级，与 `/api` 同口径。
 * 仅限**明确可选**的部署文件，本站自己的页面资产不在此列。
 */
export const OPTIONAL_DEPLOYMENT_PATHS = ["/push-config.json"];

/**
 * 浏览器报的 `Failed to load resource` 是不是可以忽略。
 *
 * 测试环境没有外网：页面里的第三方脚本（AdSense 这类）必然 `net::ERR_CONNECTION_REFUSED`，
 * 报错来自浏览器、地址是外域，与本站代码无关；`/api` 的降级是各页面自己兜底的事
 * （用例里用 `stubApi` / 假服务），也不该让「页面没崩」这类用例红。
 * 只有**本站自己的静态资源**加载失败才必须暴露出来（`OPTIONAL_DEPLOYMENT_PATHS` 除外）。
 */
export function ignoredLoadError(text: string, url: string, base: string): boolean {
  if (!text.startsWith("Failed to load resource")) return false;
  if (!url.startsWith(base)) return true;
  const { pathname } = new URL(url);
  return pathname.startsWith("/api/") || OPTIONAL_DEPLOYMENT_PATHS.includes(pathname);
}

/**
 * 这条 `pageerror` 是不是第三方脚本自己抛的。
 *
 * 与 `ignoredLoadError` 同一个口径的另一半：页面里的 AdSense 这类脚本在无外网环境里不但加载失败，
 * 还会把自己的 unhandled rejection 抛成 `Uncaught (in promise) undefined`（消息里没有任何线索，
 * 只有堆栈指向 `pagead2.googlesyndication.com`）—— 断言「页面没崩」的用例会被它随机带红。
 * 判据：堆栈里出现的地址**全是**外域。堆栈里一个地址都没有时不算第三方（宁可暴露出来）。
 */
export function fromThirdParty(stack: string, base: string): boolean {
  const urls = stack.match(/https?:\/\/[^\s)]+/g) ?? [];
  return urls.length > 0 && urls.every((u) => !u.startsWith(base));
}

// 练习 / 考试首次进入会自动弹出快捷键说明，默认标记为已看过，避免遮挡后续操作
export const test = base.extend<{ helpSeen: boolean }>({
  helpSeen: [true, { option: true }],
  page: async ({ page, helpSeen }, use) => {
    if (helpSeen) {
      await page.addInitScript(() => {
        // addInitScript 也会进入 axe / 第三方 iframe，种子只属于被测主文档。
        if (window !== window.top || !["http:", "https:"].includes(location.protocol)) return;
        localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
        localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
      });
    }
    await use(page);
  },
});

/** 当前题目中字母为 `letter` 的选项：练习 / 考试为 radio 或 checkbox，错题重练为切换按钮。 */
export function option(page: Page, letter: string) {
  const main = page.locator("main");
  // 「A 类」这类题库切换 chip 也是 radio，名字与选项字母前缀相同；负向断言把「类」排除，
  // 只留题目选项（「A.…」或「A …」）。
  const name = new RegExp(`^${letter}(\\s*\\.|\\s(?!类))`);
  return main
    .getByRole("radio", { name })
    .or(main.getByRole("checkbox", { name }))
    .or(main.locator("button[aria-pressed]").filter({ hasText: name }))
    .first();
}

/**
 * 等页面「还在加载」的迹象消失。
 *
 * 挂载完成 ≠ 文案就绪：多数页面要读完 IndexedDB（kv 门面）或一条接口才渲染计数类文案。
 * 以前的写法是固定 `waitForTimeout(150)`，那只是赌这段时间已经够 —— 慢机与 CI 上会扫到
 * 中间态。骨架块（`.skeleton`）与 spinner（`.animate-spin`）是各页面表达「还没好」的
 * 统一方式，现代风的加载动画（`.md-rl`，`ModernRadioLoading`）同理；
 * 等它们消失是一个**可复现**的判据，也天然自适应（快的页面 ~100ms 就过）。
 * 分批挂载的内容块（工具页的计算器，见 `tool_mount.rs`）在主体到位前带 `aria-busy="true"`。
 * 按钮的加载态（`ui::Button` 的 `aria-busy`）也算：现代风是转圈，像素风是琥珀指示灯闪（没有 `.animate-spin`），
 * 两套皮肤要等的是同一件事。
 *
 * 到点仍未消失时不报错：这条路只是「尽量等到稳定」，断言本身仍是各用例自己的事。
 */
export async function waitSettled(page: Page) {
  await page
    .waitForFunction(
      () =>
        !document.querySelector("main .skeleton") &&
        !document.querySelector("main .animate-spin") &&
        !document.querySelector("main .md-rl") &&
        !document.querySelector('main section[aria-busy="true"]') &&
        !document.querySelector('main [data-slot="button"][aria-busy="true"]'),
      undefined,
      { timeout: 15_000, polling: 100 },
    )
    .catch(() => undefined);
}

/** 两个全站布局扫描共用：语言可能在轮询超时与读属性之间生效，判定和报告必须用同一次读取。 */
export async function layoutLanguage(page: Page, expected: string) {
  try {
    await page.waitForFunction(lang => document.documentElement.lang === lang, expected, {
      timeout: 5_000,
      polling: 50,
    });
  } catch (e) {
    if (!(e instanceof Error) || e.name !== "TimeoutError") throw e;
  }
  return page.getAttribute("html", "lang");
}

/**
 * 数字模式（`/modes`）四条文字读数的轨道基线：横向 `6px 1px` 虚线、垂直居中。
 *
 * 现代风产品页（`.md-dm-track`）与 Pixel Press 设计板（`.s9-dma-track`）共用同一口径；
 * 若轨道被 `background` 简写覆盖，`background-size` 会退回 `auto`，这里直接拦住。
 */
export async function expectTextBaselines(tracks: Locator) {
  await expect(tracks).toHaveCount(4);
  for (const track of await tracks.all()) {
    await expect(track).toHaveCSS("background-image", /linear-gradient/);
    await expect(track).toHaveCSS("background-size", "6px 1px");
    await expect(track).toHaveCSS("background-repeat", "repeat-x");
    await expect(track).toHaveCSS("background-position", /^0(?:px|%) 50%$/);
  }
}

/**
 * 焦点环与最近裁剪祖先之间的余量（px）。
 *
 * 像素风聚焦环是「2px 虚线 + 2px 偏移」，会画出控件盒子外 4px；任何 `overflow` 容器都会
 * 在 padding box 处裁掉越出的那一段 —— 视觉上就是「焦点环左侧/上沿被切掉」。这里返回
 * 「环的最外沿到裁剪边界还剩多少」（负数 = 已被裁）。`target` 必须是**已聚焦**、环已画出的元素。
 *
 * 余量为 0 也算不安全：环正好压在边界上，分数 DPR 的屏幕上最外一列像素会被舍掉。
 * 断言用 `slack >= 1`，不要只看「没被裁」。
 */
export async function focusRingSlack(target: Locator) {
  return target.evaluate((node) => {
    const el = node as HTMLElement;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const ring = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
    // 最近的会裁剪的祖先（overflow 非 visible）
    let sc: HTMLElement | null = el.parentElement;
    while (sc) {
      const s = getComputedStyle(sc);
      if (s.overflowX !== "visible" || s.overflowY !== "visible") break;
      sc = sc.parentElement;
    }
    if (!sc) return { ring, slack: Number.POSITIVE_INFINITY };
    const s = getComputedStyle(sc);
    const sr = sc.getBoundingClientRect();
    const clipLeft = sr.left + parseFloat(s.borderLeftWidth);
    const clipTop = sr.top + parseFloat(s.borderTopWidth);
    return {
      ring,
      slack: Math.min(r.left - ring - clipLeft, r.top - ring - clipTop),
    };
  });
}

/**
 * 等页面上所有 CSS / Web 动画播完，并再让出两帧。
 *
 * 用途有二：① axe 在入场动画中途（`animate-in` 300 ms）取到的是半透明色，对比度会误报；
 * ② 「断言某件事**没有**发生」的用例（滑动太短不翻页、重载后弹窗不再出现）需要一个确定的
 * 「该发生的都已经发生过了」时刻，而不是赌一个固定毫秒数。
 *
 * 无限循环的动画（spinner、`steps()` 逐帧）没有 `finished`，只等有限时长的那些。
 */
export async function settleFrames(page: Page) {
  await page.evaluate(async () => {
    const finite = document
      .getAnimations()
      .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime ?? 0));
    await Promise.allSettled(finite.map((a) => a.finished));
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  });
}

/**
 * 等现代风的入场浮现落位：视口内不再有「已登记但还没入场」的元素。
 *
 * 浮现登记分三趟（rAF / 220ms / 640ms，见 `motion::reveal_modern_page`）。现代风里，登记时已在屏幕上的
 * 块直接记为 `in`；折叠线以下的先藏成「透明 + 下移 12px」，滚到时由观察器改成 `[data-reveal="in"]` 走上浮过渡。
 * 在这段窗口里量坐标、按下鼠标，落点会跟着浮移动 —— 本地快机上「碰巧」错开，慢机上必现
 * 「点了没反应」。
 *
 * 判据只看视口内的未入场元素：折叠线以下的元素要等滚动才会入场，等它们等于永等。
 * 要求「连续 200ms 干净」才算落位 —— 单次采样会落在两趟登记的间隙里，误判成已经稳定。
 */
export async function settleReveal(page: Page) {
  await page.evaluate(() => {
    delete (window as unknown as { __revealCleanSince?: number }).__revealCleanSince;
  });
  await page.waitForFunction(
    () => {
      const w = window as unknown as { __revealCleanSince?: number };
      const vh = window.innerHeight;
      const pending = [...document.querySelectorAll('[data-reveal]:not([data-reveal="in"])')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.top < vh * 0.9 && r.bottom > 0;
        })
        .length;
      if (pending > 0) {
        w.__revealCleanSince = undefined;
        return false;
      }
      w.__revealCleanSince ??= performance.now();
      return performance.now() - w.__revealCleanSince >= 200;
    },
    undefined,
    { timeout: 20_000, polling: 50 },
  );
  await settleFrames(page);
}

/** 原生锚点先更新 hash，再平滑滚动；只有顶端能滚到指定留白的目标才用这个断言。 */
export async function expectAnchorAtStart(target: Locator) {
  await expect(target).toBeInViewport();
  await expect
    .poll(() =>
      target.evaluate((el) =>
        Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)),
      ),
    )
    .toBeLessThanOrEqual(1);
}

/**
 * 练习页「正确答案：A, C」中的字母。
 *
 * 题目卡片**作答后才显示答案行**（未作答时是开卷，会毁掉练习的自测意义），
 * 所以未作答时需要先点一次「显示正确答案」把它展开 —— 这条路径不写作答，
 * 不影响错题本与统计。
 */
export async function correctLetters(page: Page): Promise<string[]> {
  const reveal = page.getByRole("button", { name: "显示正确答案" });
  if ((await reveal.count()) > 0) {
    await reveal.first().click();
  }
  // 多选题勾选后要点「检查答案」才判分（勾上第一个框就亮出整套答案会让练习变成抄答案）。
  const check = page.getByRole("button", { name: "检查答案" });
  if ((await check.count()) > 0) {
    await check.first().click();
  }
  const text = await page.getByText(/^正确答案：/).first().innerText();
  // 作答之后同一行还会跟着判定（「作答：A」「正确」），只取紧跟在冒号后的那串字母，
  // 否则判定里的字母会被当成答案。
  const m = text.match(/^正确答案：\s*((?:[A-D][,，\s]*)+)/);
  return m?.[1].match(/[A-D]/g) ?? [];
}

/**
 * 确认弹窗（`ui::confirm`）：等它出现，点执行按钮，等它消失。
 *
 * 破坏性操作不再用原生 `window.confirm`（不能本地化按钮、与像素主题割裂），
 * 改由 `ui::ConfirmRoot` 统一渲染，因此测试也不能再靠 `page.on("dialog")`。
 */
export async function confirmDialog(page: Page, button: string | RegExp) {
  const dialog = page.getByRole("dialog").last();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: button }).click();
  await expect(dialog).toBeHidden();
}

/** 第一个不在正确答案中的选项字母。 */
export function wrongLetter(correct: string[]): string {
  const letter = ["A", "B", "C", "D"].find((l) => !correct.includes(l));
  if (!letter) throw new Error(`no wrong option among ${correct.join(",")}`);
  return letter;
}

/** 题库里的一道题（只列用例用得到的字段，其余原样透传）。 */
export type BankQuestion = {
  id: string;
  question: string;
  options: { key: string; text: string }[];
  answer_keys: string[];
  explanation: string;
  [field: string]: unknown;
};

const bankCache: Partial<Record<"A" | "B" | "C", BankQuestion[]>> = {};

/**
 * 题库文件（默认 A 类）里的第 `i` 题。
 *
 * 读文件而不是读页面：用例要播种「与题库是同一道题、但存档里的解析是旧的」，
 * 需要题干 / 选项 / 答案与题库逐字一致，才能验证页面认得出它并改读题库现在的解析。
 */
export function bankQuestion(i = 0, bank: "A" | "B" | "C" = "A"): BankQuestion {
  return bankQuestions(bank)[i];
}

/**
 * 某个题库文件里的全部题。注意 B / C 类题库包含低一级的题（同一题在不同文件里题干相同），
 * 要造「只属于该类」的种子时按 `id` 前缀过滤，否则错题本会按题面指纹把它们并成一条。
 */
export function bankQuestions(bank: "A" | "B" | "C"): BankQuestion[] {
  bankCache[bank] ??= JSON.parse(
    readFileSync(join(__dirname, `../../public/questions/${bank}.json`), "utf8"),
  );
  return bankCache[bank] as BankQuestion[];
}

/**
 * 题库解析的开头一截：不含空白，用来断言页面读到了题库现在的解析。
 * 解析里的法规引用会把文字切成多个节点，`toContainText` 看的是拼起来的文本，不受影响。
 *
 * 取不到就直接抛错：空串会让 `toContainText("")` 恒真，用例等于没断言。
 */
export function explanationHead(q: BankQuestion, length = 20): string {
  const head = (q.explanation ?? "").trim().split(/\s/)[0].slice(0, length);
  if (!head) throw new Error(`题库第 ${q.id} 题没有可用来断言的解析开头`);
  return head;
}

/**
 * 点开页面上所有折叠着的「答案解析」。
 *
 * 解析卡片首次展开前不渲染正文（折叠时 DOM 里读不到文字），断言解析内容前要先展开。
 */
export async function expandExplanations(page: Page) {
  const toggles = page.getByRole("button", { name: "答案解析" });
  const count = await toggles.count();
  for (let i = 0; i < count; i++) {
    const toggle = toggles.nth(i);
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  }
}

/**
 * 一条错题本记录。`key` 放占位：加载时会按题面重算，与真实 key 无关。
 * 题目不必来自题库 —— 传一道题库里没有的题，就是「快照里有、题库认不出」的情形。
 */
export function mistakeRecord(question: Record<string, unknown>) {
  return {
    key: "0000000000000000",
    question,
    my_answer: ["B"],
    wrong_count: 1,
    streak: 0,
    last_wrong_ms: 1,
    due_ms: 1,
  };
}

/**
 * 弹层式下拉（`ui::Select` / `ui::SimpleSelect`）：点触发器 → 在弹层里点选项。
 *
 * 它们不是原生 `<select>`，因此 `selectOption()` 用不了，必须走 `role=combobox` +
 * `role=option` 这条路径（日志页的两个筛选器即为此，见 select.spec.ts）。
 *
 * `scope` 可以是整页，也可以是某个区块：同一页上有同名下拉时（`/tools` 的「尺寸」与「THOR 图片尺寸」）
 * 传区块，只在区块里找触发器。选项总在全页找 —— 列表在传送层里，不在区块的 DOM 下面。
 */
export async function pickOption(
  scope: Page | Locator,
  name: string | RegExp,
  option: string | RegExp,
) {
  const page = "goto" in scope ? scope : scope.page();
  await scope.getByRole("combobox", { name }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

/**
 * 弹层式日期选择器：点触发器 → 翻到目标月份 → 点那一天。
 *
 * 月份标题按中文（`2030年6月`）解析 —— e2e 默认跑中文界面。
 */
export async function pickDate(page: Page, name: string | RegExp, iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  await page.getByRole("combobox", { name }).click();
  const panel = page.locator('[data-slot="date-picker"]');
  const title = panel.locator('[data-slot="date-picker-title"]');
  const want = y * 12 + m;
  for (let i = 0; i < 240; i += 1) {
    const text = await title.innerText();
    const match = text.match(/(\d+)年(\d+)月/);
    if (!match) throw new Error(`无法解析月份标题：${text}`);
    const cur = Number(match[1]) * 12 + Number(match[2]);
    if (cur === want) break;
    await panel
      .getByRole("button", { name: cur < want ? "下个月" : "上个月" })
      .click();
  }
  await panel.getByRole("button", { name: `${y}年${m}月${d}日` }).click();
  await expect(panel).toBeHidden();
}

/**
 * 一个「近未来」的日期（默认今天 +60 天）。
 *
 * 用例里不要写死 `2030-06-01` 这类远期日期：`pickDate` 是**逐月点击**的，从今天翻到
 * 2030 年要 40 多下，每次点击都过一次渲染与动画。单独跑十来秒能过，
 * `fullyParallel` 全量并行时这几条用例会一起撞 60 秒超时（判据只要求「在未来」，近未来等价）。
 */
export function futureIso(daysAhead = 60): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/**
 * 点一个「可能被吸顶导航盖住」的元素：先滚到视口中间再点。
 *
 * 导航是 `sticky top-0 z-50`（高 64px）：目标一旦落在视口顶部这 64px 里，Playwright 仍判定
 * 它「已在视口内」而不再滚动，点击会被导航接住（`subtree intercepts pointer events`），
 * 之后反复重试到用例超时 —— 手工跑不出来，只有在长交互（翻月、弹层）之后滚动位置漂移时才现。
 */
export async function clickClear(locator: Locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await locator.click();
}

/** 弹层式时间选择器：点触发器 → 依次点「时」「分」。 */
export async function pickTime(page: Page, name: string | RegExp, hhmm: string) {
  const [h, minute] = hhmm.split(":");
  await page.getByRole("combobox", { name }).click();
  const panel = page.locator('[data-slot="time-picker"]');
  const columns = panel.getByRole("listbox");
  await columns.nth(0).getByRole("option", { name: h, exact: true }).click();
  await columns.nth(1).getByRole("option", { name: minute, exact: true }).click();
  await expect(panel).toBeHidden();
}

/** 种子日志的一条记录：只需给出关心的字段，其余必填字段补默认值。 */
export type SeedQso = {
  callsign: string;
  date?: string;
  time?: string;
  freq?: string;
  band?: string;
  mode?: string;
  gridsquare?: string;
  /** 竞赛标记、发出 / 收到的交换与双向信号报告。 */
  contest_id?: string;
  stx?: string;
  srx?: string;
  rst_sent?: string;
  rst_rcvd?: string;
  /** 本台所在的山峰 / 公园（`my_*`）与对方的（`contact_*`，S2S / P2P）。 */
  my_sota_ref?: string;
  my_pota_ref?: string;
  contact_sota_ref?: string;
  contact_pota_ref?: string;
  /** 是否已由 LoTW 确认（验证奖状申请记录表的优先级）。 */
  lotw_rcvd?: boolean;
};

/**
 * 在页面脚本运行前写入日志快照（`logbook`）。
 *
 * 必须走 `addInitScript`：不少页面只在挂载时读一次日志，先 `goto` 再写就晚了。
 * IndexedDB 在新 context 里是空的，加载时自然以这份快照为准。
 */
export async function seedLog(page: Page, qsos: SeedQso[]) {
  const entries = qsos.map((q, i) => ({
    id: i + 1,
    date: q.date ?? "2026-01-01",
    time: q.time ?? "00:00",
    freq: q.freq ?? "14.074",
    band: q.band ?? "",
    mode: q.mode ?? "FT8",
    callsign: q.callsign,
    gridsquare: q.gridsquare ?? "",
    contest_id: q.contest_id ?? "",
    stx: q.stx ?? "",
    srx: q.srx ?? "",
    rst_sent: q.rst_sent ?? "",
    rst_rcvd: q.rst_rcvd ?? "",
    my_sota_ref: q.my_sota_ref ?? "",
    my_pota_ref: q.my_pota_ref ?? "",
    contact_sota_ref: q.contact_sota_ref ?? "",
    contact_pota_ref: q.contact_pota_ref ?? "",
    lotw_rcvd: q.lotw_rcvd ?? false,
    remark: "",
  }));
  await page.addInitScript((json) => {
    // 只在首次加载时写：测试里 reload 后应看到页面自己写回的数据，而不是被种子覆盖。
    if (!sessionStorage.getItem("e2e:seeded-log")) {
      localStorage.setItem("logbook", json);
      sessionStorage.setItem("e2e:seeded-log", "1");
    }
  }, JSON.stringify({ entries }));
}

/**
 * 给 `/api/*` 打桩：`routes` 的 key 是不含查询串的路径（如 `/api/spots`），
 * 值是 JSON 响应体，或按完整 URL 返回响应体的函数。未登记的接口一律 503 ——
 * 页面后台的轮询（卫星提醒、太阳活动等）不会偷偷打到真实网络。
 */
export async function stubApi(
  page: Page,
  routes: Record<string, unknown | ((url: URL) => unknown)>,
) {
  await page.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    const hit = routes[url.pathname];
    if (hit === undefined) {
      return route.fulfill({ status: 503, contentType: "text/plain", body: "stubbed: not registered" });
    }
    const body = typeof hit === "function" ? (hit as (u: URL) => unknown)(url) : hit;
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
}
