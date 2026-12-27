//! D1 偶极估算卡：频率 / k 两张输入 → 4 格读数（半波总长 / 单臂 / 1/4 波长 / 建议架高）→
//! 原文说明 → 公式行。
//!
//! 公式 `半波总长 ≈ 150/f × k`、`单臂 = 总长 / 2`、`1/4 波长 ≈ 75/f × k`、`建议架高 ≈ 150/f`
//! 与旧页一致；k 按 0.50–1.00 夹取，`f ≤ 0` 时读数位换成提示句，不保留上一个结果。

use ham_web_core::antenna_modeling::MODELING_CALC_META;
use leptos::prelude::*;

use super::calc_sketch::AmtCalcSketch;
use super::labels::meter_text;
use crate::i18n::t;
use crate::ui::{Field, NumberField, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn AmtDipoleCalc() -> impl IntoView {
  let meta = &MODELING_CALC_META[0];
  let freq = RwSignal::new(14.2_f64);
  let k = RwSignal::new(0.95_f64);
  let freq_id = unique_id("md-amt-dipole-f");
  let k_id = unique_id("md-amt-dipole-k");

  let reads = move || {
    let f = freq.get();
    if f <= 0.0 {
      return view! {
        <p class="md-amt-calc-warn">{move || t("tools.enter-a-positive-frequency")}</p>
      }
      .into_any();
    }
    let kk = k.get().clamp(0.5, 1.0);
    let total = 150.0 / f * kk;
    let items = [
      ("knowledge.amt-read-total".to_owned(), total),
      ("knowledge.amt-read-arm".to_owned(), total / 2.0),
      ("knowledge.amt-read-quarter".to_owned(), 75.0 / f * kk),
      ("knowledge.amt-read-height".to_owned(), 150.0 / f),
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
    <article class="md-amt-calc" id="md-amt-calc-dipole" data-tone=meta.tone>
      <header class="md-amt-calc-head">
        <span class="md-amt-calc-no md-mono">{meta.no}</span>
        <h3 class="md-amt-calc-title">{move || t("knowledge.amt-calc-dipole-title")}</h3>
        <span class="md-amt-calc-tag md-mono">
          {move || t("knowledge.amt-calc-dipole-tag")}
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
      <p class="md-amt-calc-note">{move || t("radio.estimate-the-size-before")}</p>
      <p class="md-amt-formula md-mono">{move || t("knowledge.amt-dipole-formula")}</p>
    </article>
  }
}
