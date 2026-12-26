//! CW 操作（像素风）：常用缩语表 + 操作要点卡片。

use ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(crate) fn PixelCwOpPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.cw-operating")
        subtitle=move || t("knowledge.common-abbreviations-operating-etiquette")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.common-cw-abbreviations")}</h2>
          <Table
            aria_label=crate::ui::TextValue::i18n("knowledge.common-cw-abbreviations")
            class="min-w-[560px] text-sm"
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.abbreviations")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.meaning")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {CW_ABBREVIATIONS
                .iter()
                .map(|&(abbr, meaning)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-primary")>{move || kt_tracked(abbr)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(meaning)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.operating-tips")}</h2>
          <ul class="space-y-2 p-4">
            {CW_TIPS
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
