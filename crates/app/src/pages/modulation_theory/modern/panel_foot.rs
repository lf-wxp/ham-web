//! 仪器面板脚注：六块面板共用同一段 `md-mdt-panel-foot` 排版。

use leptos::prelude::*;

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <p class="md-mdt-panel-foot">{children()}</p> }
}
