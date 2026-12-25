//! 02 点对点传播预测 / POINT-TO-POINT：按需联网。
//!
//! 五项参数（发射端 / 接收端 / 月份 / SSN / 最佳时段）+ 预测按钮；失败只在结果区提示，
//! 不清空参数，也不影响 01 矩阵与参数。

use leptos::prelude::*;

use super::super::p2p::{Forecast, P2pState, hour_options};
use super::p2p_meta_text;
use super::p2p_result::P2pResult;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::{
  Button, Field, Input, InputType, NumberField, SimpleSelect, Size, TextValue, Variant,
};
use crate::util::unique_id;

#[component]
pub(super) fn P2pPanel() -> impl IntoView {
  let state = P2pState::new();

  // `Field` 的标签与控件是兄弟节点，`r#for` / `id` 必须配对才能点击标签聚焦控件。
  let tx_id = unique_id("muf-p2p-tx");
  let rx_id = unique_id("muf-p2p-rx");
  let month_id = unique_id("muf-p2p-month");
  let ssn_id = unique_id("muf-p2p-ssn");
  let hour_id = unique_id("muf-p2p-hour");

  view! {
    <ModernPanel
      class="md-muf-p2p"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-muf-p2p-title"
      aria_labelledby="md-muf-p2p-title"
      title=TextValue::i18n("knowledge.muf-p2p-title")
      meta=TextValue::from(Signal::derive(p2p_meta_text))
    >
      <p class="md-muf-intro">{move || t("tools.enter-both-grids-month")}</p>
      <div class="md-muf-p2p-form">
        <Field
          label=TextValue::i18n("radio.transmit-grid")
          r#for=tx_id.clone()
        >
          <Input
            id=tx_id
            kind=InputType::Text
            value=state.tx.value
            on_change=state.tx.on_change
            placeholder=TextValue::i18n("radio.your-grid-e-g")
            invalid=state.tx.invalid
          />
        </Field>
        <Field
          label=TextValue::i18n("radio.receive-grid")
          r#for=rx_id.clone()
        >
          <Input
            id=rx_id
            kind=InputType::Text
            value=state.rx.value
            on_change=state.rx.on_change
            placeholder=TextValue::i18n("radio.their-grid-e-g")
            invalid=state.rx.invalid
          />
        </Field>
        <Field label=TextValue::i18n("radio.month") r#for=month_id.clone()>
          <NumberField
            id=month_id
            step=1.0
            min=1.0
            max=12.0
            controls=false
            value=state.month.value
            on_change=state.month.on_change
            invalid=state.month.invalid
          />
        </Field>
        <Field
          label=TextValue::i18n("radio.sunspot-number")
          r#for=ssn_id.clone()
        >
          <NumberField
            id=ssn_id
            step=1.0
            min=0.0
            max=400.0
            controls=false
            value=state.ssn.value
            on_change=state.ssn.on_change
            invalid=state.ssn.invalid
          />
        </Field>
        <Field
          label=TextValue::i18n("tools.best-window")
          r#for=hour_id.clone()
        >
          <SimpleSelect
            id=hour_id
            value=state.hour.value
            on_change=state.hour.on_change
            options=hour_options()
            placeholder=TextValue::i18n("tools.best-window")
            aria_label=TextValue::i18n("tools.best-window")
          />
        </Field>
        <div class="md-muf-p2p-action">
          <Button
            variant=Variant::Default
            size=Size::Default
            disabled=state.disabled
            loading=state.loading
            on_click=Callback::new(move |_| state.submit())
          >
            {move || if state.loading.get() {
              t("radio.forecasting")
            } else {
              t("radio.forecast")
            }}
          </Button>
        </div>
      </div>
      {move || match state.forecast.get() {
        Forecast::Failed => view! {
          <div class="md-muf-p2p-result" role="status">
            <p class="md-muf-p2p-error">
              {move || t("radio.forecast-unavailable-make-sure")}
            </p>
          </div>
        }.into_any(),
        Forecast::Ready(r) => view! { <P2pResult result=r /> }.into_any(),
        Forecast::Idle | Forecast::Loading => ().into_any(),
      }}
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.muf-p2p-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
