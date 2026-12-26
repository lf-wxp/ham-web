//! 选型盘里的一个候选胶囊：实心点 = 可加载求解器模型，空心点 = 候选。
//!
//! 读屏只看名称；实心点另带一句 `sr-only` 说明，颜色不单独承载状态。

use ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ROWS};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PtPick(index: usize) -> impl IntoView {
  if PRACTICAL_ROWS.get(index).is_none() {
    return ().into_any();
  }
  let Some(&(name, _, _, template)) = PRACTICAL_ANTENNAS_TABLE.get(index) else {
    return ().into_any();
  };
  let ready = !template.is_empty();

  view! {
    <span class="md-pt-pick" data-ready=ready.then_some("1")>
      <i class="md-pt-pick-dot" aria-hidden="true"></i>
      {move || kt_tracked(name)}
      {ready.then(|| view! {
        <span class="sr-only">{move || format!(" {}", t("knowledge.pt-pick-ready"))}</span>
      })}
    </span>
  }
  .into_any()
}
