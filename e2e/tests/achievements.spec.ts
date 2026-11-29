import { expect, test } from "./fixtures";

test("成就墙：22 项、CW 成就与未记录日期显示空态", async ({ page }) => {
  await page.goto("/achievements");
  await expect(page.getByRole("heading", { level: 1, name: "成就墙" })).toBeVisible();
  await expect(page.getByText("0 / 22")).toBeVisible();
  await expect(page.getByText("CW 抄收", { exact: true })).toBeVisible();
  await expect(page.getByText("首考合格", { exact: true })).toBeVisible();
});

test("成就墙：有 achievements-unlocked 时显示解锁日期", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("daily-checkin", JSON.stringify({ last_date: "20261128", streak: 7 }));
    localStorage.setItem("achievements-seen", JSON.stringify(["streak-7"]));
    localStorage.setItem(
      "achievements-unlocked",
      JSON.stringify({ "streak-7": 1730000000000 }),
    );
  });
  await page.goto("/achievements");
  await expect(page.getByText(/解锁于 \d{4}-\d{2}-\d{2}/)).toBeVisible();
});
