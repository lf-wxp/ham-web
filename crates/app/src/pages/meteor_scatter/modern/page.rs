//! 现代风流星散射页：页头（余迹剖面仪）→ 01 四概念卡 → 02 流星雨年历 →
//! 03 操作要点 → 04 活动日历出口。
//!
//! 页头与 01、02 在首屏起即可见（02 的标尺与首行落在首屏内），同步挂载；
//! 03 与 04 在首屏以下，各自包 `Deferred` 让出首帧，占位高度取三语实测下限
//! （见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::concepts_panel::ConceptsPanel;
use super::exit_panel::ExitPanel;
use super::head::MsHead;
use super::ops_panel::OpsPanel;
use super::year_panel::YearPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMeteorScatterPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ms-page">
        <MsHead />
        <ConceptsPanel />
        <YearPanel />
        <Deferred min_height="14rem">
          <OpsPanel />
        </Deferred>
        <Deferred min_height="10rem">
          <ExitPanel />
        </Deferred>
      </div>
    </div>
  }
}
