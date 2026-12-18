import AxeBuilder from "@axe-core/playwright";
import { expect, settleFrames, test } from "./fixtures";

/**
 * 现代风考试日程（`/exam-schedule`，S9 排期查证台）。
 *
 * 像素风的既有契约在 `exam_schedule.spec.ts`（默认皮肤）；本文件显式切到现代风，
 * 覆盖口径带计数、渠道四列行、五项核对单、三张站内入口卡、口径边界与三语窄屏。
 * 页面只读 `ham_web_core::exam_schedule` 的静态清单，没有网络请求与本地状态。
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
});

test("现代风考试日程：查证台结构、真实清单与唯一主行动", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/exam-schedule");

  await expect(page.getByRole("heading", { level: 1, name: "考试日程" })).toBeVisible();
  await expect(page.locator(".md-exs")).toBeVisible();
  await expect(page.locator(".md-exs-tags .md-badge")).toHaveText(["静态说明", "本站不存日期"]);

  // 面板标题与 meta：计数由清单长度派生。
  await expect(page.locator(".md-exs-panel .md-panel-head-title")).toHaveText([
    "01 去哪里查",
    "02 看到公告后核对这几项",
    "03 查到日期之后",
    "口径与边界",
  ]);
  await expect(page.locator(".md-exs-panel .md-panel-head-meta")).toHaveText([
    "渠道 · 3 个 · 先全国后本省再考点",
    "核对项 · 5 项 · 按公告逐条对照",
    "站内入口 · 3 个 · 先排任务再设提醒最后摸底",
    "静态页 · 没有读数 · 没有筛选与详情",
  ]);

  // 口径带：免责声明原文 + 路线计数来自清单长度。
  await expect(page.locator(".md-exs-scope-text")).toContainText("本站不发布考试排期");
  await expect(page.locator(".md-exs-route-meta")).toHaveText(["3 个渠道", "5 项", "3 个入口"]);
  await expect(page.locator(".md-exs-route-name")).toHaveText(["查渠道", "核对公告", "接上站内"]);

  // 渠道：三条声道行，只有 CRAC 带外链，另两条写无统一网址。
  await expect(page.locator(".md-exs-ch")).toHaveCount(3);
  await expect(page.locator(".md-exs-ch-no")).toHaveText(["CH-01", "CH-02", "CH-03"]);
  await expect(page.locator(".md-exs-ch-name")).toHaveText([
    "CRAC 官网",
    "省级无线电管理机构",
    "考点与本地协会",
  ]);
  await expect(page.locator(".md-exs-ch-what .md-exs-k")).toHaveText(["能查到", "能查到", "能查到"]);
  await expect(page.locator(".md-exs-ch-what").nth(0)).toContainText(
    "题库更新说明、全国性的考试与操作证政策公告",
  );
  await expect(page.locator(".md-exs-ch-what").nth(1)).toContainText(
    "本省的考试批次、报名时间、考点与收费",
  );
  await expect(page.locator(".md-exs-ch-what").nth(2)).toContainText(
    "具体考场、时间调整、证件与入场要求",
  );
  await expect(page.locator(".md-exs-entry .md-exs-k")).toHaveText(["入口", "入口", "入口"]);
  await expect(page.locator(".md-exs-entry-text")).toHaveText([
    "网站的通知公告栏目（crac.org.cn）",
    "省工信厅 / 经信委官网的「无线电管理」或「通知公告」栏目；各省入口不同，按省份名加「操作技术能力验证」搜索",
    "报名时留下的通知渠道，以及本地业余无线电协会的公众号 / 群",
  ]);
  const crac = page.getByRole("link", { name: "打开官网" });
  await expect(crac).toHaveCount(1);
  await expect(crac).toHaveAttribute("href", "https://www.crac.org.cn/");
  await expect(crac).toHaveAttribute("target", "_blank");
  await expect(crac).toHaveAttribute("rel", "noopener noreferrer");
  await expect(crac).toHaveAttribute("title", "在新窗口打开 CRAC 官网");
  await expect(page.locator(".md-exs-ch-none")).toHaveText(["无统一网址", "无统一网址"]);
  await expect(page.locator(".md-exs-panel .md-note-row .md-exs-note")).toHaveText([
    "只有 CRAC 有统一官网；省级机构与考点各写各的入口，没有统一网址，入口一栏写成可以照做的句子。",
    "这 5 项决定「报了名能不能进考场」；公告里没写的，按报名渠道问清楚。",
  ]);

  // 核对单：五行，序号 01–05；列表名与说明逐字一致。
  await expect(page.locator(".md-exs-checks")).toHaveAttribute(
    "aria-label",
    "看到公告后核对的 5 项",
  );
  await expect(page.locator(".md-exs-check")).toHaveCount(5);
  await expect(page.locator(".md-exs-check-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(page.locator(".md-exs-check-title")).toHaveText([
    "公告对应的类别",
    "报名截止与材料",
    "考试方式与时长",
    "考点与场次",
    "成绩与证书",
  ]);
  await expect(page.locator(".md-exs-check-desc")).toHaveText([
    "公告写明是 A、B、C 哪一类：B 类要求持证满 6 个月，C 类要求载明 30MHz 以下频段的执照满 18 个月。",
    "截止时间、证件与照片要求、缴费方式；过期不补，材料不齐当天进不了考场。",
    "机考还是纸笔、题量与时长；与本站模拟考试不一致时以公告为准。",
    "具体地址、开场时间、要带的证件；异地考点要预留交通时间。",
    "出分时间与查询方式、证书领取或邮寄安排。",
  ]);

  // 站内入口：三张卡，只有「去备考计划」是实心主行动，三个链接都带箭头类。
  await expect(page.locator(".md-exs-step")).toHaveCount(3);
  await expect(page.locator('.md-exs-step[data-primary="1"]')).toHaveCount(1);
  await expect(page.locator(".md-exs-step .md-btn-accent")).toHaveCount(1);
  await expect(page.locator(".md-exs-step .md-btn-line")).toHaveCount(2);
  await expect(page.locator(".md-exs-step-title")).toHaveText([
    "填进备考计划",
    "加一条倒计时",
    "先做一套模拟考试",
  ]);
  await expect(page.locator(".md-exs-step-desc")).toHaveText([
    "设定考试日期与类别，按剩余题量与待复习错题给出每日任务，最后 7 天每天一套模拟考试。",
    "把考试日加进倒计时，到期用浏览器通知提醒。",
    "按真实配额抽题计时，交卷看评级与各分类正确率，判断还差多少。",
  ]);
  await expect(page.getByRole("link", { name: "去备考计划" })).toHaveAttribute(
    "href",
    "/study-calendar",
  );
  await expect(page.getByRole("link", { name: "去倒计时" })).toHaveAttribute("href", "/countdown");
  await expect(page.getByRole("link", { name: "去模拟考试" })).toHaveAttribute("href", "/exam");

  // 口径与边界 + 页脚来源。
  await expect(page.locator(".md-exs-rule")).toHaveCount(3);
  await expect(page.locator(".md-exs-rule-title")).toHaveText([
    "1 个外链 + 3 个站内跳转",
    "本页没有业务读数",
    "没有筛选、详情与写操作",
  ]);
  await expect(page.locator(".md-exs-rule .md-exs-note")).toHaveText([
    "只有 CRAC 有官网；站内入口分别去备考计划、倒计时与模拟考试。",
    "不画日期、倒计时或进度；路线条的 3 / 5 / 3 是结构计数，来自现有清单长度。",
    "三段都是静态文案，不分页、不搜索、不提供「我已报名」之类的状态。",
  ]);
  await expect(page.locator(".md-exs-rule").nth(1)).toContainText("3 / 5 / 3");
  await expect(page.locator(".md-exs-foot")).toContainText("ham_web_core::exam_schedule");
  await expect(page.locator(".md-exs-foot .md-badge")).toHaveText("STATIC");

  // 设计板专用内容不进产品页。
  await expect(page.locator("main")).not.toContainText("WHERE TO LOOK");
  await expect(page.locator("main")).not.toContainText("DATA CONTRACT");
  await expect(page.locator("main")).not.toContainText("learning.exam-schedule");

  // 桌面版式：页头 30px；三组编号在中文下也保持原型 11px；渠道四列、核对三列、下一步三列、口径带两栏。
  const layout = await page.evaluate(() => {
    const cols = (sel: string) =>
      getComputedStyle(document.querySelector(sel)!).gridTemplateColumns.split(" ").length;
    const fontSize = (sel: string) => getComputedStyle(document.querySelector(sel)!).fontSize;
    return {
      ch: cols(".md-exs-ch"),
      check: cols(".md-exs-check"),
      steps: cols(".md-exs-steps"),
      scope: cols(".md-exs-scope"),
      title: getComputedStyle(document.querySelector("h1")!).fontSize,
      chNo: fontSize(".md-exs-ch-no"),
      checkNo: fontSize(".md-exs-check-no"),
      stepNo: fontSize(".md-exs-step-no"),
    };
  });
  expect(layout).toEqual({
    ch: 4,
    check: 3,
    steps: 3,
    scope: 2,
    title: "30px",
    chNo: "11px",
    checkNo: "11px",
    stepNo: "11px",
  });

  // 入口真的能走：点「去倒计时」落到倒计时页。
  await page.getByRole("link", { name: "去倒计时" }).click();
  await expect(page).toHaveURL(/\/countdown$/);
  await expect(page.getByRole("heading", { level: 1, name: "倒计时与提醒" })).toBeVisible();
});

test("现代风考试日程：三语 × 窄屏断点折叠且不横向溢出", async ({ page }) => {
  const langs = [
    { code: "zh", route: ["3 个渠道", "5 项", "3 个入口"] },
    { code: "en", route: ["3 channels", "5 items", "3 links"] },
    { code: "es", route: ["3 canales", "5 elementos", "3 accesos"] },
  ];

  await page.goto("/exam-schedule");
  for (const { code, route } of langs) {
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/exam-schedule");

    const h1 = page.locator("main h1");
    await expect(h1).toBeVisible();
    await expect(page.locator(".md-exs-route-meta")).toHaveText(route);
    await expect(page.locator("main")).not.toContainText("learning.exam-schedule");

    // 720–899：渠道两列（编号 / 内容），口径带仍两栏、下一步仍三列。
    const at800 = await page.evaluate(() => {
      const cols = (sel: string) =>
        getComputedStyle(document.querySelector(sel)!).gridTemplateColumns.split(" ").length;
      return {
        ch: cols(".md-exs-ch"),
        check: cols(".md-exs-check"),
        steps: cols(".md-exs-steps"),
        scope: cols(".md-exs-scope"),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(at800).toEqual({ ch: 2, check: 2, steps: 3, scope: 2, overflow: 0 });

    for (const width of [640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.reload();
      await expect(h1).toBeVisible();

      const layout = await page.evaluate(() => {
        const cols = (sel: string) =>
          getComputedStyle(document.querySelector(sel)!).gridTemplateColumns.split(" ").length;
        const meta = document.querySelector(".md-panel-head-meta")!;
        return {
          ch: cols(".md-exs-ch"),
          check: cols(".md-exs-check"),
          steps: cols(".md-exs-steps"),
          scope: cols(".md-exs-scope"),
          metaRight: meta.getBoundingClientRect().right,
          viewport: window.innerWidth,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(0);
      expect(layout.ch).toBe(2);
      expect(layout.check).toBe(2);
      expect(layout.steps).toBe(1);
      expect(layout.scope).toBe(1);
      // 西语长 meta 折行，不把面板头撑出视口。
      expect(layout.metaRight).toBeLessThanOrEqual(layout.viewport);
    }
  }
});

test("现代风考试日程：深浅色静置态零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/exam-schedule");
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await expect(page.locator(".md-exs")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary, theme).toBe("");
  }
});
