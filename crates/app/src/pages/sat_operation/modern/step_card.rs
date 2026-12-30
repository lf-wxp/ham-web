//! 一张通联步骤卡（六拍之一）：编号 / 相位短标签 / 名称 / 原文说明 / 摘词 chips。
//!
//! 名称与说明经 `kt_tracked` 走知识库词典；编号取自 core 的 `1.–6.`，标题正文只保留名称；
//! 卡片不是按钮：不可展开、不可勾选、无 hover 位移。

use ham_web_core::sat_operation::{FM_STEPS, SAT_PHASES, SAT_STEP_META};
use leptos::prelude::*;

use super::chips::SoChips;
use super::labels::{phase_key, step_name_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SoStepCard(index: usize) -> impl IntoView {
  let meta = SAT_STEP_META[index];
  let phase = SAT_PHASES[meta.phase];
  let tone = phase.tone;
  let no = meta.no;
  let phase_short = phase.step_short;

  view! {
    <article class="md-so-step" data-tone=tone data-no=no role="listitem">
      <div class="md-so-step-top">
        <span class="md-so-step-ord md-mono">{no}</span>
        <span class="md-so-step-phase md-mono">
          {move || t(phase_key(meta.phase))}
          " · "
          {phase_short}
        </span>
      </div>
      <b class="md-so-card-name">{move || step_name_text(index)}</b>
      <p>{move || kt_tracked(FM_STEPS[index].1)}</p>
      <SoChips keys=meta.keys />
    </article>
  }
}
