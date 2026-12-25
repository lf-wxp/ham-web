//! [`ScrollRegion`]：表格、语义矩阵和热图共用的横向滚动容器。

use leptos::prelude::*;

use crate::ui::TextValue;

use super::scroll_overflow::use_scroll_overflow;

/// [`Table`](super::Table) 已包含这一层；自管版式的矩阵直接用本组件。
///
/// 容器溢出时自动加 `tabindex="0"` 与 `role="region"`，
/// 不溢出时不进 Tab 序（WCAG 2.1.1）。`aria_label` 只在溢出（有区域语义）时才挂到容器上 ——
/// `aria-label` 挂在无 role 的 `div` 上会被 axe 报 `aria-prohibited-attr`。
/// 滚动本身的样式（`overflow-x` 等）由调用方用 `class` 给，例如现代风的 `md-table-scroll`。
///
/// **第一个子元素必须就是表格或矩阵**：溢出检测除了容器还观察它的第一个子元素 ——
/// 只看容器的话，列宽变化（文案折行、`min-width` 生效）不会触发回调。表格外再包一层 `div`，
/// 这里观察到的就是那层 `div`，同样的变化会漏报。
#[component]
pub fn ScrollRegion(
  #[prop(optional, into)] aria_label: TextValue,
  #[prop(optional, into)] class: String,
  /// 限高表格即使没有横向溢出也可能需要键盘纵向滚动，保留 `Table` 的显式覆盖。
  #[prop(optional_no_strip)]
  tabindex: Option<&'static str>,
  #[prop(optional_no_strip)] role: Option<&'static str>,
  children: Children,
) -> impl IntoView {
  let aria_label = (!aria_label.is_empty()).then_some(aria_label);
  let container = NodeRef::<leptos::html::Div>::new();
  let scrollable = use_scroll_overflow(container);
  let region_role = move || role.or_else(|| scrollable.get().then_some("region"));
  view! {
    <div
      node_ref=container
      class=class
      tabindex=move || tabindex.or_else(|| scrollable.get().then_some("0"))
      role=region_role
      aria-label=move || region_role().and_then(|_| aria_label.as_ref().map(TextValue::get))
    >
      {children()}
    </div>
  }
}
