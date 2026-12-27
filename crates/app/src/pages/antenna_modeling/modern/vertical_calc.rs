//! D3 垂直估算卡：频率 / k 两张输入 → 2 格读数（辐射体 / 地网每根）→ 原文说明 → 公式行。
//!
//! 尺寸取 `ham_web_core::antenna_design::vertical_dims`；`f ≤ 0` 或 k 不在 0.50–1.00 时
//! 读数位换成提示句，不保留上一个结果。

use ham_web_core::antenna_design::vertical_dims;
use ham_web_core::antenna_modeling::MODELING_CALC_META;
use leptos::prelude::*;

use super::calc_sketch::AmtCalcSketch;
use super::labels::meter_text;
use crate::i18n::t;
use crate::ui::{Field, NumberField, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn AmtVerticalCalc() -> impl IntoView {
  let meta = &MODELING_CALC_META[2];
  let freq = RwSignal::new(14.2_f64);
  let k = RwSignal::new(0.95_f64);
  let freq_id = unique_id("md-amt-vertical-f");
  let k_id = unique_id("md-amt-vertical-k");

  let reads = move || {
    let Some((radiator, radial)) = vertical_dims(freq.get(), k.get()) else {
      return view! {
        <p class="md-amt-calc-warn">
          {move || t("knowledge.enter-a-valid-frequency")}
        </p>
      }
      .into_any();
    };
    let items = [
      ("knowledge.amt-read-radiator".to_owned(), radiator),
      ("knowledge.amt-read-radial".to_owned(), radial),
    ];
    view! {
      <dl class="md-amt-reads">
        {items
          .into_iter()
          .map(|(label_key, value)| {
            view! {
              <div>
                <dt>{move || t(&label_key)}</dt>
                <dd>
                  <b class="md-mono">{meter_text(value)}</b>
                  <i class="md-mono">"m"</i>
                </dd>
              </div>
            }
          })
          .collect_view()}
      </dl>
    }
    .into_any()
  };

  view! {
    <article class="md-amt-calc" id="md-amt-calc-vertical" data-tone=meta.tone>
      <header class="md-amt-calc-head">
        <span class="md-amt-calc-no md-mono">{meta.no}</span>
        <h3 class="md-amt-calc-title">{move || t("knowledge.amt-calc-vertical-title")}</h3>
        <span class="md-amt-calc-tag md-mono">
          {move || t("knowledge.amt-calc-vertical-tag")}
        </span>
      </header>
      <div class="md-amt-calc-sketch">
        <AmtCalcSketch kind=meta.key />
      </div>
      <div class="md-amt-fields">
        <Field
          label=TextValue::i18n("log.frequency-mhz")
          r#for=freq_id.clone()
          hint=TextValue::i18n("knowledge.amt-freq-hint")
        >
          <NumberField
            id=freq_id
            step=0.01
            value=Signal::derive(move || freq.get().to_string())
            on_change=Callback::new(move |v: String| {
              if let Ok(v) = v.trim().parse::<f64>() {
                freq.set(v);
              }
            })
            controls=false
            class="md-input-sm md-amt-input"
          />
        </Field>
        <Field
          label=TextValue::i18n("knowledge.amt-k-label")
          r#for=k_id.clone()
          head_extra=TextValue::from("0.50–1.00")
        >
          <NumberField
            id=k_id
            step=0.01
            value=Signal::derive(move || k.get().to_string())
            on_change=Callback::new(move |v: String| {
              if let Ok(v) = v.trim().parse::<f64>() {
                k.set(v);
              }
            })
            controls=false
            class="md-input-sm md-amt-input"
          />
        </Field>
      </div>
      {reads}
      <p class="md-amt-calc-note">
        {move || t("knowledge.quarter-wave-vertical-radials")}
      </p>
      <p class="md-amt-formula md-mono">{move || t("knowledge.amt-vertical-formula")}</p>
    </article>
  }
}
