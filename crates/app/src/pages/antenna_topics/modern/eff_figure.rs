//! 01 效率双读数：36 + 36 Ω → 50% / 36 + 14 Ω → 72%，条长按效率百分比，
//! 图下是「驻波比好 ≠ 效率高」的提醒。数字由 `ATP_EFFICIENCY_ROWS` 与
//! `ground_efficiency` 派生。

use ham_web_core::antenna_topics::{ATP_EFFICIENCY_ROWS, atp_efficiency_percent};
use leptos::prelude::*;

use super::labels::{eff_em_text, eff_foot_text, eff_percent_text, eff_top_text};
use crate::i18n::t;

#[component]
pub(super) fn AtpEffFigure() -> impl IntoView {
  let rows = ATP_EFFICIENCY_ROWS
    .iter()
    .enumerate()
    .map(|(index, row)| {
      let percent = atp_efficiency_percent(row).unwrap_or(0);
      let width = format!("width:{percent}%");
      let top = eff_top_text(row);
      let percent_text = eff_percent_text(row);
      let foot = eff_foot_text(index);
      let em = eff_em_text(index);
      let em_class = (index == 0).then_some("md-mono");
      view! {
        <div class="md-atp-eff-row" data-tone=row.tone>
          <div class="md-atp-eff-top">
            <span class="md-mono">{top}</span>
            <b class="md-mono">{percent_text}</b>
          </div>
          <div class="md-atp-eff-track" aria-hidden="true">
            <i style=width></i>
          </div>
          <div class="md-atp-eff-foot">
            <span>{foot}</span>
            <em class=em_class>{em}</em>
          </div>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-atp-eff">{rows}</div>
    <p class="md-atp-warn">{move || t("knowledge.atp-eff-warn")}</p>
  }
}
