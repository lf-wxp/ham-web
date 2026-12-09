//! 按钮矩阵：变体 × 尺寸、指示灯、加载与禁用态，以及最后一次动作的读数屏。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, Chip, ChipGroup, ChipTag, ChipToggle, LedTone, Size, Switch, Variant};

const VARIANTS: &[(Variant, &str)] = &[
  (Variant::Default, "Default"),
  (Variant::Destructive, "Destructive"),
  (Variant::Outline, "Outline"),
  (Variant::Secondary, "Secondary"),
  (Variant::Ghost, "Ghost"),
  (Variant::Text, "Text"),
];

const SIZES: &[(Size, &str)] = &[
  (Size::Xs, "Xs"),
  (Size::Sm, "Sm"),
  (Size::Default, "Default"),
  (Size::Lg, "Lg"),
];

#[component]
pub fn ButtonGallery() -> impl IntoView {
  let last = RwSignal::new(String::new());
  let busy = RwSignal::new(false);
  let chip_group = RwSignal::new(String::from("all"));
  let chip_toggle = RwSignal::new(true);
  let action_group = RwSignal::new(String::from("seq"));
  let modern = crate::kit::is_modern_at_mount();
  let readout = move || {
    let text = last.get();
    if text.is_empty() {
      t("design.comp-idle")
    } else {
      text
    }
  };

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-buttons"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-buttons-hint")}
        </p>
        <div class="grid gap-3 lg:grid-cols-[1fr_240px]">
          <div class="space-y-3 min-w-0">
            {VARIANTS
              .iter()
              .map(|(variant, variant_name)| {
                let name = *variant_name;
                view! {
                  <div class=crate::kit::tile_class("flex flex-wrap items-center gap-2 p-2")>
                    <code class="text-xs text-muted-foreground w-24 shrink-0">{name}</code>
                    {SIZES
                      .iter()
                      .map(|(size, size_name)| {
                        let size_name = *size_name;
                        view! {
                          <Button
                            variant=*variant
                            size=*size
                            arrow=true
                            on_click=Callback::new(move |_| {
                              last.set(format!("{name} · {size_name}"));
                            })
                          >
                            {size_name}
                          </Button>
                        }
                      })
                      .collect_view()}
                  </div>
                }
              })
              .collect_view()}
          </div>
          <div class=super::spec_data::pixel_only("pxl-display", "md-panel", "flex flex-col gap-2 p-3 min-w-0")>
            <span class=super::spec_data::pixel_only("pxl-label", "", "text-xs")>{move || t("design.comp-last-action")}</span>
            <span class=crate::kit::stat_text_class("text-base break-all")>{readout}</span>
          </div>
        </div>
        <div class=crate::kit::tile_class("flex flex-wrap items-center gap-3 p-3")>
          // 两套皮肤的按键灯各只有一个来源：像素风是 `led`，现代风是 `tx`。
          // 不支持的皮肤不摆样张 —— 否则「带指示灯」在现代风就是一颗普通按钮。
          {(!modern)
            .then(|| {
              view! {
                <Button
                  variant=Variant::Default
                  led=LedTone::Rx
                  led_on=Signal::derive(|| true)
                  on_click=Callback::new(move |_| last.set(String::from("LedTone::Rx")))
                >
                  {move || t("design.comp-with-led")}
                </Button>
              }
            })}
          {modern
            .then(|| {
              view! {
                <Button
                  variant=Variant::Default
                  tx=true
                  on_click=Callback::new(move |_| last.set(String::from("tx")))
                >
                  {move || t("design.comp-with-tx")}
                </Button>
              }
            })}
          <Button
            variant=Variant::Outline
            loading=busy
            on_click=Callback::new(move |_| last.set(String::from("loading")))
          >
            {move || t("design.states-loading")}
          </Button>
          <label class="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <Switch checked=busy on_change=Callback::new(move |v: bool| busy.set(v)) />
            {move || t("design.states-loading")}
          </label>
          <Button
            variant=Variant::Destructive
            disabled=Signal::derive(|| true)
          >
            {move || t("design.states-disabled")}
          </Button>
          <Button
            variant=Variant::Outline
            size=Size::Icon
            aria_label=Signal::derive(move || t("design.comp-icon-button"))
            on_click=Callback::new(move |_| last.set(String::from("Size::Icon")))
          >
            <Icon kind=IconKind::Settings />
          </Button>
        </div>

        <div class=crate::kit::tile_class("flex flex-wrap items-center gap-3 p-3")>
          <code class="text-xs text-muted-foreground">{move || t("design.comp-button-group")}</code>
          <div class=if modern { "md-btn-group" } else { "flex" }>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              aria_current=Signal::derive(move || action_group.get() == "seq")
              on_click=Callback::new(move |_| {
                action_group.set(String::from("seq"));
                last.set(String::from("ButtonGroup · seq"));
              })
            >
              {move || t("exam.sequential")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              aria_current=Signal::derive(move || action_group.get() == "rand")
              on_click=Callback::new(move |_| {
                action_group.set(String::from("rand"));
                last.set(String::from("ButtonGroup · random"));
              })
            >
              {move || t("exam.random")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              aria_current=Signal::derive(move || action_group.get() == "wrong")
              on_click=Callback::new(move |_| {
                action_group.set(String::from("wrong"));
                last.set(String::from("ButtonGroup · wrong"));
              })
            >
              {move || t("shell.tab-mistakes")}
            </Button>
          </div>
          <Button variant=Variant::Default tx=true class="w-full justify-center">
            {move || t("design.comp-block")}
          </Button>
        </div>

        <div class=crate::kit::tile_class("space-y-3 p-3")>
          <code class="text-xs text-muted-foreground">{move || t("design.comp-chip-label")}</code>
          <div class="flex flex-wrap items-center gap-2">
            <ChipGroup
              value=chip_group
              on_change=Callback::new(move |v: String| chip_group.set(v))
              aria_label=Signal::derive(move || t("design.comp-chip-label"))
            >
              <Chip value="all">{move || t("design.comp-chip-default")}</Chip>
              <Chip value="on">{move || t("design.comp-chip-on")}</Chip>
              // 状态点 / 计数 / 小号档是现代专属（见 `Chip` 的 props）：像素风不摆
              // 三个只剩文字的样张，否则标签说的东西在页面上一个都看不到。
              {modern
                .then(|| {
                  view! {
                    <Chip value="dot" dot=Signal::derive(|| true)>
                      {move || t("design.comp-chip-dot")}
                    </Chip>
                    <Chip value="count" count=Signal::derive(|| 12usize)>
                      {move || t("design.comp-chip-count")}
                    </Chip>
                    <Chip value="sm" sm=true>"SMALL"</Chip>
                  }
                })}
            </ChipGroup>
            <ChipToggle
              active=chip_toggle
              on_change=Callback::new(move |v: bool| chip_toggle.set(v))
            >
              {move || t("design.comp-toggle")}
            </ChipToggle>
            <ChipTag on_remove=Callback::new(move |_| chip_toggle.set(false))>"JA1YUD"</ChipTag>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <code class="text-xs text-muted-foreground">{move || t("design.states-disabled")}</code>
            <ChipGroup
              value=Signal::derive(String::new)
              on_change=Callback::new(|_| {})
              disabled=Signal::derive(|| true)
              aria_label=Signal::derive(move || t("design.states-disabled"))
            >
              <Chip value="x">"DISABLED"</Chip>
              <Chip value="y">"DISABLED"</Chip>
            </ChipGroup>
          </div>
        </div>
      </div>
    </SectionCard>
  }
}
