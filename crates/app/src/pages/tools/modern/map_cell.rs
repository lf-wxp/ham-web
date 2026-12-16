//! 工位全图里的一格：编号 + 名称（最多两行）+ 档位码；选中态走 `aria-current`。

use leptos::prelude::*;

use super::super::tools_page::ToolTier;

#[component]
pub(super) fn MapCell(
  id: &'static str,
  index: usize,
  title_key: &'static str,
  tier: ToolTier,
  active: Signal<&'static str>,
  visible: Signal<bool>,
  on_pick: Callback<&'static str>,
) -> impl IntoView {
  let title = move || crate::data::core_text_tracked(title_key);
  view! {
    <button
      type="button"
      class="md-tools-cell"
      hidden=move || !visible.get()
      title=title
      aria-current=move || (active.get() == id).then_some("true")
      on:click=move |_| on_pick.run(id)
    >
      <span class="md-tools-cell-no" aria-hidden="true">{format!("{index:02}")}</span>
      <span class="md-tools-cell-name">{move || crate::data::core_text_tracked(title_key)}</span>
      <span class="md-tools-cell-tier">{tier.code()}</span>
    </button>
  }
}
