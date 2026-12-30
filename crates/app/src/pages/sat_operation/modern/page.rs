//! 现代风卫星通联操作页面根：页头（过境窗）→ 航前条 → 5 项读数 → 01 六拍 →
//! （首帧后）02 倒置镜像台 →（首帧后）03 多普勒方向屏 →（首帧后）04 通联礼仪。
//!
//! 页头、航前条、读数与 01 六拍在首屏同步挂载；02 / 03 / 04 在首屏以下，各包一层
//! `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾没有外壳块（本页未登记自测 / 相关主题 /
//! 溯源），页面在 04 之后自然结束。

use leptos::prelude::*;

use super::doppler_panel::SoDopplerPanel;
use super::etiquette_panel::SoEtiquettePanel;
use super::head::SoHead;
use super::invert_panel::SoInvertPanel;
use super::preflight::SoPreflight;
use super::readout::SoReadout;
use super::steps_panel::SoStepsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernSatOperationPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-so-page">
        <SoHead />
        <SoPreflight />
        <SoReadout />
        <SoStepsPanel />
        <Deferred min_height="44.5rem">
          <SoInvertPanel />
        </Deferred>
        <Deferred min_height="36.5rem">
          <SoDopplerPanel />
        </Deferred>
        <Deferred min_height="22rem">
          <SoEtiquettePanel />
        </Deferred>
      </div>
    </div>
  }
}
