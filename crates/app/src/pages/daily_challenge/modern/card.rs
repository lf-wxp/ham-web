//! 题卡：左缘 3px 状态轨 + 卡头第三件状态标签（已答 / 未答 / 答对 / 答错）。
//!
//! 题卡本身仍是全站唯一的 `QuestionCard`（题干、选项、判分、答案行都在那边）；
//! 这里只补每日挑战的两件页面级装饰与复盘时的解析卡。作答中不显示对错（`show_answer=false`），
//! 复盘只读、未答也亮出正确答案与解析。

use leptos::prelude::*;

use crate::components::common::ExplanationCard;
use crate::components::question_card::QuestionCard;
use crate::data::core_text_tracked;
use crate::i18n::t;
use crate::kit_modern::Verdict;

use super::super::DailyState;
use super::model::Readings;
use super::question_id;

/// 一道每日挑战题卡。
#[component]
pub(super) fn DailyQuestionCard(
  state: DailyState,
  readings: Readings,
  index: usize,
  total: usize,
  /// 复盘态：只读、显示对错、附可折叠解析。
  #[prop(optional)]
  review: bool,
) -> impl IntoView {
  let Some(question) = state.questions.with(|qs| qs.get(index).cloned()) else {
    return ().into_any();
  };

  // 卡头左件：`Q 01 / 10 · 1.1.1 法规与管理`（设计板口径，Q 号在前）。
  let code = question.p_code().map(ToOwned::to_owned);
  let name = question
    .p_code()
    .and_then(ham_web_core::categories::sub_category)
    .map(|c| c.name);
  let lead = Signal::derive(move || {
    let progress = format!("{} {:02} / {:02}", t("learning.rig-q"), index + 1, total);
    match (code.as_deref(), name) {
      (Some(code), Some(name)) => {
        format!("{progress} · {code} {}", core_text_tracked(name))
      }
      (Some(code), None) => format!("{progress} · {code}"),
      _ => progress,
    }
  });

  let answer_key = question.answer_key(index);
  let select_key = answer_key.clone();
  let selected = Signal::derive(move || {
    state
      .answers
      .with(|a| a.get(&select_key).cloned().unwrap_or_default())
  });
  let on_change = Callback::new(move |v: Vec<String>| {
    state.answers.update(|a| {
      if v.is_empty() {
        a.remove(&answer_key);
      } else {
        a.insert(answer_key.clone(), v);
      }
    });
  });

  // 结论读共用的 `Readings`：判分口径只在 `model::verdict_at` 一处，题卡不再自己比答案。
  let verdict = Signal::derive(move || {
    readings
      .verdicts
      .with(|verdicts| verdicts.get(index).copied().unwrap_or(Verdict::Blank))
  });

  let head_state = Signal::derive(move || match verdict.get() {
    Verdict::Right if review => format!("✓ {}", t("exam.correct-summary")),
    Verdict::Wrong if review => format!("✗ {}", t("learning.wrong")),
    Verdict::Blank if review => format!("— {}", t("exam.unanswered")),
    Verdict::Blank => t("exam.unanswered-filter"),
    Verdict::Right | Verdict::Wrong => t("exam.answered-summary"),
  });
  let track = move || match verdict.get() {
    Verdict::Right if review => "right",
    Verdict::Wrong if review => "wrong",
    Verdict::Blank => "blank",
    Verdict::Right | Verdict::Wrong => "done",
  };
  let explanation = Signal::stored(question.explanation.clone());

  view! {
    <div class="md-daily-item">
      <div class="md-daily-q" id=question_id(index + 1) data-state=track tabindex="-1">
        <QuestionCard
          index=index
          total=total
          question=question
          selected=selected
          on_change=on_change
          show_answer=Signal::stored(review)
          read_only=Signal::stored(review)
          reveal_unanswered=review
          bank=Some(state.bank.get_untracked())
          head_lead=Some(lead)
          head_state=Some(head_state)
        />
      </div>
      {review
        .then(|| view! { <ExplanationCard explanation=explanation /> })}
    </div>
  }
  .into_any()
}
