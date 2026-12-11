//! 逐题结果条（设计板 `.s9-daily-verdict-strip`）：一排等宽小格，颜色 + 符号 + 无障碍名。
//!
//! 结算的只读结果条与复盘的跳题索引是**同一组格子**：传 `on_jump` 时格子是按钮，
//! 点击只回传题号（由调用方滚动到对应题卡），不改变判分；不传时是 `role="img"` 的只读格。
//! 外层是 `<ol>`、每格一个 `<li>`：设计 §6.2 要求逐题索引有列表语义，读屏能听出「第几项 / 共几项」。
//! 判分状态有颜色、符号与 `aria-label` 三条通道，灰度下仍可读。
//!
//! 与 `.md-cell`（答题卡方格，带题号、可多列）分工不同：这里的格子画的是**结论**
//! （✓ / ✗ / —），尺寸更小，适合结果面板与复盘头条这种「一行看完全部题」的位置。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::TextValue;

/// 单题结论。`Blank` 是未作答（不是答错：结算的「答错」另有计数）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
  Right,
  Wrong,
  Blank,
}

impl Verdict {
  const fn symbol(self) -> &'static str {
    match self {
      Self::Right => "✓",
      Self::Wrong => "✗",
      Self::Blank => "—",
    }
  }

  pub(crate) const fn slug(self) -> &'static str {
    match self {
      Self::Right => "right",
      Self::Wrong => "wrong",
      Self::Blank => "blank",
    }
  }

  fn label(self) -> String {
    match self {
      Self::Right => t("exam.correct-summary"),
      Self::Wrong => t("learning.wrong"),
      Self::Blank => t("exam.unanswered"),
    }
  }
}

/// 逐题结果条。
#[component]
pub fn ModernVerdictStrip(
  /// 按题目顺序的结论。
  #[prop(into)]
  verdicts: Signal<Vec<Verdict>>,
  /// 整组的无障碍名（「逐题结果」）。
  #[prop(optional, into)]
  label: Option<TextValue>,
  /// 传了就变成跳题索引（复盘用）：点击回传 0 起的题序。
  #[prop(optional)]
  on_jump: Option<Callback<usize>>,
) -> impl IntoView {
  let cells = move || {
    verdicts
      .get()
      .into_iter()
      .enumerate()
      .map(|(i, v)| {
        let aria = format!(
          "{} · {}",
          tf("exam.question-number", &[&(i + 1).to_string()]),
          v.label()
        );
        match on_jump {
          Some(jump) => view! {
            <li>
              <button
                type="button"
                class="md-verdict-cell"
                data-state=v.slug()
                aria-label=aria
                on:click=move |_| jump.run(i)
              >
                {v.symbol()}
              </button>
            </li>
          }
          .into_any(),
          None => view! {
            <li>
              <span class="md-verdict-cell" data-state=v.slug() role="img" aria-label=aria>
                {v.symbol()}
              </span>
            </li>
          }
          .into_any(),
        }
      })
      .collect_view()
  };

  view! {
    <ol
      class="md-verdict-strip"
      aria-label=move || label.as_ref().map(TextValue::get)
    >
      {cells}
    </ol>
  }
}
