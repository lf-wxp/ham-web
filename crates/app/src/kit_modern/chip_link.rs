//! 链接式胶囊：形态与 `ui::Chip` 一致，但语义是**跳转**而不是「在一组里选中」。
//!
//! 页内跳转（跳到某一组）与相关专题链接都用它：`<a>` 能中键新开、右键复制地址、
//! 读屏念「链接」；用 `ChipGroup` 冒充跳转会在跳转后留下一个假的选中态。
//! 样式只取 `.md-chip` 与 `.md-chip-count`，不另造一套胶囊。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 胶囊样式的链接。
#[component]
pub fn ModernChipLink(
  /// 目标地址（可带 `#锚点`）。
  #[prop(into)]
  href: TextValue,
  /// 右侧计数徽章（会变的命中数直接传信号）。
  #[prop(optional)]
  count: Option<Signal<usize>>,
  /// 无可见文字时的无障碍名称。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  /// 点击回调：页内跳转在这里 `prevent_default()`，按吸顶层的实际下沿滚动。
  #[prop(optional, into)]
  on_click: Option<Callback<web_sys::MouseEvent>>,
  children: Children,
) -> impl IntoView {
  view! {
    <a
      class="md-chip"
      href=move || href.get()
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      on:click=move |e| {
        if let Some(cb) = on_click {
          cb.run(e);
        }
      }
    >
      {children()}
      {count
        .map(|n| view! { <span class="md-chip-count">{move || n.get()}</span> })}
    </a>
  }
}
