//! 题库按调制方式给出的频率窗口。部分边界与下方模式子段不同，不能从卡片反推。

use ham_web_core::bandplan::MODE_WINDOWS;
use leptos::prelude::*;

use super::windows_intro_text;
use crate::data;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

/// 表头词条（界面词典）。
const HEADERS: &[&str] = &[
  "knowledge.band",
  "knowledge.modulation-mode",
  "knowledge.usable-range",
  "knowledge.note",
];

#[component]
pub(super) fn ModeWindowsTable() -> impl IntoView {
  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("knowledge.mode-windows")}</h2>
      <p class="mb-3 text-sm text-muted-foreground">{windows_intro_text}</p>
      <Table
        aria_label=crate::ui::TextValue::i18n("knowledge.mode-windows")
        class="min-w-[720px]"
      >
        <TableHead>
          <TableRow>
            {HEADERS
              .iter()
              .map(|h| view! { <TableHeader>{move || t(h)}</TableHeader> })
              .collect_view()}
          </TableRow>
        </TableHead>
        <TableBody>
          {MODE_WINDOWS
            .iter()
            .map(|w| {
              view! {
                <TableRow>
                  <TableCell class="align-top whitespace-nowrap font-mono">{w.band}</TableCell>
                  <TableCell class="align-top whitespace-nowrap">{w.mode}</TableCell>
                  <TableCell class="align-top whitespace-nowrap font-mono text-primary">
                    {move || data::kt_tracked(w.window)}
                  </TableCell>
                  <TableCell class="align-top text-muted-foreground">
                    {move || data::kt_tracked(w.note)}
                  </TableCell>
                </TableRow>
              }
            })
            .collect_view()}
        </TableBody>
      </Table>
    </section>
  }
}
