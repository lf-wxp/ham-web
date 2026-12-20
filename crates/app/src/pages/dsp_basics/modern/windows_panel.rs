//! 窗函数面板：图例 + 5 窗主瓣宽 × 最高旁瓣双轴 + 底部取舍轴。
//!
//! 窗名 / 主瓣宽 / 旁瓣与适用说明逐字照录 `WINDOW_TABLE`；主瓣格数、旁瓣刻度与
//! 窗形是按原文的呈现派生（Flat-top 原文未给旁瓣值，留 —）。

use ham_web_core::dsp_basics::WINDOW_TABLE;
use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::window_row::WindowRow;
use super::windows_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WindowsPanel() -> impl IntoView {
  let rows = (0..WINDOW_TABLE.len())
    .map(|index| view! { <WindowRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dsp-windows-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dsp-windows-panel")
      meta=TextValue::from(Signal::derive(windows_meta_text))
    >
      <div class="md-dsp-window-legend">
        <span>
          <i class="md-dsp-legend-lobe" aria-hidden="true"></i>
          {move || t("knowledge.main-lobe-width")}
        </span>
        <span>
          <i class="md-dsp-legend-side" aria-hidden="true"></i>
          {move || t("knowledge.dsp-legend-side")}
        </span>
        <span>
          <i class="md-dsp-legend-shape" aria-hidden="true"></i>
          {move || t("knowledge.dsp-legend-shape")}
        </span>
        <span class="md-dsp-legend-note">{move || t("knowledge.dsp-legend-note")}</span>
      </div>
      <div class="md-dsp-windows">{rows}</div>
      <div class="md-dsp-tradeoff">
        <div class="md-dsp-tradeoff-ends">
          <span>{move || t("knowledge.dsp-tradeoff-low")}</span>
          <span data-side="hi">{move || t("knowledge.dsp-tradeoff-narrow")}</span>
        </div>
        <span class="md-dsp-tradeoff-axis" aria-hidden="true">
          <i></i>
        </span>
        <p class="md-dsp-tradeoff-note">{move || t("knowledge.dsp-tradeoff-note")}</p>
      </div>
      <PanelFoot>{move || t("knowledge.dsp-windows-foot")}</PanelFoot>
    </ModernPanel>
  }
}
