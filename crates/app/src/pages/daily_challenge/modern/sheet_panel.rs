//! 答题卡（答题中右栏）：5×2 方格、已答 / 未答图例、一条规则注。
//!
//! 格子只做定位：点题号滚到对应题卡（一次 `scroll_into_view` 等价动作），不改变答案、
//! 不改变题目顺序，也不挂滚动监听伪造「当前题」。窄屏这一块排到题目流之前，
//! 是「先看到进度，再开始答题」的顺序。

use leptos::prelude::*;

use crate::i18n::{t, tp};
use crate::kit_modern::{ModernAnswerCell, ModernPanel, Verdict};
use crate::ui::TextValue;

use super::model::Readings;
use super::{jump_to, session_offset};

/// 答题卡。
#[component]
pub(super) fn SheetPanel(readings: Readings) -> impl IntoView {
  let total = Signal::derive(move || readings.tally.with(|t| t.total()));
  // 格子只关心「答没答」：对错变化（答对改答错）不该重建整组按钮。
  let flags = Memo::new(move |_| {
    readings
      .verdicts
      .with(|v| v.iter().map(|x| *x != Verdict::Blank).collect::<Vec<_>>())
  });
  let meta = Signal::derive(move || {
    tp(
      "common.questions",
      total.get() as u32,
      &[&total.get().to_string()],
    )
  });

  view! {
    <ModernPanel title=TextValue::i18n("exam.answer-card") meta=TextValue::from(meta)>
      <div class="md-daily-sheet">
        <div class="md-daily-sheet-grid" role="group" aria-label=Signal::derive(move || t("exam.answer-card"))>
          {move || {
            flags
              .get()
              .into_iter()
              .enumerate()
              .map(|(i, done)| {
                let number = i + 1;
                view! {
                  <ModernAnswerCell
                    number=number
                    text=format!("{number:02}")
                    answered=done
                    verdict=None
                    short_state=true
                    on_pick=Callback::new(move |_| jump_to(number, session_offset()))
                  />
                }
              })
              .collect_view()
          }}
        </div>

        <ul class="md-legend">
          <li><span class="md-dot md-dot-answered"></span>{move || t("exam.answered-summary")}</li>
          <li><span class="md-dot"></span>{move || t("exam.unanswered-filter")}</li>
        </ul>
        <p class="md-daily-note">
          {move || t("exam.tap-a-number-to")} " · " {move || t("learning.daily-unanswered-counted-wrong")}
        </p>
      </div>
    </ModernPanel>
  }
}
