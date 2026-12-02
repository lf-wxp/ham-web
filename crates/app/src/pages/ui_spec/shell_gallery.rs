//! 外壳与命令面板：顶栏 / 内容区 / dock 的结构预览，以及真实的 ⌘K 调谐台。
//!
//! 外壳组件（`ModernNav` / `ModernDock` / 移动菜单）绑定路由与全局上下文，不能像普通控件
//! 一样嵌进规范页；这里用同一套 token 画结构示意，命令面板则直接复用 `ModernPalette`。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, Separator, Size, Variant};

#[component]
pub fn ShellGallery() -> impl IntoView {
  let palette = RwSignal::new(false);
  let last = RwSignal::new(String::from("HOME"));
  let modern = crate::kit::is_modern_at_mount();

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-shell"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-shell-hint")}
        </p>

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-shell-top")}</p>
          <div class=crate::kit::tile_class("space-y-2 p-3")>
            <div class="flex flex-wrap items-center gap-1 border-b border-border pb-2">
              <span class="px-2 font-mono text-xs text-foreground">"HAM"</span>
              <Button variant=Variant::Text size=Size::Xs on_click=Callback::new(move |_| last.set(String::from("HOME")))>"Home"</Button>
              <Button variant=Variant::Text size=Size::Xs on_click=Callback::new(move |_| last.set(String::from("PRACTICE")))>"Practice"</Button>
              <Button variant=Variant::Text size=Size::Xs on_click=Callback::new(move |_| last.set(String::from("TOOLS")))>"Tools"</Button>
              <span class="ml-auto flex items-center gap-1">
                <Button
                  size=Size::IconSm
                  variant=Variant::Ghost
                  aria_label=Signal::derive(move || t("shell.search"))
                >
                  <Icon kind=IconKind::Search />
                </Button>
                <Button
                  size=Size::IconSm
                  variant=Variant::Ghost
                  aria_label=Signal::derive(move || t("shell.settings"))
                >
                  <Icon kind=IconKind::Settings />
                </Button>
              </span>
            </div>
            <div class="grid gap-2 py-2 md:grid-cols-[2fr_1fr]">
              <div class=crate::kit::tile_class("grid h-24 place-items-center text-xs text-muted-foreground")>
                "Page / Panel"
              </div>
              <div class=crate::kit::tile_class("grid h-24 place-items-center text-xs text-muted-foreground")>
                "Side / StickyPanel"
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-around gap-1 border-t border-border pt-2">
              {["HOME", "PRACTICE", "KNOWLEDGE", "TOOLS", "MORE"]
                .into_iter()
                .map(|item| {
                  view! {
                    <Button
                      variant=Variant::Text
                      size=Size::Xs
                      on_click=Callback::new(move |_| last.set(String::from(item)))
                    >
                      {item}
                    </Button>
                  }
                })
                .collect_view()}
            </div>
          </div>
          <code class="text-xs text-muted-foreground">{move || format!("last = {}", last.get())}</code>
        </div>

        <Separator />

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-palette")}</p>
          <p class="text-xs leading-relaxed text-muted-foreground">
            {move || t("design.comp-palette-hint")}
          </p>
          {if modern {
            view! {
              <Button on_click=Callback::new(move |_| palette.set(true))>
                {move || t("shell.open-palette")}
              </Button>
            }
              .into_any()
          } else {
            view! {
              <p class="text-xs text-muted-foreground">{move || t("design.spec-modern-only")}</p>
            }
              .into_any()
          }}
        </div>
      </div>
    </SectionCard>
    {modern
      .then(|| view! { <crate::kit_modern::ModernPalette open=palette hotkey=false /> })}
  }
}
