//! 页头采样监看：连续 / 采样 / 量化三条迹线，下面是不混叠的前提 `fs > 2 · fmax` 闸。
//!
//! 三条迹线只表示形态（连续正弦 → 等间隔抽样 → 幅度吸到有限电平），不是实测波形；
//! 装饰图形 `aria-hidden`，行标签、闸标题与公式都是真实文本。窄屏（<720）整块收起，
//! 三条形态仍在四个站与公式里。

use ham_web_core::dsp_basics::DSP_FORMULAS;
use leptos::prelude::*;

use super::MonitorTrace;
use super::trace_glyph::TraceGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SamplingMonitor() -> impl IntoView {
  let rows = MonitorTrace::ALL
    .into_iter()
    .map(|trace| {
      let label_key = trace.label_key();
      view! {
        <div class="md-dsp-scope-row" data-trace=trace.as_str()>
          <span class="md-dsp-scope-label">{move || t(label_key)}</span>
          <span class="md-dsp-scope-view">
            <TraceGlyph trace=trace />
          </span>
        </div>
      }
    })
    .collect_view();
  let formula = DSP_FORMULAS[0].1;

  view! {
    <div class="md-dsp-monitor">
      <div class="md-dsp-monitor-head">
        <span>{move || t("knowledge.dsp-monitor-title")}</span>
        <span class="md-mono">"t · A · f"</span>
      </div>
      {rows}
      <div class="md-dsp-guard">
        <div class="md-dsp-guard-head">
          <span>{move || t("knowledge.dsp-guard-title")}</span>
          <span class="md-mono">{move || kt_tracked(formula)}</span>
        </div>
        <div class="md-dsp-guard-track" aria-hidden="true">
          <i class="md-dsp-guard-band"></i>
          <i class="md-dsp-guard-mark"></i>
          <span class="md-dsp-guard-label" data-side="lo">"0"</span>
          <span class="md-dsp-guard-label" data-side="mid">"2·fmax"</span>
          <span class="md-dsp-guard-label" data-side="hi">"fs"</span>
        </div>
      </div>
    </div>
  }
}
