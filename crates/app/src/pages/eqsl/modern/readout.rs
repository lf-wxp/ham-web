//! 四格读数：确认服务 `04` / LoTW 上传 `06` / Station Location `05` / 边界与说明 `08`。
//!
//! 四格都是 `F.readout` 的紧凑读数条（标签 / 数值 / 小注同一行，`space-between`）；
//! 数值与两个加数全部由 `ham_web_core::eqsl` 的集合长度派生，不写死演示数据。
//! 四格 → 两格（`<1024`）→ 一格（`<480`）。

use ham_web_core::eqsl::{eqsl_note_total, eqsl_service_count, lotw_field_count, lotw_step_count};
use leptos::prelude::*;

use super::labels::{fields_unit_text, notes_unit_text, pad2, services_unit_text, steps_unit_text};
use crate::i18n::t;

#[component]
pub(super) fn EqslReadout() -> impl IntoView {
  view! {
    <div
      class="md-eqsl-readout"
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      <div class="md-eqsl-readout-cell" role="listitem" data-kpi="services">
        <span class="md-label">{move || t("knowledge.eqsl-readout-services")}</span>
        <span class="md-eqsl-readout-value md-mono">
          {move || pad2(eqsl_service_count())}
        </span>
        <span class="md-label md-eqsl-readout-note">
          {move || services_unit_text()}
        </span>
      </div>
      <div class="md-eqsl-readout-cell" role="listitem" data-kpi="steps">
        <span class="md-label">{move || t("knowledge.eqsl-readout-steps")}</span>
        <span class="md-eqsl-readout-value md-mono">
          {move || pad2(lotw_step_count())}
        </span>
        <span class="md-label md-eqsl-readout-note">
          {move || steps_unit_text()}
        </span>
      </div>
      <div class="md-eqsl-readout-cell" role="listitem" data-kpi="fields">
        <span class="md-label">{move || t("knowledge.eqsl-readout-fields")}</span>
        <span class="md-eqsl-readout-value md-mono">
          {move || pad2(lotw_field_count())}
        </span>
        <span class="md-label md-eqsl-readout-note">
          {move || fields_unit_text()}
        </span>
      </div>
      <div class="md-eqsl-readout-cell" role="listitem" data-kpi="notes">
        <span class="md-label">{move || t("knowledge.eqsl-readout-notes")}</span>
        <span class="md-eqsl-readout-value md-mono">
          {move || pad2(eqsl_note_total())}
        </span>
        <span class="md-label md-eqsl-readout-note">
          {move || notes_unit_text()}
        </span>
      </div>
    </div>
  }
}
