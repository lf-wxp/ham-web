import AxeBuilder from "@axe-core/playwright";
import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风呼号前缀（`/prefixes`，S9 前缀登记册 + 分区测验）。
 *
 * 覆盖：页头派生计数 / 6 项吸顶大洲索引 / 一块连续登记册 6 大洲 83 条 /
 * 分区测验（读数瓦片 + 4 选 1 判读 + 判定带 + 下一题）、索引跳转（焦点移交 /
 * 2s 标记清除 / 不写 URL）、答对答错三态与计数、三语窄屏布局、深浅色 axe 扫描。
 * 像素风保留旧卡片版式，本文件只做冒烟。
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
});

const ZONE_REGIONS: Record<string, string> = {
  "0": "新疆 · 西藏",
  "1": "北京",
  "2": "黑龙江 · 吉林 · 辽宁",
  "3": "天津 · 河北 · 内蒙古 · 山西",
  "4": "上海 · 山东 · 江苏",
  "5": "浙江 · 江西 · 福建",
  "6": "安徽 · 河南 · 湖北",
  "7": "湖南 · 广东 · 广西 · 海南",
  "8": "四川 · 重庆 · 贵州 · 云南",
  "9": "陕西 · 甘肃 · 宁夏 · 青海",
};

async function currentZone(page: import("@playwright/test").Page) {
  const padded = ((await page.locator(".md-pfx-zone-no").textContent()) ?? "").trim();
  const digit = String(Number(padded));
  return { padded, digit, answer: ZONE_REGIONS[digit] };
}

test("现代风呼号前缀：页头、索引、连续登记册与分区测验由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-page");
  await waitSettled(page);

  // 页头：眉标 / 标题 / 派生计数 / 副标题 / 范围说明 + 静态标签。
  await expect(page.getByRole("heading", { level: 1, name: "呼号前缀" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / PREFIXES");
  await expect(page.locator(".md-pfx-count")).toHaveText("6 大洲 · 83 条前缀 · 10 个分区号");
  await expect(page.locator(".md-lede")).toHaveText("ITU 前缀分配 · 中国分区小测");
  const scope = page.locator(".md-pfx-scope");
  await expect(scope).toContainText("呼号结构图解、台站类别与斜杠后缀已归到");
  const scopeLink = scope.locator("a");
  await expect(scopeLink).toHaveText("呼号知识");
  await expect(scopeLink).toHaveAttribute("href", "/callsign");
  await expect(page.locator(".md-pfx-head-side .md-badge")).toHaveCount(0);

  // 大洲索引：6 项原生锚点 + 条数，右侧入口指向分区测验。
  const index = page.locator(".md-pfx-index");
  await expect(index.locator(".md-pfx-index-label")).toHaveText("大洲 / REGIONS");
  const nav = page.getByRole("navigation", { name: "大洲索引" });
  const indexRows = nav.locator("a.md-pfx-index-row");
  await expect(indexRows).toHaveCount(6);
  await expect(indexRows.locator(".md-pfx-index-num")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
  ]);
  await expect(indexRows.locator(".md-pfx-index-name")).toHaveText([
    "亚洲",
    "欧洲",
    "美洲",
    "非洲",
    "大洋洲",
    "中东",
  ]);
  await expect(indexRows.locator(".md-pfx-index-count")).toHaveText([
    "12",
    "34",
    "19",
    "9",
    "4",
    "5",
  ]);
  for (let i = 0; i < 6; i += 1) {
    const no = String(i + 1).padStart(2, "0");
    await expect(indexRows.nth(i)).toHaveAttribute("href", `#pfx-region-${no}`);
    await expect(indexRows.nth(i)).toHaveAttribute("aria-controls", `pfx-region-${no}`);
    await expect(indexRows.nth(i)).not.toHaveAttribute("aria-current");
  }
  await expect(indexRows.first()).toHaveAttribute("aria-label", "跳到亚洲，12 条前缀");
  await expect(indexRows.last()).toHaveAttribute("aria-label", "跳到中东，5 条前缀");
  const indexJump = page.locator(".md-pfx-index-jump");
  await expect(indexJump).toHaveText("分区测验");
  await expect(indexJump).toHaveAttribute("href", "#pfx-drill");

  // 连续登记册：一块面板、6 个 h2 大洲组、83 条前缀-实体行、册尾合计。
  const register = page.locator(".md-pfx-register");
  await expect(register.locator(".md-panel-head-title")).toHaveText("前缀登记册 / PREFIX REGISTER");
  await expect(register.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "P");
  await expect(register.locator(".md-panel-head-meta")).toHaveText("6 大洲 · 83 条 · ITU 分配");
  const regions = page.locator(".md-pfx-region");
  await expect(regions).toHaveCount(6);
  await expect(regions.locator("h2.md-pfx-region-title")).toHaveText([
    "亚洲",
    "欧洲",
    "美洲",
    "非洲",
    "大洋洲",
    "中东",
  ]);
  await expect(page.locator(".md-pfx-region-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
  ]);
  await expect(page.locator(".md-pfx-region-count")).toHaveText([
    "12 条",
    "34 条",
    "19 条",
    "9 条",
    "4 条",
    "5 条",
  ]);
  for (let i = 0; i < 6; i += 1) {
    const no = String(i + 1).padStart(2, "0");
    const region = regions.nth(i);
    await expect(region).toHaveAttribute("id", `pfx-region-${no}`);
    await expect(region).toHaveAttribute("tabindex", "-1");
    await expect(region).toHaveAttribute("aria-labelledby", `pfx-region-${no}-title`);
    await expect(region.locator("h2")).toHaveAttribute("id", `pfx-region-${no}-title`);
    await expect(region.locator("dl.md-pfx-rows")).toHaveAttribute(
      "aria-labelledby",
      `pfx-region-${no}-title`,
    );
  }
  const rows = page.locator(".md-pfx-row");
  await expect(rows).toHaveCount(83);
  await expect(page.locator(".md-pfx-prefix")).toHaveCount(83);
  await expect(rows.first().locator(".md-pfx-prefix")).toHaveText("B");
  await expect(rows.first().locator(".md-pfx-entity")).toContainText("中国（BA–BH 个人");
  await expect(page.locator(".md-pfx-end")).toHaveText("登记册完 · 6 大洲 · 83 条");

  // 分区测验面板：读数瓦片 + 4 枚等权选项 + 判定带 + 下一题 + 口径注。
  const drill = page.locator(".md-pfx-drill");
  await expect(drill).toHaveAttribute("id", "pfx-drill");
  await expect(drill).toHaveAttribute("tabindex", "-1");
  await expect(drill).toHaveAttribute("aria-labelledby", "pfx-drill-title");
  await expect(drill.locator(".md-panel-head-title")).toHaveText("分区测验 / ZONE DRILL");
  await expect(drill.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(drill.locator(".md-panel-head-meta")).toHaveText("10 个分区号 · 随机抽题");
  const zone = page.locator(".md-pfx-zone");
  await expect(zone).toHaveAttribute("tabindex", "-1");
  await expect(zone).toHaveAttribute("role", "group");
  const zoneNumber = ((await page.locator(".md-pfx-zone-no").textContent()) ?? "").trim();
  expect(zoneNumber).toMatch(/^\d{2}$/);
  await expect(zone).toHaveAttribute("aria-label", `分区号 ${Number(zoneNumber)}`);
  await expect(page.locator(".md-pfx-zone-label")).toHaveText("分区号 / ZONE");
  await expect(page.locator(".md-pfx-zone-unit")).toHaveText("区");
  await expect(page.locator(".md-pfx-prompt")).toHaveText("这个分区号对应的地区是？");
  const scores = zone.locator(".md-judge-score");
  await expect(scores).toContainText(["正确", "错误"]);
  await expect(scores.locator("b")).toHaveText(["0", "0"]);
  const options = page.locator(".md-pfx-option");
  await expect(options).toHaveCount(4);
  await expect(options.locator(".md-pfx-option-letter")).toHaveText(["A", "B", "C", "D"]);
  for (const option of await options.all()) {
    await expect(option).toBeEnabled();
  }
  const feedback = page.locator(".md-pfx-drill .md-judge-band");
  const live = feedback.locator(".md-judge-live");
  await expect(live).toHaveAttribute("role", "status");
  await expect(live).toHaveAttribute("aria-live", "polite");
  await expect(live).toHaveAttribute("aria-atomic", "true");
  await expect(feedback.locator('[role="status"]')).toHaveCount(1);
  await expect(live.locator("button")).toHaveCount(0);
  await expect(feedback).toHaveAttribute("data-tone", "idle");
  await expect(live.locator('.md-judge-verdict b[aria-hidden="true"]')).toHaveText("—");
  await expect(live.locator(".md-judge-answer")).toHaveText("");
  await expect(feedback.getByRole("button", { name: "下一题" })).toHaveClass(/md-btn-ghost/);
  await expect(page.locator(".md-pfx-footnote")).toHaveText(
    "4 选 1 · 未答可跳过 · 刷新后清零。",
  );

  // 设计板的评审区不进产品页：没有状态矩阵 / 数据契约 / 族级参考。
  const mainText = await page.locator("main").innerText();
  for (const banned of ["状态矩阵", "数据契约", "族级参考", "页尾 / AFTER", "DATA CONTRACT"]) {
    expect(mainText).not.toContain(banned);
  }

  // 桌面版式：30px 标题、48px 吸顶索引、1136 面板、三列登记册、196px 读数瓦片 + 2×2 选项。
  const layout = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel)!;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const box = (sel: string) => q(sel).getBoundingClientRect();
    return {
      pageWidth: Math.round(box(".md-page").width),
      titleSize: cs(".md-article-title").fontSize,
      indexPos: cs(".md-pfx-index").position,
      indexH: Math.round(box(".md-pfx-index").height),
      registerW: Math.round(box(".md-pfx-register").width),
      rowCols: cs(".md-pfx-rows").gridTemplateColumns.split(" ").length,
      rowGap: cs(".md-pfx-rows").columnGap,
      prefixSize: cs(".md-pfx-prefix").fontSize,
      entitySize: cs(".md-pfx-entity").fontSize,
      regionTitleSize: cs(".md-pfx-region-title").fontSize,
      zoneW: Math.round(box(".md-pfx-zone").width),
      zoneNoSize: cs(".md-pfx-zone-no").fontSize,
      optionCols: cs(".md-pfx-options").gridTemplateColumns.split(" ").length,
      optionH: Math.round(box(".md-pfx-option").height),
      optionSize: cs(".md-pfx-option").fontSize,
      optionBorder: cs(".md-pfx-option").borderTopColor,
      panelBorder: cs(".md-pfx-register").borderTopColor,
      endH: Math.round(box(".md-pfx-end").height),
      nextBorder: cs(".md-judge-next .md-btn").borderTopColor,
      nextWeight: cs(".md-judge-next .md-btn").fontWeight,
      nextW: Math.round(box(".md-judge-next .md-btn").width),
      feedbackMinH: cs(".md-judge-band").minHeight,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(layout.pageWidth).toBe(1200);
  expect(layout.titleSize).toBe("30px");
  expect(layout.indexPos).toBe("sticky");
  expect(layout.indexH).toBe(48);
  expect(layout.registerW).toBe(1136);
  expect(layout.rowCols).toBe(3);
  expect(layout.rowGap).toBe("24px");
  expect(layout.prefixSize).toBe("14px");
  expect(layout.entitySize).toBe("13px");
  expect(layout.regionTitleSize).toBe("20px");
  expect(layout.zoneW).toBe(196);
  expect(layout.zoneNoSize).toBe("64px");
  expect(layout.optionCols).toBe(2);
  expect(layout.optionH).toBe(34);
  expect(layout.optionSize).toBe("13px");
  expect(layout.optionBorder).toBe(layout.nextBorder);
  expect(layout.optionBorder).not.toBe(layout.panelBorder);
  expect(layout.endH).toBe(52);
  expect(layout.nextWeight).toBe("400");
  expect(layout.nextW).toBe(95);
  expect(layout.feedbackMinH).toBe("40px");
  expect(layout.overflow).toBeLessThanOrEqual(1);
});

test("现代风呼号前缀：索引跳转、焦点移交与 2s 标记清除，不写 URL", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-drill");
  await waitSettled(page);
  const urlBefore = page.url();

  // 读取 token 的实际颜色，用来钉住「高亮态用 accent、hover 用 blue」。
  const tokens = await page.evaluate(() => {
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    const read = (name: string) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const colors = { accent: read("--md-accent"), blue: read("--md-blue") };
    probe.remove();
    return colors;
  });

  // hover 普通索引项：底边转蓝，说明 `:not([data-on="1"])` 收窄后 hover 仍生效。
  const row0 = page.locator(".md-pfx-index-row").nth(0);
  await row0.hover();
  await expect
    .poll(() => row0.evaluate((el) => getComputedStyle(el).borderBottomColor))
    .toBe(tokens.blue);

  // 先把页面滚到索引条已吸顶的位置：此时点击跳转后索引条不移动，指针仍停在索引项上，hover 持续生效。
  await expect
    .poll(() =>
      page.evaluate(() =>
        getComputedStyle(document.querySelector(".md-pfx-index")!).top.endsWith("px"),
      ),
    )
    .toBe(true);
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));

  // 跳到第 3 个大洲：焦点交给组头、索引项与组头亮起、URL 不写 hash、组头落在吸顶索引条下方。
  const row3 = page.locator(".md-pfx-index-row").nth(2);
  const target3 = page.locator("#pfx-region-03");
  await row3.click();
  await expect(target3).toHaveAttribute("data-on", "1");
  await expect(row3).toHaveAttribute("data-on", "1");
  await expect(row3).toHaveAttribute("aria-current", "location");
  await expect(target3).toBeFocused();
  // 点击后指针仍停在索引项上：高亮态必须保持 accent，不能被 hover 的蓝色盖掉。
  await expect
    .poll(() => row3.evaluate((el) => getComputedStyle(el).borderBottomColor))
    .toBe(tokens.accent);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const bar = document.querySelector(".md-pfx-index")!;
        const target = document.querySelector("#pfx-region-03")!;
        return Math.round(
          target.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
        );
      }),
    )
    .toBeGreaterThanOrEqual(8);
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.querySelector("#pfx-region-03")!).backgroundColor),
    )
    .not.toBe("rgba(0, 0, 0, 0)");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          getComputedStyle(document.querySelector("#pfx-region-03 .md-pfx-region-head")!).boxShadow,
      ),
    )
    .toContain("inset");
  expect(page.url()).toBe(urlBefore);
  expect(page.url()).not.toContain("#");

  // 2s 后组头 / 索引项标记与 aria-current 自动清除，底色与高亮轨淡出。
  await expect(target3).not.toHaveAttribute("data-on", "1");
  await expect(row3).not.toHaveAttribute("data-on", "1");
  await expect(row3).not.toHaveAttribute("aria-current", "location");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          getComputedStyle(document.querySelector("#pfx-region-03 .md-pfx-region-head")!).boxShadow,
      ),
    )
    .toBe("none");
  await expect
    .poll(() =>
      page.evaluate(() => getComputedStyle(document.querySelector("#pfx-region-03")!).backgroundColor),
    )
    .toBe("rgba(0, 0, 0, 0)");

  // 快速连点两组：旧标记不残留，只有最后一次高亮。
  await page.locator(".md-pfx-index-row").nth(1).click();
  await page.locator(".md-pfx-index-row").nth(4).click();
  await expect
    .poll(() =>
      page.evaluate(() => ({
        on: [...document.querySelectorAll(".md-pfx-region[data-on]")].map((el) => el.id),
        current: [...document.querySelectorAll(".md-pfx-index-row[aria-current]")].map((el) =>
          el.getAttribute("aria-controls"),
        ),
      })),
    )
    .toEqual({ on: ["pfx-region-05"], current: ["pfx-region-05"] });

  // 键盘 Enter 同样触发跳转（原生锚点语义）。
  await page.locator(".md-pfx-index-row").nth(0).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#pfx-region-01")).toBeFocused();
  await expect(page.locator(".md-pfx-index-row").nth(0)).toHaveAttribute(
    "aria-current",
    "location",
  );

  // 修饰键点击保留浏览器原生行为，只拦截普通左键。
  const defaults = await page.evaluate(() => {
    const link = document.querySelectorAll(".md-pfx-index-row")[0] as HTMLElement;
    const fire = (init: MouseEventInit) => {
      let prevented: boolean | null = null;
      const stop = (e: MouseEvent) => {
        prevented = e.defaultPrevented;
        e.preventDefault();
      };
      window.addEventListener("click", stop);
      link.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }),
      );
      window.removeEventListener("click", stop);
      return prevented;
    };
    return {
      plain: fire({}),
      ctrl: fire({ ctrlKey: true }),
      meta: fire({ metaKey: true }),
      shift: fire({ shiftKey: true }),
      alt: fire({ altKey: true }),
    };
  });
  expect(defaults).toEqual({ plain: true, ctrl: false, meta: false, shift: false, alt: false });

  // 索引的「分区测验」跳到测验面板：焦点交给面板、不产生索引高亮。
  await page.locator(".md-pfx-index-jump").click();
  await expect(page.locator("#pfx-drill")).toBeFocused();
  await expect(page.locator(".md-pfx-index-row[aria-current]")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const target = document.querySelector("#pfx-drill")!;
        const bar = document.querySelector(".md-pfx-index")!;
        return Math.round(
          target.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
        );
      }),
    )
    .toBeGreaterThanOrEqual(8);
  expect(page.url()).toBe(urlBefore);
});

test("现代风呼号前缀：分区测验答错 / 答对三态、计数与下一题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-drill");
  await waitSettled(page);

  const first = await currentZone(page);
  const options = page.locator(".md-pfx-option");
  const texts = await options.locator(".md-pfx-option-text").allTextContents();
  expect(texts).toHaveLength(4);
  expect(texts).toContain(first.answer);
  expect(new Set(texts).size).toBe(4);
  const answerIndex = texts.indexOf(first.answer);
  const wrongIndex = answerIndex === 0 ? 1 : 0;

  // 答错：所选项红 +「你的选择」，正确项绿 +「正确答案」，其余 muted；判定带给完整映射。
  const feedback = page.locator(".md-pfx-drill .md-judge-band");
  const nextBtn = feedback.getByRole("button", { name: "下一题" });
  const scores = page.locator(".md-pfx-zone .md-judge-score");
  await options.nth(wrongIndex).click();
  await expect(feedback).toHaveAttribute("data-tone", "wrong");
  await expect(feedback.locator(".md-judge-verdict")).toHaveText("回答错误");
  await expect(feedback.locator('[data-icon="wrong"] svg')).toBeVisible();
  await expect(feedback.locator('[data-icon="right"] svg')).toBeHidden();
  await expect(feedback.locator(".md-judge-answer")).toHaveText(
    `正确答案：${first.padded} 区 → ${first.answer}`,
  );
  await expect(nextBtn).toHaveClass(/md-btn-accent/);
  // 答后选项禁用重建，焦点自动移到「下一题」，键盘用户可按 Enter 继续。
  await expect(nextBtn).toBeFocused();
  const wrongStates = await options.evaluateAll((els) =>
    els.map((el) => ({
      cls: el.className,
      disabled: (el as HTMLButtonElement).disabled,
      opacity: getComputedStyle(el).opacity,
      text: el.textContent?.trim() ?? "",
    })),
  );
  for (const option of wrongStates) {
    expect(option.disabled).toBe(true);
    expect(option.opacity).toBe("1");
  }
  expect(wrongStates[answerIndex].cls).toContain("md-pfx-option--right");
  expect(wrongStates[answerIndex].text).toContain("正确答案");
  expect(wrongStates[wrongIndex].cls).toContain("md-pfx-option--wrong");
  expect(wrongStates[wrongIndex].text).toContain("你的选择");
  for (let i = 0; i < 4; i += 1) {
    if (i !== answerIndex && i !== wrongIndex) {
      expect(wrongStates[i].cls).toContain("md-pfx-option--muted");
    }
  }
  await expect(scores.nth(0)).toHaveAttribute("data-zero", "1");
  await expect(scores.nth(1)).not.toHaveAttribute("data-zero");
  await expect(scores.locator("b")).toHaveText(["0", "1"]);
  const scoreDots = await scores
    .locator("i")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
  expect(scoreDots[1]).not.toBe(scoreDots[0]);

  // 下一题：键盘 Enter 触发（焦点已在「下一题」上）；状态清空、计数保留、焦点回到读数瓦片。
  await page.keyboard.press("Enter");
  await expect(feedback).toHaveAttribute("data-tone", "idle");
  await expect(feedback.locator(".md-judge-verdict")).toHaveText("—");
  await expect(feedback.locator(".md-judge-answer")).toHaveText("");
  await expect(nextBtn).toHaveClass(/md-btn-ghost/);
  await expect(page.locator(".md-pfx-option")).toHaveCount(4);
  for (const option of await page.locator(".md-pfx-option").all()) {
    await expect(option).toBeEnabled();
  }
  expect(
    await page.locator(".md-pfx-option").evaluateAll((els) =>
      els.map((el) => el.className),
    ),
  ).toEqual(["md-btn md-btn-line md-pfx-option", "md-btn md-btn-line md-pfx-option", "md-btn md-btn-line md-pfx-option", "md-btn md-btn-line md-pfx-option"]);
  await expect(scores.locator("b")).toHaveText(["0", "1"]);
  await expect(page.locator(".md-pfx-zone")).toBeFocused();

  // 答对（键盘操作）：所选项绿 +「你的选择 · 正确」，判定带仍给完整映射，正确计数 +1。
  const second = await currentZone(page);
  const optionTexts = await page.locator(".md-pfx-option-text").allTextContents();
  const rightIndex = optionTexts.indexOf(second.answer);
  expect(rightIndex).toBeGreaterThanOrEqual(0);
  await page.locator(".md-pfx-option").nth(rightIndex).focus();
  await page.keyboard.press("Enter");
  await expect(feedback).toHaveAttribute("data-tone", "right");
  await expect(feedback.locator(".md-judge-verdict")).toHaveText("回答正确");
  await expect(feedback.locator('[data-icon="right"] svg')).toBeVisible();
  await expect(feedback.locator('[data-icon="wrong"] svg')).toBeHidden();
  await expect(feedback.locator(".md-judge-answer")).toHaveText(`${second.padded} 区 → ${second.answer}`);
  await expect(nextBtn).toBeFocused();
  const rightState = await page
    .locator(".md-pfx-option")
    .evaluateAll((els) => els.map((el) => ({ cls: el.className, text: el.textContent?.trim() ?? "" })));
  expect(rightState[rightIndex].cls).toContain("md-pfx-option--right");
  expect(rightState[rightIndex].text).toContain("你的选择 · 正确");
  for (let i = 0; i < 4; i += 1) {
    if (i !== rightIndex) {
      expect(rightState[i].cls).toContain("md-pfx-option--muted");
      expect(rightState[i].text).not.toContain("正确答案");
    }
  }
  await expect(scores.first()).not.toHaveAttribute("data-zero");
  await expect(scores.nth(1)).not.toHaveAttribute("data-zero");
  await expect(scores.locator("b")).toHaveText(["1", "1"]);
  await expect(nextBtn).toHaveClass(/md-btn-accent/);

  // 刷新清零：计数留在内存，不落盘。
  await page.reload();
  await page.waitForSelector(".md-pfx-drill");
  await expect(scores.locator("b")).toHaveText(["0", "0"]);
  await expect(scores.first()).toHaveAttribute("data-zero", "1");
});

test("现代风呼号前缀：三语 × 窄屏布局与吸顶索引不横向溢出", async ({ page }) => {
  const langs = [
    {
      code: "zh",
      title: "呼号前缀",
      count: "6 大洲 · 83 条前缀 · 10 个分区号",
      meta: "6 大洲 · 83 条 · ITU 分配",
      end: "登记册完 · 6 大洲 · 83 条",
    },
    {
      code: "en",
      title: "Callsign Prefixes",
      count: "6 continents · 83 prefixes · 10 zones",
      meta: "6 continents · 83 items · ITU allocation",
      end: "End of register · 6 continents · 83 items",
    },
    {
      code: "es",
      title: "Prefijos de indicativo",
      count: "6 continentes · 83 prefijos · 10 zonas",
      meta: "6 continentes · 83 entradas · Asignación de la UIT",
      end: "Fin del registro · 6 continentes · 83 entradas",
    },
  ];

  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-drill");

  for (const { code, title, count, meta, end } of langs) {
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.reload();
    await page.waitForSelector(".md-pfx-drill");
    await expect(page.locator("main h1")).toHaveText(title);
    await expect(page.locator(".md-pfx-count")).toHaveText(count);
    await expect(page.locator(".md-pfx-register .md-panel-head-meta")).toHaveText(meta);
    await expect(page.locator(".md-pfx-end")).toHaveText(end);

    for (const width of [1440, 800, 640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel)!;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const list = q(".md-pfx-index-list");
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          rowCols: cs(".md-pfx-rows").gridTemplateColumns.split(" ").length,
          prefixCol: cs(".md-pfx-row").gridTemplateColumns.split(" ")[0],
          indexPos: cs(".md-pfx-index").position,
          indexOverflowX: cs(".md-pfx-index-list").overflowX,
          indexScrollable: list.scrollWidth > list.clientWidth,
          indexLabelDisplay: cs(".md-pfx-index-label").display,
          zoneNoSize: cs(".md-pfx-zone-no").fontSize,
          optionCols: cs(".md-pfx-options").gridTemplateColumns.split(" ").length,
          drillCols: cs(".md-pfx-drill-body").gridTemplateColumns.split(" ").length,
        };
      });

      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(1);
      expect(layout.indexPos, `${code} @ ${width}`).toBe("sticky");
      expect(layout.indexOverflowX, `${code} @ ${width}`).toBe("auto");
      if (width >= 1024) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(3);
        expect(layout.prefixCol, `${code} @ ${width}`).toBe("136px");
        expect(layout.zoneNoSize, `${code} @ ${width}`).toBe("64px");
        expect(layout.optionCols, `${code} @ ${width}`).toBe(2);
        expect(layout.drillCols, `${code} @ ${width}`).toBe(2);
        expect(layout.indexLabelDisplay, `${code} @ ${width}`).toBe("block");
      } else if (width >= 720) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(2);
        expect(layout.prefixCol, `${code} @ ${width}`).toBe("136px");
        expect(layout.zoneNoSize, `${code} @ ${width}`).toBe("64px");
        expect(layout.optionCols, `${code} @ ${width}`).toBe(2);
        expect(layout.drillCols, `${code} @ ${width}`).toBe(2);
      } else {
        expect(layout.titleSize, `${code} @ ${width}`).toBe(width < 480 ? "20px" : "26px");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(1);
        expect(layout.prefixCol, `${code} @ ${width}`).toBe(width < 480 ? "112px" : "118px");
        expect(layout.zoneNoSize, `${code} @ ${width}`).toBe("48px");
        expect(layout.optionCols, `${code} @ ${width}`).toBe(1);
        expect(layout.drillCols, `${code} @ ${width}`).toBe(1);
      }
      if (width < 480) {
        expect(layout.indexLabelDisplay, `${code} @ ${width}`).toBe("none");
      }
      if (width <= 390) {
        expect(layout.indexScrollable, `${code} @ ${width}`).toBe(true);
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
  }
});

test("现代风呼号前缀：深浅色静置与作答后零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-drill");
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-pfx-drill");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const idle = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const idleSummary = idle.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(idleSummary, `${theme} idle`).toBe("");

    await page.locator(".md-pfx-option").first().click();
    await expect(page.locator(".md-pfx-drill .md-judge-band")).toHaveAttribute("data-tone", /right|wrong/);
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

test("像素风呼号前缀：保留旧卡片版式与分区小测", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await expect(page.locator("main h1")).toHaveText("呼号前缀");
  await expect(page.locator(".md-pfx-page")).toHaveCount(0);
  await expect(page.locator(".md-pfx-drill")).toHaveCount(0);
  await expect(page.locator('main a[href="/callsign"]').first()).toBeVisible();
  await expect(page.locator('[data-slot="quiz-option"]')).toHaveCount(4);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("亚洲");
  expect(mainText).toContain("分区测验");
});
