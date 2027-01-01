//! 页头阶梯样本：三档横条（热度 + 档名 + 计数 + 百分比条）+ 20 格刻度 + 底注。
//!
//! 整块是 `role="img"` 的结构示意（读法由三语 `aria-label` 给出）；档名经 `kt_tracked`
//! 挂知识库词典，计数与百分比全部由 `WANTED_ENTITIES` 派生，不含实时读数或个人进度。

use ham_web_core::most_wanted::{WANTED_LEVELS, wanted_entity_count, wanted_level_counts};
use leptos::prelude::*;

use super::labels::{pad2, specimen_aria_text, specimen_foot_right_text, specimen_note_text};
use super::meter::RareMeter;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RareSpecimen() -> impl IntoView {
  let counts = wanted_level_counts();
  let total = wanted_entity_count().max(1);
  let bands = WANTED_LEVELS
    .iter()
    .enumerate()
    .map(|(index, lv)| {
      let count = counts.get(index).copied().unwrap_or(0);
      let pct = (count * 100 + total / 2) / total;
      view! {
        <div class="md-rare-ladder-band" data-tone=lv.tone>
          <RareMeter meter=lv.meter />
          <span class="md-rare-ladder-label">{move || kt_tracked(lv.label)}</span>
          <b class="md-mono">{pad2(count)}</b>
          <span class="md-rare-ladder-bar" aria-hidden="true">
            <i style=format!("width:{pct}%")></i>
          </span>
        </div>
      }
    })
    .collect_view();
  let ticks = (0..wanted_entity_count())
    .map(|_| view! { <i></i> })
    .collect_view();

  view! {
    <aside
      class="md-rare-specimen"
      role="img"
      aria-label=specimen_aria_text
    >
      <div class="md-rare-specimen-head">
        <span class="md-mono">{move || t("knowledge.rare-specimen-head")}</span>
        <span class="md-mono">{move || t("knowledge.rare-specimen-tag")}</span>
      </div>
      <div class="md-rare-ladder">{bands}</div>
      <div class="md-rare-specimen-ticks" aria-hidden="true">{ticks}</div>
      <p class="md-rare-specimen-note">{move || specimen_note_text()}</p>
      <div class="md-rare-specimen-foot">
        <span class="md-mono">{move || t("knowledge.rare-specimen-foot")}</span>
        <span class="md-mono">{move || specimen_foot_right_text()}</span>
      </div>
    </aside>
  }
}
