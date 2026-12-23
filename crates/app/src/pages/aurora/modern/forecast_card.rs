//! 03 判据卡：编码 / 提示词 / 首行读数 + 单位 / 指标名 / 说明。
//!
//! 指标名与说明取自 `AURORA_FORECAST[index]`（逐字）；编码、读数、提示词与语义色取自
//! `AU_FORECAST_META[index]`，读数只摘原文阈值与短语。

use ham_web_core::aurora::{AU_FORECAST_META, AURORA_FORECAST};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn AuForecastCard(index: usize) -> impl IntoView {
  let (name, text) = AURORA_FORECAST[index];
  let meta = AU_FORECAST_META[index];
  let unit =
    (!meta.read_unit.is_empty()).then(|| view! { <i class="md-mono">{meta.read_unit}</i> });

  view! {
    <article class="md-au-fc" data-tone=meta.tone.as_str()>
      <div class="md-au-fc-top">
        <span class="md-au-fc-no md-mono">{meta.no}</span>
        <span class="md-au-fc-cue">{translated(meta.cue)}</span>
      </div>
      <div class="md-au-fc-read">
        <b class="md-mono">{translated(meta.read)}</b>
        {unit}
      </div>
      <h3>{translated(name)}</h3>
      <p>{translated(text)}</p>
    </article>
  }
}
