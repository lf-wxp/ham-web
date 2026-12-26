//! A/B/C 类操作证权限对比（像素风）：保留旧版四列表与三张清单卡。

use ham_web_core::license_classes::{BAND_PERMISSIONS, CLASS_TIPS, CLASS_USAGE};
use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader, ProvenanceNote};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelLicenseClassesPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.a-b-c-license")
        subtitle=move || t("radio.frequency-range-power-limit")
      />

      <PageContainer>
        <Table
          aria_label=crate::ui::TextValue::i18n("shell.a-b-c-license")
          class="min-w-[640px] text-sm"
          wrapper_class=crate::kit::card_class()
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("exam.class-column")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("exam.frequency-range")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("exam.power-limit")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {LICENSE_CLASSES
              .iter()
              .map(|c| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                      {move || tf("learning.class", &[c.class.label()])}
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(c.freq)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(c.power)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(c.note)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.typical-equipment-and-scenarios")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {CLASS_USAGE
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
          <h2 class=crate::kit::card_title_class()>{move || t("radio.band-privileges-quick-reference")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {BAND_PERMISSIONS
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex items-baseline gap-2 px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(t)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.exam-tips")}</h2>
          <ul class="space-y-2 p-4">
            {CLASS_TIPS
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
        <ProvenanceNote domain="license-classes" />
      </PageContainer>
    </div>
  }
}
