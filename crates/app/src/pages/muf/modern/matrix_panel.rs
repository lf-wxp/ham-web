//! 01 24 小时开通窗口 / OPENING MATRIX：本地逐时计算（离线可用）。
//!
//! 面板内依次是说明、实时太阳活动状态带、四项参数、矩阵与侧栏（合法时）与逐时曲线；
//! 顶部（页头 + 01）同步挂载，面板尾给出五档断点、最佳时刻与推荐口径。

use leptos::prelude::*;

use super::heat_body::HeatBody;
use super::heat_form::HeatForm;
use super::solar_status::SolarStatus;
use super::{HeatState, matrix_foot_text, matrix_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MatrixPanel(state: HeatState) -> impl IntoView {
  view! {
    <ModernPanel
      class="md-muf-matrix"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-muf-matrix-title"
      aria_labelledby="md-muf-matrix-title"
      title=TextValue::i18n("knowledge.muf-matrix-title")
      meta=TextValue::from(Signal::derive(matrix_meta_text))
    >
      <p class="md-muf-intro">{move || t("tools.running-the-prediction-for")}</p>
      <SolarStatus state=state />
      <HeatForm state=state />
      {move || {
        if state.incomplete() {
          return view! {
            <p class="md-muf-empty" role="status">
              {move || t("tools.enter-at-least-a")}
            </p>
          }
          .into_any();
        }
        if state.map.with(Option::is_none) {
          return view! {
            <p class="md-muf-empty" role="status">
              {move || t("tools.unrecognised-grid-format-check")}
            </p>
          }
          .into_any();
        }
        view! { <HeatBody state=state /> }.into_any()
      }}
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || matrix_foot_text()}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
