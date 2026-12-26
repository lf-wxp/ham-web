//! SDR 硬件与 GNU Radio（像素风）：保留旧版「页头 + 硬件三列表 + 概念两列网格 + 要点列表」。
//!
//! 现代风按设计板 `pg_gnuradio` 落成 S9「接收链工作台」（`modern/`），两套视图共用
//! `ham_web_core::gnuradio::{SDR_HARDWARE, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS}` 的静态常量。

use ham_web_core::gnuradio::{GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS, SDR_HARDWARE};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelGnuradioPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.sdr-gnu-radio")
        subtitle=move || t("knowledge.choosing-a-receiver-sdr")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.hardware-selection")}</h2>
          <Table aria_label=crate::ui::TextValue::i18n("knowledge.hardware-selection") class="min-w-[520px] text-sm">
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.hardware")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.type")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {SDR_HARDWARE
                .iter()
                .map(|&(name, kind, desc)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-primary")>
                        {move || kt_tracked(name)}
                      </TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(kind)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.gnu-radio-concepts")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {GNU_RADIO_CONCEPTS
              .iter()
              .map(|&(term, desc)| {
                view! {
                  <div class="flex flex-col gap-1 px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(term)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(desc)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.getting-started")}</h2>
          <ul class="space-y-2 p-4">
            {GNU_RADIO_TIPS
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
