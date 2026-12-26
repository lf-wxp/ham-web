//! 仪器面板的读图提示。脚注自带顶部间距，左右与底边始终跟随面板正文；
//! 上方内容块不再额外留底距（见 `12-instrument.css` 的面板脚注衔接规则）。

use leptos::prelude::*;

#[derive(Clone, Copy, Default)]
pub enum PanelFootStyle {
  /// 默认：脚注自带 8px 顶距（`--md-space-2`），不依赖上方内容留白。
  #[default]
  Plain,
  /// 与上方内容加一条分隔线：线上方 8px、线下方 8px。
  Divided,
}

#[component]
pub fn ModernPanelFoot(
  #[prop(optional)] style: PanelFootStyle,
  children: Children,
) -> impl IntoView {
  let join = match style {
    PanelFootStyle::Plain => None,
    PanelFootStyle::Divided => Some("divided"),
  };
  view! { <p class="md-panel-foot" data-join=join>{children()}</p> }
}
