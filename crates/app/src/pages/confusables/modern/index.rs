//! 速查索引：桌面 248px 吸顶，窄屏折成可横滑的编号条。
//!
//! 索引只做锚点跳转，不是筛选：不隐藏任何组、不写查询参数、没有搜索框。
//! 当前行用 `aria-current="location"` + 行动色轨道标记；直接点击不显示「当前回看」。

use ham_web_core::confusables::{CONFUSABLE_QUIZ, CONFUSABLES};
use leptos::prelude::*;

use super::{group_id, group_no, groups_count_text, total_concepts};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::data::core_text_tracked;
use crate::i18n::{t, tf, tp_around};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;
use crate::util::jump_to_id;

#[component]
pub(super) fn ConfusablesIndex(
  #[prop(into)] active: Signal<usize>,
  on_jump: Callback<usize>,
) -> impl IntoView {
  let group_count = CONFUSABLES.len();
  let concept_count = total_concepts();
  let question_count = CONFUSABLE_QUIZ.len();

  let meta = TextValue::from(Signal::derive(move || groups_count_text(group_count)));

  view! {
    <StickyPanel class="md-conf-index">
      <ModernPanel
        class="md-conf-index-panel"
        title_tag=PanelTitleTag::P
        flush=true
        title=TextValue::i18n("exam.confusables-index-panel")
        meta=meta
      >
        <div class="md-conf-index-body">
          <nav aria-label=move || t("exam.confusables-index-nav")>
            <ol class="md-conf-index-list">
              {CONFUSABLES
                .iter()
                .enumerate()
                .map(|(index, group)| {
                  let id = group_id(index);
                  let href = format!("#{id}");
                  let no = group_no(index);
                  let title = group.title;
                  let count = group.items.len();
                  let target = id.clone();
                  view! {
                    <li>
                      <a
                        class="md-conf-index-row"
                        href=href
                        aria-current=move || (active.get() == index).then_some("location")
                        aria-label=move || {
                          tf(
                            "exam.confusables-jump",
                            &[&(index + 1).to_string(), &core_text_tracked(title)],
                          )
                        }
                        on:click=move |ev| {
                          if !is_plain_click(&ev) {
                            return;
                          }
                          ev.prevent_default();
                          on_jump.run(index);
                          jump_to_id(&target);
                        }
                      >
                        <span class="md-conf-index-num md-mono" aria-hidden="true">
                          {no}
                        </span>
                        <span class="md-conf-index-name">
                          {move || core_text_tracked(title)}
                        </span>
                        <span class="md-conf-index-count md-mono" aria-hidden="true">
                          {count}
                        </span>
                      </a>
                    </li>
                  }
                })
                .collect_view()}
            </ol>
          </nav>

          <div class="md-conf-index-foot">
            <span>
              {move || {
                let (before, after) = tp_around("exam.confusables-groups-count", group_count);
                view! {
                  {before}
                  <b class="md-mono">{group_count}</b>
                  {after}
                }
              }}
            </span>
            <span>
              {move || {
                let (before, after) =
                  tp_around("exam.confusables-concepts-count", concept_count);
                view! {
                  {before}
                  <b class="md-mono">{concept_count}</b>
                  {after}
                }
              }}
            </span>
            <span>
              {move || {
                let (before, after) =
                  tp_around("exam.confusables-questions-count", question_count);
                view! {
                  {before}
                  <b class="md-mono">{question_count}</b>
                  {after}
                }
              }}
            </span>
            <span class="md-conf-index-note">
              {move || t("exam.confusables-index-note")}
            </span>
          </div>
        </div>
      </ModernPanel>
    </StickyPanel>
  }
}
