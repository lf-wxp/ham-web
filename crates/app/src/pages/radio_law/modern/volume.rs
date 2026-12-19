//! 一卷：卷头（卷号 / 书名 / 令号 / 施行日期 / 条数 / 原文照录 / 官方来源）→
//! 题目关联索引 → 章与条文。

use ham_web_core::radio_law::{Law, chapter_summaries, law_summary};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::chapter::LawChapter;
use super::vol_cites::VolumeCited;
use super::{articles_text, chapters_text};
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::Badge;

#[component]
pub(super) fn LawVolume(
  index: usize,
  law: &'static Law,
  on_jump: Callback<String>,
  offset: usize,
  cap: RwSignal<usize>,
) -> impl IntoView {
  let no = format_ordinal(index);
  let summary = law_summary(law.key);
  let chapters = chapter_summaries(law.key);
  let mut next = offset;

  view! {
    <section class="md-rl-vol" data-vol=law.key aria-label=law.title>
      <header class="md-rl-vol-head">
        <span class="md-rl-vol-no md-mono" aria-hidden="true">{no.clone()}</span>
        <div class="md-rl-vol-id">
          <span class="md-rl-vol-kicker md-mono">
            {move || {
              tf(
                "knowledge.rl-vol-kicker",
                &[&no, law.key, &chapters_text(summary.chapters)],
              )
            }}
          </span>
          <h2 class="md-rl-vol-title">{law.title}</h2>
          <p class="md-rl-vol-meta">
            <span>{law.order}</span>
            <span class="md-rl-vol-sep" aria-hidden="true">"·"</span>
            <span class="md-mono">{move || tf("knowledge.rl-effective", &[law.effective])}</span>
            <span class="md-rl-vol-sep" aria-hidden="true">"·"</span>
            <span class="md-mono">{move || articles_text(summary.articles)}</span>
          </p>
        </div>
        <div class="md-rl-vol-side">
          <Badge>{move || t("knowledge.rl-verbatim")}</Badge>
          <a
            class="md-link md-rl-source"
            href=law.source_url
            target="_blank"
            rel="noopener noreferrer"
          >
            {move || t("knowledge.official-source")}
            <ModernIcon kind=MIcon::ExternalLink class="md-rl-source-ico" />
          </a>
        </div>
      </header>
      <VolumeCited law=law on_jump=on_jump />
      <div class="md-rl-chapters">
        {chapters
          .into_iter()
          .enumerate()
          .map(|(chapter_index, chapter)| {
            let start = next;
            next += chapter.articles.len();
            // 章头和第一条一起出现；后续批次只追加条文，不重建章内节点。
            let ready = Memo::new(move |_| cap.get() > start);
            move || ready.get().then(|| view! {
              <LawChapter index=chapter_index summary=chapter offset=start cap=cap />
            })
          })
          .collect_view()}
      </div>
    </section>
  }
}
