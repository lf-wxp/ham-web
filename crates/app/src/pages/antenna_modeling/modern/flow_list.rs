//! 03 右侧的四步链路：`01 建模` / `02 设频段` / `03 求解` / `04 优化`，每步给出编号圆点、
//! 步骤名、动作词与说明；左侧一条竖线把四步串起来。
//!
//! 步骤名与说明逐字取自 `MODELING_STEPS`（经 `kt_tracked` 挂词典），
//! 序号与色相取自 `MODELING_STEP_META`。

use ham_web_core::antenna_modeling::{MODELING_STEP_META, MODELING_STEPS};
use leptos::prelude::*;

use super::labels::step_words_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AmtFlowList() -> impl IntoView {
  let steps = MODELING_STEPS
    .iter()
    .zip(MODELING_STEP_META.iter())
    .map(|(&(name, text), meta)| {
      view! {
        <li class="md-amt-flow-item" data-tone=meta.tone>
          <span class="md-amt-flow-no md-mono">{meta.no}</span>
          <div class="md-amt-flow-main">
            <div class="md-amt-flow-head">
              <h3 class="md-amt-flow-name">{move || kt_tracked(name)}</h3>
              <span class="md-amt-flow-words">{move || step_words_text(meta.key)}</span>
            </div>
            <p>{move || kt_tracked(text)}</p>
          </div>
        </li>
      }
    })
    .collect_view();

  view! {
    <ol class="md-amt-flow" aria-label=move || t("knowledge.amt-pipe-aria")>
      {steps}
    </ol>
  }
}
