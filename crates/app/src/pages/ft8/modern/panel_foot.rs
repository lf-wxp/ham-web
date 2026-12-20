//! 仪器面板脚注：主时基 / QSO 序列台 / 双模式盘 / 频段尺 / 开台四检共用 `md-ft8-panel-foot`。

use leptos::prelude::*;

use crate::kit_modern::ModernPanelFoot;

/// 本页带脚注的面板共用的脚注类名，只此一处定义。
pub(super) const PANEL_FOOT_CLASS: &str = "md-ft8-panel-foot";

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <ModernPanelFoot class=PANEL_FOOT_CLASS>{children()}</ModernPanelFoot> }
}
