//! 练习记录：答对一步才追加一行（序号 + 说话人 + 等宽报文）。

use ham_web_core::ft8_practice::{Session, Speaker};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::log_count_text;
use crate::i18n::t;

#[component]
pub(super) fn PracticeLog(session: RwSignal<Session>) -> impl IntoView {
  let rows = move || {
    session
      .with(|s| s.log().to_vec())
      .into_iter()
      .enumerate()
      .map(|(index, entry)| {
        let who = match entry.speaker {
          Speaker::Me => "me",
          Speaker::Them => "them",
        };
        let speaker_key = match entry.speaker {
          Speaker::Me => "radio.practice-speaker-me",
          Speaker::Them => "radio.practice-speaker-them",
        };
        view! {
          <li class="md-ft8-log-row" data-who=who data-practice-entry=who>
            <span class="md-ft8-log-no md-mono" aria-hidden="true">
              {format_ordinal(index)}
            </span>
            <span class="md-ft8-log-who">{move || t(speaker_key)}</span>
            <span class="md-ft8-log-text md-mono">{entry.text.clone()}</span>
          </li>
        }
      })
      .collect_view()
  };

  view! {
    <div class="md-ft8-log">
      <div class="md-ft8-subhead">
        <span>{move || t("knowledge.ft8-log-panel")}</span>
        <span class="md-ft8-subhead-meta md-mono">
          {move || log_count_text(session.with(|s| s.log().len()))}
        </span>
      </div>
      <ol class="md-ft8-log-list" data-testid="practice-log">
        {rows}
      </ol>
      <p class="md-ft8-log-foot md-ft8-note">{move || t("knowledge.ft8-log-foot")}</p>
    </div>
  }
}
