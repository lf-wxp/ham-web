//! 仪器面板脚注：四块面板共用同一段 `md-lor-panel-foot` 排版。

use leptos::prelude::*;

use crate::kit_modern::ModernPanelFoot;

/// 四块面板（含走 `ModernTipsPanel` 的要点）共用的脚注类名，只此一处定义。
pub(super) const PANEL_FOOT_CLASS: &str = "md-lor-panel-foot";

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <ModernPanelFoot class=PANEL_FOOT_CLASS>{children()}</ModernPanelFoot> }
}
