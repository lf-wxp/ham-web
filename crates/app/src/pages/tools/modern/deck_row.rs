//! 目录里的一行工位：编号 + 名称 + 档位码；选中态走 `aria-current="true"`。

use leptos::prelude::*;

use super::super::tools_page::ToolTier;

#[component]
pub(super) fn DeckRow(
  id: &'static str,
  /// 页面分组顺序里的 1 基编号。
  index: usize,
  title_key: &'static str,
  tier: ToolTier,
  active: Signal<&'static str>,
  visible: Signal<bool>,
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  view! {
    <button
      type="button"
      class="md-tools-item"
      hidden=move || !visible.get()
      aria-current=move || (active.get() == id).then_some("true")
      on:click=move |_| on_pick.run(id)
    >
      <span class="md-tools-item-no" aria-hidden="true">{format!("{index:02}")}</span>
      <span class="md-tools-item-name">
        {move || crate::data::core_text_tracked(title_key)}
      </span>
      <span class="md-tools-item-tier">{tier.code()}</span>
    </button>
  }
}
