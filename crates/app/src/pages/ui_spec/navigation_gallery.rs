//! 侧边导航与悬浮入口：目录树的分组 / 展开 / 当前项，以及右下 40px FAB。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Button, DialogDescription, DialogTitle, Directory, DirectoryGroup, DirectoryItem,
  DirectorySubItem, Input, Sheet, Size, TextValue, Variant,
};

#[component]
pub fn NavigationGallery() -> impl IntoView {
  let dir_a = RwSignal::new(true);
  let dir_b = RwSignal::new(false);
  let dir_current = RwSignal::new(String::from("a1"));
  let fab_last = RwSignal::new(String::new());
  let fab_open = RwSignal::new(false);
  let query = RwSignal::new(String::new());
  let modern = crate::kit::is_modern_at_mount();

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-nav"))>
      <div class="space-y-3 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-nav-hint")}
        </p>
        <Input
          id="spec-dir-search"
          value=query
          on_change=Callback::new(move |v: String| query.set(v))
          placeholder=Signal::derive(move || t("design.comp-dir-search"))
          aria_label=Signal::derive(move || t("design.comp-dir-search"))
          clearable=true
          autocomplete=String::from("off")
        />
        <div class="grid items-start gap-3 lg:grid-cols-[1fr_auto]">
          <Directory aria_label=Signal::derive(move || t("design.comp-nav"))>
            <DirectoryGroup label=TextValue::from(t("knowledge.common-bands"))>
              <div class:hidden=move || {
                let q = query.get().to_lowercase();
                !q.is_empty() && !t("design.comp-dir-item").to_lowercase().contains(&q)
              }>
              <DirectoryItem
                label=t("design.comp-dir-item")
                count=Signal::derive(|| 2usize)
                expanded=Signal::derive(move || dir_a.get())
                active=Signal::derive(|| false)
                on_toggle=Callback::new(move |_| dir_a.update(|v| *v = !*v))
              >
                <DirectorySubItem
                  label=t("tools.antenna-length")
                  active=Signal::derive(move || dir_current.get() == "a1")
                  on_click=Callback::new(move |_| dir_current.set(String::from("a1")))
                />
                <DirectorySubItem
                  label=t("design.comp-dir-sub-wavelength")
                  active=Signal::derive(move || dir_current.get() == "a2")
                  on_click=Callback::new(move |_| dir_current.set(String::from("a2")))
                />
              </DirectoryItem>
              </div>
              <div class:hidden=move || {
                let q = query.get().to_lowercase();
                !q.is_empty() && !t("design.comp-dir-item-circuits").to_lowercase().contains(&q)
              }>
              <DirectoryItem
                label=t("design.comp-dir-item-circuits")
                count=Signal::derive(|| 2usize)
                expanded=Signal::derive(move || dir_b.get())
                active=Signal::derive(|| false)
                on_toggle=Callback::new(move |_| dir_b.update(|v| *v = !*v))
              >
                <DirectorySubItem
                  label="Ohm"
                  active=Signal::derive(|| false)
                  on_click=Callback::new(|_| {})
                />
                <DirectorySubItem
                  label=t("design.comp-dir-disabled")
                  active=Signal::derive(|| false)
                  disabled=Signal::derive(|| true)
                  on_click=Callback::new(|_| {})
                />
              </DirectoryItem>
              </div>
              <p
                class="px-2 py-3 text-xs text-muted-foreground"
                class:hidden=move || {
                  let q = query.get().to_lowercase();
                  q.is_empty()
                    || t("design.comp-dir-item").to_lowercase().contains(&q)
                    || t("design.comp-dir-item-circuits").to_lowercase().contains(&q)
                }
              >
                {move || t("design.comp-dir-empty")}
              </p>
            </DirectoryGroup>
          </Directory>
          <div class="flex flex-col items-center gap-2">
            {if modern {
              view! {
                <Button
                  class="md-fab"
                  size=Size::Icon
                  aria_label=Signal::derive(move || t("design.comp-fab"))
                  on_click=Callback::new(move |_| {
                    fab_last.set(String::from("FAB"));
                    fab_open.set(true);
                  })
                >
                  <Icon kind=IconKind::Menu />
                </Button>
              }
                .into_any()
            } else {
              view! {
                <Button
                  variant=Variant::Outline
                  size=Size::Icon
                  aria_label=Signal::derive(move || t("design.comp-fab"))
                  on_click=Callback::new(move |_| {
                    fab_last.set(String::from("FAB"));
                    fab_open.set(true);
                  })
                >
                  <Icon kind=IconKind::Menu />
                </Button>
              }
                .into_any()
            }}
            <code class="text-xs text-muted-foreground">{move || fab_last.get()}</code>
          </div>
        </div>
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-fab-hint")}
        </p>
      </div>
    </SectionCard>
    <Sheet open=fab_open aria_label=Signal::derive(move || t("design.comp-fab"))>
      <div class="space-y-3 p-4">
        <DialogTitle>{move || t("design.comp-fab")}</DialogTitle>
        <DialogDescription>{move || t("design.comp-nav-hint")}</DialogDescription>
        <Button
          variant=Variant::Outline
          on_click=Callback::new(move |_| fab_open.set(false))
        >
          {move || t("design.comp-dialog-close")}
        </Button>
      </div>
    </Sheet>
  }
}
