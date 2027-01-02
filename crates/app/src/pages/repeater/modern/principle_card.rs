//! 01 的一张原理卡：序号 + 术语 + 语义形状 + 说明原文。

use ham_web_core::repeater::{PRINCIPLE_SHAPES, REPEATER_CONCEPTS};
use leptos::prelude::*;

use super::principle_viz::RptPrincipleViz;
use crate::data::kt_tracked;

#[component]
pub(super) fn RptPrincipleCard(index: usize) -> impl IntoView {
  let (term, text) = REPEATER_CONCEPTS
    .get(index)
    .copied()
    .unwrap_or(REPEATER_CONCEPTS[0]);
  let shape = PRINCIPLE_SHAPES.get(index).copied().unwrap_or("duplex");

  view! {
    <article class="md-rpt-base" data-viz=shape>
      <div class="md-rpt-base-top">
        <span class="md-rpt-no md-mono" aria-hidden="true">
          {format!("{:02}", index + 1)}
        </span>
        <h3 class="md-rpt-base-term">{move || kt_tracked(term)}</h3>
      </div>
      <RptPrincipleViz kind=shape />
      <p class="md-rpt-base-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
