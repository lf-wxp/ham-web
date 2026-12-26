import type { Locator } from "@playwright/test";
import { expect } from "./fixtures";

/** 表名常驻；宽表和限高长表都只在实际溢出时提供键盘停靠点。 */
export async function expectScrollRegion(wrapper: Locator, label?: string) {
  await expect(wrapper).toBeVisible();
  const overflow = await wrapper.evaluate((el) =>
    el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
  );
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

/** 只有纵向溢出时也能从表前的筛选控件进入，用键盘实际滚动。 */
export async function expectVerticalScroll(wrapper: Locator, before: Locator, label: string) {
  expect(await wrapper.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await wrapper.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(await expectScrollRegion(wrapper, label)).toBe(true);
  await before.press("Tab");
  await expect(wrapper).toBeFocused();
  const top = await wrapper.evaluate(el => el.scrollTop);
  await wrapper.press("ArrowDown");
  await expect.poll(() => wrapper.evaluate(el => el.scrollTop)).toBeGreaterThan(top);
}
