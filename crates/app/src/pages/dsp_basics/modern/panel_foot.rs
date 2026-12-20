//! 仪器面板脚注：四块带脚注的面板共用同一段 `md-dsp-panel-foot` 排版。

use leptos::prelude::*;

use crate::kit_modern::ModernPanelFoot;

/// 四块带脚注的面板（公式 / 窗函数 / 滤波器 / 接收链）共用的脚注类名，只此一处定义。
/// 要点走 `ModernTipsPanel`，不带本页脚注。
pub(super) const PANEL_FOOT_CLASS: &str = "md-dsp-panel-foot";

#[component]
pub(super) fn PanelFoot(children: Children) -> impl IntoView {
  view! { <ModernPanelFoot class=PANEL_FOOT_CLASS>{children()}</ModernPanelFoot> }
}
