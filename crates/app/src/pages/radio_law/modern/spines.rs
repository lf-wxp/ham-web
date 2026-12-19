//! 双卷书脊：每卷一行（卷号 / 卷名 / 章条数 / 章长比例条 / 关联引用数），
//! 纯装饰（`aria-hidden`）；读屏替代由页头一行 `sr-only` 文字承担。

use ham_web_core::radio_law::{chapter_summaries, law_summary, laws};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{articles_text, chapters_text, mapped_text, pair, refs_text};
use crate::i18n::t;

#[component]
pub(super) fn VolumeSpines() -> impl IntoView {
  view! {
    <div class="md-rl-spines" aria-hidden="true">
      {laws()
        .iter()
        .enumerate()
        .map(|(index, law)| {
          let no = format_ordinal(index);
          let summary = law_summary(law.key);
          let chapters = chapter_summaries(law.key);
          view! {
            <div class="md-rl-spine" data-vol=law.key>
              <span class="md-rl-spine-vol md-mono">{no}</span>
              <div class="md-rl-spine-main">
                <div class="md-rl-spine-top">
                  <span class="md-rl-spine-name">{law.key}</span>
                  <span class="md-rl-spine-meta md-mono">
                    {move || {
                      pair(
                        &chapters_text(summary.chapters),
                        &articles_text(summary.articles),
                      )
                    }}
                  </span>
                </div>
                <div class="md-rl-spine-bars">
                  {chapters
                    .iter()
                    .map(|chapter| {
                      let has_refs = if chapter.question_refs > 0 { "1" } else { "0" };
                      view! {
                        <span
                          class="md-rl-spine-bar"
                          data-q=has_refs
                          style=format!("flex:{}", chapter.articles.len())
                        ></span>
                      }
                    })
                    .collect_view()}
                </div>
                <div class="md-rl-spine-foot md-mono">
                  {move || {
                    pair(
                      &mapped_text(summary.mapped_articles),
                      &refs_text(summary.question_refs),
                    )
                  }}
                </div>
              </div>
            </div>
          }
        })
        .collect_view()}
      <div class="md-rl-spines-foot">{move || t("knowledge.rl-spines-foot")}</div>
    </div>
  }
}
