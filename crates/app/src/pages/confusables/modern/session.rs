//! 本轮读数：当前题号、正确 / 错误 / 未答计数、图例与不落盘口径。
//!
//! 完成态下 DRILL 面板换成完成面板，这里保留同一份 19 段进度轨作为本轮记录；
//! 图例与计数全部来自同一份 `history`，不画第二张统计图。

use ham_web_core::confusables::QuizTally;
use leptos::prelude::*;

use super::{progress_label, rail_states};
use crate::i18n::{t, tp};
use crate::kit_modern::{ModernPanel, ModernProgressRail};
use crate::ui::TextValue;

#[component]
pub(super) fn ConfusablesSession(
  index: RwSignal<usize>,
  history: RwSignal<Vec<Option<bool>>>,
  finished: RwSignal<bool>,
  tallied: Memo<QuizTally>,
) -> impl IntoView {
  let total = history.with_untracked(Vec::len);

  let meta = TextValue::from(Signal::derive(move || {
    let n = total.to_string();
    tp("exam.confusables-session-order", total, &[&n])
  }));
  let current_no = Signal::derive(move || {
    if finished.get() {
      total
    } else {
      (index.get() + 1).min(total)
    }
  });
  let states = Signal::derive(move || {
    let current = index.get();
    let done = finished.get();
    history.with(|history| rail_states(history, current, done))
  });
  let rail_label = Signal::derive(move || progress_label(total, tallied.get()));

  view! {
    <ModernPanel
      class="md-conf-session"
      title=TextValue::i18n("exam.confusables-session-panel")
      meta=meta
    >
      <div class="md-conf-session-body">
        <div class="md-conf-session-score">
          <span class="md-mono">{move || format!("{:02}", current_no.get())}</span>
          <span class="md-conf-session-total md-mono">{format!(" / {total}")}</span>
        </div>

        <div class="md-conf-session-counts">
          <span>
            {move || t("exam.correct-label")}
            " "
            <b class="md-mono">{move || tallied.get().correct}</b>
          </span>
          <span>
            {move || t("exam.wrong-label")}
            " "
            <b class="md-mono">{move || tallied.get().wrong}</b>
          </span>
          <span>
            {move || t("exam.unanswered-filter")}
            " "
            <b class="md-mono">{move || tallied.get().unanswered}</b>
          </span>
        </div>

        <div
          class="md-conf-legend"
          role="group"
          aria-label=move || t("exam.confusables-legend-aria")
        >
          <span>
            <i data-state="right" aria-hidden="true"></i>
            {move || t("exam.correct-label")}
          </span>
          <span>
            <i data-state="wrong" aria-hidden="true"></i>
            {move || t("exam.wrong-label")}
          </span>
          <span>
            <i data-state="now" aria-hidden="true"></i>
            {move || t("shell.current")}
          </span>
          <span>
            <i data-state="todo" aria-hidden="true"></i>
            {move || t("exam.unanswered-filter")}
          </span>
        </div>

        {move || {
          finished
            .get()
            .then(|| {
              view! {
                <div class="md-conf-session-record">
                  <ModernProgressRail states=states aria_label=rail_label />
                </div>
              }
            })
        }}

        <p class="md-conf-session-note">
          {move || t("exam.confusables-session-note")}
        </p>
      </div>
    </ModernPanel>
  }
}
