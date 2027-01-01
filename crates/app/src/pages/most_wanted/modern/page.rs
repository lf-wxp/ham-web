//! 现代风 DXCC 稀有度榜单页面根：页头（三档阶梯样本）→ 4 项读数 → 01 实时稀有榜 →
//! （首帧后）02 猎取清单 →（首帧后）03 读法与策略。
//!
//! 页头、4 项读数与 01 实时稀有榜在首屏同步挂载（实时榜进入页面即请求一次）；02 猎取清单
//! 与 03 读法与策略在首屏以下，各包一层 `Deferred` 让出首帧（占位取三语 × 多档宽度实测
//! 高度的下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题
//! 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::RareHead;
use super::live_panel::RareLivePanel;
use super::notes_panel::RareNotesPanel;
use super::readout::RareReadout;
use super::watch_panel::RareWatchPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMostWantedPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-rare-page">
        <RareHead />
        <RareReadout />
        <RareLivePanel />
        <Deferred min_height="45rem">
          <RareWatchPanel />
        </Deferred>
        <Deferred min_height="21rem">
          <RareNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
