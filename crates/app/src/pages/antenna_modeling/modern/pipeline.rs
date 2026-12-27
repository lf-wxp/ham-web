//! 页头右栏的建模链路卡：卡片头（`建模链路 / MODEL PIPELINE` + `4 步`）+
//! 四行（微字形 + 两位序号 + 步骤名 + 动作词）+ 读图注。
//!
//! 步骤名与动作词来自 `MODELING_STEPS`（经 `kt_tracked` 挂词典）与 `MODELING_STEP_META`；
//! 卡片与 03 的四步流程互为索引与细节，不表示本页的运行状态。

use ham_web_core::antenna_modeling::{MODELING_STEP_META, MODELING_STEPS};
use leptos::prelude::*;

use super::labels::{pipeline_meta_text, step_words_text};
use super::pipeline_glyph::AmtPipelineGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AmtPipeline() -> impl IntoView {
  let rows = MODELING_STEPS
    .iter()
    .zip(MODELING_STEP_META.iter())
    .map(|(&(name, _), meta)| {
      view! {
        <div class="md-amt-pipe-row" data-tone=meta.tone role="listitem">
          <span class="md-amt-pipe-glyph">
            <AmtPipelineGlyph kind=meta.key />
          </span>
          <span class="md-amt-pipe-no md-mono">{meta.no}</span>
          <span class="md-amt-pipe-name">{move || kt_tracked(name)}</span>
          <span class="md-amt-pipe-words">{move || step_words_text(meta.key)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-amt-pipe">
      <div class="md-amt-pipe-head">
        <span>{move || t("knowledge.amt-pipe-title")}</span>
        <span class="md-mono">{move || pipeline_meta_text()}</span>
      </div>
      <div
        class="md-amt-pipe-rows"
        role="list"
        aria-label=move || t("knowledge.amt-pipe-aria")
      >
        {rows}
      </div>
      <p class="md-amt-pipe-note">{move || t("knowledge.amt-pipe-note")}</p>
    </div>
  }
}
