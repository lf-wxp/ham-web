//! 现代风星地双题台页面根：页头（频段归属梯）→ 01 概念四读 →
//! （首帧后）02 六星转发器台 →（首帧后）03 双身份证 + 6 维对读 →（首帧后）04 要点。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 各包一层 `Deferred` 让出首帧
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页尾没有外壳块（本页未登记自测 / 相关主题 / 溯源），页面在 04 之后自然结束。

use leptos::prelude::*;

use super::concepts_panel::ChmConceptsPanel;
use super::head::ChmHead;
use super::pair_panel::ChmPairPanel;
use super::tips_panel::ChmTipsPanel;
use super::xw2_panel::ChmXw2Panel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernChinaHamPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-chm-page">
        <ChmHead />
        <ChmConceptsPanel />
        <Deferred min_height="24.5rem">
          <ChmXw2Panel />
        </Deferred>
        <Deferred min_height="31rem">
          <ChmPairPanel />
        </Deferred>
        <Deferred min_height="13.5rem">
          <ChmTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
