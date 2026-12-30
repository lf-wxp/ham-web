//! 一张处理指令投递条：三字母代码 + 原文说明。
//!
//! 代码与说明来自 `HX_TABLE`（HXA–HXG），顶边虚线表示可撕下；卡片不可点。

use ham_web_core::radiogram_knowledge::HX_TABLE;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn RgHxCard(index: usize) -> impl IntoView {
  let (code, desc) = HX_TABLE[index];

  view! {
    <article class="md-rg-hx-card" data-code=code>
      <span class="md-rg-hx-code md-mono">{code}</span>
      <p class="md-rg-hx-desc">{move || kt_tracked(desc)}</p>
    </article>
  }
}
