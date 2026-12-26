//! 发射类别面板（设计板 `EMISSION`）：ITU 标识全表 + 标识的构成。
//!
//! 主表列全 `core::reference::EMISSION_TYPES`（行数读数据表）；构成表是设计板的
//! 「必要带宽 + 3 位类别 + 附加特性」，三列数据在窄栏里收成两列：示例跟在同一行的
//! 含义下面（`例：…`），不再单独占一列。

use ham_web_core::reference::{EMISSION_DESIGNATION, EMISSION_TYPES};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernNoteRow, ModernTableBlock};
use crate::ui::{Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn EmissionPanel() -> impl IntoView {
  let types = EMISSION_TYPES.len();
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-emission-panel"))
      meta=ViewFn::from(move || {
        tf("exam.reference-emission-meta", &[&types.to_string()])
      })
    >
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-emission-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("exam.designator")}</TableHeader>
            <TableHeader>{move || t("exam.name")}</TableHeader>
            <TableHeader>{move || t("radio.notes")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {EMISSION_TYPES
            .iter()
            .map(|e| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="md-mono">{e.code}</TableHeader>
                  <TableCell>{move || kt_tracked(e.name)}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(e.desc)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernTableBlock
        label=Signal::derive(move || t("exam.reference-designation"))
        meta=Signal::derive(move || t("exam.reference-designation-meta"))
        headers=vec![
          "knowledge.composition",
          "exam.reference-designation-col-meaning",
        ]
      >
        {EMISSION_DESIGNATION
          .iter()
          .map(|&(part, meaning, example)| {
            view! {
              <TableRow>
                <TableHeader scope="row" class="whitespace-nowrap">
                  {move || kt_tracked(part)}
                </TableHeader>
                <TableCell>
                  <span>{move || kt_tracked(meaning)}</span>
                  <span class="mt-1 block md-muted md-sm">
                    {move || tf("exam.reference-designation-example", &[&kt_tracked(example)])}
                  </span>
                </TableCell>
              </TableRow>
            }
          })
          .collect_view()}
      </ModernTableBlock>
      <ModernNoteRow>
        <span class="md-muted md-sm">{move || t("exam.reference-emission-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
