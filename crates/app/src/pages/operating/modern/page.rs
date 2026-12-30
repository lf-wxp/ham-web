//! 现代风通联实务页面根：页头（通联工序台 + 工序单）→ 01 通联流程 →
//! （首帧后）02 通联日志 + 03 QSL 卡片 →（首帧后）04 中继台 + 05 接地防雷。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 与 04 / 05 两组双栏在首屏以下，各包一层
//! `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」
//! 由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::grounding_panel::OpGroundingPanel;
use super::head::OpHead;
use super::log_panel::OpLogPanel;
use super::qsl_panel::OpQslPanel;
use super::repeater_panel::OpRepeaterPanel;
use super::sequence_panel::OpSequencePanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernOperatingPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-op-page">
        <OpHead />
        <OpSequencePanel />
        <Deferred min_height="25rem">
          <div class="md-op-pair">
            <OpLogPanel />
            <OpQslPanel />
          </div>
        </Deferred>
        <Deferred min_height="30.5rem">
          <div class="md-op-pair">
            <OpRepeaterPanel />
            <OpGroundingPanel />
          </div>
        </Deferred>
      </div>
    </div>
  }
}
