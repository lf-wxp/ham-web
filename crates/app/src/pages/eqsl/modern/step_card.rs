//! 一张 LoTW 上传步骤卡：顶部编号 + 归属标签、标题（`h3`，接在面板 `h2` 之下，层级不跳）、
//! 原文说明、底部 `01 / 06` 与短行动条。
//!
//! 标题与说明经 `kt_tracked` 走知识库词典；编号、归属标签来自 `LOTW_STEP_META`。
//! 短行动条只编码阅读进度（底部 `no / total` 的视觉呼应），不编码完成度。

use ham_web_core::eqsl::{LOTW_STEP_META, LOTW_UPLOAD_STEPS, lotw_step_count};
use leptos::prelude::*;

use super::labels::{pad2, step_lane_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn EqslStepCard(index: usize) -> impl IntoView {
  let meta = LOTW_STEP_META[index];
  let (title, body) = LOTW_UPLOAD_STEPS[index];
  let key = meta.key;
  let no = meta.no;
  let lane = meta.lane;
  let total = pad2(lotw_step_count());

  view! {
    <article class="md-eqsl-step" data-key=key>
      <div class="md-eqsl-step-top">
        <span class="md-eqsl-step-no md-mono">{no}</span>
        <span class="md-eqsl-step-lane md-mono">{move || step_lane_text(lane)}</span>
      </div>
      <h3 class="md-eqsl-step-title">{move || kt_tracked(title)}</h3>
      <p class="md-eqsl-step-body">{move || kt_tracked(body)}</p>
      <div class="md-eqsl-step-foot">
        <span class="md-label">{no} " / " {total}</span>
        <i class="md-eqsl-step-bar" aria-hidden="true"></i>
      </div>
    </article>
  }
}
