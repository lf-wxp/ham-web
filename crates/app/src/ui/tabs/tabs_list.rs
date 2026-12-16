//! [`TabsList`]：标签栏（`role="tablist"`）。

use leptos::prelude::*;

use crate::cn::cn;

use super::super::control::TextValue;

/// 标签栏：把若干 [`TabsTrigger`](super::TabsTrigger) 包成一组。
///
/// 必须放在 [`Tabs`](super::Tabs) 的 `children` 里就地构建。
#[component]
pub fn TabsList(
  /// 整组的无障碍名称。一个页面上只有一组 tab 时可省，多组时必须给。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  /// 覆盖默认外观（默认 `pxl-tablist`：底部墨线 + 折行）。
  #[prop(optional, into)]
  class: String,
  /// 现代风的分段控件外观（外框 + 两段等宽，选中段为表面底）。
  /// 仍是 `TabsList` 的 `role="tablist"` 语义；像素风忽略此参数。
  #[prop(optional)]
  segmented: bool,
  children: Children,
) -> impl IntoView {
  view! {
    <div
      role="tablist"
      data-slot="tabs-list"
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      class=if crate::kit::is_modern_at_mount() {
        let base = if segmented {
          "md-tablist md-seg-tabs"
        } else {
          "md-tablist"
        };
        cn(&[base, &class])
      } else {
        cn(&["pxl-tablist", &class])
      }
    >
      {children()}
    </div>
  }
}
