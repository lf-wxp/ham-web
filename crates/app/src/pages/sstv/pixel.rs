//! SSTV 慢扫描电视（像素风）：保留旧版核心概念网格 + 常用频率网格 +
//! 8 行模式表 + 操作要点列表。
//!
//! 现代风按设计板 `pg_sstv` 落成 S9「显影台」（`modern/`），两套视图共用
//! `ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS}` 的静态常量。

use ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelSstvPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.sstv")
        subtitle=move || t("knowledge.still-images-within-a")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.key-concepts-heading")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {SSTV_CONCEPTS
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex flex-col gap-1 px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(t)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("shell.common-frequencies")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2 md:grid-cols-3">
            {SSTV_FREQS
              .iter()
              .map(|&(b, f)| {
                view! {
                  <div class="px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(b)}</span>
                    <span class="ml-2 font-mono text-sm text-muted-foreground">{move || kt_tracked(f)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <Table
          aria_label=crate::ui::TextValue::i18n("tools.sstv-picture-mode")
          class="min-w-[520px] text-sm"
          wrapper_class=crate::kit::card_class()
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.mode")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.resolution-duration")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {SSTV_MODES
              .iter()
              .map(|&(name, res, desc)| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(name)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>{move || kt_tracked(res)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.operating-tips")}</h2>
          <ul class="space-y-2 p-4">
            {SSTV_TIPS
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
