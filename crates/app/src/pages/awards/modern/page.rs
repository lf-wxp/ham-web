//! 现代风 DX 奖状体系页面根：页头（证书样本）→ 4 项读数 →（首帧后）01 奖状墙 →
//! （首帧后）02 计数对象索引。
//!
//! 页头与 4 项读数在首屏同步挂载；01 奖状墙与 02 计数对象索引在首屏以下，各包一层
//! `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由路由
//! 外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::AwHead;
use super::index_panel::AwIndexPanel;
use super::readout::AwReadout;
use super::wall_panel::AwWallPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAwardsPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-aw-page">
        <AwHead />
        <AwReadout />
        <Deferred min_height="49rem">
          <AwWallPanel />
        </Deferred>
        <Deferred min_height="16.5rem">
          <AwIndexPanel />
        </Deferred>
      </div>
    </div>
  }
}
