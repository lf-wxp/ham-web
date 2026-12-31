//! 样例纸面：顶栏（文件名 / 行数 / `样例 · 非实测`）+ 01 头信息区段 + 02 QSO 行区段
//! + END-OF-LOG 行。
//!
//! 头信息 16 行按 `CABRILLO_HEADER_LINES` 的顺序排成两列（01–10 / 11–16），
//! `LOCATION` / `NAME` / `SOAPBOX` 只留键名并挂「空值」签；样例行、样例分数与行号
//! 都是读法演示，不是通联日志实测（面板与顶栏都标「样例」）。

use ham_web_core::cabrillo::{CABRILLO_CONCEPTS, CABRILLO_SAMPLE_CONTEST, sample_line_count};
use leptos::prelude::*;

use super::HEADER_ID;
use super::header_lines::CbHeaderLines;
use super::labels::{sheet_aria_text, sheet_meta_text, zone_header_en_text};
use super::qso_zone::CbQsoZone;
use crate::i18n::t;
use crate::ui::Badge;

#[component]
pub(super) fn CbSheet() -> impl IntoView {
  view! {
    <div class="md-cb-sheet" role="group" aria-label=sheet_aria_text>
      <div class="md-cb-sheet-bar">
        <span class="md-cb-sheet-file md-mono">
          {format!("{CABRILLO_SAMPLE_CONTEST}.cbr")}
        </span>
        <span class="md-cb-sheet-meta md-mono">{move || sheet_meta_text()}</span>
        <Badge class="md-cb-tag-gold">{move || t("knowledge.cb-sample-tag")}</Badge>
      </div>

      <section
        class="md-cb-zone"
        id=HEADER_ID
        tabindex="-1"
        aria-labelledby="cb-header-title"
      >
        <div class="md-cb-zone-head">
          <span class="md-cb-zone-no md-mono">"01"</span>
          <h3 class="md-cb-zone-title" id="cb-header-title">
            {move || crate::data::core_text_tracked(CABRILLO_CONCEPTS[1].0)}
          </h3>
          <span class="md-cb-zone-en md-mono">{move || zone_header_en_text()}</span>
          <span class="md-cb-zone-note">{move || t("knowledge.cb-zone-header-note")}</span>
        </div>
        <CbHeaderLines />
        <p class="md-cb-zone-note-line">
          {move || t("knowledge.cb-zone-header-note-line")}
        </p>
      </section>

      <CbQsoZone />

      <div class="md-cb-end">
        <span class="md-cb-end-no md-mono">{sample_line_count()}</span>
        <code>"END-OF-LOG:"</code>
        <span class="md-cb-end-note">{move || t("knowledge.cb-end-note")}</span>
      </div>
    </div>
  }
}
