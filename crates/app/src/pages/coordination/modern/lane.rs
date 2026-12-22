//! 一条流程泳道：lane 头（字母 / 原节名 / 英文 / 步数）+ 身份与阶段 + 步骤 + 底注。
//!
//! 元数据来自 `COORDINATION_LANES[index]`（`data-tone` 决定上沿、圆形字母、步骤号与
//! 身份 chip 的颜色）；B 泳道的最后一步标记为交接步（金边洗底）。

use ham_web_core::coordination::COORDINATION_LANES;
use leptos::prelude::*;

use super::step_row::StepRow;
use super::{lane_foot_key, lane_step_count_text, lane_title, translated};
use crate::i18n::t;

#[component]
pub(super) fn Lane(index: usize) -> impl IntoView {
  let lane = COORDINATION_LANES[index];
  let title_id = format!("md-co-lane-{}", lane.id.to_ascii_lowercase());
  let labelled_by = title_id.clone();
  let steps = (0..lane.steps.len())
    .map(|step| {
      let handoff = index == 1 && step + 1 == lane.steps.len();
      view! { <StepRow lane=index step=step handoff=handoff /> }
    })
    .collect_view();
  let foot_key = lane_foot_key(lane.id);

  view! {
    <article class="md-co-lane" data-tone=lane.tone.as_str() aria-labelledby=labelled_by>
      <header class="md-co-lane-head">
        <span class="md-co-lane-id md-mono" aria-hidden="true">{lane.id}</span>
        <div class="md-co-lane-title">
          <h3 id=title_id>{move || lane_title(lane.id)}</h3>
          <span class="md-co-lane-en md-mono">{lane.en}</span>
        </div>
        <span class="md-co-lane-count md-mono">{move || lane_step_count_text(lane.steps.len())}</span>
      </header>
      <div class="md-co-lane-meta">
        <span class="md-co-lane-who">{translated(lane.who)}</span>
        <span class="md-co-lane-stage">{translated(lane.stage)}</span>
      </div>
      <ol class="md-co-steps">{steps}</ol>
      <p class="md-co-lane-foot">{move || t(foot_key)}</p>
    </article>
  }
}
