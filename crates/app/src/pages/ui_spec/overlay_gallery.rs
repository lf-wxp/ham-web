//! 弹层与容器：Dialog / Sheet / Toast / Tooltip / 两级卡片。

use leptos::prelude::*;

use crate::components::bubble::Bubble;
use crate::components::common::SectionCard;
use crate::components::search_dialog::{SearchDialog, SearchOpen};
use crate::i18n::t;
use crate::ui::{
  Button, Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Popover, Sheet,
  TextValue, Tooltip, Variant, push_error, push_info, push_success,
};

#[component]
pub fn OverlayGallery() -> impl IntoView {
  let dialog = RwSignal::new(false);
  let sheet = RwSignal::new(false);
  let bubble = RwSignal::new(false);
  let search_open = RwSignal::new(false);
  provide_context(SearchOpen(search_open));
  let modern = crate::kit::is_modern_at_mount();

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-overlays"))>
      <div class="space-y-4 p-4">
        <div class="flex flex-wrap items-center gap-2">
          <Button on_click=Callback::new(move |_| dialog.set(true))>
            {move || t("design.comp-open-dialog")}
          </Button>
          <Button
            variant=Variant::Outline
            on_click=Callback::new(move |_| sheet.set(true))
          >
            {move || t("design.comp-open-sheet")}
          </Button>
          <Button
            variant=Variant::Secondary
            on_click=Callback::new(move |_| push_success(t("design.comp-toast-success")))
          >
            {move || t("design.comp-toast-success")}
          </Button>
          <Button
            variant=Variant::Destructive
            on_click=Callback::new(move |_| push_error(t("design.comp-toast-error")))
          >
            {move || t("design.comp-toast-error")}
          </Button>
          <Button
            variant=Variant::Ghost
            on_click=Callback::new(move |_| push_info(t("design.comp-toast-info")))
          >
            {move || t("design.comp-toast-info")}
          </Button>
          <Tooltip label=Signal::derive(move || t("design.comp-tooltip-text"))>
            <Button variant=Variant::Text>{move || t("design.comp-tooltip")}</Button>
          </Tooltip>
          <div class="relative inline-block">
            <Button
              variant=Variant::Outline
              on_click=Callback::new(move |_| bubble.set(true))
            >
              "Bubble"
            </Button>
            <Bubble open=bubble text=Signal::derive(move || t("design.comp-tooltip-text")) />
          </div>
          <Popover
            label=TextValue::from(t("design.comp-popover"))
            aria_label=Signal::derive(move || t("design.comp-popover"))
          >
            <p class="text-sm leading-relaxed text-foreground">{move || t("design.comp-popover-text")}</p>
          </Popover>
          <Button
            variant=Variant::Secondary
            on_click=Callback::new(move |_| search_open.set(true))
          >
            {move || t("shell.site-search")}
          </Button>
        </div>
        // 像素风是「L1 平卡 / L2 窗体」两档；现代风只有 `md-panel` 一枚重量，
        // 摆两张同款卡片只会让两个标签看起来一样 —— 改为一张样张说清这件事。
        <div class=if modern { "grid gap-3" } else { "grid gap-3 sm:grid-cols-2" }>
          {if modern {
            view! {
              <div class=crate::kit::card_class_with("space-y-2 p-4")>
                <code class="text-xs text-muted-foreground">
                  "card_class_with() / window_class()"
                </code>
                <p class="text-xs leading-relaxed text-foreground">
                  {move || t("design.comp-card-md")}
                </p>
              </div>
            }
              .into_any()
          } else {
            view! {
              <div class=crate::kit::card_class_with("space-y-2 p-4")>
                <code class="text-xs text-muted-foreground">"card_class_with()"</code>
                <p class="text-xs leading-relaxed text-foreground">
                  {move || t("design.comp-card-l1")}
                </p>
              </div>
              <div class=crate::kit::window_class()>
                <div class="space-y-2 p-4">
                  <code class="text-xs text-muted-foreground">"window_class()"</code>
                  <p class="text-xs leading-relaxed text-foreground">
                    {move || t("design.comp-card-l2")}
                  </p>
                </div>
              </div>
            }
              .into_any()
          }}
        </div>
      </div>
    </SectionCard>

    <Dialog open=dialog>
      <DialogHeader>
        <DialogTitle>{move || t("design.comp-dialog-title")}</DialogTitle>
        <DialogDescription>{move || t("design.comp-dialog-desc")}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button on_click=Callback::new(move |_| dialog.set(false))>
          {move || t("design.comp-dialog-close")}
        </Button>
      </DialogFooter>
    </Dialog>

    <Sheet open=sheet aria_label=Signal::derive(move || t("design.comp-sheet-title"))>
      <div class="space-y-3 p-4">
        <DialogTitle>{move || t("design.comp-sheet-title")}</DialogTitle>
        <DialogDescription>{move || t("design.comp-sheet-desc")}</DialogDescription>
        <Button
          variant=Variant::Outline
          on_click=Callback::new(move |_| sheet.set(false))
        >
          {move || t("design.comp-dialog-close")}
        </Button>
      </div>
    </Sheet>

    <SearchDialog />
  }
}
