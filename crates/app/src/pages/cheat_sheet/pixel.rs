//! 考点速查手册（像素风）：保留原 10 段卡片布局。
//!
//! 现代风在 `modern/` 按设计板 `pg_cheat_sheet` 落成手册版式；两套皮肤共用
//! `ham_web_core::cheat_sheet::sections()` 与界面词条。

use ham_web_core::cheat_sheet::sections;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Button, Size, Variant};
use crate::util::window;

#[component]
pub(super) fn PixelCheatSheet() -> impl IntoView {
  let secs = sections();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader title=move || t("exam.exam-points-handbook") subtitle=move || t("exam.exam-points-subtitle") />
      <PageContainer>
        <div class="print-hide flex flex-wrap items-center justify-between gap-3">
          <p class="text-xs text-muted-foreground">{move || t("exam.high-frequency-exam-points")}</p>
          <Button
            variant=Variant::Default
            size=Size::Sm
            on_click=Callback::new(move |_| {
                        let _ = window().print();
                      })
          >
            {move || t("radio.print-save-as-pdf")}
          </Button>
        </div>

        {secs
          .into_iter()
          .map(|sec| {
            let cat_tone = sec.tone;
            let sec_name = sec.name;
            let count = sec.items.len();
            view! {
              <section class=crate::kit::card_class_with("print-avoid-break print:border-zinc-300")>
                <h2 class=crate::cn::cn(&["flex items-center gap-2", crate::kit::card_title_class()])>
                  <span class=format!("size-2.5 shrink-0 {}", crate::tone::dot(cat_tone))></span>
                  {move || crate::data::core_text_tracked(sec_name)}
                  <span class="ml-auto text-xs font-normal normal-case text-muted-foreground">
                    {move || super::points_text(count)}
                  </span>
                </h2>
                <div class="grid gap-2 p-4 sm:grid-cols-2">
                  {sec
                    .items
                    .into_iter()
                    .map(|it| {
                      view! {
                        <div class=crate::kit::tile_class("print-avoid-break")>
                          <div class="flex items-baseline gap-2">
                            <span class="text-sm">{move || kt_tracked(it.name)}</span>
                            <span class="font-mono text-xs text-muted-foreground">{it.code}</span>
                          </div>
                          <p class="mt-1 text-xs leading-5 text-muted-foreground">{move || kt_tracked(it.note)}</p>
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
              </section>
            }
          })
          .collect_view()}
      </PageContainer>
    </div>
  }
}
