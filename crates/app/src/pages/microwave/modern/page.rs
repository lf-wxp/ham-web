//! 现代风微波通信页面根：页头（微波链路台 + 三步读法）→ 4 项读数 →
//! 01 波段梯 →（首帧后）02 抛物面链 →（首帧后）03 开台三则。
//!
//! 页头、读数与 01 在首屏同步挂载；02 与 03 在首屏以下，各包一层 `Deferred`
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::bands_panel::MwBandsPanel;
use super::chain_panel::MwChainPanel;
use super::head::MwHead;
use super::readouts::MwReadouts;
use super::tips_panel::MwTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMicrowavePage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-mw-page">
        <MwHead />
        <MwReadouts />
        <MwBandsPanel />
        <Deferred min_height="34rem">
          <MwChainPanel />
        </Deferred>
        <Deferred min_height="14rem">
          <MwTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
