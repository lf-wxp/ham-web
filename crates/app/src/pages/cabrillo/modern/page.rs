//! 现代风竞赛 Cabrillo 日志页面根：页头 → 提交台索引 → 生成器（表单 + 输出屏）→
//! （首帧后）文件剖面 →（首帧后）提交动线。
//!
//! 页头、索引与生成器在首屏同步挂载；文件剖面与提交动线在首屏以下，各包一层
//! `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由路由
//! 外壳追加，页面本身不画。

use leptos::prelude::*;

use super::anatomy_panel::CbAnatomyPanel;
use super::flow_panel::CbFlowPanel;
use super::generator_panel::CbGeneratorPanel;
use super::head::CbHead;
use super::index::CbIndex;
use super::jump::SectionJumps;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernCabrilloPage() -> impl IntoView {
  let jumps = SectionJumps::new();

  view! {
    <div class="md-root">
      <div class="md-page md-cb-page">
        <CbHead />
        <CbIndex on_jump=jumps.request />
        <CbGeneratorPanel />
        <Deferred min_height="60rem">
          <CbAnatomyPanel jumps=jumps />
        </Deferred>
        <Deferred min_height="15rem">
          <CbFlowPanel jumps=jumps />
        </Deferred>
      </div>
    </div>
  }
}
