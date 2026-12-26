//! 电子电路基础页面：常见元件、基本电路单元与关键公式。

use ham_web_core::electronics::{CIRCUITS, COMPONENTS, FORMULAS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};
use crate::util::set_title;

use super::component_quiz::ComponentQuiz;

#[component]
pub fn ElectronicsPage() -> impl IntoView {
  set_title("shell.electronics-basics");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.electronics-basics")
        subtitle=move || t("knowledge.common-components-basic-circuits")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.common-electronic-components")}</h2>
          <Table
            aria_label=crate::ui::TextValue::i18n("knowledge.common-electronic-components")
            class="min-w-[640px] text-sm"
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("knowledge.component")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("knowledge.symbol-unit")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("knowledge.function")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {COMPONENTS
                .iter()
                .map(|&(name, unit, desc)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(name)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-xs text-muted-foreground")>
                        {move || kt_tracked(unit)}
                      </TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <ComponentQuiz />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.basic-circuit-units")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {CIRCUITS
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
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.key-formulas")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {FORMULAS
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex flex-col gap-1 px-3 py-2">
                    <span class="text-sm text-primary">{move || kt_tracked(t)}</span>
                    <span class="font-mono text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>
      </PageContainer>
    </div>
  }
}
