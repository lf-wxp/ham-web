//! 仪器面板脚注：七块面板共用同一段 `md-dcm-panel-foot` 排版。

use leptos::prelude::*;

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <p class="md-dcm-panel-foot">{children()}</p> }
}
