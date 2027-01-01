//! 现代风 ARDF 页面根：页头（方位盘）→ 01 测向链路 → 02 竞赛频段 →（首帧后）03 交汇定位。
//!
//! 03 交汇定位带 16 个输入与实时解算，在首屏以下，包一层 `Deferred` 让出首帧（占位取
//! 三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::bands_panel::BandsPanel;
use super::chain_panel::ChainPanel;
use super::fix_panel::FixPanel;
use super::head::ArdfHead;
use crate::components::common::Deferred;

/// 03 交汇定位的占位高度（rem）：低于三语 × 多档宽度实测高度的下限。
pub(super) const FIX_PLACEHOLDER: &str = "30rem";

#[component]
pub(crate) fn ModernArdfPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ardf-page">
        <ArdfHead />
        <ChainPanel />
        <BandsPanel />
        <Deferred min_height=FIX_PLACEHOLDER>
          <FixPanel />
        </Deferred>
      </div>
    </div>
  }
}
