//! 电平面板（设计板 `LEVELS`）：50Ω 下的换算公式 + 功率与 dBm 对照。
//!
//! 两块表共用一张面板：上半是 8 条换算（端口电压 / 电动势 / dBW），下半是功率对照，
//! 两块的条数都读数据表本身，不手抄。

use ham_web_core::reference::{LEVEL_CONVERSIONS, POWER_DBM_TABLE};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernNoteRow, ModernTableBlock};
use crate::ui::{TableCell, TableHeader, TableRow};

#[component]
pub(super) fn LevelsPanel() -> impl IntoView {
  let conv_rows = LEVEL_CONVERSIONS.len();
  let power_rows = POWER_DBM_TABLE.len();
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-levels-panel"))
      meta=ViewFn::from(move || t("exam.reference-levels-meta"))
    >
      <div class="flex flex-col">
        <ModernTableBlock
          label=Signal::derive(move || t("exam.reference-levels-conv"))
          meta=Signal::derive(move || {
            tf("exam.reference-levels-conv-meta", &[&conv_rows.to_string()])
          })
          headers=vec![
            "knowledge.conversion",
            "knowledge.formula",
            "radio.notes",
          ]
        >
          {LEVEL_CONVERSIONS
            .iter()
            .map(|&(name, formula, note)| {
              view! {
                <TableRow>
                  <TableHeader scope="row">{move || kt_tracked(name)}</TableHeader>
                  <TableCell class="md-mono">{move || kt_tracked(formula)}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(note)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </ModernTableBlock>
        <ModernTableBlock
          label=Signal::derive(move || t("exam.reference-levels-power"))
          meta=Signal::derive(move || {
            tf("exam.reference-levels-power-meta", &[&power_rows.to_string()])
          })
          headers=vec!["contest.power", "morse.level", "radio.notes"]
        >
          {POWER_DBM_TABLE
            .iter()
            .map(|&(power, dbm, note)| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="md-mono">{move || kt_tracked(power)}</TableHeader>
                  <TableCell class="md-mono">{move || kt_tracked(dbm)}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(note)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </ModernTableBlock>
      </div>
      <ModernNoteRow>
        <span class="md-muted md-sm">{move || t("exam.reference-levels-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
