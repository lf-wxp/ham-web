//! 仪器面板脚注：扫描解剖 / 模式尺 / 波段梯 / 接收条四块共用 `md-sv-panel-foot` 排版。

use leptos::prelude::*;

use crate::kit_modern::ModernPanelFoot;

/// 本页四块带脚注的面板共用的脚注类名，只此一处定义。
pub(super) const PANEL_FOOT_CLASS: &str = "md-sv-panel-foot";

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <ModernPanelFoot class=PANEL_FOOT_CLASS>{children()}</ModernPanelFoot> }
}
