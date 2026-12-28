//! 现代风测量实验室页：页头（实验台 + 三步读法）→ 4 项读数 → 01 馈线台 →
//! 02 校准台 → 03 陷阱手册。
//!
//! 页头、读数与 01 馈线台在首屏同步挂载；02 校准台与 03 陷阱手册在首屏以下，各自包
//! `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 路由外壳不追加自测与相关主题，页面也不画设计板 04 页尾的缺席说明（设计期口径不进产品页）。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::head::MlabHead;
use super::mask_panel::MlabMaskPanel;
use super::readouts::MlabReadouts;
use super::solt_panel::MlabSoltPanel;
use super::traps_panel::MlabTrapsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMeasurementLabPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-mlab-page">
        <MlabHead />
        <MlabReadouts />
        <MlabMaskPanel />
        <Deferred min_height="20rem">
          <MlabSoltPanel />
        </Deferred>
        <Deferred min_height="28rem">
          <MlabTrapsPanel />
        </Deferred>
      </div>
    </div>
  }
}
