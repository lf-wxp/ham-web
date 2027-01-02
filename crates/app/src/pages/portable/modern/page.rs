//! 现代风户外便携操作页面根：页头（野外设台图）→ 4 项读数 → 01 主要项目 →
//! （首帧后）02 编号查询 →（首帧后）03 便携要点。
//!
//! 页头、读数与 01 在首屏同步挂载；02 与 03 在首屏以下，各包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::PortableHead;
use super::lookup_panel::PortableLookupPanel;
use super::programs_panel::PortableProgramsPanel;
use super::readouts::PortableReadouts;
use super::tips_panel::PortableTipsPanel;
use crate::components::common::Deferred;

/// 02 编号查询占位高度（rem）：低于三语 × 多档实测下限（见 performance.md §2）。
const LOOKUP_PLACEHOLDER: &str = "37rem";
/// 03 便携要点占位高度（rem）：低于三语 × 多档实测下限（见 performance.md §2）。
const TIPS_PLACEHOLDER: &str = "38rem";

#[component]
pub(crate) fn ModernPortablePage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-por-page">
        <PortableHead />
        <PortableReadouts />
        <PortableProgramsPanel />
        <Deferred min_height=LOOKUP_PLACEHOLDER>
          <PortableLookupPanel />
        </Deferred>
        <Deferred min_height=TIPS_PLACEHOLDER>
          <PortableTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
