//! [`ChipTag`]：可关闭的标签（不属于单选组）。
//!
//! 与 [`Chip`](super::Chip) 的分工：Chip 是组里的互斥选项，必须放在 `ChipGroup` 里；
//! 这枚是「已经选中的筛选项 / 关键词」，右侧带一个删除按钮，语义上是独立的开关。
//! 删除按钮不能嵌在 Chip 的 `<button>` 里（HTML 不允许按钮套按钮），所以单独成组件，
//! 根元素是 `<span>`。

use leptos::prelude::*;

use crate::icons::{Icon, IconKind};

use crate::ui::control::TextValue;

/// 可关闭标签。
#[component]
pub fn ChipTag(
  /// 标签前的状态点（装饰，颜色随选中态）。
  #[prop(optional, into)]
  dot: Signal<bool>,
  /// 关闭回调；不传则不渲染关闭按钮。
  #[prop(optional, into)]
  on_remove: Option<Callback<()>>,
  /// 关闭按钮的无障碍名称（默认「移除」）。
  #[prop(optional, into)]
  remove_label: Option<TextValue>,
  children: Children,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let remove_label = remove_label.unwrap_or_else(|| TextValue::i18n("common.remove"));
  view! {
    <span class=if modern { "md-chip md-chip-tag" } else { "pxl-chip pxl-chip-tag" }>
      {move || {
        (modern && dot.get())
          .then(|| view! { <span class="md-chip-dot" aria-hidden="true"></span> })
      }}
      {children()}
      {on_remove
        .map(|cb| {
          let label = remove_label.clone();
          view! {
            <button
              type="button"
              class=if modern { "md-chip-x" } else { "pxl-chip-x" }
              aria-label=move || label.get()
              on:click=move |_| cb.run(())
            >
              <Icon
                kind=IconKind::X
                class=if modern { "md-chip-x-icon" } else { "size-4" }
              />
            </button>
          }
        })}
    </span>
  }
}
