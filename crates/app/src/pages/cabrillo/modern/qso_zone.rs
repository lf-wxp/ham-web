//! 02 QSO 行区段：区段头 + 原始行（等宽、可横滚）+ 11 列令牌 + 规则脚注。
//!
//! 原始行由 `sample_qso_line()` 派生；11 列的字段序与 `contest::cabrillo` 的 QSO 行
//! 一致，列标签与短注取 `CABRILLO_QSO_COLUMNS`。

use ham_web_core::cabrillo::{CABRILLO_CONCEPTS, sample_qso_line};
use leptos::prelude::*;

use super::QSO_ID;
use super::labels::zone_qso_en_text;
use super::qso_columns::CbQsoColumns;
use crate::i18n::t;

#[component]
pub(super) fn CbQsoZone() -> impl IntoView {
  view! {
    <section class="md-cb-zone" id=QSO_ID tabindex="-1" aria-labelledby="cb-qso-title">
      <div class="md-cb-zone-head">
        <span class="md-cb-zone-no md-mono">"02"</span>
        <h3 class="md-cb-zone-title" id="cb-qso-title">
          {move || crate::data::core_text_tracked(CABRILLO_CONCEPTS[2].0)}
        </h3>
        <span class="md-cb-zone-en md-mono">{move || zone_qso_en_text()}</span>
        <span class="md-cb-zone-note">{move || t("knowledge.cb-zone-qso-note")}</span>
      </div>
      <div
        class="md-cb-raw"
        tabindex="0"
        role="region"
        aria-label=move || t("knowledge.cb-raw-aria")
      >
        <code>{sample_qso_line()}</code>
      </div>
      <CbQsoColumns />
      <p class="md-cb-zone-note-line">
        {move || t("knowledge.cb-zone-qso-note-line")}
      </p>
    </section>
  }
}
