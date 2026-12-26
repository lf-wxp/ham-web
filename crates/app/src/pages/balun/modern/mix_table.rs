//! 03 材质表：型号 / 频段与用法三行，横向溢出时由 `Table` 提供键盘可达的滚动区。

use leptos::prelude::*;

use super::labels::MIX_LABELS;
use crate::i18n::t;
use crate::ui::{
  Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow, TextValue,
};

#[component]
pub(super) fn BnMixTable() -> impl IntoView {
  let rows = MIX_LABELS.map(|(name_key, use_key)| {
    view! {
      <TableRow>
        <TableCell class="md-mono">{move || t(name_key)}</TableCell>
        <TableCell>{move || t(use_key)}</TableCell>
      </TableRow>
    }
  });

  view! {
    <Table
      wrapper_class="md-bn-mix md-table-edge"
      class="md-bn-mix-tbl"
      density=TableDensity::Compact
      aria_label=TextValue::i18n("knowledge.bn-mix-aria")
    >
      <TableHead>
        <TableRow>
          <TableHeader scope="col">{move || t("knowledge.bn-mix-col-model")}</TableHeader>
          <TableHeader scope="col">{move || t("knowledge.bn-mix-col-use")}</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>{rows}</TableBody>
    </Table>
  }
}
