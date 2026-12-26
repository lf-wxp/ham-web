//! RTTY / PSK31（像素风）：保留旧版模式要点表 + 常用频率网格 + 操作要点列表。
//!
//! 现代风按设计板 `pg_rtty` 落成 S9「电传台」（`modern/`），两套视图共用
//! `ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS}` 的静态常量。

use ham_web_core::rtty::{RTTY_FREQS, RTTY_MODES, RTTY_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelRttyPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title="RTTY / PSK31".to_string()
        subtitle=move || t("knowledge.radioteletype-phase-shift-keying")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.mode-notes")}</h2>
          <Table aria_label=crate::ui::TextValue::i18n("knowledge.mode-notes") class="min-w-[560px] text-sm">
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.mode")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.alias")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {RTTY_MODES
                .iter()
                .map(|&(name, alias, desc)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-primary")>
                        {move || kt_tracked(name)}
                      </TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(alias)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("shell.common-frequencies")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {RTTY_FREQS
              .iter()
              .map(|&(freq, usage)| {
                view! {
                  <div class="flex items-baseline gap-2 px-3 py-2">
                    <span class="shrink-0 font-mono text-sm text-primary">{move || kt_tracked(freq)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(usage)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.operating-tips")}</h2>
          <ul class="space-y-2 p-4">
            {RTTY_TIPS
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
