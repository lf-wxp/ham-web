//! 操作证权限面板（设计板 `LICENSE CLASSES`）：A / B / C 三类的频段与功率上限。
//!
//! 表格是全表：三行都来自 `core::reference::LICENSE_CLASSES`，功率上限按 30 MHz
//! 上下两侧分别给值，B / C 两类的差别只在短波段 —— 脚注把这件事点明。

use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernNoteRow;
use crate::ui::{
  Badge, BadgeTone, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow,
};

#[component]
pub(super) fn LicencePanel() -> impl IntoView {
  let title = Signal::derive(move || t("exam.reference-licence-panel"));
  let rows = LICENSE_CLASSES.len();
  view! {
    <SectionCard
      title=title
      meta=ViewFn::from(move || {
        tf("exam.reference-licence-meta", &[&rows.to_string()])
      })
    >
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-licence-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("exam.class-column")}</TableHeader>
            <TableHeader>{move || t("exam.frequency-range")}</TableHeader>
            <TableHeader>{move || t("exam.power-limit")}</TableHeader>
            <TableHeader>{move || t("radio.notes")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {LICENSE_CLASSES
            .iter()
            .map(|c| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="md-mono">
                    {move || tf("learning.class", &[c.class.label()])}
                  </TableHeader>
                  <TableCell>{move || kt_tracked(c.freq)}</TableCell>
                  <TableCell>{move || kt_tracked(c.power)}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(c.note)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernNoteRow
        bordered=true
        aside=ViewFn::from(|| {
          view! { <Badge tone=BadgeTone::Neutral>{move || t("exam.reference-badge-static")}</Badge> }
        })
      >
        <span class="md-muted md-sm">{move || t("exam.reference-licence-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
