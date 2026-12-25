//! 仪器面板的读图提示。由上方内容决定如何衔接，左右与底边始终跟随面板正文。

use leptos::prelude::*;

#[derive(Clone, Copy, Default)]
pub enum PanelFootStyle {
  /// 上一块已经留出间距。
  #[default]
  Plain,
  /// 紧接图表或卡片，需要留出段间距。
  Spaced,
  /// 全宽列表结束，另起一行并加分隔线。
  Divided,
}

#[component]
pub fn ModernPanelFoot(
  #[prop(optional)] style: PanelFootStyle,
  children: Children,
) -> impl IntoView {
  let join = match style {
    PanelFootStyle::Plain => None,
    PanelFootStyle::Spaced => Some("spaced"),
    PanelFootStyle::Divided => Some("divided"),
  };
  view! { <p class="md-panel-foot" data-join=join>{children()}</p> }
}
