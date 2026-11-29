import { expect, test } from "./fixtures";

test("DXCC 地图：点击实体展开详情并可关闭", async ({ page }) => {
  await page.goto("/dxcc-map");
  const region = page.locator("polygon[data-key]").first();
  await expect(region).toBeAttached();
  await region.dispatchEvent("click");

  await expect(page.getByRole("heading", { level: 2, name: "实体详情" })).toBeVisible();
  await expect(page.getByText("DXCC 编号")).toBeVisible();
  await expect(page.getByText("已通联波段")).toBeVisible();
  await expect(page.getByRole("button", { name: "在日志中查看" })).toBeVisible();

  await page.getByRole("button", { name: "关闭" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "实体详情" })).toBeHidden();
});
