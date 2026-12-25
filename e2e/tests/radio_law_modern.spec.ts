import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风法规原文库（`/radio-law`，S9 法典卷宗 LAW CODEX）。
 *
 * 覆盖：页头派生计数 / 双卷书脊 / 目录 16 章 / 2 部 16 章 143 条逐字照录 /
 * 12 条映射 22 处引用（19 道题）/ 条目完整题干与专项练习链接 / 目录跳转与 2s 高亮 /
 * 深链定位 / 三语与多档宽度版式 / 深浅色 axe；像素风旧版式由 `radio_law.spec.ts` 覆盖。
 */

const TITLE_MOD: Record<string, string> = {
  zh: "CN · 2 部在册",
  en: "CN · 2 volumes on file",
  es: "CN · 2 volúmenes registrados",
};
const COUNT: Record<string, string> = {
  zh: "2 部 · 16 章 · 143 条 · 12 条关联 22 处引用（19 道题）",
  en: "2 laws · 16 chapters · 143 articles · 12 mapped articles · 22 citations (19 questions)",
  es: "2 leyes · 16 capítulos · 143 artículos · 12 artículos vinculados · 22 citas (19 preguntas)",
};
const SUBTITLE: Record<string, string> = {
  zh: "两部现行法规条文（原文照录，与题库解析互链）",
  en: "Articles of the two laws in force (verbatim, linked from question explanations)",
  es: "Artículos de las dos leyes vigentes (texto literal, enlazado desde las explicaciones)",
};
const INDEX_META: Record<string, string> = {
  zh: "2 卷 · 16 章",
  en: "2 volumes · 16 chapters",
  es: "2 volúmenes · 16 capítulos",
};
const SOURCE_NOTE = {
  zh: "官方来源见各卷卷头，核对日期见页尾。",
  en: "Each volume lists its official source at the top. The verification date is at the bottom of the page.",
  es: "La fuente oficial figura al inicio de cada volumen y la fecha de verificación al pie de la página.",
};
const CHAPTER_ROWS = [
  { name: "总则", range: "1–5", q: "题 3", label: "第一章 总则" },
  { name: "许可管理", range: "6–24", q: "题 5", label: "第二章 许可管理" },
  { name: "操作技术能力验证", range: "25–30", q: "题 3", label: "第三章 操作技术能力验证" },
  { name: "设置、使用要求", range: "31–43", q: "题 6", label: "第四章 设置、使用要求" },
  { name: "电波秩序维护", range: "44–46", q: "—", label: "第五章 电波秩序维护" },
  { name: "法律责任", range: "47–53", q: "题 1", label: "第六章 法律责任" },
  { name: "附则", range: "54–58", q: "—", label: "第七章 附则" },
  { name: "总则", range: "1–7", q: "题 1", label: "第一章 总则" },
  { name: "管理机构及其职责", range: "8–12", q: "—", label: "第二章 管理机构及其职责" },
  { name: "频率管理", range: "13–26", q: "—", label: "第三章 频率管理" },
  { name: "无线电台（站）管理", range: "27–41", q: "—", label: "第四章 无线电台（站）管理" },
  { name: "无线电发射设备管理", range: "42–50", q: "—", label: "第五章 无线电发射设备管理" },
  { name: "涉外无线电管理", range: "51–55", q: "—", label: "第六章 涉外无线电管理" },
  { name: "无线电监测和电波秩序维护", range: "56–69", q: "—", label: "第七章 无线电监测和电波秩序维护" },
  { name: "法律责任", range: "70–82", q: "题 3", label: "第八章 法律责任" },
  { name: "附则", range: "83–85", q: "—", label: "第九章 附则" },
] as const;

const LAWS = [
  {
    key: "办法",
    title: "《业余无线电台管理办法》",
    order: "中华人民共和国工业和信息化部令 第67号",
    effective: "2024-03-01",
    source: "https://wap.miit.gov.cn/jgsj/wgj/bmgz/art/2024/art_d042592aca6f4e3ca9cf51720f09bbc2.html",
    mapped: 10,
    refs: 18,
    chapters: 7,
    articles: 58,
    chips: ["第1条", "第3条", "第6条", "第8条", "第20条", "第30条", "第36条", "第37条", "第43条", "第47条"],
  },
  {
    key: "条例",
    title: "《中华人民共和国无线电管理条例》",
    order: "中华人民共和国国务院、中华人民共和国中央军事委员会令 第672号",
    effective: "2016-12-01",
    source: "https://www.gov.cn/gongbao/content/2016/content_5148745.htm",
    mapped: 2,
    refs: 4,
    chapters: 9,
    articles: 85,
    chips: ["第1条", "第70条"],
  },
] as const;

async function openPage(
  page: Page,
  opts: { locale?: "zh" | "en" | "es"; theme?: "dark" | "light"; hash?: string } = {},
) {
  const { locale = "zh", theme = "dark", hash = "" } = opts;
  await page.addInitScript(({ loc, th }) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", loc);
    localStorage.setItem("theme", th);
  }, { loc: locale, th: theme });
  await page.goto(`/radio-law${hash}`);
  await page.waitForSelector(".md-rl-vol", { timeout: 20_000 });
  await waitSettled(page);
}

async function expectArticleAtTop(page: Page, id: string) {
  const article = page.locator(`#${id}`);
  await expect(article).toBeInViewport();
  await expect.poll(() => article.evaluate((el) => {
    const gap = el.getBoundingClientRect().top - document.querySelector(".md-nav")!.getBoundingClientRect().bottom;
    return gap >= 8 && gap <= 24;
  }), { message: `${id} 应停在吸顶导航下方` }).toBe(true);
}

test("现代风法规原文库：目录、两卷与逐字原文全部由真实数据支撑", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "法规原文库" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / RADIO LAW");
  await expect(page.locator(".md-rl-title-mod")).toHaveText(TITLE_MOD.zh);
  await expect(page.locator(".md-rl-count")).toHaveText(COUNT.zh);
  await expect(page.locator(".md-lede")).toHaveText(SUBTITLE.zh);
  const scope = page.locator(".md-rl-scope");
  await expect(scope).toContainText("只做原文库：条文照录官方发布文本，不译、不缩写、不改写");
  await expect(scope).toContainText("站内引用按");
  await expect(scope.locator("code")).toHaveText("#办法-30");
  await expect(scope).toContainText("题干照抄题库。");
  await expect(page.locator(".md-rl-head-tags .md-badge")).toHaveCount(0);

  // 双卷书脊：装饰 + 读屏替代；7 + 9 根章长条，被题库引用的 7 章高亮。
  const spines = page.locator(".md-rl-spines");
  await expect(spines).toHaveAttribute("aria-hidden", "true");
  await expect(spines.locator(".md-rl-spine")).toHaveCount(2);
  await expect(spines.locator(".md-rl-spine-bar")).toHaveCount(16);
  await expect(spines.locator('.md-rl-spine-bar[data-q="1"]')).toHaveCount(7);
  await expect(spines.locator(".md-rl-spine-foot")).toHaveText([
    "10 条关联 · 18 处引用",
    "2 条关联 · 4 处引用",
  ]);
  await expect(spines.locator(".md-rl-spines-foot")).toHaveText("卷脊 · 章长按条数比例");
  const sr = page.locator(".md-rl-head-side > .sr-only");
  await expect(sr).toContainText("《业余无线电台管理办法》，7 章，58 条，10 条被题库引用。");
  await expect(sr).toContainText("《中华人民共和国无线电管理条例》，9 章，85 条，2 条被题库引用。");

  // 目录：2 卷 16 章、固定行高 30、范围与本章引用数，底部锚点示例。
  const index = page.locator(".md-rl-index-panel");
  await expect(index.locator(".md-panel-head-title")).toHaveText("目录 / INDEX");
  await expect(index.locator(".md-panel-head-meta")).toHaveText(INDEX_META.zh);
  const rows = index.locator(".md-rl-ch-row");
  await expect(rows).toHaveCount(16);
  await expect(rows.locator(".md-rl-ch-no")).toHaveText([
    "01", "02", "03", "04", "05", "06", "07",
    "01", "02", "03", "04", "05", "06", "07", "08", "09",
  ]);
  await expect(rows.locator(".md-rl-ch-name")).toHaveText(CHAPTER_ROWS.map((r) => r.name));
  await expect(rows.locator(".md-rl-ch-range")).toHaveText(CHAPTER_ROWS.map((r) => r.range));
  await expect(rows.locator(".md-rl-ch-q")).toHaveText(CHAPTER_ROWS.map((r) => r.q));
  await expect(rows.nth(0)).toHaveAttribute(
    "aria-label",
    "跳到《业余无线电台管理办法》第一章 总则（第 1–5 条）",
  );
  await expect(rows.nth(15)).toHaveAttribute(
    "aria-label",
    "跳到《中华人民共和国无线电管理条例》第九章 附则（第 83–85 条）",
  );
  await expect(rows.nth(0)).toHaveAttribute("title", "第一章 总则 · 第 1–5 条");
  await expect(rows.nth(0)).toHaveAttribute("href", "#办法-1");
  await expect(rows.nth(14)).toHaveAttribute("href", "#条例-70");
  const foot = index.locator(".md-panel-foot");
  await expect(foot.locator(".md-rl-index-foot-label")).toHaveText("ANCHOR");
  await expect(foot.locator("code")).toHaveText("#办法-30");
  await expect(foot).toContainText("与站内引用同一格式");
  await expect(index.locator(".md-rl-ch-row").first()).toHaveCSS("height", "30px");
  await expect(page.getByRole("navigation", { name: "法规目录" })).toBeVisible();

  // 两卷：卷头、出处、原文照录与题目关联索引。
  const vols = page.locator(".md-rl-vol");
  await expect(vols).toHaveCount(2);
  for (const [i, law] of LAWS.entries()) {
    const vol = vols.nth(i);
    await expect(vol).toHaveAttribute("data-vol", law.key);
    await expect(vol).toHaveAttribute("aria-label", law.title);
    const head = vol.locator(".md-rl-vol-head");
    await expect(head.locator(".md-rl-vol-no")).toHaveText(String(i + 1).padStart(2, "0"));
    await expect(head.locator(".md-rl-vol-kicker")).toHaveText(
      `VOL. 0${i + 1} · ${law.key} · ${law.chapters} 章`,
    );
    const title = head.getByRole("heading", { level: 2, name: law.title });
    await expect(title).toBeVisible();
    expect(await title.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
    await expect(head.locator(".md-rl-vol-meta")).toContainText(law.order);
    await expect(head.locator(".md-rl-vol-meta")).toContainText(`${law.effective} 施行`);
    await expect(head.locator(".md-rl-vol-meta")).toContainText(`${law.articles} 条`);
    await expect(head.locator(".md-badge")).toHaveText("原文照录");
    const source = head.locator("a.md-rl-source");
    await expect(source).toHaveAttribute("href", law.source);
    await expect(source).toHaveAttribute("target", "_blank");
    await expect(source).toHaveAttribute("rel", "noopener noreferrer");
    await expect(source).toHaveText("官方来源");
    const cited = vol.locator(".md-rl-vol-cited");
    await expect(cited.locator(".md-rl-cited-label")).toHaveText("题目关联");
    await expect(cited.locator(".md-rl-cited-count")).toHaveText(
      `${law.mapped} 条 · ${law.refs} 处引用`,
    );
    await expect(cited.locator(".md-rl-cited-note")).toHaveText("题干照抄题库 · 跳转专项练习");
    await expect(cited.locator(".md-rl-cited-chip")).toHaveText(
      law.chips.map((chip) => new RegExp(`^${chip}`)),
    );
    await expect(cited.locator(".md-rl-cited-chip")).toHaveCount(law.chips.length);
  }
  await expect(
    page.locator('.md-rl-vol[data-vol="办法"] .md-rl-cited-chip[href="#办法-30"]'),
  ).toHaveAttribute("aria-label", "跳到第30条（3 道题引用）");
  await expect(
    page.locator('.md-rl-vol[data-vol="条例"] .md-rl-cited-chip[href="#条例-70"]'),
  ).toHaveAttribute("aria-label", "跳到第70条（3 道题引用）");

  // 章与条：16 章、143 条；条文顺序与锚点保持；款间换行保留。
  await expect(page.locator(".md-rl-ch")).toHaveCount(16);
  const chapters = page.locator(".md-rl-ch");
  await expect(chapters.first().locator(".md-rl-ch-code")).toHaveText("CH.01");
  await expect(chapters.first().locator(".md-rl-ch-title")).toHaveText("第一章 总则");
  await expect(chapters.first().locator(".md-rl-ch-range")).toHaveText("第 1–5 条 · 5 条");
  await expect(chapters.first().locator(".md-rl-ch-q")).toHaveText("2 条 · 3 处引用");
  await expect(chapters.nth(4).locator(".md-rl-ch-head")).toContainText("无题目关联");
  await expect(page.locator(".md-rl-art")).toHaveCount(143);
  await expect(page.locator(".md-rl-art").first()).toHaveAttribute("aria-label", "第1条");
  const ids = await page
    .locator(".md-rl-art")
    .evaluateAll((els) => els.map((el) => el.getAttribute("id")));
  expect(new Set(ids).size).toBe(143);
  expect(ids[0]).toBe("办法-1");
  expect(ids[57]).toBe("办法-58");
  expect(ids[58]).toBe("条例-1");
  expect(ids[142]).toBe("条例-85");

  const a2 = page.locator("#办法-2");
  await expect(a2.locator(".md-rl-art-no")).toHaveText("第2条");
  await expect(a2.locator(".md-rl-art-ord")).toHaveText("002");
  await expect(a2.locator(".md-rl-art-text")).toContainText("本办法所称业余无线电台");
  expect(
    await a2.locator(".md-rl-art-text").evaluate((el) => getComputedStyle(el).whiteSpace),
  ).toBe("pre-line");
  await expect(a2.locator(".md-rl-cites")).toHaveCount(0);
  await expect(a2.locator(".md-rl-art-flag")).toHaveCount(0);

  // 题目引用：12 块、22 处、19 道不同题；完整题干、知识点与专项练习。
  await expect(page.locator(".md-rl-cites")).toHaveCount(12);
  await expect(page.locator(".md-rl-cite")).toHaveCount(22);
  const citeIds = await page
    .locator(".md-rl-cite-id")
    .evaluateAll((els) => els.map((el) => el.textContent?.trim() ?? ""));
  expect(new Set(citeIds).size).toBe(19);
  expect(citeIds.filter((id) => id === "A-119")).toHaveLength(2);
  expect(citeIds.filter((id) => id === "A-149")).toHaveLength(2);
  const a30 = page.locator("#办法-30");
  await expect(a30).toContainText("1000瓦");
  await expect(a30.locator(".md-rl-art-flag")).toHaveText("题 3");
  const cites30 = a30.locator(".md-rl-cites");
  await expect(cites30.locator(".md-rl-cites-title")).toHaveText("引用此条的题目");
  await expect(cites30.locator(".md-rl-cites-n")).toHaveText("3");
  await expect(cites30.locator(".md-rl-cites-note")).toHaveText("题干照抄题库 · 原文顺序");
  await expect(cites30.locator(".md-rl-cite-id")).toHaveText(["A-57", "A-58", "A-59"]);
  await expect(cites30.locator(".md-rl-cite-stem").nth(1)).toHaveText(
    "取得 B 类业余无线电台操作技术能力验证证书的，可以申请设置、使用业余无线电台的工作频段和最大发射功率为：",
  );
  await expect(cites30.locator(".md-rl-cite-sub")).toHaveText([
    "知识点 1.3.2",
    "知识点 1.3.2",
    "知识点 1.3.2",
  ]);
  const go = cites30.locator("a.md-rl-cite-go").nth(1);
  await expect(go).toHaveAttribute("href", "/practice?sub=1.3.2");
  await expect(go).toHaveAttribute("aria-label", "专项练习 · A-58 · 知识点 1.3.2");
  await expect(go).toHaveText("专项练习");
  // 旧版的 42 字截断与「题库里引用这条的题目：」文案不再出现。
  await expect(page.getByText("题库里引用这条的题目：")).toHaveCount(0);

  // 溯源行与「没有页尾外壳块」。
  const provenance = page.locator(".md-rl-page .md-provenance");
  await expect(provenance).toContainText("依据");
  await expect(provenance.locator(".md-provenance-source")).toHaveText(
    "官方公报发布文本（见条文页出处链接）",
  );
  await expect(provenance.locator(".md-provenance-date")).toHaveText("2026-10 核对");
  await expect(page.locator(".md-rl-page .md-rl-vol").last()).toBeVisible();
});

test("现代风法规原文库：目录与题目索引跳转定位、2s 高亮与深链", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPage(page);

  // 桌面目录吸顶在顶栏下；点击跳到《条例》第八章第一条（#条例-70）。
  const index = page.locator(".md-rl-index");
  expect(await index.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
  const row = page.locator('.md-rl-ch-row[href="#条例-70"]');
  await row.click();
  const target = page.locator("#条例-70");
  await expect(target).toHaveAttribute("data-hit", "1");
  await expect(row).toHaveAttribute("data-hit", "1");
  await expectArticleAtTop(page, "条例-70");
  await expect(target).toBeFocused();
  expect(await page.evaluate(() => location.hash)).toBe("");
  // 吸顶后目录停在顶栏下方。
  const indexTop = await index.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  expect(indexTop).toBeLessThanOrEqual(110);

  // 2s 后高亮标记清除；目录行仍可再次跳转。
  await page.waitForTimeout(2_200);
  await expect(target).not.toHaveAttribute("data-hit", "1");
  await expect(row).not.toHaveAttribute("data-hit", "1");

  // 卷头题目索引 chip 同样跳到条文并移交焦点。
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.locator('.md-rl-cited-chip[href="#办法-30"]').click();
  await expect(page.locator("#办法-30")).toHaveAttribute("data-hit", "1");
  await expect(page.locator("#办法-30")).toBeFocused();
  await expectArticleAtTop(page, "办法-30");

  // 键盘 Enter 激活目录行同样走页内跳转：不改地址、移交焦点并高亮。
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const keyboardRow = page.locator('.md-rl-ch-row[href="#办法-1"]');
  await keyboardRow.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#办法-1")).toHaveAttribute("data-hit", "1");
  await expect(page.locator("#办法-1")).toBeFocused();
  await expectArticleAtTop(page, "办法-1");
  expect(await page.evaluate(() => location.hash)).toBe("");

  // 已挂载页面上的同文档导航，与下面的冷启动、站内换页分开验证。
  await page.goto("/radio-law#条例-70");
  await expectArticleAtTop(page, "条例-70");
  await expect(page.locator("#条例-70")).toContainText("20万元以上50万元以下");
  // 两部法律各有「第30条」，锚点互不干扰。
  await expect(page.locator("#办法-30")).toHaveCount(1);
  await expect(page.locator("#条例-30")).toHaveCount(1);
});

test("现代风法规原文库：冷启动直接打开编码锚点，补齐第二卷后定位", async ({ page }) => {
  await openPage(page, { hash: `#${encodeURIComponent("条例-70")}` });
  await expectArticleAtTop(page, "条例-70");
});

test("现代风法规原文库：从设台清单跨页点击法条后停在正文", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.goto("/license");
  const form = page.locator('[data-checklist-item="form"]');
  await form.getByRole("link", { name: "第11条" }).click();
  await expect.poll(() => decodeURIComponent(page.url())).toMatch(/\/radio-law#办法-11$/);
  await expect(page.locator("#办法-11")).toContainText("申请表（样式见附件1）");
  await expectArticleAtTop(page, "办法-11");
});

test("现代风法规原文库：首帧连续跳转只执行最后一次，分批追加不替换首条", async ({ page }) => {
  type Probe = { counts: number[]; targetMissing: boolean; stable: boolean; hits: string[] };
  await page.addInitScript(() => {
    const probe: Probe = { counts: [], targetMissing: false, stable: true, hits: [] };
    (window as Window & { lawProbe?: Probe }).lawProbe = probe;
    let first: Element | null = null;
    // 首帧已点击，等到 load 时 2s 标记可能已被正常清除；记录每次加标，不能只看最终焦点。
    const observer = new MutationObserver((changes) => {
      for (const { type, target, oldValue } of changes) {
        if (type === "attributes" && oldValue === null && target instanceof HTMLAnchorElement
          && target.matches(".md-rl-ch-row")) {
          probe.hits.push(target.getAttribute("href")!);
        }
      }
      const row = document.querySelector<HTMLElement>('.md-rl-ch-row[href="#条例-70"]');
      if (!row) return;
      const articles = document.querySelectorAll(".md-rl-art");
      if (articles.length === probe.counts.at(-1)) return;
      probe.counts.push(articles.length);
      if (probe.counts.length === 1) {
        first = articles.item(0);
        probe.targetMissing = !document.getElementById("条例-70");
        document.querySelector<HTMLElement>('.md-rl-ch-row[href="#办法-6"]')!.click();
        row.click();
      }
      probe.stable &&= first === articles.item(0);
    });
    observer.observe(document, {
      childList: true, subtree: true, attributeOldValue: true, attributeFilter: ["data-hit"],
    });
  });
  await openPage(page);
  await expect(page.locator(".md-rl-art")).toHaveCount(143);
  await expect(page.locator("#条例-70")).toBeFocused();
  await expectArticleAtTop(page, "条例-70");
  const probe = await page.evaluate(() => (window as Window & { lawProbe?: Probe }).lawProbe!);
  expect(probe.targetMissing).toBe(true);
  expect(probe.counts[0]).toBe(5);
  for (let i = 1; i < probe.counts.length; i++) {
    const added = probe.counts[i] - probe.counts[i - 1];
    expect(added).toBeGreaterThan(0);
    expect(added).toBeLessThanOrEqual(12);
  }
  expect(probe.counts.at(-1)).toBe(143);
  expect(probe.stable).toBe(true);
  expect(probe.hits).toEqual(["#条例-70"]);
  expect(await page.evaluate(() => location.hash)).toBe("");
});

test("现代风法规原文库：悬停只改底色 / 描边，不改布局与指针", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPage(page);
  const row = page.locator(".md-rl-ch-row").first();
  const chip = page.locator(".md-rl-cited-chip").first();
  for (const link of [row, chip]) {
    await expect(link).toHaveCSS("background-image", "none");
    await expect(link).toHaveCSS("transition-property", "background-color, border-color");
  }
  const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
  await row.hover();
  await expect(row).not.toHaveCSS("background-color", before);
  expect(await row.evaluate((el) => getComputedStyle(el).height)).toBe("30px");

  const chipBorder = await chip.evaluate((el) => getComputedStyle(el).borderTopColor);
  await chip.hover();
  await expect(chip).not.toHaveCSS("border-top-color", chipBorder);

  const art = page.locator("#办法-1");
  const artBg = await art.evaluate((el) => getComputedStyle(el).backgroundColor);
  await art.hover({ position: { x: 500, y: 20 } });
  await expect(art).not.toHaveCSS("background-color", artBg);
  expect(await art.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风法规原文库：${locale} 派生计数、全文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPage(page, { locale });
    await expect(page.locator(".md-rl-count")).toHaveText(COUNT[locale]);
    await expect(page.locator(".md-rl-title-mod")).toHaveText(TITLE_MOD[locale]);
    await expect(page.locator(".md-lede")).toHaveText(SUBTITLE[locale]);
    await expect(page.locator(".md-rl-scope")).toContainText(SOURCE_NOTE[locale]);
    await expect(page.locator(".md-rl-vol-head .md-rl-source")).toHaveCount(2);
    await expect(page.locator(".md-rl-page .md-provenance-date")).toContainText("2026-10");
    await expect(page.locator(".md-rl-index-panel .md-panel-head-meta")).toHaveText(INDEX_META[locale]);

    // 条文与官方元信息不译；题干走知识库词典。
    await expect(page.locator("#办法-30 .md-rl-art-text")).toContainText("1000瓦");
    await expect(page.locator('.md-rl-vol[data-vol="办法"] .md-rl-vol-title')).toHaveText(
      "《业余无线电台管理办法》",
    );
    if (locale !== "zh") {
      const stem = page.locator("#办法-30 .md-rl-cite-stem").nth(1);
      await expect(stem).toContainText(
        locale === "en"
          ? "Holders of a class B"
          : "Quienes obtengan el certificado de validación de capacidad operativa de clase B",
      );
      await expect(page.locator(".md-rl-page .md-provenance-source")).not.toContainText("官方");
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 900, 719, 720, 390, 320]) {
      await test.step(`${width}px`, async () => {
        await page.setViewportSize({ width, height: 1000 });
        await settleFrames(page);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, "整页横向溢出").toBeLessThanOrEqual(1);
        const titleSize = await page
          .locator(".md-rl-page .md-article-title")
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(titleSize, `${width}px 标题字号`).toBe(width < 480 ? 24 : width < 720 ? 26 : 30);
        const layout = await page.evaluate(() => {
          const cs = (s: string) => getComputedStyle(document.querySelector(s)!);
          const index = document.querySelector(".md-rl-index")!;
          const scroll = document.querySelector(".md-rl-index-scroll")!;
          const body = document.querySelector(".md-rl-body")!;
          const art = document.querySelector(".md-rl-art")!;
          return {
            indexPos: getComputedStyle(index).position,
            indexCols: cs(".md-rl-index-scroll").gridTemplateColumns.split(" ").length,
            bodyCols: getComputedStyle(body).gridTemplateColumns.split(" ").length,
            artCols: getComputedStyle(art).gridTemplateColumns.split(" ").length,
            artWidth: art.getBoundingClientRect().width,
            listWidth: art.parentElement!.clientWidth,
            scrollDisplay: getComputedStyle(scroll).display,
            provenance: getComputedStyle(document.querySelector(".md-provenance")!).display,
          };
        });
        // 两列网格即使被加载图标的 72px 宽度压扁也仍是两列，需要量条文自身。
        expect(layout.listWidth, `${width}px 条文容器`).toBeGreaterThan(200);
        expect(Math.abs(layout.artWidth - layout.listWidth), `${width}px 条文应铺满整行`).toBeLessThan(1);
        if (width >= 1024) {
          expect(layout.indexPos).toBe("sticky");
          expect(layout.bodyCols).toBe(2);
          expect(layout.artCols).toBe(2);
          expect(layout.provenance).toBe("flex");
        } else {
          expect(layout.indexPos).toBe("static");
          expect(layout.bodyCols).toBe(1);
          if (width < 720) {
            expect(layout.artCols).toBe(1);
            expect(layout.provenance).toBe("grid");
          } else {
            expect(layout.artCols).toBe(2);
          }
        }
        if (width < 720) {
          expect(layout.indexCols).toBe(1);
        } else if (width < 1024) {
          expect(layout.indexCols).toBe(2);
        }
      });
    }
  });
}

for (const [theme, width] of [["dark", 1440], ["light", 390]] as const) {
  test(`现代风法规原文库：${theme} ${width}px 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPage(page, { theme });
    await page.evaluate(() => document.fonts.ready);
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
