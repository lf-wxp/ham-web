//! 01 参数表单：本台网格 / 对方网格 / 月份 / 太阳黑子数（四列，`<1024` 两列，`<480` 单列）。
//!
//! 网格字段在内容无法解析时标 `aria-invalid`；月份 / 太阳黑子数为空或非法时由
//! `parse_month` / `parse_ssn` 按默认值兜底（不阻塞矩阵）。`Field` 的 `r#for` 与控件 `id` 配对。

use leptos::prelude::*;

use super::{HeatState, grid_unparseable};
use crate::ui::{Field, Input, InputType, NumberField, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn HeatForm(state: HeatState) -> impl IntoView {
  let tx_id = unique_id("muf-tx");
  let rx_id = unique_id("muf-rx");
  let month_id = unique_id("muf-month");
  let ssn_id = unique_id("muf-ssn");
  let tx_invalid = Signal::derive(move || grid_unparseable(&state.tx.get()));
  let rx_invalid = Signal::derive(move || grid_unparseable(&state.rx.get()));

  view! {
    <div class="md-muf-form">
      <Field
        label=TextValue::i18n("log.station-grid")
        r#for=tx_id.clone()
      >
        <Input
          id=tx_id
          kind=InputType::Text
          value=Signal::derive(move || state.tx.get())
          on_change=Callback::new(move |v: String| state.tx.set(v))
          placeholder="OM89"
          invalid=tx_invalid
        />
      </Field>
      <Field
        label=TextValue::i18n("log.their-grid")
        r#for=rx_id.clone()
      >
        <Input
          id=rx_id
          kind=InputType::Text
          value=Signal::derive(move || state.rx.get())
          on_change=Callback::new(move |v: String| state.rx.set(v))
          placeholder="IO91"
          invalid=rx_invalid
        />
      </Field>
      <Field label=TextValue::i18n("radio.month") r#for=month_id.clone()>
        <NumberField
          id=month_id
          value=Signal::derive(move || state.month.get())
          on_change=Callback::new(move |v: String| state.month.set(v))
          step=1.0
          min=1.0
          max=12.0
        />
      </Field>
      <Field
        label=TextValue::i18n("radio.sunspot-number")
        r#for=ssn_id.clone()
      >
        <NumberField
          id=ssn_id
          value=Signal::derive(move || state.ssn.get())
          on_change=Callback::new(move |v: String| {
            state.touched.set(true);
            state.ssn.set(v);
          })
          step=10.0
          min=0.0
          max=400.0
        />
      </Field>
    </div>
  }
}
