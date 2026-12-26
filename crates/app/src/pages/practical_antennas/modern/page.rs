//! 现代风实用天线专题页：页头（场景 → 候选选型盘）→ 4 项读数 → 01 候选盘 →
//! 02 原理注记 → 03 要点。
//!
//! 页头、读数与 01 候选盘在首屏同步挂载；02 原理注记与 03 要点在首屏以下，各自包
//! `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾没有自测与相关主题（本路由未登记外壳映射），也不补溯源行。

use leptos::prelude::*;

use super::head::PtHead;
use super::notes_panel::PtNotesPanel;
use super::readouts::PtReadouts;
use super::shortlist_panel::PtShortlistPanel;
use super::tips_panel::PtTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernPracticalAntennasPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-pt-page">
        <PtHead />
        <PtReadouts />
        <PtShortlistPanel />
        <Deferred min_height="37rem">
          <PtNotesPanel />
        </Deferred>
        <Deferred min_height="30rem">
          <PtTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
