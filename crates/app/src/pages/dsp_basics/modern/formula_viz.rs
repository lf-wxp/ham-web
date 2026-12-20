//! 公式方向小图：阈值闸 / bin 刻线 / 信号与噪声柱 / 最大与最小柱 / fs 与 2B 宽窄。
//!
//! 只表达方向与关系，横纵轴都不标数值；装饰图形 `aria-hidden`，语义在公式与说明里。
//! 图形取值沿用设计板 `pg_dsp.js` 的 `S9.dspFormulaViz`。

use ham_web_core::dsp_basics::FormulaViz;
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn FormulaVizGlyph(viz: FormulaViz) -> impl IntoView {
  let tag = viz.tag();
  let body = match viz {
    FormulaViz::Guard => view! {
      <div class="md-dsp-mini-track">
        <i class="md-dsp-mini-band"></i>
        <i class="md-dsp-mini-mark"></i>
      </div>
    }
    .into_any(),
    FormulaViz::Bins => {
      let ticks = (0..13)
        .map(|i| view! { <i data-on=(i % 3 == 0).then_some("1")></i> })
        .collect_view();
      view! {
        <div class="md-dsp-bins">
          <span class="md-dsp-bins-bracket"></span>
          {ticks}
        </div>
      }
      .into_any()
    }
    FormulaViz::Snr => view! {
      <div class="md-dsp-cols">
        <span class="md-dsp-col">
          <i style="height:30px"></i>
          <b>{move || t("radio.signal")}</b>
        </span>
        <span class="md-dsp-col">
          <i style="height:5px"></i>
          <b>{move || t("knowledge.dsp-noise")}</b>
        </span>
      </div>
    }
    .into_any(),
    FormulaViz::Dr => view! {
      <div class="md-dsp-cols">
        <span class="md-dsp-col">
          <i style="height:30px"></i>
          <b>{move || t("knowledge.dsp-max")}</b>
        </span>
        <span class="md-dsp-col">
          <i style="height:5px"></i>
          <b>{move || t("knowledge.dsp-min")}</b>
        </span>
      </div>
    }
    .into_any(),
    FormulaViz::Gain => view! {
      <div class="md-dsp-gain">
        <i class="md-dsp-gain-span"></i>
        <i class="md-dsp-gain-band"></i>
      </div>
    }
    .into_any(),
  };

  view! {
    <div class="md-dsp-viz" data-viz=viz.as_str() aria-hidden="true">
      {body}
      <span class="md-dsp-viz-tag md-mono">{tag}</span>
    </div>
  }
}
