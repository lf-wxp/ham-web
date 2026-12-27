//! D2 Yagi 估算卡：频率 / 引向器数量两张输入 → 6 格读数（反射器 / 激励振子 /
//! 逐个引向器 / 反射器–激励 / 引向器间距）→ 原文说明 → 公式行。
//!
//! 尺寸取 `ham_web_core::antenna_design::yagi_dims`；引向器输入上限 5、取 0 时只剩
//! 反射器 + 激励振子；`f ≤ 0` 时读数位换成提示句，不保留上一个结果。

use ham_web_core::antenna_design::yagi_dims;
use ham_web_core::antenna_modeling::MODELING_CALC_META;
use leptos::prelude::*;

use super::calc_sketch::AmtCalcSketch;
use super::labels::{director_label_text, meter_text};
use crate::i18n::t;
use crate::ui::{Field, NumberField, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn AmtYagiCalc() -> impl IntoView {
  let meta = &MODELING_CALC_META[1];
  let freq = RwSignal::new(14.2_f64);
  let directors = RwSignal::new(2_usize);
  let freq_id = unique_id("md-amt-yagi-f");
  let directors_id = unique_id("md-amt-yagi-d");

  let reads = move || {
    let Some(dims) = yagi_dims(freq.get(), directors.get()) else {
      return view! {
        <p class="md-amt-calc-warn">{move || t("tools.enter-a-positive-frequency")}</p>
      }
      .into_any();
    };
    let mut items: Vec<(String, f64)> = vec![
      (t("tools.nec-design-reflector"), dims.reflector),
      (t("knowledge.amt-read-driven"), dims.driven),
    ];
    for (index, length) in dims.directors.iter().enumerate() {
      items.push((director_label_text(index), *length));
    }
    items.push((t("knowledge.amt-read-refl-spacing"), dims.refl_spacing));
    items.push((t("knowledge.amt-read-dir-spacing"), dims.dir_spacing));
    view! {
      <dl class="md-amt-reads">
        {items
          .into_iter()
          .map(|(label, value)| {
            view! {
              <div>
                <dt>{label}</dt>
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
    <article class="md-amt-calc" id="md-amt-calc-yagi" data-tone=meta.tone>
      <header class="md-amt-calc-head">
        <span class="md-amt-calc-no md-mono">{meta.no}</span>
        <h3 class="md-amt-calc-title">{move || t("knowledge.amt-calc-yagi-title")}</h3>
        <span class="md-amt-calc-tag md-mono">{move || t("knowledge.amt-calc-yagi-tag")}</span>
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
          label=TextValue::i18n("knowledge.amt-directors-label")
          r#for=directors_id.clone()
          head_extra=TextValue::from("0–5")
        >
          <NumberField
            id=directors_id
            step=1.0
            min=0.0
            max=5.0
            value=Signal::derive(move || directors.get().to_string())
            on_change=Callback::new(move |v: String| {
              if let Ok(v) = v.trim().parse::<usize>() {
                directors.set(v.min(5));
              }
            })
            controls=false
            class="md-input-sm md-amt-input"
          />
        </Field>
      </div>
      {reads}
      <p class="md-amt-calc-note">{move || t("knowledge.the-reflector-is-slightly")}</p>
      <p class="md-amt-formula md-mono">{move || t("knowledge.amt-yagi-formula")}</p>
    </article>
  }
}
