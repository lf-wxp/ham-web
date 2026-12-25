//! 03 失配阶梯的一档：档位 + 状态词 + 原文后果 + 反射功率条 + 回波 / 失配损耗。
//!
//! 档位数字与状态词来自 core 的 `MISMATCH_BENCH`；后果经 `kt_tracked` 走知识库词典。

use ham_web_core::feedline::{MISMATCH, MISMATCH_BENCH, feedline_number};
use leptos::prelude::*;

use super::{index_no, loss_text, pct_text, reflected_bar_width, state_key};
use crate::data::kt_tracked;
use crate::i18n::{decimal_comma, t};

#[component]
pub(super) fn FlStepRow(index: usize) -> impl IntoView {
  let Some(step) = MISMATCH_BENCH.get(index) else {
    return ().into_any();
  };
  let Some(&(_, text)) = MISMATCH.get(index) else {
    return ().into_any();
  };
  let no = index_no(index);
  let tone = step.tone;
  let state = state_key(step.state);

  view! {
    <li class="md-fl-step" data-tone=tone>
      <span class="md-fl-step-no md-mono">{no}</span>
      <div class="md-fl-step-main">
        <div class="md-fl-step-top">
          <b class="md-fl-step-vswr md-mono">
            {move || feedline_number(step.vswr, decimal_comma())}
          </b>
          <span class="md-fl-step-state">{move || t(state)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
      <div class="md-fl-step-refl">
        <div class="md-fl-step-refl-top">
          <span>{move || t("knowledge.fl-gauge-power")}</span>
          <b class="md-mono">{move || pct_text(step)}</b>
        </div>
        <div class="md-fl-step-track" aria-hidden="true">
          <i style:width=reflected_bar_width(step)></i>
        </div>
      </div>
      <div class="md-fl-step-read">
        <span>
          <i>{move || t("knowledge.fl-step-return-loss")}</i>
          <b class="md-mono">{move || loss_text(step.return_loss)}</b>
        </span>
        <span>
          <i>{move || t("knowledge.fl-step-mismatch-loss")}</i>
          <b class="md-mono">{move || loss_text(step.mismatch_loss)}</b>
        </span>
      </div>
    </li>
  }
  .into_any()
}
