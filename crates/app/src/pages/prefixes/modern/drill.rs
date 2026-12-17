//! 分区测验：分区号读数瓦片 + 4 选 1 选项 + 判定带 + 下一题。
//!
//! 语料来自 `CALL_AREAS`：随机抽 1 个分区号、3 个不同地区作干扰项并打乱；答后标出
//! 「你的选择 / 正确答案」与完整映射 `05 区 → 地区`，计数只在内存，下一题重抽并保留计数。
//! 答前「下一题」是幽灵按钮（可跳过），答后升为唯一实心主行动；下一题后焦点回到读数瓦片。

use ham_web_core::reference::{self, CallAreaQuestion};
use leptos::html;
use leptos::prelude::*;

use super::{DRILL_ID, DRILL_TITLE_ID, PROMPT_ID, drill_meta_text, padded_zone};
use crate::cn::cn;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ChoiceDrill, MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::{Button, TextValue, Variant};
use crate::util::random;

/// 选项字母（A–D）；超出范围时退化为空串（目前固定 4 项）。
const LETTERS: [&str; 4] = ["A", "B", "C", "D"];

/// 抽一道分区测验题（注入浏览器 RNG，组件与 `advance` 共用）。
fn draw_question() -> Option<CallAreaQuestion> {
  let mut rng = random;
  reference::next_call_area_question(&mut rng)
}

#[component]
pub(super) fn ZoneDrill() -> impl IntoView {
  let drill = ChoiceDrill::<CallAreaQuestion, usize>::new(draw_question());
  let question = drill.question;
  let outcome = drill.outcome;
  let correct = drill.correct;
  let wrong = drill.wrong;
  let next_ref = drill.next_ref;
  let zone_ref = NodeRef::<html::Div>::new();

  let judge = move |chosen: usize, region: &'static str| {
    let Some(current) = question.get_untracked() else {
      return;
    };
    let ok = region == current.answer;
    drill.answer(chosen, ok);
  };

  let next = Callback::new(move |()| {
    drill.advance(draw_question, move || {
      if let Some(el) = zone_ref.get_untracked() {
        let _ = el.focus();
      }
    });
  });

  let meta = TextValue::from(Signal::derive(drill_meta_text));

  view! {
    <ModernPanel
      id=DRILL_ID
      tabindex="-1"
      aria_labelledby=DRILL_TITLE_ID
      title_id=DRILL_TITLE_ID
      class="md-pfx-drill"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("exam.prefixes-drill-panel")
      meta=meta
    >
      <div class="md-pfx-drill-body">
        <div
          class="md-pfx-zone"
          tabindex="-1"
          role="group"
          node_ref=zone_ref
          aria-label=move || {
            question
              .get()
              .map_or_else(String::new, |q| tf("exam.prefixes-zone-aria", &[q.digit]))
          }
        >
          <span class="md-pfx-zone-label md-mono">
            {move || t("exam.prefixes-zone-label")}
          </span>
          <div class="md-pfx-zone-readout">
            <span class="md-pfx-zone-no md-mono">
              {move || question.get().map_or_else(String::new, |q| padded_zone(q.digit))}
            </span>
            <span class="md-pfx-zone-unit md-mono">
              {move || t("exam.prefixes-zone-unit")}
            </span>
          </div>
          <p class="md-pfx-prompt" id=PROMPT_ID>
            {move || t("radio.which-region-does-this")}
          </p>
          <div class="md-pfx-score">
            <span
              class="md-pfx-score-item"
              data-tone="right"
              data-zero=move || (correct.get() == 0).then_some("1")
            >
              <i aria-hidden="true"></i>
              {move || t("exam.correct-label")}
              <b class="md-mono">{move || correct.get()}</b>
            </span>
            <span
              class="md-pfx-score-item"
              data-tone="wrong"
              data-zero=move || (wrong.get() == 0).then_some("1")
            >
              <i aria-hidden="true"></i>
              {move || t("exam.wrong-label")}
              <b class="md-mono">{move || wrong.get()}</b>
            </span>
          </div>
        </div>

        <div class="md-pfx-drill-main">
          <div class="md-pfx-options" role="group" aria-labelledby=PROMPT_ID>
            {move || {
              let current = question.get()?;
              let answer = current.answer;
              let picked = outcome.get();
              Some(
                current
                  .options
                  .into_iter()
                  .enumerate()
                  .map(|(index, region)| {
                    let is_answer = region == answer;
                    let state_class = match picked {
                      None => "",
                      Some(_) if is_answer => "md-pfx-option--right",
                      Some(outcome) if index == outcome.chosen => "md-pfx-option--wrong",
                      Some(_) => "md-pfx-option--muted",
                    };
                    let flag_key = match picked {
                      None => None,
                      Some(outcome) if is_answer && outcome.ok => {
                        Some("exam.prefixes-picked-correct")
                      }
                      Some(_) if is_answer => Some("exam.correct-answer"),
                      Some(outcome) if index == outcome.chosen => Some("exam.review-your-choice"),
                      Some(_) => None,
                    };
                    let letter = LETTERS.get(index).copied().unwrap_or("");
                    let disabled = picked.is_some();
                    let on_click = Callback::new(move |()| judge(index, region));
                    view! {
                      <Button
                        variant=Variant::Outline
                        class=cn(&["md-pfx-option", state_class])
                        disabled=Signal::derive(move || disabled)
                        on_click=on_click
                      >
                        <span class="md-pfx-option-letter md-mono" aria-hidden="true">
                          {letter}
                        </span>
                        <span class="md-pfx-option-text">{move || kt_tracked(region)}</span>
                        {flag_key
                          .map(|key| {
                            view! {
                              <span class="md-pfx-option-flag">{move || t(key)}</span>
                            }
                          })}
                      </Button>
                    }
                  })
                  .collect_view()
                  .into_any(),
              )
            }}
          </div>

          <div
            class="md-pfx-feedback"
            data-tone=move || match outcome.get() {
              None => "idle",
              Some(outcome) if outcome.ok => "right",
              Some(_) => "wrong",
            }
          >
            <div class="md-pfx-feedback-live" role="status" aria-live="polite">
              <span class="md-pfx-verdict">
                {move || match outcome.get() {
                  // 未答时视觉保留「—」，但对读屏隐藏，避免 status 常驻播无意义内容。
                  None => view! { <b aria-hidden="true">"—"</b> }.into_any(),
                  Some(outcome) if outcome.ok => {
                    view! {
                      <span class="md-pfx-verdict-icon" aria-hidden="true">
                        <ModernIcon kind=MIcon::Check />
                      </span>
                      <b>{move || t("exam.prefixes-correct")}</b>
                    }
                      .into_any()
                  }
                  Some(_) => {
                    view! {
                      <span class="md-pfx-verdict-icon" aria-hidden="true">
                        <ModernIcon kind=MIcon::Close />
                      </span>
                      <b>{move || t("exam.prefixes-wrong")}</b>
                    }
                      .into_any()
                  }
                }}
              </span>
              <span class="md-pfx-answer">
                {move || {
                  let Some(outcome) = outcome.get() else {
                    return String::new();
                  };
                  let Some(current) = question.get() else {
                    return String::new();
                  };
                  let zone = tf("common.zone", &[&padded_zone(current.digit)]);
                  let region = kt_tracked(current.answer);
                  let mapped = format!("{zone} → {region}");
                  if outcome.ok {
                    mapped
                  } else {
                    tf("exam.prefixes-answer-wrong", &[&mapped])
                  }
                }}
              </span>
            </div>
            <span class="md-pfx-next-wrap">
              {move || {
                let variant = if outcome.get().is_some() {
                  Variant::Default
                } else {
                  Variant::Ghost
                };
                view! {
                  <Button
                    node_ref=next_ref
                    variant=variant
                    arrow=true
                    on_click=next
                  >
                    {move || t("exam.next")}
                  </Button>
                }
              }}
            </span>
          </div>

          <p class="md-pfx-footnote">
            {move || t("exam.prefixes-footnote")}
          </p>
        </div>
      </div>
    </ModernPanel>
  }
}
