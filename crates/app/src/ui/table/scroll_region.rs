//! [`ScrollRegion`]：表格、语义矩阵和热图共用的滚动容器。

use leptos::prelude::*;

use crate::ui::TextValue;

use super::scroll_overflow::use_scroll_overflow;

/// [`Table`](super::Table) 已包含这一层；自管版式的矩阵直接用本组件。
///
/// 容器溢出时自动加 `tabindex="0"` 与 `role="region"`，
/// 不溢出时不进 Tab 序（WCAG 2.1.1）。`aria_label` 必填，只有容器带角色时才渲染：
/// 无角色的 `div` 不能挂 `aria-label`；显式的 `list` 则始终保留列表名和列表语义。
/// 滚动本身的样式（`overflow-x` 等）由调用方用 `class` 给，例如现代风的 `md-table-scroll`。
///
/// **表格、矩阵或横排列表项须为直接子元素**：溢出检测除了容器还观察它的直接子元素 ——
/// 只看容器的话，列宽变化（文案折行、`min-width` 生效）不会触发回调。表格外再包一层 `div`，
/// 这里观察到的就是那层 `div`，同样的变化会漏报。
#[component]
pub fn ScrollRegion(
  #[prop(into)] aria_label: TextValue,
  #[prop(optional, into)] class: String,
  #[prop(optional_no_strip)] role: Option<&'static str>,
  children: Children,
) -> impl IntoView {
  let container = NodeRef::<leptos::html::Div>::new();
  let scrollable = use_scroll_overflow(container);
  let region_role = move || role.or_else(|| scrollable.get().then_some("region"));
  // 动态标题可能暂时为空。此时仍允许键盘滚动，但不能向读屏器暴露无名地标。
  let label = Memo::new(move |_| {
    region_role()?;
    let name = aria_label.get();
    (!name.trim().is_empty()).then_some(name)
  });
  view! {
    <div
      node_ref=container
      class=class
      tabindex=move || scrollable.get().then_some("0")
      role=move || region_role().filter(|r| *r != "region" || label.with(Option::is_some))
      aria-label=move || label.get()
    >
      {children()}
    </div>
  }
}
