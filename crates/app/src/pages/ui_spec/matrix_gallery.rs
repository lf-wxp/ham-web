//! 组件与状态矩阵：按钮正常 / 加载 / 禁用，开关 / 滑块 / 指示灯与数据条。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::ui::{
  Button, Checkbox, Chip, ChipGroup, Knob, Led, LedState, LedTone, Progress, Size, Slider, Stat,
  Switch, Variant,
};

#[component]
pub fn MatrixGallery() -> impl IntoView {
  let busy = RwSignal::new(true);
  let on = RwSignal::new(true);
  let checked = RwSignal::new(true);
  let level = RwSignal::new(60.0_f64);
  let chip = RwSignal::new(String::from("on"));
  let lit = RwSignal::new(true);
  let last = RwSignal::new(String::from("Idle"));
  let knob = RwSignal::new(14000.0_f64);
  let band = RwSignal::new(String::from("20m"));
  let modern = crate::kit::is_modern_at_mount();

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-matrix"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-matrix-hint")}
        </p>
        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-matrix-buttons")}</p>
          <div class="flex flex-wrap items-center gap-2">
            <Button variant=Variant::Default on_click=Callback::new(move |_| last.set(String::from("Default")))>"Default"</Button>
            <Button variant=Variant::Outline demo="hover" on_click=Callback::new(move |_| last.set(String::from("Hover")))>"Hover"</Button>
            <Button variant=Variant::Outline demo="focus" on_click=Callback::new(move |_| last.set(String::from("Focus")))>"Focus"</Button>
            <Button variant=Variant::Outline demo="active" on_click=Callback::new(move |_| last.set(String::from("Pressed")))>"Pressed"</Button>
            <Button variant=Variant::Outline loading=busy>"Loading"</Button>
            <Button variant=Variant::Destructive disabled=Signal::derive(|| true)>"Disabled"</Button>
            <Button variant=Variant::Default aria_current=Signal::derive(|| true) on_click=Callback::new(move |_| last.set(String::from("Current")))>"Current"</Button>
            <Button variant=Variant::Destructive on_click=Callback::new(move |_| last.set(String::from("Danger")))>"Danger"</Button>
            <label class="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch checked=busy on_change=Callback::new(move |v: bool| busy.set(v)) aria_label=Signal::derive(move || t("design.comp-loading")) />
            </label>
          </div>
          <code class="text-xs text-muted-foreground">
            {move || format!("last = {}", last.get())}
          </code>
          <div class="mt-2 space-y-3">
            <code class="text-xs text-muted-foreground">"Variant × state matrix"</code>
            {[
              (Variant::Default, "Default"),
              (Variant::Secondary, "Secondary"),
              (Variant::Outline, "Outline"),
              (Variant::Ghost, "Ghost"),
              (Variant::Destructive, "Danger"),
            ]
              .into_iter()
              .map(|(variant, name)| {
                view! {
                  <div class="space-y-1">
                    <span class="text-xs text-muted-foreground">{name}</span>
                    <div class="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <Button
                        variant=variant
                        size=Size::Xs
                        class="w-full justify-center"
                        aria_label=Signal::derive(move || format!("{name} Normal"))
                      >
                        "Normal"
                      </Button>
                      <Button
                        variant=variant
                        size=Size::Xs
                        demo="hover"
                        class="w-full justify-center"
                        aria_label=Signal::derive(move || format!("{name} Hover"))
                      >
                        "Hover"
                      </Button>
                      <Button
                        variant=variant
                        size=Size::Xs
                        demo="focus"
                        class="w-full justify-center"
                        aria_label=Signal::derive(move || format!("{name} Focus"))
                      >
                        "Focus"
                      </Button>
                      <Button
                        variant=variant
                        size=Size::Xs
                        demo="active"
                        class="w-full justify-center"
                        aria_label=Signal::derive(move || format!("{name} Pressed"))
                      >
                        "Pressed"
                      </Button>
                      <Button
                        variant=variant
                        size=Size::Xs
                        disabled=Signal::derive(|| true)
                        class="w-full justify-center"
                        aria_label=Signal::derive(move || format!("{name} Disabled"))
                      >
                        "Disabled"
                      </Button>
                    </div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </div>
        <div class="space-y-2">
          <p class=crate::kit::section_head_class()>{move || t("design.comp-matrix-controls")}</p>
          <div class="flex flex-wrap items-center gap-4">
            <label class="flex items-center gap-2 text-sm">
              <Checkbox checked=checked on_change=Callback::new(move |v: bool| checked.set(v)) aria_label=Signal::derive(move || t("design.comp-check-label")) />
              "Checkbox"
            </label>
            <div class="flex items-center gap-2 text-sm">
              <Switch checked=on on_change=Callback::new(move |v: bool| on.set(v)) aria_label=Signal::derive(move || t("design.comp-switch-label")) />
              "Switch"
            </div>
            <ChipGroup
              value=Signal::derive(move || if lit.get() { String::from("on") } else { String::from("off") })
              on_change=Callback::new(move |v: String| lit.set(v == "on"))
              aria_label=Signal::derive(move || t("design.comp-led"))
            >
              <Chip value="on">"ON"</Chip>
              <Chip value="off">"OFF"</Chip>
            </ChipGroup>
            {if modern {
              view! {
                <div class="flex items-center gap-3 text-xs text-muted-foreground">
                  <span class="flex items-center gap-1.5">
                    <span class="md-led" data-tone="rx" data-lit=move || if lit.get() { "on" } else { "off" } aria-hidden="true"></span>"RX"
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="md-led" data-tone="warn" data-lit=move || if lit.get() { "on" } else { "off" } aria-hidden="true"></span>"WARN"
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="md-led" data-tone="info" data-lit="off" aria-hidden="true"></span>"OFF"
                  </span>
                </div>
              }
                .into_any()
            } else {
              view! {
                <div class="flex items-center gap-2 text-xs text-muted-foreground">
                  <Led tone=LedTone::Rx state=move || if lit.get() { LedState::On } else { LedState::Off } />"RX"
                  <Led tone=LedTone::Warn state=move || if lit.get() { LedState::Blink } else { LedState::Off } />"WARN"
                  <Led tone=LedTone::Info state=LedState::Off />"OFF"
                </div>
              }
                .into_any()
            }}
            <div class="w-48">
              <Slider
                id="spec-matrix-slider"
                value=level
                on_change=Callback::new(move |v: f64| level.set(v))
                aria_label=Signal::derive(move || t("design.comp-slider-label"))
                aria_valuetext=Signal::derive(move || format!("{}%", level.get().round() as i64))
              />
            </div>
            <Knob
              value=knob
              on_change=Callback::new(move |v: f64| knob.set(v))
              min=7000.0
              max=14350.0
              step=10.0
              label=Signal::derive(move || t("design.comp-knob-label"))
              aria_label=Signal::derive(move || t("design.comp-knob-aria"))
              readout=Signal::derive(move || format!("{:.0}", knob.get()))
              unit="kHz"
              aria_valuetext=Signal::derive(move || format!("{:.0} kHz", knob.get()))
            />
            <ChipGroup
              value=band
              on_change=Callback::new(move |v: String| band.set(v))
              aria_label=Signal::derive(move || t("design.comp-band-tag"))
            >
              <Chip value="20m">"20M"</Chip>
              <Chip value="40m">"40M"</Chip>
              <Chip value="15m">"15M"</Chip>
            </ChipGroup>
          </div>
        </div>
        <div class="grid gap-3 md:grid-cols-2">
          <Progress value=Signal::derive(move || level.get().round() as i64) label=Signal::derive(move || t("design.comp-progress")) />
          <Stat label=Signal::derive(move || t("design.comp-stat")) value=Signal::derive(move || level.get().round() as usize) />
        </div>
        <ChipGroup
          value=chip
          on_change=Callback::new(move |v: String| chip.set(v))
          aria_label=Signal::derive(move || t("design.comp-chip-label"))
        >
          <Chip value="on">{move || t("design.comp-chip-on")}</Chip>
          <Chip value="off">{move || t("design.comp-chip-default")}</Chip>
        </ChipGroup>
      </div>
    </SectionCard>
  }
}
