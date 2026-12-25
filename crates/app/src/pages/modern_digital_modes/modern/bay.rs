//! 模式台面板：模式台标题 + 50Hz–20kHz 共用对数带宽轴 + 两条用途泳道 + 派生说明脚注。
//!
//! 面板头走 `ModernPanel`（`flush` 贴边）：轴 / 泳道 / 脚注各自带内距。
//! 泳道顺序固定为数据 / 邮件 → 数字语音；编号跨泳道连续。

use ham_web_core::modern_digital_modes::LANE_ORDER;
use leptos::prelude::*;

use super::band_axis::BandAxis;
use super::lane::ModeLane;
use super::rack_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModeBay() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(rack_meta_text));
  view! {
    <ModernPanel
      class="md-mdm-rack"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-rack-panel")
      meta=meta
    >
      <BandAxis />
      {LANE_ORDER.map(|group| view! { <ModeLane group=group /> })}
      <ModernPanelFoot>{move || t("knowledge.mdm-rack-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
