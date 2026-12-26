//! 判读计分行（设计板 `.s9-rst-scores`）：正确 / 错误两条计数 + 右侧口径注。
//!
//! 计数只在内存、刷新清零；0 时圆点退回次要色（`data-zero="1"`），不画总数 / 进度轨 ——
//! 判读练习没有固定题数。计数不做 `aria-live`，避免与判定带重复播报。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::TextValue;

/// 判读计分行。
#[component]
pub fn ModernJudgeScores(
  /// 本轮答对次数。
  #[prop(into)]
  correct: Signal<usize>,
  /// 本轮答错次数。
  #[prop(into)]
  wrong: Signal<usize>,
  /// 右侧口径注（「播放次数不限 · 刷新清零」）。
  #[prop(optional, into)]
  note: Option<TextValue>,
) -> impl IntoView {
  view! {
    <div class="md-judge-scores">
      <span
        class="md-judge-score"
        data-tone="right"
        data-zero=move || (correct.get() == 0).then_some("1")
      >
        <i aria-hidden="true"></i>
        {move || t("exam.correct-label")}
        <b class="md-mono">{move || correct.get()}</b>
      </span>
      <span
        class="md-judge-score"
        data-tone="wrong"
        data-zero=move || (wrong.get() == 0).then_some("1")
      >
        <i aria-hidden="true"></i>
        {move || t("exam.wrong-label")}
        <b class="md-mono">{move || wrong.get()}</b>
      </span>
      {note.map(|note| view! {
        <span class="md-judge-score-note">{move || note.get()}</span>
      })}
    </div>
  }
}
