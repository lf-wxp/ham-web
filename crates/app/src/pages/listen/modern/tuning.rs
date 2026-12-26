//! 调谐面板：语速 / 思考时间 / 朗读解析三列 + 底部行为注。
//!
//! 三项只写 `listen-settings`，不打断当前题（下一题生效）；解析开关与阶段轨第 04 步联动
//! （关闭时 04 步显示 `OFF`）。锁屏提示从页尾移到这里，准备锁屏时就能看到。

use ham_web_core::listen::{RATE_CHOICES, THINK_CHOICES};
use leptos::prelude::*;

use super::ListenState;
use super::labels::switch_state;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::ui::{SelectOption, SimpleSelect, Switch, TextValue};

#[component]
pub(super) fn ListenTuning(state: ListenState) -> impl IntoView {
  let rate_options: Vec<SelectOption> = RATE_CHOICES
    .iter()
    .copied()
    .map(|r| SelectOption::new(r.to_string(), format!("{r}×")))
    .collect();
  let think_options: Vec<SelectOption> = THINK_CHOICES
    .iter()
    .copied()
    .map(|s| {
      SelectOption::new(
        s.to_string(),
        Signal::derive(move || tf("common.s", &[&s.to_string()])),
      )
    })
    .collect();

  view! {
    <ModernPanel
      class="md-listen-tuning"
      title=TextValue::i18n("exam.listen-tuning")
      meta=TextValue::i18n("exam.listen-tuning-meta")
    >
      <div class="md-listen-tuning-body">
        <div class="md-listen-tune">
          <div class="md-listen-field">
            <label class="md-label md-listen-field-label" for="listen-rate">
              {move || t("exam.listen-rate-label")}
            </label>
            <SimpleSelect
              id="listen-rate"
              value=Signal::derive(move || {
                state.settings.with(|s| {
                  RATE_CHOICES
                    .iter()
                    .copied()
                    .find(|r| (r - s.rate).abs() < 0.01)
                    .map_or_else(|| s.rate.to_string(), |r| r.to_string())
                })
              })
              on_change=Callback::new(move |v: String| {
                let rate: f32 = v.parse().unwrap_or(1.0);
                state.set_rate.run(rate);
              })
              options=rate_options
              aria_label=Signal::derive(move || t("exam.speed"))
            />
          </div>
          <div class="md-listen-field">
            <label class="md-label md-listen-field-label" for="listen-think">
              {move || t("exam.listen-think-label")}
            </label>
            <SimpleSelect
              id="listen-think"
              value=Signal::derive(move || state.settings.with(|s| s.think_secs.to_string()))
              on_change=Callback::new(move |v: String| {
                let secs: u32 = v.parse().unwrap_or(5);
                state.set_think.run(secs);
              })
              options=think_options
              aria_label=Signal::derive(move || t("exam.think-time"))
            />
          </div>
          <div class="md-listen-field">
            <span class="md-label md-listen-field-label">
              {move || t("exam.listen-explain-label")}
            </span>
            <div class="md-listen-switch-row">
              <Switch
                checked=Signal::derive(move || state.settings.with(|s| s.explain))
                on_change=Callback::new(move |on: bool| state.set_explain.run(on))
                aria_label=Signal::derive(move || t("learning.read-explanation-aloud"))
              />
              <span class="md-listen-switch-state">
                {move || switch_state(state.settings.with(|s| s.explain))}
              </span>
            </div>
            <span class="md-listen-help">{move || t("exam.listen-explain-help")}</span>
          </div>
        </div>
        <div class="md-listen-notes md-listen-notes-tune">
          <span>{move || t("exam.listen-save-note")}</span>
          <span>{move || t("exam.listen-pause-note")}</span>
          <span>{move || t("exam.some-phones-pause-speech")}</span>
        </div>
      </div>
    </ModernPanel>
  }
}
