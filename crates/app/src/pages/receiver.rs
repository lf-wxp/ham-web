//! 接收机关键指标详解。

use ham_web_core::receiver::{NOISE_BASICS, RECEIVER_METRICS, RECEIVER_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};
use crate::util::set_title;

#[component]
pub fn ReceiverPage() -> impl IntoView {
  set_title("shell.receiver-specs");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.receiver-specs")
        subtitle=move || t("knowledge.sensitivity-selectivity-dynamic-range")
      />

      <PageContainer>
        <Table
          aria_label=crate::ui::TextValue::i18n("shell.receiver-specs")
          class="min-w-[640px] text-sm"
          wrapper_class=crate::kit::card_class()
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.metrics")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.meaning")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.deciding-factors")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {RECEIVER_METRICS
              .iter()
              .map(|&(name, meaning, factor)| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(name)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(meaning)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(factor)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.noise-and-sensitivity-basics")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {NOISE_BASICS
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
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.improving-reception")}</h2>
          <ul class="space-y-2 p-4">
            {RECEIVER_TIPS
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
