//! 一条引用题目：题号 + 完整题干（不截断） + 知识点 + 专项练习链接。
//! 题干照抄题库（`kt_tracked` 走知识库词典），链接目标 `/practice?sub=<p_code>`。

use ham_web_core::radio_law::MappedQuestion;
use leptos::prelude::*;

use super::cite_go_aria;
use crate::data::kt_tracked;
use crate::i18n::{t, tf_around};
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn CiteRow(question: &'static MappedQuestion) -> impl IntoView {
  view! {
    <li class="md-rl-cite">
      <span class="md-rl-cite-id md-mono">{question.id}</span>
      <div class="md-rl-cite-main">
        <p class="md-rl-cite-stem">{move || kt_tracked(question.stem)}</p>
        <div class="md-rl-cite-meta">
          <span class="md-rl-cite-sub">
            {move || {
              let (before, after) = tf_around("knowledge.rl-cite-topic");
              view! {
                {before}
                <b class="md-mono">{question.p_code}</b>
                {after}
              }
            }}
          </span>
          <a
            class="md-link md-rl-cite-go"
            href=format!("/practice?sub={}", question.p_code)
            aria-label=move || cite_go_aria(question.id, question.p_code)
          >
            {move || t("learning.focused-practice")}
            <ModernIcon kind=MIcon::ArrowRight class="md-rl-cite-go-ico" />
          </a>
        </div>
      </div>
    </li>
  }
}
