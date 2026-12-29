//! 02 名词表的一张卡：`G-01` / `M-01` + 名词 + 含义 + 怎么量；`id=glossary-N` 保留互链契约。

use ham_web_core::rig_reviews::REVIEW_GLOSSARY;
use leptos::prelude::*;

use super::{gloss_code, gloss_id, metric_code};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RvwGlossCard(index: usize) -> impl IntoView {
  let (name, meaning, how) = REVIEW_GLOSSARY[index];
  view! {
    <div class="md-rvw-gloss-card" id=gloss_id(index) tabindex="-1">
      <div class="md-rvw-gloss-top">
        <span class="md-rvw-gloss-no md-mono" aria-hidden="true">
          {gloss_code(index)}
        </span>
        <span class="md-rvw-metric-code md-mono" aria-hidden="true">
          {metric_code(index)}
        </span>
      </div>
      <h3 class="md-rvw-gloss-name">{move || kt_tracked(name)}</h3>
      <p class="md-rvw-gloss-meaning">{move || kt_tracked(meaning)}</p>
      <p class="md-rvw-gloss-how">
        <span class="md-mono">{move || t("knowledge.review-how-to-measure")}</span>
        {move || kt_tracked(how)}
      </p>
    </div>
  }
}
