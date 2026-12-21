//! 模式尺面板：0–270 秒时间轴 + 8 条模式行 + 读图提示。

use ham_web_core::sstv::SSTV_MODES;
use leptos::prelude::*;

use super::mode_row::ModeRow;
use super::modes_meta_text;
use super::panel_foot::PanelFoot;
use super::time_axis::TimeAxis;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModesPanel() -> impl IntoView {
  let rows = (0..SSTV_MODES.len())
    .map(|index| view! { <ModeRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sv-ruler"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sv-modes-panel")
      meta=TextValue::from(Signal::derive(modes_meta_text))
    >
      <TimeAxis />
      <div class="md-sv-modes">{rows}</div>
      <PanelFoot>{move || t("knowledge.sv-modes-foot")}</PanelFoot>
    </ModernPanel>
  }
}
