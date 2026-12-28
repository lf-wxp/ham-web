//! 电源与电池（像素风）：保留旧版「常见电池类型表 + 供电与应急电源要点」。

use ham_web_core::power::{BATTERIES, POWER_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelPowerPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.power-batteries")
        subtitle=move || t("tools.battery-types-dc-power")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("tools.common-battery-types")}</h2>
          <Table
            aria_label=crate::ui::TextValue::i18n("tools.common-battery-types")
            class="min-w-[560px] text-sm"
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.type")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("tools.voltage")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {BATTERIES
                .iter()
                .map(|&(name, v, desc)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(name)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>{move || kt_tracked(v)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("tools.power-and-emergency-supply")}</h2>
          <ul class="space-y-2 p-4">
            {POWER_TIPS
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
