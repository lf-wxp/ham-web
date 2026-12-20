//! 四个站面板：十条概念按信号形态分四站（离散化 4 / 频域 2 / 运算 2 / 系统 2）。

use ham_web_core::dsp_basics::DspStation;
use leptos::prelude::*;

use super::station::Station;
use super::stations_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn StationsPanel() -> impl IntoView {
  let stations = (0..DspStation::ALL.len())
    .map(|position| view! { <Station position=position /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dsp-stations-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dsp-stations-panel")
      meta=TextValue::from(Signal::derive(stations_meta_text))
    >
      <div class="md-dsp-stations">{stations}</div>
    </ModernPanel>
  }
}
