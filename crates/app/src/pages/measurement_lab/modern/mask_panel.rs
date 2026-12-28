//! 01 馈线台：说明 + 左控制台（损耗尺 / 读数对 / 三档刻度注记）+ 右掩盖曲线屏 +
//! 下方方向性下限尺。
//!
//! 整块包在 `ModernPanel` 默认正文内距里；状态只有本组件内存里的损耗信号（默认 0.5 dB），
//! 不写 URL / 存档 / 请求。设计板脚注里的来源与派生说明不搬进产品页。

use ham_web_core::meters::MEASUREMENT_LAB_LOSS_DEFAULT_DB;
use leptos::prelude::*;

use super::floor_scale::MlabFloorScale;
use super::labels::mask_meta_text;
use super::mask_control::MlabMaskControl;
use super::mask_screen::MlabMaskScreen;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MlabMaskPanel() -> impl IntoView {
  let loss_db = RwSignal::new(MEASUREMENT_LAB_LOSS_DEFAULT_DB);
  view! {
    <ModernPanel
      class="md-mlab-mask-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mlab-mask-title"
      aria_labelledby="md-mlab-mask-title"
      id="md-mlab-mask"
      title=TextValue::i18n("knowledge.mlab-mask-title")
      meta=TextValue::from(Signal::derive(mask_meta_text))
    >
      <p class="md-mlab-panel-intro">{move || t("measurement.swr-demo-hint")}</p>
      <div class="md-mlab-mask-body">
        <MlabMaskControl loss_db=loss_db />
        <MlabMaskScreen loss_db=loss_db />
      </div>
      <MlabFloorScale />
    </ModernPanel>
  }
}
