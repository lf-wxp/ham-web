//! 选型架的一条类型栏：栏头（序号 / 类型名 / 英文缩写与条数）与右侧的机型行。
//!
//! 类型名取 core 原文「类型」列（经知识库词典翻译）；英文缩写与身份色是呈现派生。

use ham_web_core::gnuradio::GnuLane;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::lane_aria_text;
use super::rig_row::RigRow;
use crate::data::kt_tracked;

#[component]
pub(super) fn Lane(position: usize, lane: GnuLane) -> impl IntoView {
  let no = format_ordinal(position);
  let kind = lane.kind();
  let meta = format!("{} · {}", lane.en(), lane.count());
  let rows = lane
    .rows()
    .iter()
    .map(|&index| view! { <RigRow index=index /> })
    .collect_view();

  view! {
    <section
      class="md-gnu-lane"
      data-lane=lane.as_str()
      data-tone=lane.tone().as_str()
      aria-label=move || lane_aria_text(lane)
    >
      <header class="md-gnu-lane-head">
        <span class="md-gnu-lane-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-gnu-lane-name">{move || kt_tracked(kind)}</h3>
        <span class="md-gnu-lane-meta md-mono">{meta}</span>
      </header>
      <div class="md-gnu-lane-rows">{rows}</div>
    </section>
  }
}
