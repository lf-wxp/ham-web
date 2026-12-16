//! 判断台：19 段进度轨 + 题号 / 关联组 + 题干 + 两枚等权判断键 + 判定带 + 下一题。
//!
//! 答前两键都是描边、等宽可点，不显示关联组与「下一题」，避免暗示答案方向；
//! 答后两键禁用并标出「你选的 / 正确答案」，焦点移到判定标题（`tabindex="-1"`），
//! 点下一题后焦点回到新题干。最后一题的按钮文案改为「查看结果」。

use ham_web_core::confusables::{CONFUSABLE_QUIZ, QuizTally, group_index};
use leptos::html;
use leptos::prelude::*;

use super::{group_no, progress_label, rail_states};
use crate::cn::cn;
use crate::data::{core_text_tracked, kt_tracked};
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, ModernProgressRail, PanelTitleTag};
use crate::ui::{Button, Size, TextValue, Variant};

/// 由「正确答案 + 是否答对」反推用户选择（判断题只有对 / 错两项）。
fn chosen_answer(answer: bool, correct: bool) -> bool {
  if correct { answer } else { !answer }
}

#[component]
pub(super) fn ConfusablesDrill(
  index: RwSignal<usize>,
  history: RwSignal<Vec<Option<bool>>>,
  tallied: Memo<QuizTally>,
  focus_request: RwSignal<u32>,
  on_answer: Callback<bool>,
  on_next: Callback<()>,
  on_review: Callback<usize>,
) -> impl IntoView {
  let total = CONFUSABLE_QUIZ.len();
  let verdict_ref = NodeRef::<html::Div>::new();
  let statement_ref = NodeRef::<html::P>::new();

  let meta = TextValue::from(Signal::derive(move || {
    tf(
      "exam.question",
      &[&(index.get() + 1).to_string(), &total.to_string()],
    )
  }));

  let progress_states = Signal::derive(move || {
    let current = index.get();
    history.with(|history| rail_states(history, current, false))
  });
  let rail_label = Signal::derive(move || progress_label(total, tallied.get()));

  // 焦点编排：答后移到判定标题；换下一题后或「再来一轮」后回到题干。首次挂载不抢焦点。
  let prev_index = StoredValue::new(0usize);
  let prev_answered = StoredValue::new(None::<bool>);
  let prev_request = StoredValue::new(0u32);
  Effect::new(move |_| {
    let current_index = index.get();
    let current_answered = history.with(|history| history.get(current_index).copied().flatten());
    let old_index = prev_index.get_value();
    let old_answered = prev_answered.get_value();
    prev_index.set_value(current_index);
    prev_answered.set_value(current_answered);
    let request = focus_request.get();
    let old_request = prev_request.get_value();
    prev_request.set_value(request);

    if request != old_request {
      request_animation_frame(move || {
        if let Some(el) = statement_ref.get_untracked() {
          let _ = el.focus();
        }
      });
    } else if current_index == old_index && current_answered.is_some() && old_answered.is_none() {
      request_animation_frame(move || {
        if let Some(el) = verdict_ref.get_untracked() {
          let _ = el.focus();
        }
      });
    } else if current_index != old_index && current_answered.is_none() {
      request_animation_frame(move || {
        if let Some(el) = statement_ref.get_untracked() {
          let _ = el.focus();
        }
      });
    }
  });

  view! {
    <ModernPanel
      class="md-conf-drill"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("exam.confusables-drill-panel")
      meta=meta
    >
      <div class="md-conf-drill-body">
        <div class="md-conf-progress">
          <ModernProgressRail states=progress_states aria_label=rail_label />
        </div>

        <div class="md-conf-drill-meta">
          <span class="md-conf-qcode md-mono">
            {move || format!("Q {:02}", index.get() + 1)}
          </span>
          {move || {
            let current = index.get();
            history
              .with(|history| history.get(current).copied().flatten())
              .and_then(|_| {
                let item = &CONFUSABLE_QUIZ[current];
                let topic_index = group_index(item.topic)?;
                let topic_no = group_no(topic_index);
                let topic_name = core_text_tracked(item.topic);
                let related = t("exam.related-topic");
                Some(view! {
                  <span class="md-conf-topic">
                    {related}
                    <b class="md-mono">{topic_no}</b>
                    " · "
                    {topic_name}
                  </span>
                })
              })
          }}
        </div>

        <p class="md-conf-statement" tabindex="-1" node_ref=statement_ref>
          {move || kt_tracked(CONFUSABLE_QUIZ[index.get()].statement)}
        </p>

        <div class="md-conf-answers">
          {move || {
            let current = index.get();
            let item = &CONFUSABLE_QUIZ[current];
            let outcome = history.with(|history| history.get(current).copied().flatten());
            [true, false]
              .into_iter()
              .map(|value| {
                let is_right = value == item.answer;
                let picked = outcome.map(|correct| chosen_answer(item.answer, correct) == value);
                let state_class = if outcome.is_none() {
                  ""
                } else if is_right {
                  " md-conf-answer--right"
                } else if picked == Some(true) {
                  " md-conf-answer--wrong"
                } else {
                  ""
                };
                let disabled = outcome.is_some();
                let label_key = if value {
                  "exam.correct-label"
                } else {
                  "exam.wrong-label"
                };
                let icon = if value { MIcon::Check } else { MIcon::Close };
                let on_click = Callback::new(move |()| on_answer.run(value));
                view! {
                  <Button
                    variant=Variant::Outline
                    class=cn(&["md-conf-answer", state_class])
                    disabled=Signal::derive(move || disabled)
                    on_click=on_click
                  >
                    <span>{move || t(label_key)}</span>
                    <ModernIcon kind=icon />
                    {(picked == Some(true))
                      .then(|| {
                        view! {
                          <span class="md-conf-answer-tag">
                            {move || t("exam.confusables-answer-you-picked")}
                          </span>
                        }
                      })}
                    {(outcome.is_some() && is_right)
                      .then(|| {
                        view! {
                          <span class="md-conf-answer-tag">
                            {move || t("exam.correct-answer")}
                          </span>
                        }
                      })}
                  </Button>
                }
              })
              .collect_view()
          }}
        </div>

        {move || {
          let current = index.get();
          let item = &CONFUSABLE_QUIZ[current];
          let correctness = history.with(|history| {
            history.get(current).copied().flatten()
          })?;
          let is_right = correctness;
          let (tone, verdict) = if is_right {
            ("right", t("exam.correct"))
          } else {
            ("wrong", t("exam.wrong"))
          };
          let choice = chosen_answer(item.answer, is_right);
          let choice_label = if choice {
            t("exam.correct-label")
          } else {
            t("exam.wrong-label")
          };
          let answer_label = if item.answer {
            t("exam.correct-label")
          } else {
            t("exam.wrong-label")
          };
          let your_choice = format!(
            "{}{} · {}{}",
            t("exam.confusables-your-choice"),
            choice_label,
            t("exam.correct-answer-prefix"),
            answer_label
          );
          let explain = kt_tracked(item.explain);
          let topic_index = group_index(item.topic);
          let topic_name = core_text_tracked(item.topic);
          let topic_label = topic_index
            .map(|group| format!("{} {topic_name}", group_no(group)))
            .unwrap_or_else(|| topic_name.clone());
          let related = t("exam.related-topic");
          let is_last = current + 1 >= total;
          let next_label = if is_last {
            t("exam.confusables-view-result")
          } else {
            t("exam.next")
          };
          let next_click = Callback::new(move |()| on_next.run(()));

          Some(view! {
            <div class="md-conf-feedback">
              <div
                class="md-conf-verdict"
                data-tone=tone
                role="status"
                tabindex="-1"
                node_ref=verdict_ref
              >
                {verdict}
                <span class="md-conf-correct">{your_choice}</span>
              </div>
              <p class="md-conf-explain">{explain}</p>
              <div class="md-conf-related">
                <span>
                  {related}
                  <b>{topic_label}</b>
                </span>
                {topic_index
                  .map(|group| {
                    let review_click = Callback::new(move |()| on_review.run(group));
                    view! {
                      <Button
                        variant=Variant::Ghost
                        size=Size::Sm
                        class="md-conf-review"
                        on_click=review_click
                      >
                        <ModernIcon kind=MIcon::Book />
                        {move || t("exam.review-table")}
                      </Button>
                    }
                  })}
              </div>
              <div class="md-conf-next">
                <Button variant=Variant::Default arrow=true on_click=next_click>
                  {next_label}
                </Button>
              </div>
            </div>
          })
        }}
      </div>
    </ModernPanel>
  }
}
