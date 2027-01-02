//! 02 查询结果字段表：SOTA 7 字段 / POTA 6 字段与页面显示位置。
//!
//! 表头与首列不换行，窄屏放进可横向滚动容器（`ui::Table` 溢出时自动给滚动区
//! `role="region"` + `tabindex="0"`）；行数与字段由 `PORTABLE_LOOKUP_FIELDS` 派生。

use ham_web_core::portable::PORTABLE_LOOKUP_FIELDS;
use leptos::prelude::*;

use super::labels::{field_label_text, field_shown_text};
use crate::i18n::t;
use crate::ui::{
  Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow, TextValue,
};

#[component]
pub(super) fn PortableLookupFields() -> impl IntoView {
  let rows = PORTABLE_LOOKUP_FIELDS
    .iter()
    .map(|row| {
      let label = row.label;
      let sota = row.sota;
      let pota = row.pota;
      let shown = row.shown;
      view! {
        <TableRow>
          <TableHeader scope="row" class="md-mono">{move || field_label_text(label)}</TableHeader>
          <TableCell class="md-mono">{sota}</TableCell>
          <TableCell class="md-mono">{pota}</TableCell>
          <TableCell>{move || field_shown_text(shown)}</TableCell>
        </TableRow>
      }
    })
    .collect_view();

  view! {
    <div class="md-por-fields-wrap">
      <Table
        aria_label=TextValue::i18n("knowledge.por-field-table-aria")
        density=TableDensity::Compact
        wrapper_class="md-table-edge"
        class="md-por-fields-table"
      >
        <TableHead>
          <TableRow>
            <TableHeader>{move || t("knowledge.radiogram-field")}</TableHeader>
            <TableHeader>{move || t("radio.sota-summits")}</TableHeader>
            <TableHeader>{move || t("radio.pota-parks")}</TableHeader>
            <TableHeader>{move || t("knowledge.por-fields-shown-head")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>{rows}</TableBody>
      </Table>
    </div>
  }
}
