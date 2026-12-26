//! 依据与核对面板（设计板 `SOURCE`）：每块数据的来源与时效。
//!
//! 全部条目来自 `ham_web_core::reference` 的编译期常量；页面不写第二份表。

use ham_web_core::reference::KNOWLEDGE_SOURCES;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::ModernNoteRow;
use crate::ui::{
  Badge, BadgeTone, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow,
};

#[component]
pub(super) fn SourcesPanel() -> impl IntoView {
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-sources-panel"))
      meta=ViewFn::from(move || t("exam.reference-sources-meta"))
    >
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-sources-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("knowledge.domain")}</TableHeader>
            <TableHeader>{move || t("knowledge.source")}</TableHeader>
            <TableHeader>{move || t("radio.notes")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {KNOWLEDGE_SOURCES
            .iter()
            .map(|&(field, source, note)| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="whitespace-nowrap">
                    {move || kt_tracked(field)}
                  </TableHeader>
                  <TableCell>{move || kt_tracked(source)}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(note)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernNoteRow
        bordered=true
        aside=ViewFn::from(|| {
          view! {
            <Badge tone=BadgeTone::Neutral>{move || t("exam.reference-badge-static")}</Badge>
            <Badge tone=BadgeTone::Green>{move || t("exam.reference-badge-local")}</Badge>
          }
        })
      >
        <span class="md-muted md-sm">{move || t("exam.reference-sources-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
