//! 条文：左侧条号沟槽（条号 / 三位序位 / 题 N）+ 右侧原文（逐字照录，保留款间换行）
//! 与引用题目块。窄屏取消沟槽、条号改行内。

use ham_web_core::radio_law::{LawArticle as ArticleData, article_id, questions_for};
use leptos::prelude::*;

use super::cites::ArticleCites;
use super::{article_label, q_tag_text};
use crate::i18n::tf_around;

#[component]
pub(super) fn LawArticle(article: &'static ArticleData) -> impl IntoView {
  let number = article.number;
  let id = article_id(article.law, number);
  let questions = questions_for(article.law, number);
  let question_count = questions.len();
  let ord = format!("{number:03}");
  let data_q = if question_count > 0 { "1" } else { "0" };
  let text = article.text.as_str();

  view! {
    <article
      class="md-rl-art"
      id=id
      data-q=data_q
      tabindex="-1"
      aria-label=move || article_label(number)
    >
      <div class="md-rl-art-gutter">
        <span class="md-rl-art-no">
          {move || {
            let (before, after) = tf_around("knowledge.radio-law-article-n");
            view! {
              {before}
              <b class="md-mono">{number}</b>
              {after}
            }
          }}
        </span>
        <span class="md-rl-art-ord md-mono" aria-hidden="true">{ord}</span>
        {(question_count > 0)
          .then(|| {
            view! {
              <span class="md-rl-art-flag">{move || q_tag_text(question_count)}</span>
            }
          })}
      </div>
      <div class="md-rl-art-main">
        <p class="md-rl-art-text">{text}</p>
        {(question_count > 0)
          .then(|| view! { <ArticleCites questions=questions /> })}
      </div>
    </article>
  }
}
