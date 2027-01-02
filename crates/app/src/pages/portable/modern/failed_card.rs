//! 02 结果区（失败卡）：只报固定一句，不重试、不隐藏上方内容。
//!
//! 失败与命中互斥，只在结果区提示；普通文本，不冒充 `role="alert"`。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn LookupFailedCard() -> impl IntoView {
  view! {
    <article class="md-por-result md-por-result--failed" data-tone="red">
      <div class="md-por-result-head">
        <span class="md-por-result-tag md-mono" data-tone="red">
          {move || t("knowledge.por-result-failed-tag")}
        </span>
      </div>
      <p class="md-por-result-fail">
        {move || t("radio.lookup-failed-the-reference")}
      </p>
    </article>
  }
}
