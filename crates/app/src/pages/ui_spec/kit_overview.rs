//! 基础组件总览：设计板七族组件各给一个可交互样张。
//!
//! 这里是「一页看全」，详细状态仍在下方各子标签；不重复完整矩阵，只保证每族至少有一个
//! 真实控件，而不是只有名字。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Badge, BadgeTone, Button, Checkbox, Chip, ChipGroup, ChipToggle, Input, Progress, Size, Stat,
  Switch, Tooltip, Variant, push_info,
};

#[component]
pub fn KitOverview() -> impl IntoView {
  let chip = RwSignal::new(String::from("a"));
  let toggle = RwSignal::new(true);
  let checked = RwSignal::new(true);
  let on = RwSignal::new(true);
  let text = RwSignal::new(String::new());
  let modern = crate::kit::is_modern_at_mount();

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-kit-overview"))>
      <div class="grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-4">
        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.index-actions")}</p>
          <div class="flex flex-wrap items-center gap-2">
            <Button size=Size::Sm>"Action"</Button>
            <ChipToggle active=toggle on_change=Callback::new(move |v: bool| toggle.set(v))>
              {move || t("design.comp-toggle")}
            </ChipToggle>
          </div>
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.comp-selection")}</p>
          <div class="flex items-center gap-4">
            <label class="flex items-center gap-2 text-sm">
              <Checkbox checked=checked on_change=Callback::new(move |v: bool| checked.set(v)) aria_label=Signal::derive(move || t("design.comp-check-label")) />
              "Checkbox"
            </label>
            <div class="flex items-center gap-2 text-sm">
              <Switch checked=on on_change=Callback::new(move |v: bool| on.set(v)) aria_label=Signal::derive(move || t("design.comp-switch-label")) />
              "Switch"
            </div>
          </div>
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.index-forms")}</p>
          <Input
            value=text
            on_change=Callback::new(move |v: String| text.set(v))
            placeholder=Signal::derive(move || t("design.comp-placeholder-text"))
            aria_label=Signal::derive(move || t("design.comp-text-label"))
            autocomplete=String::from("off")
          />
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.index-data")}</p>
          <div class="flex flex-wrap items-center gap-2">
            <Badge tone=BadgeTone::Accent>"S9 PASS"</Badge>
            <Badge>"REG"</Badge>
          </div>
          <Stat label=Signal::derive(move || t("design.comp-stat")) value=Signal::derive(|| 42_usize) />
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.comp-tab-nav")}</p>
          <div class="flex items-center gap-3">
            {if modern {
              view! {
                <Button
                  class="md-fab"
                  size=Size::Icon
                  aria_label=Signal::derive(move || t("design.comp-fab"))
                  on_click=Callback::new(move |_| push_info(t("design.comp-fab")))
                >
                  <Icon kind=IconKind::Menu />
                </Button>
              }
                .into_any()
            } else {
              view! {
                <Button variant=Variant::Outline size=Size::Icon aria_label=Signal::derive(move || t("design.comp-fab"))>
                  <Icon kind=IconKind::Menu />
                </Button>
              }
                .into_any()
            }}
            <span class="text-xs text-muted-foreground">{move || t("design.comp-fab-hint")}</span>
          </div>
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.index-overlays")}</p>
          <Tooltip label=Signal::derive(move || t("design.comp-tooltip-text"))>
            <Button variant=Variant::Text>{move || t("design.comp-tooltip")}</Button>
          </Tooltip>
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.index-states")}</p>
          <Progress value=Signal::derive(|| 68_i64) label=Signal::derive(move || t("design.comp-progress")) />
          <div class="flex items-center gap-3 text-muted-foreground">
            <Icon kind=IconKind::Settings class="size-6" />
            <Icon kind=IconKind::Search class="size-6" />
            <Icon kind=IconKind::Check class="size-6" />
          </div>
        </div>

        <div class=crate::kit::tile_class("space-y-2 p-3")>
          <p class=crate::kit::section_head_class()>{move || t("design.comp-chip-label")}</p>
          <ChipGroup
            value=chip
            on_change=Callback::new(move |v: String| chip.set(v))
            aria_label=Signal::derive(move || t("design.comp-chip-label"))
          >
            <Chip value="a">"A"</Chip>
            <Chip value="b" dot=Signal::derive(|| true)>"B"</Chip>
            <Chip value="c" count=Signal::derive(|| 12usize)>"C"</Chip>
          </ChipGroup>
        </div>
      </div>
    </SectionCard>
  }
}
