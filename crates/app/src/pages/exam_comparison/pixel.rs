//! 多国题库对照（像素风）：保留原三张体系卡片与三列表格。

use ham_web_core::exam_comparison::SYSTEMS;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader, ProvenanceNote};
use crate::data;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelExamComparison() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("knowledge.exam-comparison")
        subtitle=move || t("knowledge.exam-comparison-subtitle")
      />
      <PageContainer>
        <p class="text-xs text-muted-foreground">
          {move || t("knowledge.exam-comparison-hint")}
        </p>

        {SYSTEMS
          .iter()
          .map(|s| {
            view! {
              <section class=crate::kit::card_class()>
                <h2 class=crate::cn::cn(&["flex flex-wrap items-baseline gap-2", crate::kit::card_title_class()])>
                  {move || data::kt_tracked(s.country)}
                  <span class="text-xs font-normal normal-case text-muted-foreground">
                    {move || data::kt_tracked(s.title)}
                  </span>
                </h2>
                <Table
                  aria_label=Signal::derive(move || {
                    format!("{} · {}", data::kt_tracked(s.country), data::kt_tracked(s.title))
                  })
                  class="min-w-[560px] text-sm"
                >
                  <TableHead>
                    <TableRow>
                      <TableHeader class=crate::kit::table_cell_class("align-top")>
                        {move || t("knowledge.exam-level")}
                      </TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("align-top")>
                        {move || t("knowledge.exam-privileges")}
                      </TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("align-top")>
                        {move || t("knowledge.exam-format")}
                      </TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {s.levels
                      .iter()
                      .map(|l| {
                        view! {
                          <TableRow>
                            <TableCell class=crate::kit::table_cell_class("align-top")>
                              {move || data::kt_tracked(l.name)}
                            </TableCell>
                            <TableCell class=crate::kit::table_cell_class("align-top text-muted-foreground")>
                              {move || data::kt_tracked(l.privileges)}
                            </TableCell>
                            <TableCell class=crate::kit::table_cell_class("align-top text-muted-foreground")>
                              {move || data::kt_tracked(l.exam)}
                            </TableCell>
                          </TableRow>
                        }
                      })
                      .collect_view()}
                  </TableBody>
                </Table>
                <footer class="flex flex-wrap items-center gap-3 border-t px-4 py-2 text-xs text-muted-foreground">
                  <span>{move || data::kt_tracked(s.authority)}</span>
                  <a
                    href=s.source.1
                    target="_blank"
                    rel="noreferrer"
                    class=crate::kit::link_class()
                  >
                    {move || data::kt_tracked(s.source.0)}
                  </a>
                  <span class="ml-auto">{move || data::kt_tracked(s.coverage)}</span>
                </footer>
              </section>
            }
          })
          .collect_view()}

        <ProvenanceNote domain="exam-comparison" />
      </PageContainer>
    </div>
  }
}
