//! 目录索引：桌面 280px 吸顶，平板 / 窄屏静态置顶并按两列 / 单列排。
//!
//! 索引只做锚点跳转，不筛选、不写 URL、不做滚动高亮；点击后在页面壳里
//! 滚到对应条文、移交焦点并亮 2s（`on_jump`）。

use ham_web_core::radio_law::{
  anchor_example, article_id, chapter_parts, chapter_summaries, law_summary, laws,
};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{articles_text, index_jump_aria, index_meta_text, pair, q_tag_text, range_text};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn LawIndex(on_jump: Callback<String>) -> impl IntoView {
  let meta = TextValue::from(Signal::derive(index_meta_text));

  view! {
    <StickyPanel class="md-rl-index">
      <ModernPanel
        class="md-rl-index-panel"
        title_tag=PanelTitleTag::P
        flush=true
        title=TextValue::i18n("knowledge.rl-index-title")
        meta=meta
      >
        <nav
          class="md-rl-index-scroll"
          aria-label=move || t("knowledge.rl-index-aria")
        >
          {laws()
            .iter()
            .enumerate()
            .map(|(vol_index, law)| {
              let vol_no = format_ordinal(vol_index);
              let summary = law_summary(law.key);
              let chapters = chapter_summaries(law.key);
              view! {
                <div class="md-rl-index-vol">
                  <div class="md-rl-index-vol-head">
                    <span class="md-rl-index-vol-key">{law.key}</span>
                    <span class="md-rl-index-vol-meta md-mono">
                      {move || {
                        tf(
                          "knowledge.rl-index-vol-meta",
                          &[&vol_no, &articles_text(summary.articles)],
                        )
                      }}
                    </span>
                  </div>
                  <div class="md-rl-index-list">
                    {chapters
                      .iter()
                      .enumerate()
                      .map(|(chapter_index, chapter)| {
                        let target = article_id(law.key, chapter.from);
                        let href = format!("#{target}");
                        let (chapter_no, chapter_name) = chapter_parts(chapter.label);
                        let short_name = if chapter_name.is_empty() {
                          chapter_no
                        } else {
                          chapter_name
                        };
                        let from = chapter.from;
                        let to = chapter.to;
                        let refs = chapter.question_refs;
                        let label = chapter.label;
                        let has_refs = if refs > 0 { "1" } else { "0" };
                        view! {
                          <a
                            class="md-rl-ch-row"
                            href=href
                            aria-label=move || index_jump_aria(law, label, from, to)
                            title=move || pair(label, &range_text(from, to))
                            on:click=move |ev| {
                              if !is_plain_click(&ev) {
                                return;
                              }
                              ev.prevent_default();
                              on_jump.run(target.clone());
                            }
                          >
                            <span class="md-rl-ch-no md-mono" aria-hidden="true">
                              {format_ordinal(chapter_index)}
                            </span>
                            <span class="md-rl-ch-name">{short_name}</span>
                            <span class="md-rl-ch-range md-mono" aria-hidden="true">
                              {format!("{from}–{to}")}
                            </span>
                            <span
                              class="md-rl-ch-q md-mono"
                              data-on=has_refs
                              aria-hidden="true"
                            >
                              {move || {
                                if refs > 0 {
                                  q_tag_text(refs)
                                } else {
                                  "—".to_owned()
                                }
                              }}
                            </span>
                          </a>
                        }
                      })
                      .collect_view()}
                  </div>
                </div>
              }
            })
            .collect_view()}
        </nav>
        <ModernPanelFoot style=PanelFootStyle::Divided>
          <span class="md-rl-index-foot-label md-mono">
            {move || t("knowledge.rl-anchor-label")}
          </span>
          <span>
            <code class="md-rl-code md-mono">{anchor_example()}</code>
            {move || t("knowledge.rl-index-anchor-note")}
          </span>
        </ModernPanelFoot>
      </ModernPanel>
    </StickyPanel>
  }
}
