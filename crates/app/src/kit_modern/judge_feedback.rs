//! 判读判定带（设计板 `.s9-rst-feedback`）：判定 + 说明是 live region，右侧放「下一题」。
//!
//! 与 `ModernDrillPanel`（简语速查的紧凑练习卡）的分工：那是自带头尾的整张小练习卡；
//! 这里是练习面板里**答后反馈**这一段独立带：三态（未答 / 答对 / 答错）只换颜色、
//! 图标与文字，不位移；下一题留在 live region 外，避免读屏把按钮文案一并播报。

use leptos::prelude::*;

use super::{ChoiceOutcome, MIcon, ModernIcon};
use crate::i18n::t;

/// 判定带语气：未答（—）/ 答对 / 答错。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum JudgeTone {
  #[default]
  Idle,
  Right,
  Wrong,
}

impl From<Option<bool>> for JudgeTone {
  fn from(result: Option<bool>) -> Self {
    match result {
      None => Self::Idle,
      Some(true) => Self::Right,
      Some(false) => Self::Wrong,
    }
  }
}

impl<C> From<Option<ChoiceOutcome<C>>> for JudgeTone {
  fn from(outcome: Option<ChoiceOutcome<C>>) -> Self {
    Self::from(outcome.map(|pick| pick.ok))
  }
}

impl JudgeTone {
  /// `data-tone` 的取值。
  #[must_use]
  pub const fn attr(self) -> &'static str {
    match self {
      Self::Idle => "idle",
      Self::Right => "right",
      Self::Wrong => "wrong",
    }
  }

  /// 判定词与语气始终一致；未答时不播报占位符。
  #[must_use]
  pub fn verdict(self) -> Option<String> {
    match self {
      Self::Idle => None,
      Self::Right => Some(t("exam.prefixes-correct")),
      Self::Wrong => Some(t("exam.prefixes-wrong")),
    }
  }
}

/// 判读判定带：左侧 live region（判定 + 说明），右侧由调用方放「下一题」。
#[component]
pub fn ModernJudgeFeedback(
  /// 判定语气。
  #[prop(into)]
  tone: Signal<JudgeTone>,
  /// 补充说明（正确答案含义 / 未答提示）。
  #[prop(into)]
  detail: Signal<String>,
  children: Children,
) -> impl IntoView {
  view! {
    <div class="md-judge-band" data-tone=move || tone.get().attr()>
      <div class="md-judge-live" role="status" aria-live="polite" aria-atomic="true">
        <span class="md-judge-verdict">
          <span class="md-judge-verdict-icon" data-icon="right" aria-hidden="true">
            <ModernIcon kind=MIcon::Check />
          </span>
          <span class="md-judge-verdict-icon" data-icon="wrong" aria-hidden="true">
            <ModernIcon kind=MIcon::Close />
          </span>
          {move || match tone.get().verdict() {
            Some(text) => view! { <b>{text}</b> }.into_any(),
            None => view! { <b aria-hidden="true">"—"</b> }.into_any(),
          }}
        </span>
        <span class="md-judge-answer">{move || detail.get()}</span>
      </div>
      <span class="md-judge-next">{children()}</span>
    </div>
  }
}
