//! 02 轮询表的一行：序号 / 呼号 / 位置 / 洲 / 现在；当前行带 `aria-current="true"`。
//!
//! 行不是按钮：没有 `tabindex`、没有 hover、没有指针手势；当前状态同时由行动色左沿、
//! 序号与呼号变色、可见「现在」徽标和 `aria-current` 表达，不只靠颜色。

use ham_web_core::beacons::BEACONS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;
use crate::kit_modern::flag_attr;

#[component]
pub(super) fn BcRosterRow(index: usize, #[prop(into)] current: Signal<usize>) -> impl IntoView {
  let (call, loc, region) = BEACONS[index];
  let active = Signal::derive(move || current.get() == index);

  view! {
    <li
      class="md-bc-item"
      data-on=move || flag_attr(active.get())
      aria-current=move || active.get().then_some("true")
    >
      <span class="md-bc-item-no md-mono">{format_ordinal(index)}</span>
      <span class="md-bc-item-call md-mono">{call}</span>
      <span class="md-bc-item-loc">{translated(loc)}</span>
      <span class="md-bc-item-region">{translated(region)}</span>
      <span class="md-bc-item-now">{move || t("radio.now")}</span>
    </li>
  }
}
