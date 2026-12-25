//! 模式机架面板：带宽轴 + 5 条模式行 + 派生说明脚注。
//!
//! 面板头走 `ModernPanel`（`flush` 贴边）：轴 / 行 / 脚注各自带内距。
//! 轴与每行轨道共用同一组列宽（序号沟槽 + 1fr + 读数列），刻度线上下贯通。

use ham_web_core::analog_modes::{ANALOG_MODES, BANDWIDTH_TICKS};
use leptos::prelude::*;

use super::mode_row::ModeRow;
use super::{rack_meta_text, tick_placement};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModeRack() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(rack_meta_text));
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let (major, left) = tick_placement(tick.hz, tick.major);
      view! {
        <i
          class="md-am-axis-tick"
          data-major=major
          style=left
        >
          <span>{tick.label}</span>
        </i>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-am-rack"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.am-rack-panel")
      meta=meta
    >
      <div class="md-am-axis">
        <div class="md-am-axis-top">
          <span class="md-am-axis-title">{move || t("knowledge.am-axis-title")}</span>
          <span class="md-am-axis-note md-mono">
            {move || t("knowledge.am-axis-note")}
          </span>
        </div>
        <div class="md-am-axis-track" aria-hidden="true">
          {ticks}
        </div>
      </div>
      <div class="md-am-modes">
        {ANALOG_MODES
          .iter()
          .enumerate()
          .map(|(index, mode)| view! { <ModeRow index=index mode=mode /> })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.am-rack-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
