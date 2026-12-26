//! 通联英语短句面板（设计板 `PHRASES`）：场景 / 英文短句 / 中文释义。
//!
//! 短句保留英文原文，中文只作释义，不替换朗读文本 —— 考试里要听 / 说的是英文。

use ham_web_core::reference::PHRASES;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernNoteRow;
use crate::ui::{Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PhrasesPanel() -> impl IntoView {
  let rows = PHRASES.len();
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-phrases-panel"))
      meta=ViewFn::from(move || {
        tf("exam.reference-phrases-meta", &[&rows.to_string()])
      })
    >
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-phrases-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("exam.reference-phrases-col-scene")}</TableHeader>
            <TableHeader>{move || t("exam.reference-phrases-col-en")}</TableHeader>
            <TableHeader>{move || t("exam.reference-phrases-col-zh")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {PHRASES
            .iter()
            .map(|p| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="whitespace-nowrap">
                    {move || kt_tracked(p.usage)}
                  </TableHeader>
                  <TableCell class="md-mono">{p.en}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(p.zh)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernNoteRow>
        <span class="md-muted md-sm">{move || t("exam.reference-phrases-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
