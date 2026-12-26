//! 现代风天线补充专题页：页头（四题索引）→ 4 项读数 → 01 垂直天线与地网 →
//! 02 天线陷阱 → 03 对数周期天线 → 04 增益口径。
//!
//! 页头、读数与 01 在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred` 让出首帧，
//! 占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 4 条」由路由外壳追加，不画进页面。

use leptos::prelude::*;

use super::gain_panel::AtpGainPanel;
use super::head::AtpHead;
use super::lpda_panel::AtpLpdaPanel;
use super::readouts::AtpReadouts;
use super::trap_panel::AtpTrapPanel;
use super::vertical_panel::AtpVerticalPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaTopicsPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-atp-page">
        <AtpHead />
        <AtpReadouts />
        <AtpVerticalPanel />
        <Deferred min_height="68rem">
          <AtpTrapPanel />
        </Deferred>
        <Deferred min_height="100rem">
          <AtpLpdaPanel />
        </Deferred>
        <Deferred min_height="97rem">
          <AtpGainPanel />
        </Deferred>
      </div>
    </div>
  }
}
