//! 国际组织与分区速查。

use ham_web_core::organizations::{ORGS, ZONES};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};
use crate::util::set_title;

#[component]
pub fn OrganizationsPage() -> impl IntoView {
  set_title("shell.organizations-zones");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.organizations-zones")
        subtitle=move || t("knowledge.itu-iaru-arrl-cq")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.main-organisations")}</h2>
          <Table
            aria_label=crate::ui::TextValue::i18n("knowledge.main-organisations")
            class="min-w-[640px] text-sm"
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("tools.abbreviation")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("common.full-name")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.responsibilities")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {ORGS
                .iter()
                .map(|&(abbr, full, role)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-primary")>
                        {move || kt_tracked(abbr)}
                      </TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(full)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(role)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.zone-concepts")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {ZONES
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
      </PageContainer>
    </div>
  }
}
