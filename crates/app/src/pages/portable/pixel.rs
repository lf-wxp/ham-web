//! 像素风户外便携操作：保留旧版「主要项目 + 编号查询 + 便携要点」三块。

use ham_web_core::portable::{PORTABLE_PROGRAMS, PORTABLE_TIPS};
use leptos::prelude::*;

use super::pixel_lookup::PixelPortableLookup;
use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelPortablePage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.portable-operation")
        subtitle=move || t("radio.sota-summits-pota-parks")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.main-programmes")}</h2>
          <Table aria_label=crate::ui::TextValue::i18n("radio.main-programmes") class="min-w-[640px] text-sm">
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.item")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("common.full-name")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {PORTABLE_PROGRAMS
                .iter()
                .map(|&(name, full, desc)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-primary")>{move || kt_tracked(name)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(full)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <PixelPortableLookup />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.portable-notes")}</h2>
          <ul class="space-y-2 p-4">
            {PORTABLE_TIPS
              .iter()
              .map(|tip| {
                view! {
                  <li class="flex gap-2 text-sm text-muted-foreground">
                    <span class="mt-0.5 shrink-0 text-primary">"•"</span>
                    <span>{move || kt_tracked(tip)}</span>
                  </li>
                }
              })
              .collect_view()}
          </ul>
        </section>
      </PageContainer>
    </div>
  }
}
