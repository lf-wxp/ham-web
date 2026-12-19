//! 仪器面板脚注：现代风仪器页共用同一段 `md-<页面>-panel-foot` 排版。
//!
//! 样式仍由各页的 `panel-foot` 类名控制（共享 `12-instrument.css` 的脚注规则按类名列表
//! 给出统一内距与字号），这里只统一「`<p>` 容器 + children」这层结构，避免每个页面
//! 再各自写一份同义小组件。

use leptos::prelude::*;

#[component]
pub fn ModernPanelFoot(#[prop(into)] class: String, children: Children) -> impl IntoView {
  view! { <p class=class>{children()}</p> }
}
