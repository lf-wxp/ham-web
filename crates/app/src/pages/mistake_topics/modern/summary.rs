//! 总览读数带：已归因错题 / 累计答错 / 最热知识点。
//!
//! 三段都是现有聚合的求和与最大值，不是第二套统计；并列最热已在
//! [`MistakeAtlas::build`](ham_web_core::mistake_atlas::MistakeAtlas::build) 里定成「第一个」，
//! 这里只负责呈现。

use ham_web_core::mistake_atlas::AtlasHottest;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::{t, tp, tp_around};

/// 归因图谱的总览读数。
#[component]
pub(super) fn AtlasSummary(
  total_mistakes: usize,
  total_wrong: u32,
  domain_count: usize,
  topic_count: usize,
  hottest: Option<AtlasHottest>,
) -> impl IntoView {
  let hottest_name = hottest.map(|h| h.name);
  view! {
    <div class="md-atlas-summary">
      <div class="md-atlas-stat">
        <span class="md-label">{move || t("exam.atlas-total")}</span>
        <span class="md-atlas-total">{total_mistakes}</span>
        <span class="md-atlas-stat-line">
          // 两个计数都要单独等宽加重（设计板 `<b class="s9-mono">`）：用 `tp_around`
          // 在占位符处拆开，复数词形仍按数量选。
          {move || {
            let (domain_before, domain_after) =
              tp_around("exam.atlas-domain-count", domain_count);
            let (topic_before, topic_after) = tp_around("exam.atlas-topic-count", topic_count);
            view! {
              {domain_before}<b>{domain_count}</b>{domain_after}
              <span aria-hidden="true">" · "</span>
              {topic_before}<b>{topic_count}</b>{topic_after}
            }
          }}
        </span>
        <span class="md-atlas-stat-note">{move || t("exam.atlas-total-note")}</span>
      </div>
      <div class="md-atlas-stat">
        <span class="md-atlas-wrong">
          {move || {
            // 数字单独加重（设计板 `<b class="s9-mono">`）；词条仍是现有那一条，
            // 一次拆分同时给出前后两段，不重复查词典。
            let (before, after) = tp_around("common.wrong-answers-in-total", total_wrong);
            view! { {before}<b>{total_wrong}</b>{after} }
          }}
        </span>
        <span class="md-atlas-stat-note">{move || t("exam.atlas-wrong-note")}</span>
      </div>
      <div class="md-atlas-stat">
        <span class="md-label">{move || t("exam.atlas-hottest")}</span>
        <span
          class="md-atlas-hottest"
          title=move || hottest.map(|h| kt_tracked(h.name)).unwrap_or_default()
        >
          {move || hottest_name.map(kt_tracked).unwrap_or_else(|| "—".to_owned())}
        </span>
        <span class="md-atlas-hottest-meta">
          {hottest.map(|h| format!("P {}", h.code)).unwrap_or_else(|| "P —".to_owned())}
          <span aria-hidden="true">" · "</span>
          {move || {
            hottest
              .map(|h| tp("common.questions", h.mistakes, &[&h.mistakes.to_string()]))
              .unwrap_or_else(|| "—".to_owned())
          }}
        </span>
      </div>
    </div>
  }
}
