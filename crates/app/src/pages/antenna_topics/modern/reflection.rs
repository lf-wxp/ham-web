//! 04 地面反射条：自由空间基准 + 理想大地 +4.8–6.9 dB、平均大地 +3.2–5.6 dB（按 0–7 dB
//! 归一）。区间与条位由 `ATP_REFLECTION_ROWS` 与 `atp_reflection_bar` 派生。

use ham_web_core::antenna_topics::ATP_REFLECTION_ROWS;
use leptos::prelude::*;

use super::labels::{
  REFL_LABEL_KEYS, reflection_axis_end, reflection_bar_style, reflection_value_text,
};
use crate::i18n::t;

#[component]
pub(super) fn AtpReflection() -> impl IntoView {
  let rows = ATP_REFLECTION_ROWS
    .iter()
    .enumerate()
    .map(|(index, row)| {
      let Some(&label_key) = REFL_LABEL_KEYS.get(index) else {
        return ().into_any();
      };
      let style = reflection_bar_style(row);
      let value = reflection_value_text(row);
      view! {
        <div class="md-atp-refl-row" data-tone=row.tone>
          <span>{move || t(label_key)}</span>
          <i class="md-atp-refl-track" aria-hidden="true">
            <b style=style></b>
          </i>
          <span class="md-atp-refl-val md-mono">{value}</span>
        </div>
      }
      .into_any()
    })
    .collect_view();
  let axis_end = reflection_axis_end();

  view! {
    <div class="md-atp-refl">
      <div class="md-atp-rig-head">
        <span>{move || t("knowledge.atp-refl-title")}</span>
        <span class="md-mono">{move || t("knowledge.atp-refl-meta")}</span>
      </div>
      <div class="md-atp-refl-row" data-tone="muted">
        <span>{move || t("tools.nec-ground-free")}</span>
        <i class="md-atp-refl-track" aria-hidden="true">
          <b style="left:0;width:0"></b>
        </i>
        <span class="md-atp-refl-val md-mono">{move || t("knowledge.atp-refl-free-value")}</span>
      </div>
      {rows}
      <div class="md-atp-refl-axis md-mono" aria-hidden="true">
        <span>"0"</span>
        <span>{axis_end}</span>
      </div>
      <p class="md-atp-rig-note">{move || t("knowledge.atp-refl-note")}</p>
    </div>
  }
}
