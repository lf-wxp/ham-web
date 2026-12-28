//! 01 馈线台左控制台：馈线单程损耗尺（`ui::Slider`，0.2–3.0 dB、步进 0.1、默认 0.5）+
//! 当前值大字 + 默认标 + 拖动提示 + 固定读句 + 三档刻度注记 + 注记说明。
//!
//! 读数一律由 `ham_web_core::meters::measurement_lab_true_swr` 与损耗常量派生；滑杆走共享
//! `ui::Slider`（现代风外观与 42px 高度），刻度标签沿核心常量 `MEASUREMENT_LAB_LOSS_MARKS_DB`
//! 的 `0.2 / 1.0 / 2.0 / 3.0`。

use ham_web_core::meters::{
  MEASUREMENT_LAB_LOSS_DEFAULT_DB, MEASUREMENT_LAB_LOSS_MARKS_DB, MEASUREMENT_LAB_LOSS_MAX_DB,
  MEASUREMENT_LAB_LOSS_MIN_DB, MEASUREMENT_LAB_LOSS_NOTCHES_DB, MEASUREMENT_LAB_LOSS_STEP_DB,
  MEASUREMENT_LAB_METER_SWR, measurement_lab_true_swr,
};
use leptos::prelude::*;

use super::labels::{dec, notch_note_text, slider_hint_text, swr_text};
use crate::i18n::{t, tf, tf_parts};
use crate::ui::Slider;

#[component]
pub(super) fn MlabMaskControl(loss_db: RwSignal<f64>) -> impl IntoView {
  // 刻度文案跟随界面语言的小数分隔符（西语逗号），语言切换时通过外层闭包重建滑块。
  let slider = move || {
    let _locale = crate::i18n::locale().get();
    let marks = MEASUREMENT_LAB_LOSS_MARKS_DB
      .iter()
      .map(|&at| (at, dec(at)))
      .collect::<Vec<_>>();
    view! {
      <Slider
        id=String::from("md-mlab-loss-slider")
        value=Signal::derive(move || loss_db.get())
        on_change=Callback::new(move |v: f64| {
          loss_db.set(v.clamp(MEASUREMENT_LAB_LOSS_MIN_DB, MEASUREMENT_LAB_LOSS_MAX_DB));
        })
        min=MEASUREMENT_LAB_LOSS_MIN_DB
        max=MEASUREMENT_LAB_LOSS_MAX_DB
        step=MEASUREMENT_LAB_LOSS_STEP_DB
        aria_label=Signal::derive(move || t("measurement.line-loss-name"))
        aria_valuetext=Signal::derive(move || {
          tf("measurement.line-loss", &[&dec(loss_db.get())])
        })
        marks=marks
        class="md-mlab-slider"
      />
    }
  };
  let is_default = move || (loss_db.get() - MEASUREMENT_LAB_LOSS_DEFAULT_DB).abs() < 1e-6;
  let notches = MEASUREMENT_LAB_LOSS_NOTCHES_DB
    .iter()
    .map(|&loss| {
      view! {
        <span role="listitem">
          <i class="md-mono">{move || format!("{} dB", dec(loss))}</i>
          <b class="md-mono">{move || swr_text(measurement_lab_true_swr(loss))}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-mlab-ctl">
      <div class="md-mlab-ctl-head">
        <label for="md-mlab-loss-slider">{move || t("measurement.line-loss-name")}</label>
        <span class="md-mono">{move || t("knowledge.mlab-loss-en")}</span>
      </div>
      <div class="md-mlab-loss">
        <b class="md-mono">{move || dec(loss_db.get())}</b>
        <span class="md-mono">"dB"</span>
        {move || {
          is_default()
            .then(|| view! { <i>{move || t("knowledge.mlab-default-tag")}</i> })
        }}
      </div>
      {slider}
      <p class="md-mlab-slider-hint">{move || slider_hint_text()}</p>
      <p class="md-mlab-readline">
        {move || {
          let parts = tf_parts("knowledge.mlab-readline");
          let meter = swr_text(MEASUREMENT_LAB_METER_SWR);
          let truth = swr_text(measurement_lab_true_swr(loss_db.get()).min(999.0));
          view! {
            {parts.first().cloned().unwrap_or_default()}
            <b class="md-mono">{meter}</b>
            {parts.get(1).cloned().unwrap_or_default()}
            <b class="md-mono">{truth}</b>
            {parts.get(2).cloned().unwrap_or_default()}
          }
        }}
      </p>
      <div
        class="md-mlab-notches"
        role="list"
        aria-label=move || t("knowledge.mlab-notches-aria")
      >
        {notches}
      </div>
      <p class="md-mlab-notch-note">{move || notch_note_text()}</p>
    </div>
  }
}
