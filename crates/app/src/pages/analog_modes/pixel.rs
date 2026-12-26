//! 模拟通信模式（像素风）：保留旧版 6 列表、边带惯例与模拟 / 数字两张卡片。
//!
//! 现代风按设计板 `pg_analog_modes` 落成 S9「模式台」（`modern/`），两套视图
//! 共用 `ham_web_core::analog_modes` 的静态常量。

use ham_web_core::analog_modes::{ANALOG_MODES, ANALOG_VS_DIGITAL, SIDEBAND_RULES};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelAnalogModesPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.analog-modes")
        subtitle=move || t("knowledge.cw-ssb-am-fm")
      />

      <PageContainer>
        <Table
          aria_label=crate::ui::TextValue::i18n("shell.analog-modes")
          class="min-w-[720px] text-sm"
          wrapper_class=crate::kit::card_class()
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.mode")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.emission-type")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("tools.bandwidth")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.features")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.typical-use")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {ANALOG_MODES
              .iter()
              .map(|m| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                      <div>{move || kt_tracked(m.name)}</div>
                      <div class="font-mono text-xs text-muted-foreground">{move || kt_tracked(m.abbr)}</div>
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono text-muted-foreground")>{move || kt_tracked(m.emission)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>{move || kt_tracked(m.bandwidth)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(m.desc)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(m.pros)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(m.usage)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.usb-lsb-sideband-conventions")}</h2>
          <ul class="space-y-2 p-4">
            {SIDEBAND_RULES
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

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.analogue-vs-digital")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {ANALOG_VS_DIGITAL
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
