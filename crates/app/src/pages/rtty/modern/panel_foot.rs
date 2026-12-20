//! 仪器面板脚注：模式带 / 波段梯 / 操作纸条三块共用 `md-rt-panel-foot` 排版。

use leptos::prelude::*;

use crate::kit_modern::ModernPanelFoot;

/// 本页三块带脚注的面板共用的脚注类名，只此一处定义。
pub(super) const PANEL_FOOT_CLASS: &str = "md-rt-panel-foot";

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <ModernPanelFoot class=PANEL_FOOT_CLASS>{children()}</ModernPanelFoot> }
}
