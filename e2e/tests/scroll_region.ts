import type { Locator } from "@playwright/test";
import { expect } from "./fixtures";

/** 表名和区域名有不同的生命周期：外层只有真的能横向滚动时才是键盘停靠点。 */
export async function expectScrollRegion(wrapper: Locator, label?: string) {
  await expect(wrapper).toBeVisible();
  const overflow = await wrapper.evaluate((el) => el.scrollWidth > el.clientWidth);
  if (overflow) {
    await expect(wrapper).toHaveAttribute("role", "region");
    await expect(wrapper).toHaveAttribute("tabindex", "0");
    await expect(wrapper).toHaveAccessibleName(label ?? /\S/);
  } else {
    await expect(wrapper).not.toHaveAttribute("tabindex");
    await expect(wrapper).not.toHaveAttribute("role");
    await expect(wrapper).not.toHaveAttribute("aria-label");
  }
  return overflow;
}
