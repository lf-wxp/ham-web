//! 页头双通道监看：RTTY 双音方波与 PSK31 相移正弦各一行，读数取自模式要点。

use ham_web_core::rtty::{RTTY_MODE_META, RTTY_MODES};
use leptos::prelude::*;

use super::monitor_trace::{MonitorTrace, TraceKind};
use super::{MODE_TEXT, readout_value};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn Monitor() -> impl IntoView {
  let rows = [
    (0usize, TraceKind::Fsk, "rtty"),
    (1usize, TraceKind::Bpsk, "psk"),
  ]
  .into_iter()
  .map(|(index, kind, family)| {
    let name = RTTY_MODES[index].0;
    let text = &MODE_TEXT[index];
    let baud = RTTY_MODE_META[index].baud;
    let value_key = text.value_key;
    view! {
      <div class="md-rt-monitor-row" data-family=family>
        <span class="md-rt-monitor-name md-mono">{move || kt_tracked(name)}</span>
        <span class="md-rt-monitor-trace">
          <MonitorTrace kind=kind />
        </span>
        <span class="md-rt-monitor-read">
          <span class="md-rt-monitor-baud md-mono">{move || readout_value(baud, value_key)}</span>
          <span class="md-rt-monitor-sub">{move || t(text.sub_key)}</span>
        </span>
      </div>
    }
  })
  .collect_view();

  view! {
    <div class="md-rt-monitor">
      <div class="md-rt-monitor-head">
        <span>{move || t("knowledge.rt-monitor-title")}</span>
        <span class="md-mono">{move || t("knowledge.rt-monitor-scope")}</span>
      </div>
      {rows}
    </div>
  }
}
