//! 练习场景三格：你 / 对方 / 你测得对方信号（呼号、网格与报告都由场景状态派生）。

use ham_web_core::ft8_practice::{Session, report_text};
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn BenchScenario(session: RwSignal<Session>) -> impl IntoView {
  let me = move || {
    session.with(|s| {
      let sc = s.scenario();
      format!("{} · {}", sc.me, sc.me_grid)
    })
  };
  let them = move || {
    session.with(|s| {
      let sc = s.scenario();
      format!("{} · {}", sc.them, sc.them_grid)
    })
  };
  let report = move || session.with(|s| format!("{} dB", report_text(s.scenario().my_report)));

  view! {
    <div class="md-ft8-scenario" data-testid="practice-scenario">
      <div class="md-ft8-scenario-cell">
        <span class="md-ft8-scenario-label">
          {move || t("radio.practice-speaker-me")}
        </span>
        " "
        <span class="md-ft8-scenario-value md-mono">{me}</span>
      </div>
      <div class="md-ft8-scenario-cell">
        <span class="md-ft8-scenario-label">
          {move || t("radio.practice-speaker-them")}
        </span>
        " "
        <span class="md-ft8-scenario-value md-mono">{them}</span>
      </div>
      <div class="md-ft8-scenario-cell">
        <span class="md-ft8-scenario-label">
          {move || t("knowledge.ft8-scenario-report-label")}
        </span>
        " "
        <span class="md-ft8-scenario-value md-mono">{report}</span>
        " "
        <span class="md-ft8-scenario-note">
          {move || t("knowledge.ft8-scenario-report-note")}
        </span>
      </div>
    </div>
  }
}
