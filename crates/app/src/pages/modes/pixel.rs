//! 数字模式（像素风）：保留旧版 19 行四列表与 7 组「按用途选模式」清单。
//!
//! 现代风按设计板 `knowledge` 落成 S9「模式图谱」（`modern/`），两套视图共用
//! `ham_web_core::modes` 的静态常量。

use ham_web_core::modes::{DIGITAL_MODES, DIGITAL_USAGE};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader, SectionCard};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelModesPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader title=move || t("shell.digital-modes") subtitle=move || t("knowledge.digital-voice-and-data") />
      <PageContainer>
        <Table
          aria_label=crate::ui::TextValue::i18n("shell.digital-modes")
          class="min-w-[720px]"
          wrapper_class=crate::kit::card_class()
          density=crate::ui::TableDensity::Compact
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.mode")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.type")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("tools.bandwidth")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {DIGITAL_MODES
              .iter()
              .map(|m| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                      <div>{move || kt_tracked(m.name)}</div>
                      <div class="font-mono text-xs text-muted-foreground">{move || kt_tracked(m.abbr)}</div>
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(m.kind)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>{move || kt_tracked(m.bandwidth)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(m.desc)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <SectionCard title=Signal::derive(move || t("knowledge.choose-a-mode-by"))>
          <dl class="divide-y">
            {DIGITAL_USAGE
              .iter()
              .map(|&(k, v)| {
                view! {
                  <div class="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr]">
                    <dt>{move || kt_tracked(k)}</dt>
                    <dd class="text-sm text-muted-foreground">{move || kt_tracked(v)}</dd>
                  </div>
                }
              })
              .collect_view()}
          </dl>
        </SectionCard>
      </PageContainer>
    </div>
  }
}
