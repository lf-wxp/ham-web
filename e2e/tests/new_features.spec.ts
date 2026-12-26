import { correctLetters, expect, option, test, wrongLetter } from "./fixtures";

test("呼号抄收：模式可用方向键切换，回到摩尔斯后保留速度和输入", async ({ page }) => {
  await page.goto("/callsign-copy");
  const modes = page.getByRole("radiogroup", { name: "模式", exact: true });
  const spelling = modes.getByRole("radio", { name: "字母解释法" });
  const cw = modes.getByRole("radio", { name: "摩尔斯电码" });
  const speed = page.getByRole("spinbutton", { name: "摩尔斯速度 WPM" });
  const input = page.getByRole("textbox", { name: "呼号输入" });
  await expect(modes.getByRole("radio")).toHaveCount(2);
  await expect(spelling).toBeChecked();
  await expect(cw).not.toBeChecked();
  await expect(page.getByRole("button", { name: "播放拼读" })).toBeVisible();
  await input.fill("BG1");
  await spelling.press("ArrowRight");
  await expect(cw).toBeFocused();
  await expect(cw).toBeChecked();
  await expect(spelling).not.toBeChecked();
  await expect(page.getByRole("button", { name: "播放摩尔斯" })).toBeVisible();
  await expect(speed).toHaveValue("15");
  await speed.fill("24");
  await cw.press("ArrowLeft");
  await expect(spelling).toBeFocused();
  await expect(spelling).toBeChecked();
  await expect(speed).toHaveCount(0);
  await cw.click();
  await expect(speed).toHaveValue("24");
  await expect(input).toHaveValue("BG1");
});

test("呼号抄收：输入判定后进入下一题", async ({ page }) => {
  await page.goto("/callsign-copy");
  await expect(page.getByRole("heading", { level: 1, name: "呼号抄收训练" })).toBeVisible();

  // 输入明显错误的呼号，核对后应显示「答案是 …」
  await page.getByLabel("呼号输入").fill("XX");
  await page.getByRole("button", { name: "核对" }).click();
  await expect(page.getByText(/^答案是 /)).toBeVisible();

  // 进入下一题，回到未判定状态
  await page.getByRole("button", { name: "下一题" }).click();
  await expect(page.getByRole("button", { name: "核对" })).toBeVisible();
  await expect(page.getByText(/^答案是 /)).toHaveCount(0);
});

test("错题集：闪卡复习显示答案后自评", async ({ page }) => {
  // 先在练习里答错一题，让错题本有数据
  await page.goto("/practice");
  await expect(page.getByText(/第 1 \/ \d+ 题/)).toBeVisible();
  const correct = await correctLetters(page);
  await option(page, wrongLetter(correct)).click();
  await page.getByRole("button", { name: "下一题" }).first().click();
  await expect(page.getByText(/第 2 \/ \d+ 题/)).toBeVisible();

  await page.goto("/mistakes");
  await expect(page.getByRole("heading", { level: 1, name: "错题集" })).toBeVisible();

  // 进入闪卡复习，先显示答案，再自评「不会」
  await page.getByRole("button", { name: "闪卡复习" }).click();
  await expect(page.getByRole("button", { name: "显示答案" })).toBeVisible();
  // 揭晓前不能有解析，否则等于提前泄题
  await expect(page.getByRole("button", { name: "答案解析" })).toHaveCount(0);
  await page.getByRole("button", { name: "显示答案" }).click();
  await expect(page.getByRole("button", { name: "会 ✓", exact: true })).toBeVisible();
  // 揭晓后出现默认折叠的答案解析，点开后展开
  const explain = page.getByRole("button", { name: "答案解析" });
  await expect(explain).toHaveAttribute("aria-expanded", "false");
  await explain.click();
  await expect(explain).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "不会 ✗", exact: true }).click();
  // 只有一道错题，自评后回到列表
  await expect(page.getByRole("heading", { level: 1, name: "错题集" })).toBeVisible();
});

test("学习周报：空数据下正常渲染关键卡片", async ({ page }) => {
  await page.goto("/weekly");
  await expect(page.getByRole("heading", { level: 1, name: "学习周报" })).toBeVisible();
  // 两套皮肤都带 `data-kpi` 钩子与同样的标签，断言不依赖卡片结构。
  await expect(page.locator('[data-kpi="answered"]')).toBeVisible();
  await expect(page.getByText("连续打卡", { exact: true })).toBeVisible();
  await expect(page.getByText("近 14 天作答趋势")).toBeVisible();
});

test("学习周报（现代风）：零数据下薄弱 / 模拟考 / 分享面板仍常驻", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.goto("/weekly");
  await expect(page.getByRole("heading", { level: 1, name: "学习周报" })).toBeVisible();
  // 条件渲染改成常驻面板：数据不足 / 没考过时给空态，不整块消失。
  await expect(page.getByRole("heading", { level: 3, name: "最薄弱分类" })).toBeVisible();
  await expect(page.getByText("暂无足够作答")).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "最近模拟考" })).toBeVisible();
  await expect(page.getByText("还没有常规模拟考记录")).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "分享周报" })).toBeVisible();
});

test("错题集：考点为可点击链接并显示正确率", async ({ page }) => {
  // 练习答错一题，让错题本有数据
  await page.goto("/practice");
  await expect(page.getByText(/第 1 \/ \d+ 题/)).toBeVisible();
  const correct = await correctLetters(page);
  await option(page, wrongLetter(correct)).click();
  await page.getByRole("button", { name: "下一题" }).first().click();
  await expect(page.getByText(/第 2 \/ \d+ 题/)).toBeVisible();

  await page.goto("/mistakes");
  await expect(page.getByRole("heading", { level: 1, name: "错题集" })).toBeVisible();

  // 「考点：」所在的容器内应有指向专题页的链接，并附带正确率
  const topicSpan = page.locator("main").getByText("考点：").first();
  const link = topicSpan.locator("a").first();
  await expect(link).toBeVisible();
  expect(await link.getAttribute("href")).toMatch(/^\//);
  await expect(topicSpan.getByText(/正确率 \d+%/)).toBeVisible();
});

test("CW 单词抄收：输入判定后进入下一题", async ({ page }) => {
  await page.goto("/morse");
  const section = page.getByRole("heading", { name: /单词抄收/ }).locator("..");

  // 输入明显错误的单词，核对后应显示「答案是 …」
  await section.getByLabel("抄收输入").fill("ZZZ");
  await section.getByRole("button", { name: "核对" }).click();
  await expect(section.getByText(/^答案是 /)).toBeVisible();

  // 进入下一题，回到未判定状态
  await section.getByRole("button", { name: "下一题" }).click();
  await expect(section.getByRole("button", { name: "核对" })).toBeVisible();
});

test("元件识别：根据符号选元件名", async ({ page }) => {
  await page.goto("/electronics");
  const section = page.getByRole("heading", { name: /元件识别/ }).locator("..");

  // 点一个选项，应显示「正确！」或「正确答案：…」
  await section
    .locator("button")
    .filter({ hasText: /电阻|电容|电感|二极管|三极管|场效应管|变压器|晶振|保险丝/ })
    .first()
    .click();
  await expect(section.getByText(/^正确！|^正确答案：/)).toBeVisible();

  await section.getByRole("button", { name: "下一题" }).click();
  await expect(section.getByText(/^正确！|^正确答案：/)).toHaveCount(0);
});

test("Q 简语反向测验：给含义选简语", async ({ page }) => {
  await page.goto("/q-code");
  const section = page.getByRole("heading", { name: /Q 简语反向测验/ }).locator("..");

  // 点一个 Q 简语选项，应显示「正确！」或「正确答案：…」
  await section.locator("button").filter({ hasText: /^Q[A-Z]{2}$/ }).first().click();
  await expect(section.getByText(/^正确！|^正确答案：/)).toBeVisible();
});
