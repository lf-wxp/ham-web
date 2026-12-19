//! 章：章头（CH 码 / 章名 / 条号范围 / 本章题数）+ 条文列表。
//! 章标题来自官方文本（中文原文），不翻译、不拆句。

use ham_web_core::radio_law::{ChapterSummary, chapter_parts};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::article::LawArticle;
use super::{articles_text, pair, range_text, refs_text};
use crate::i18n::{t, tf};

#[component]
pub(super) fn LawChapter(
  index: usize,
  summary: ChapterSummary,
  offset: usize,
  cap: RwSignal<usize>,
) -> impl IntoView {
  let (chapter_no, chapter_name) = chapter_parts(summary.label);
  let code = format_ordinal(index);
  let has_refs = if summary.question_refs > 0 { "1" } else { "0" };
  let articles = summary.articles;
  // 已补齐的章不再触发列表比对。两部法律的条号都从 1 开始，上限按全库位置计算。
  let visible = Memo::new(move |_| cap.get().saturating_sub(offset).min(articles.len()));

  view! {
    <section class="md-rl-ch">
      <header class="md-rl-ch-head">
        <span class="md-rl-ch-code md-mono" aria-hidden="true">
          {move || tf("knowledge.rl-ch-code", &[&code])}
        </span>
        <h3 class="md-rl-ch-title">
          {chapter_no}
          " "
          <b>{chapter_name}</b>
        </h3>
        <span class="md-rl-ch-range md-mono">
          {move || {
            pair(
              &range_text(summary.from, summary.to),
              &articles_text(articles.len()),
            )
          }}
        </span>
        <span
          class="md-rl-ch-q md-mono"
          data-on=has_refs
        >
          {move || {
            if summary.question_refs > 0 {
              pair(
                &articles_text(summary.mapped_articles),
                &refs_text(summary.question_refs),
              )
            } else {
              t("knowledge.rl-ch-no-questions")
            }
          }}
        </span>
      </header>
      <div class="md-rl-arts">
        <For
          each=move || articles.iter().take(visible.get())
          key=|article| (article.law, article.number)
          children=move |article| view! { <LawArticle article=article /> }
        />
      </div>
    </section>
  }
}
