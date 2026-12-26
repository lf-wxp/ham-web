//! 像素风天线 DIY 页：保留旧版页头 + 「经典自制天线」五列表格。

use ham_web_core::antenna_diy::DIY_ANTENNAS;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::components::nec_template_link::NecTemplateLink;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

/// 像素风天线 DIY 页。
#[component]
pub fn PixelAntennaDiyPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.antenna-diy")
        subtitle=move || t("knowledge.dipole-gp-j-pole")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.classic-home-built-antennas")}</h2>
          <Table
            aria_label=crate::ui::TextValue::i18n("knowledge.classic-home-built-antennas")
            class="min-w-[820px] text-sm"
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.antenna")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.materials")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("knowledge.dimension-estimates")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("")>{move || t("tools.nec-model-column")}</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {DIY_ANTENNAS
                .iter()
                .map(|&(name, material, size, desc, template)| {
                  view! {
                    <TableRow>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(name)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(material)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("font-mono tabular-nums")>{move || kt_tracked(size)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(desc)}</TableCell>
                      <TableCell class=crate::kit::table_cell_class("")>
                        <NecTemplateLink template=template />
                      </TableCell>
                    </TableRow>
                  }
                })
                .collect_view()}
            </TableBody>
          </Table>
        </section>
      </PageContainer>
    </div>
  }
}
