//! 单位前缀面板（设计板 `PREFIXES`）：SI 前缀 / 倍数 / 易错换算。

use ham_web_core::reference::UNIT_PREFIXES;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernNoteRow;
use crate::ui::{Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PrefixesPanel() -> impl IntoView {
  // 量级区间的两端读数据表本身（首尾两条的倍数），不手抄：增删前缀时 meta 跟着变。
  // 表非空由 `crates/core` 的单测保证，`map_or` 只是不 panic 的兜底。
  let low = UNIT_PREFIXES.first().map_or("", |p| p.1);
  let high = UNIT_PREFIXES.last().map_or("", |p| p.1);
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-prefixes-panel"))
      meta=ViewFn::from(move || tf("exam.reference-prefixes-meta", &[low, high]))
    >
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-prefixes-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("radio.prefix")}</TableHeader>
            <TableHeader class="w-px whitespace-nowrap">{move || t("knowledge.multiplier")}</TableHeader>
            <TableHeader>{move || t("knowledge.example")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {UNIT_PREFIXES
            .iter()
            .map(|&(prefix, factor, example)| {
              view! {
                <TableRow>
                  <TableHeader scope="row" class="md-mono">{move || kt_tracked(prefix)}</TableHeader>
                  <TableCell class="md-mono whitespace-nowrap">{factor}</TableCell>
                  <TableCell class="md-muted">{move || kt_tracked(example)}</TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernNoteRow>
        <span class="md-muted md-sm">{move || t("exam.reference-prefixes-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}
