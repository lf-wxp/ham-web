//! 卷头题目关联索引：按条文顺序列出有映射的条文 chip（第N条 + 引用题数），
//! 点击跳到对应条文；与条文下的引用块同源（`questions_for`）。

use ham_web_core::radio_law::{Law, article_id, mapped_articles};
use leptos::prelude::*;

use super::{article_label, cited_chip_aria, volume_cited_count_text};
use crate::after_paint::is_plain_click;
use crate::i18n::{t, tf};

#[component]
pub(super) fn VolumeCited(law: &'static Law, on_jump: Callback<String>) -> impl IntoView {
  let mut mapped = mapped_articles(law.key).peekable();
  mapped.peek().is_some().then(|| {
    view! {
      <div class="md-rl-vol-cited">
        <div class="md-rl-cited-head">
          <span class="md-rl-cited-label">{move || t("knowledge.rl-cited-label")}</span>
          <span class="md-rl-cited-count md-mono">
            {move || volume_cited_count_text(law)}
          </span>
          <span class="md-rl-cited-note">
            {move || {
              tf(
                "knowledge.rl-cited-note",
                &[&t("learning.focused-practice")],
              )
            }}
          </span>
        </div>
        <div class="md-rl-cited-chips">
          {mapped
            .map(|(number, count)| {
              let target = article_id(law.key, number);
              let href = format!("#{target}");
              view! {
                <a
                  class="md-rl-cited-chip"
                  href=href
                  aria-label=move || cited_chip_aria(number, count)
                  on:click=move |ev| {
                    if !is_plain_click(&ev) {
                      return;
                    }
                    ev.prevent_default();
                    on_jump.run(target.clone());
                  }
                >
                  <span>{move || article_label(number)}</span>
                  <b class="md-rl-cited-chip-n md-mono">{count}</b>
                </a>
              }
            })
            .collect_view()}
        </div>
      </div>
    }
  })
}
