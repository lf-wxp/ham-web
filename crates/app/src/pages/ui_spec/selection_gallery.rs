//! 选择控件矩阵：复选框的五种状态、单选组与开关的开 / 关。
//!
//! 与 `FormGallery` 里的单件示例互补：这里把设计板「选择控件」面板的状态一次铺全，
//! 让规范页能同时看到未选 / 已选 / 半选 / 错误 / 禁用，而不是只挑两个正常态。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::ui::{Checkbox, RadioGroup, RadioGroupItem, Switch, TextValue};

#[component]
pub fn SelectionGallery() -> impl IntoView {
  let off = RwSignal::new(false);
  let on = RwSignal::new(true);
  let mixed = RwSignal::new(true);
  let mixed_checked = RwSignal::new(false);
  let radio = RwSignal::new(String::from("a"));
  let switch_off = RwSignal::new(false);
  let switch_on = RwSignal::new(true);

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-selection"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">{move || t("design.comp-selection-hint")}</p>
        <div class="grid gap-4 md:grid-cols-3">
        <div class="space-y-3">
          <p class="text-xs text-muted-foreground">"Checkbox"</p>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              checked=off
              on_change=Callback::new(move |v: bool| off.set(v))
              aria_label=TextValue::from(t("design.comp-check-off"))
            />
            <span>{move || t("design.comp-check-off")}</span>
          </label>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              checked=on
              on_change=Callback::new(move |v: bool| on.set(v))
              aria_label=TextValue::from(t("design.comp-check-on"))
            />
            <span>{move || t("design.comp-check-on")}</span>
          </label>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              checked=mixed_checked
              indeterminate=mixed
              on_change=Callback::new(move |v: bool| {
                mixed_checked.set(v);
                mixed.set(false);
              })
              aria_label=TextValue::from(t("design.comp-check-mixed"))
            />
            <span>{move || t("design.comp-check-mixed")}</span>
          </label>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              checked=Signal::derive(|| false)
              on_change=Callback::new(|_| {})
              invalid=Signal::derive(|| true)
              aria_label=TextValue::from(t("design.states-error"))
            />
            <span>{move || t("design.states-error")}</span>
          </label>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              checked=Signal::derive(|| true)
              on_change=Callback::new(|_| {})
              disabled=Signal::derive(|| true)
              aria_label=TextValue::from(t("design.states-disabled"))
            />
            <span>{move || t("design.states-disabled")}</span>
          </label>
        </div>

        <div class="space-y-3">
          <p class="text-xs text-muted-foreground">{move || t("design.comp-radio-group")}</p>
          <RadioGroup
            value=radio
            on_change=Callback::new(move |v: String| radio.set(v))
            aria_label=Signal::derive(move || t("design.comp-radio-group"))
            class="gap-2"
          >
            <div class="flex items-center gap-2">
              <RadioGroupItem value="a" id="spec-radio-a" />
              <label for="spec-radio-a" class="text-sm">{move || t("morse.class-a")}</label>
            </div>
            <div class="flex items-center gap-2">
              <RadioGroupItem value="b" id="spec-radio-b" />
              <label for="spec-radio-b" class="text-sm">{move || t("morse.class-b")}</label>
            </div>
            <div class="flex items-center gap-2">
              <RadioGroupItem value="c" id="spec-radio-c" />
              <label for="spec-radio-c" class="text-sm">{move || t("morse.class-c")}</label>
            </div>
          </RadioGroup>
        </div>

        <div class="space-y-3">
          <p class="text-xs text-muted-foreground">{move || t("design.comp-switch-label")}</p>
          <div class="flex items-center gap-2">
            <Switch
              id="spec-switch-off"
              checked=switch_off
              on_change=Callback::new(move |v: bool| switch_off.set(v))
              aria_label=TextValue::from(t("design.comp-switch-off"))
            />
            <label for="spec-switch-off" class="text-sm">{move || t("design.comp-switch-off")}</label>
          </div>
          <div class="flex items-center gap-2">
            <Switch
              id="spec-switch-on"
              checked=switch_on
              on_change=Callback::new(move |v: bool| switch_on.set(v))
              aria_label=TextValue::from(t("design.comp-switch-on"))
            />
            <label for="spec-switch-on" class="text-sm">{move || t("design.comp-switch-on")}</label>
          </div>
        </div>
        </div>
      </div>
    </SectionCard>
  }
}
