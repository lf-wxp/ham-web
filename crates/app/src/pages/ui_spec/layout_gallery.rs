//! 表格·布局·容器：页面骨架、视口档、12 列栅格、容器族与排列原语。
//!
//! 这里展示的是「页面怎么搭」而不是某个控件的字体：PageHeader / PageContainer /
//! Panel / StickyPanel 的层级、断点档位与栅格填充都做成可切换的演示。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::ui::{
  Button, Chip, ChipGroup, Separator, Size, Switch, Tabs, TabsList, TabsPanel, TabsTrigger, Variant,
};

#[component]
pub fn LayoutGallery() -> impl IntoView {
  let bp = RwSignal::new(String::from("1024"));
  let side = RwSignal::new(true);
  let tab = RwSignal::new(String::from("all"));
  let modern = crate::kit::is_modern_at_mount();
  let frame_max = move || match bp.get().as_str() {
    "640" => "640px",
    "900" => "900px",
    "1024" => "1024px",
    _ => "100%",
  };

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-layout"))>
      <div class="space-y-5 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-layout-hint")}
        </p>

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-layout-skeleton")}</p>
          <div class=crate::kit::tile_class("space-y-2 p-3")>
            <div class=crate::kit::tile_class("p-2 text-xs")>"TOP BAR · page width"</div>
            <div class="space-y-2" style:max-width=frame_max>
              <div class=crate::kit::tile_class("p-2 text-xs")>"PageHeader"</div>
              <div class=crate::kit::tile_class("p-2 text-xs")>"PageContainer"</div>
              <div class=move || {
                if side.get() {
                  "grid grid-cols-[2fr_1fr] gap-2"
                } else {
                  "grid grid-cols-1 gap-2"
                }
              }>
                <div class=crate::kit::tile_class("grid h-20 place-items-center text-xs")>
                  "Main / Panel"
                </div>
                {move || {
                  // 子块不是 `move ||` 闭包时会被一次性求值，切开关后侧栏不会消失；
                  // 必须包成响应式子块（闭包体里的 `.get()` 才在追踪上下文里）。
                  side.get().then(|| {
                    view! {
                      <div class=crate::kit::tile_class("grid h-20 place-items-center text-xs")>
                        "Side / StickyPanel"
                      </div>
                    }
                  })
                }}
              </div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs text-muted-foreground">{move || t("design.comp-layout-breakpoints")}</span>
            <ChipGroup
              value=bp
              on_change=Callback::new(move |v: String| bp.set(v))
              aria_label=Signal::derive(move || t("design.comp-layout-breakpoints"))
            >
              <Chip value="640">"640"</Chip>
              <Chip value="900">"900"</Chip>
              <Chip value="1024">"1024"</Chip>
            </ChipGroup>
            <label class="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch checked=side on_change=Callback::new(move |v: bool| side.set(v)) aria_label=Signal::derive(move || t("design.spec-sticky-panel")) />
              "StickyPanel"
            </label>
          </div>
        </div>

        <Separator />

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-layout-grid")}</p>
          <div class="grid grid-cols-12 gap-1">
            {(0..12)
              .map(|i| {
                view! {
                  <i
                    class=if i < 8 {
                      "h-6 bg-accent"
                    } else {
                      "h-6 bg-surface-3"
                    }
                    aria-hidden="true"
                  ></i>
                }
              })
              .collect_view()}
          </div>
          <div class="flex justify-between font-mono text-xs text-muted-foreground">
            <span>"480"</span><span>"640"</span><span>"720"</span><span>"900"</span><span>"1024"</span>
          </div>
        </div>

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>"Tabs"</p>
          <Tabs value=tab on_change=Callback::new(move |v: String| tab.set(v))>
            <TabsList aria_label=Signal::derive(move || t("design.spec-tabs"))>
              <TabsTrigger value="all">{move || t("exam.all")}</TabsTrigger>
              <TabsTrigger value="todo">{move || t("design.comp-tab-todo")}</TabsTrigger>
              <TabsTrigger value="wrong">{move || t("shell.tab-mistakes")}</TabsTrigger>
            </TabsList>
            <TabsPanel value="all" class="pt-3">
              <div class=crate::kit::tile_class("p-3 text-xs text-muted-foreground")>
                {move || t("design.comp-tab-panel")}
              </div>
            </TabsPanel>
            <TabsPanel value="todo" class="pt-3">
              <div class=crate::kit::tile_class("p-3 text-xs text-muted-foreground")>
                "Todo · 3 items"
              </div>
            </TabsPanel>
            <TabsPanel value="wrong" class="pt-3">
              <div class=crate::kit::tile_class("p-3 text-xs text-muted-foreground")>
                "Wrong · 1 item"
              </div>
            </TabsPanel>
          </Tabs>
        </div>

        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-scroll")}</p>
          <p class="text-xs leading-relaxed text-muted-foreground">{move || t("design.comp-scroll-hint")}</p>
          <div class="flex items-center gap-3">
            <div class=super::spec_data::pixel_only("relative h-28 w-1.5 bg-inset", "md-scroll-preview", "")>
              <i class=super::spec_data::pixel_only("absolute inset-x-0 top-2 h-10 bg-border", "md-scroll-thumb", "")></i>
            </div>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| {
                if let Some(w) = web_sys::window() {
                  w.scroll_by_with_x_and_y(0.0, 10000.0);
                }
              })
            >
              {move || t("design.comp-scroll-bottom")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| {
                if let Some(w) = web_sys::window() {
                  w.scroll_by_with_x_and_y(0.0, -10000.0);
                }
              })
            >
              {move || t("design.comp-scroll-top")}
            </Button>
          </div>
        </div>

        <div class="grid gap-3 md:grid-cols-3">
          <div class="space-y-2">
            <p class=crate::kit::section_head_class()>{move || t("design.comp-layout-container")}</p>
            // 三件是三种容器本体：像素风是窗口 / 平卡 / 内嵌块三档；
            // 现代风只有一个卡片重量（`md-panel`），「Card」与「Panel」同物，不再单摆一格。
            <div class=crate::cn::cn(&[crate::kit::window_class(), "p-3 text-xs"])>"Panel"</div>
            {(!modern)
              .then(|| {
                view! {
                  <div class=crate::kit::card_class_with("p-3 text-xs")>"Card"</div>
                }
              })}
            <div class=crate::kit::tile_class("p-3 text-xs")>"Tile"</div>
          </div>
          <div class="space-y-2">
            <p class=crate::kit::section_head_class()>{move || t("design.comp-layout-arrange")}</p>
            <div class="grid grid-cols-3 gap-1">
              <div class=crate::kit::tile_class("grid h-10 place-items-center text-xs")>"1"</div>
              <div class=crate::kit::tile_class("grid h-10 place-items-center text-xs")>"2"</div>
              <div class=crate::kit::tile_class("grid h-10 place-items-center text-xs")>"3"</div>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class=crate::kit::tile_class("px-2 py-1 text-xs")>"LEFT"</span>
              <span class=crate::kit::tile_class("px-2 py-1 text-xs")>"RIGHT"</span>
            </div>
            <div class="space-y-1">
              <div class=crate::kit::tile_class("p-2 text-xs")>"Stack 1"</div>
              <div class=crate::kit::tile_class("p-2 text-xs")>"Stack 2"</div>
            </div>
          </div>
          <div class="space-y-2">
            <p class=crate::kit::section_head_class()>{move || t("design.comp-layout-section")}</p>
            <div class=crate::kit::tile_class("p-3 text-xs text-muted-foreground")>
              "SectionHead / Separator / 4–14px radius"
            </div>
            <Separator />
            <div class=crate::kit::tile_class("p-3 text-xs text-muted-foreground")>
              "Table / Pagination / Tabs live in the sibling tables block."
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  }
}
