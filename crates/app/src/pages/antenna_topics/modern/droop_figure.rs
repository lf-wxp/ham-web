//! 01 下垂地网：0° / 30° / 45° / 60° 四行，条长按 0–60 Ω 归一（`ATP_DROOP_ROWS`）。

use ham_web_core::antenna_topics::{ATP_DROOP_ROWS, atp_droop_width};
use leptos::prelude::*;

use super::labels::{DROOP_LABEL_KEYS, droop_ohm_text};
use crate::i18n::t;

#[component]
pub(super) fn AtpDroopFigure() -> impl IntoView {
  let rows = ATP_DROOP_ROWS
    .iter()
    .enumerate()
    .map(|(index, row)| {
      let width = format!("width:{}", atp_droop_width(row.ohm));
      let ohm = droop_ohm_text(index);
      let Some(label_key) = DROOP_LABEL_KEYS.get(index).copied() else {
        return ().into_any();
      };
      view! {
        <div class="md-atp-droop-row" data-tone=row.tone>
          <span class="md-atp-droop-deg md-mono">{move || t(label_key)}</span>
          <i class="md-atp-droop-track" aria-hidden="true">
            <b style=width></b>
          </i>
          <span class="md-atp-droop-ohm md-mono">{ohm}</span>
        </div>
      }
      .into_any()
    })
    .collect_view();

  view! {
    <div class="md-atp-droop">{rows}</div>
    <p class="md-atp-rig-note">{move || t("knowledge.atp-droop-note")}</p>
  }
}
