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
use leptos::html;
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::{
  DrillState, MIcon, ModernDrillOption, ModernDrillPanel, ModernDrillPrompt, ModernIcon,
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
  // `None`：池不足 4 条或凑不齐 4 个不同选项（口径在 `ham_web_core::qcode`）。
  // 此时渲染一条空态并把「下一题」置灰，而不是留一块没有题面的空面板。
  let question = RwSignal::new(None::<ChoiceQuestion>);
  let feedback = RwSignal::new(None::<bool>);
  let picked = RwSignal::new(None::<String>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);
  let next_btn = NodeRef::<html::Button>::new();

  let load_next = move || {
    let pool = common_qcode_pool(entries);
    let mut rng = random;
    let next = match kind {
      DrillKind::QToMeaning => qcode_question(&pool, &mut rng),
      DrillKind::MeaningToQ => qcode_reverse_question(&pool, &mut rng),
    };
    question.set(next);
    feedback.set(None);
    picked.set(None);
  };
  load_next();

  let judge = Callback::new(move |chosen: String| {
    // 选项的 `disabled` 下一帧才生效：这里再守一道，快速连点不会重复计分。
    if feedback.with_untracked(Option::is_some) {
      return;
    }
    let Some(answer) = question.with_untracked(|q| q.as_ref().map(|q| q.answer.clone())) else {
      return;
    };
    let ok = answer == chosen;
    if ok {
      correct.update(|v| *v += 1);
    } else {
      wrong.update(|v| *v += 1);
    }
    picked.set(Some(chosen));
    feedback.set(Some(ok));
    // 判分后所有选项都禁用，焦点会掉回 `body`：移到「下一题」，键盘用户可以直接继续。
    if let Some(btn) = next_btn.get_untracked() {
      let _ = btn.focus();
    }
  });

  let score = Signal::derive(move || {
    tf(
      "knowledge.qcode-score",
      &[&correct.get().to_string(), &wrong.get().to_string()],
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
        if question.with(Option::is_none) {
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
                .iter()
                .enumerate()
                .map(|(i, opt)| {
                  let state_opt = opt.clone();
                  let answer = current.answer.clone();
                  let state = Signal::derive(move || match feedback.get() {
                    None => DrillState::Idle,
                    Some(_) if state_opt == answer => DrillState::Right,
                    Some(_) if picked.with(|p| p.as_deref() == Some(state_opt.as_str())) => {
                      DrillState::Wrong
                    }
                    Some(_) => DrillState::Idle,
                  });
                  let click_opt = opt.clone();
                  let text_opt = opt.clone();
                  let disabled = Signal::derive(move || feedback.get().is_some());
                  let verdict = Signal::derive(move || t("exam.correct-label"));
                  let on_click = Callback::new(move |()| judge.run(click_opt.clone()));
                  if forward {
                    view! {
                      <ModernDrillOption
                        key=((b'A' + i as u8) as char).to_string()
                        state=state
                        disabled=disabled
                        verdict=verdict
                        on_click=on_click
                      >
                        {move || crate::data::kt_tracked(&text_opt)}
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
                        {move || crate::data::kt_tracked(&text_opt)}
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
            data-state=move || match feedback.get() {
              Some(true) => Some("right"),
              Some(false) => Some("wrong"),
              None => None,
            }
          >
            {move || match feedback.get() {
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
          node_ref=next_btn
          disabled=Signal::derive(move || question.with(Option::is_none))
          on_click=Callback::new(move |_| load_next())
        >
          {move || t("exam.next")}
        </Button>
      </div>
    </ModernDrillPanel>
  }
}
