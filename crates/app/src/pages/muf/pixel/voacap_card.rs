//! 点对点传播预测卡片：输入收发网格 / 月份 / 太阳黑子数，调用 `/api/voacap` 估算各波段可用性。

use leptos::prelude::*;

use super::super::p2p::{Forecast, P2pState, hour_options, local_time_text};
use crate::i18n::{t, tf};
use crate::ui::{
  BarMeter, BarSize, Button, ControlSize, Field, Input, NumberField, ProgressTone, SimpleSelect,
  Size, Variant,
};
use crate::util::unique_id;

/// 点对点传播预测卡片。
#[component]
pub(super) fn VoacapCard() -> impl IntoView {
  let state = P2pState::new();

  // `Field` 的标签与控件是兄弟节点，`r#for` / `id` 必须配对才能点击标签聚焦输入框
  //（e2e 与读屏都按「标签 → 控件」的关联来定位）。
  let tx_id = unique_id("voacap-tx");
  let rx_id = unique_id("voacap-rx");
  let month_id = unique_id("voacap-month");
  let ssn_id = unique_id("voacap-ssn");

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("radio.point-to-point-propagation")}</h2>
      <p class="px-4 pt-3 text-xs text-muted-foreground">
        {move || t("tools.enter-both-grids-month")}
      </p>
      <div class="grid items-end gap-3 p-4 sm:grid-cols-[1fr_1fr_auto_auto_auto]">
        <Field label=Signal::derive(move || t("radio.transmit-grid")) r#for=tx_id.clone()>
          <Input
            id=tx_id
            value=state.tx.value
            on_change=state.tx.on_change
            invalid=state.tx.invalid
            placeholder=Signal::derive(move || t("radio.your-grid-e-g"))
            aria_label=Signal::derive(move || t("radio.transmit-grid"))
            class="uppercase"
          />
        </Field>
        <Field label=Signal::derive(move || t("radio.receive-grid")) r#for=rx_id.clone()>
          <Input
            id=rx_id
            value=state.rx.value
            on_change=state.rx.on_change
            invalid=state.rx.invalid
            placeholder=Signal::derive(move || t("radio.their-grid-e-g"))
            aria_label=Signal::derive(move || t("radio.receive-grid"))
            class="uppercase"
          />
        </Field>
        <Field label=Signal::derive(move || t("radio.month")) r#for=month_id.clone()>
          <NumberField
            id=month_id
            step=1.0
            min=1.0
            max=12.0
            value=state.month.value
            on_change=state.month.on_change
            invalid=state.month.invalid
            aria_label=Signal::derive(move || t("radio.month"))
            controls=false
          />
        </Field>
        <Field label=Signal::derive(move || t("radio.sunspot-number")) r#for=ssn_id.clone()>
          <NumberField
            id=ssn_id
            min=0.0
            max=400.0
            value=state.ssn.value
            on_change=state.ssn.on_change
            invalid=state.ssn.invalid
            aria_label=Signal::derive(move || t("radio.sunspot-number"))
            controls=false
          />
        </Field>
        <SimpleSelect
          value=state.hour.value
          on_change=state.hour.on_change
          options=hour_options()
          placeholder=Signal::derive(move || t("tools.best-window"))
          size=ControlSize::Sm
          aria_label=Signal::derive(move || t("tools.utc-time"))
          class="w-28"
        />
        <Button
          variant=Variant::Default
          size=Size::Default
          disabled=state.disabled
          loading=state.loading
          on_click=Callback::new(move |_| state.submit())
        >
          {move || if state.loading.get() { t("radio.forecasting") } else { t("radio.forecast") }}
        </Button>
      </div>
      <div class="px-4 pb-4">
        {move || match state.forecast.get() {
          Forecast::Idle | Forecast::Loading => ().into_any(),
          Forecast::Failed => view! {
            <p class="text-sm text-muted-foreground">{move || t("radio.forecast-unavailable-make-sure")}</p>
          }.into_any(),
          Forecast::Ready(r) => {
            let local = r.local_time_parts();
            view! {
                <div class="space-y-3">
                  <div class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    <span>{move || t("radio.distance")} <b class="tabular-nums">{format!("{:.0} km", r.distance_km)}</b></span>
                    <span>{move || t("radio.bearing")} <b class="tabular-nums">{format!("{:.0}°", r.bearing_deg)}</b></span>
                    <span>"foF2 " <b class="tabular-nums">{format!("{:.1} MHz", r.fo_f2)}</b></span>
                    <span>"MUF " <b class="tabular-nums">{format!("{:.1} MHz", r.muf)}</b></span>
                  </div>
                  <p class="text-xs text-muted-foreground">
                    {move || local_time_text(&local)}
                  </p>
                  <div class="space-y-1.5">
                    {r.bands
                      .into_iter()
                      .map(|b| {
                        let pct = b.reliability * 100.0;
                        view! {
                          <div class="flex items-center gap-2 text-sm">
                            <span class="w-12 shrink-0">{b.band}</span>
                            <BarMeter
                              value=pct
                              tone=ProgressTone::Green
                              color=if b.usable {
                                String::new()
                              } else {
                                "color-mix(in srgb, var(--muted-foreground) 30%, transparent)".to_owned()
                              }
                              size=BarSize::Lg
                              class="flex-1"
                            />
                            <span class="w-24 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                              {if b.usable { tf("radio.usable", &[&format!("{pct:.0}")]) } else { t("radio.unusable") }}
                            </span>
                          </div>
                        }
                      })
                      .collect_view()}
                  </div>
                </div>
            }.into_any()
          }
        }}
      </div>
    </section>
  }
}
