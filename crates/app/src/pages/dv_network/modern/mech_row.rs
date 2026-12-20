//! 一条 DMR 机理行：序号沟槽 + 术语与形状 + 原文整句。
//!
//! 术语与说明来自 `dmr_mechanics()[index]`（`DMR_BASICS` 前 3 条，经知识库词典）；
//! 形状由 `MECHANIC_VIZ[index]` 决定。

use ham_web_core::dv_network::dmr_mechanics;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::MECHANIC_VIZ;
use super::mech_viz::MechVizGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn MechRow(index: usize) -> impl IntoView {
  let (term, text) = dmr_mechanics()[index];
  let viz = MECHANIC_VIZ[index];
  let no = format_ordinal(index);

  view! {
    <div class="md-dvn-mech" data-viz=viz.as_str()>
      <span class="md-dvn-mech-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-dvn-mech-id">
        <h3 class="md-dvn-mech-term">{move || kt_tracked(term)}</h3>
        <MechVizGlyph viz=viz />
      </div>
      <p class="md-dvn-mech-text">{move || kt_tracked(text)}</p>
    </div>
  }
}
