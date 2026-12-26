//! 简语练习（现代风）：看简语选释义 / 看释义选简语，两个题型共用这一个组件。
//!
//! 池固定为常用 Q 简语，不受搜索与「常用 / 全部」影响（现有口径）。四选一、答后禁用、
//! 下一题、对 / 错计数都不落盘；分数刷新即归零。
//!
//! 两个题型只在三处不同：出题函数、题面是 Q 码还是释义、选项排法（带 A–D 键位的单列 /
//! 居中等宽的两列）。判分、反馈、焦点处理只写这一份。

use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::qcode::{
  ChoiceQuestion, common_qcode_pool, qcode_question, qcode_reverse_question,
};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::{
  ChoiceDrill, DrillState, MIcon, ModernDrillOption, ModernDrillPanel, ModernDrillPrompt,
  ModernIcon,
};
use crate::ui::{Button, Size, Variant};
use crate::util::random;

/// 练习题型。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum DrillKind {
  /// 练习 01：题面是简语，选项是含义。
  QToMeaning,
  /// 练习 02：题面是含义，选项是简语。
  MeaningToQ,
}

/// 一组简语练习。
#[component]
pub(super) fn Drill(entries: &'static [GlossaryEntry], kind: DrillKind) -> impl IntoView {
  let forward = kind == DrillKind::QToMeaning;
  let pool = StoredValue::new(common_qcode_pool(entries));
  let draw = move || {
    pool.with_value(|pool| match kind {
      DrillKind::QToMeaning => qcode_question(pool, &mut random),
      DrillKind::MeaningToQ => qcode_reverse_question(pool, &mut random),
    })
  };
  // 选项已去重；记下标就能判定错选项，无须复制释义，也不受译文相同的影响。
  let drill = ChoiceDrill::<ChoiceQuestion, usize>::new(draw());
  let question = drill.question;
  let outcome = drill.outcome;
  let feedback = move || outcome.get().map(|pick| pick.ok);
  // 换题时保留实时区域，仅题池不可用时才替换为整块空态。
  let unavailable = Memo::new(move |_| question.with(Option::is_none));

  let score = Signal::derive(move || {
    tf(
      "knowledge.qcode-score",
      &[
        &drill.correct.get().to_string(),
        &drill.wrong.get().to_string(),
      ],
    )
  });
  let label = Signal::derive(move || match kind {
    DrillKind::QToMeaning => t("knowledge.qcode-drill-q"),
    DrillKind::MeaningToQ => t("knowledge.qcode-drill-reverse"),
  });
  let title = Signal::derive(move || match kind {
    DrillKind::QToMeaning => t("knowledge.q-code-quiz"),
    DrillKind::MeaningToQ => t("knowledge.q-code-reverse-quiz"),
  });
  view! {
    <ModernDrillPanel label=label score=score aria_label=title>
      <h2 class="sr-only">{move || title.get()}</h2>

      {move || {
        // 出题失败：空态替掉题面 / 选项 / 反馈三块，底部「下一题」按 `question` 置灰。
        if unavailable.get() {
          return view! {
            <p class="md-drill-feedback" role="status" aria-live="polite">
              {move || t("knowledge.qcode-drill-unavailable")}
            </p>
          }
            .into_any();
        }
        view! {
          {if forward {
            view! {
              <ModernDrillPrompt
                label=Signal::derive(move || t("knowledge.what-does-this-q"))
                code=Signal::derive(move || {
                  question
                    .with(|q| q.as_ref().map(|q| crate::data::kt_tracked(q.prompt.as_str())))
                    .unwrap_or_default()
                })
              />
            }
              .into_any()
          } else {
            view! {
              <ModernDrillPrompt
                label=Signal::derive(move || t("knowledge.which-q-code-matches"))
                text=Signal::derive(move || {
                  question
                    .with(|q| q.as_ref().map(|q| crate::data::kt_tracked(q.prompt.as_str())))
                    .unwrap_or_default()
                })
              />
            }
              .into_any()
          }}

          <div class=if forward { "md-drill-options" } else { "md-drill-options md-drill-options-grid" }>
            {move || {
              let Some(current) = question.get() else {
                return ().into_any();
              };
              current
                .options
                .into_iter()
                .enumerate()
                .map(|(i, text)| {
                  let is_answer = text == current.answer;
                  let state = Signal::derive(move || match outcome.get() {
                    Some(_) if is_answer => DrillState::Right,
                    Some(pick) if pick.chosen == i => DrillState::Wrong,
                    _ => DrillState::Idle,
                  });
                  let disabled = Signal::derive(move || outcome.get().is_some());
                  let verdict = Signal::derive(move || t("exam.correct-label"));
                  let on_click = Callback::new(move |()| drill.answer(i, is_answer));
                  if forward {
                    view! {
                      <ModernDrillOption
                        key=((b'A' + i as u8) as char).to_string()
                        state=state
                        disabled=disabled
                        verdict=verdict
                        on_click=on_click
                      >
                        {move || crate::data::kt_tracked(&text)}
                      </ModernDrillOption>
                    }
                      .into_any()
                  } else {
                    view! {
                      <ModernDrillOption
                        state=state
                        center=true
                        disabled=disabled
                        verdict=verdict
                        on_click=on_click
                      >
                        {move || crate::data::kt_tracked(&text)}
                      </ModernDrillOption>
                    }
                      .into_any()
                  }
                })
                .collect_view()
                .into_any()
            }}
          </div>

          // 反馈容器常驻、只换内容：读屏只播报「已有的实时区域里文字变了」，
          // 随内容新建的 `role=status` 节点常常不会被念。
          <p
            class="md-drill-feedback"
            role="status"
            aria-live="polite"
            data-state=move || match feedback() {
              Some(true) => Some("right"),
              Some(false) => Some("wrong"),
              None => None,
            }
          >
            {move || match feedback() {
              None => view! { {move || t("knowledge.qcode-feedback-idle")} }.into_any(),
              Some(true) => {
                view! {
                  <ModernIcon kind=MIcon::Check />
                  {move || t("learning.correct")}
                  " · "
                  // 反馈里要展示的 Q 码：正向题是题面，反向题是答案。
                  {move || {
                    question.with(|q| {
                      q.as_ref()
                        .map(|q| {
                          let text = if forward { &q.prompt } else { &q.answer };
                          crate::data::kt_tracked(text.as_str())
                        })
                    })
                  }}
                }
                  .into_any()
              }
              Some(false) => {
                view! {
                  {move || t("exam.correct-answer-prefix")}
                  {move || {
                    question
                      .with(|q| q.as_ref().map(|q| crate::data::kt_tracked(q.answer.as_str())))
                      .unwrap_or_default()
                  }}
                }
                  .into_any()
              }
            }}
          </p>
        }
          .into_any()
      }}

      <div class="md-drill-foot">
        // 面板头已经有同一份分数，这里只是视觉上贴着按钮（设计板如此），不再让读屏念第二遍。
        <span class="md-drill-score" aria-hidden="true">{move || score.get()}</span>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          node_ref=drill.next_ref
          disabled=unavailable
          on_click=Callback::new(move |_| drill.advance(draw, || {}))
        >
          {move || t("exam.next")}
        </Button>
      </div>
    </ModernDrillPanel>
  }
}
