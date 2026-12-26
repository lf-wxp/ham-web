//! [`ChipTag`]：可关闭的标签（不属于单选组）。
//!
//! 与 [`Chip`](super::Chip) 的分工：Chip 是组里的互斥选项，必须放在 `ChipGroup` 里；
//! 这枚是「已经选中的筛选项 / 关键词」，右侧带一个删除按钮，语义上是独立的开关。
//! 删除按钮不能嵌在 Chip 的 `<button>` 里（HTML 不允许按钮套按钮），所以单独成组件，
//! 根元素是 `<span>`。
//!
//! 传了 `on_select` 时它还是**筛选胶囊**（设计板 `F.chip` 的 `close` 变体，收藏集的分组过滤）：
//! 文字区变成一枚 `aria-pressed` 按钮、右侧仍是独立的删除按钮。现代风整枚胶囊上色；
//! 像素风直接复用波段键，删除键不跟着按下。

use leptos::prelude::*;

use crate::icons::{Icon, IconKind};

use super::ChipToggle;
use crate::ui::control::TextValue;

/// 可关闭标签。
#[component]
pub fn ChipTag(
  /// 标签前的状态点（装饰，颜色随选中态）。
  #[prop(optional, into)]
  dot: Signal<bool>,
  /// 选中态：配合 `on_select` 使用（设计板 `.s9-chip[data-on]`）。
  #[prop(optional, into)]
  selected: Signal<bool>,
  /// 选择回调；传了文字区才是可点的筛选按钮。
  #[prop(optional)]
  on_select: Option<Callback<()>>,
  /// 右侧的计数徽章（如分组里的收藏题数）。
  #[prop(optional)]
  count: Option<Signal<usize>>,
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
  let class = match (modern, on_select.is_some()) {
    (true, _) => "md-chip md-chip-tag",
    (false, true) => "pxl-chip-filter",
    (false, false) => "pxl-chip pxl-chip-tag",
  };
  let count = count.map(|count| {
    view! {
      <span class=if modern { "md-chip-count" } else { "tabular-nums" }>{move || count.get()}</span>
    }
  });
  // 文字区：可选时是按钮（`aria-pressed`），否则是普通子节点。
  let body = match on_select {
    Some(cb) if !modern => view! {
      <ChipToggle active=selected on_change=Callback::new(move |_| cb.run(()))>
        <span class="pxl-chip-label">{children()}</span>
        {count}
      </ChipToggle>
    }
    .into_any(),
    Some(cb) => view! {
      <button
        type="button"
        class="md-chip-select"
        aria-pressed=move || selected.get().to_string()
        on:click=move |_| cb.run(())
      >
        {children()}
        {count}
      </button>
    }
    .into_any(),
    None => view! { {children()} {count} }.into_any(),
  };
  view! {
    <span
      class=class
      data-on=move || (modern && selected.get()).then_some("true")
    >
      {move || {
        (modern && dot.get())
          .then(|| view! { <span class="md-chip-dot" aria-hidden="true"></span> })
      }}
      {body}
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
