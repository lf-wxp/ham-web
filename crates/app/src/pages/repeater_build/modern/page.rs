//! 现代风 `/repeater-build` 页面根：页头（台站铭牌）→ 01 台站剖面与五要素 →
//! （首帧后）02 维护四则。
//!
//! 页头与 01 在首屏同步挂载；02 在首屏以下，包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::RpbHead;
use super::maint_panel::MaintPanel;
use super::site_panel::SitePanel;
use crate::components::common::Deferred;

/// 02 维护四则占位高度（rem）：低于三语 × 多档实测下限 366px（见 performance.md §2）。
const MAINT_PLACEHOLDER: &str = "22rem";

#[component]
pub(crate) fn ModernRepeaterBuildPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-rpb-page">
        <RpbHead />
        <SitePanel />
        <Deferred min_height=MAINT_PLACEHOLDER>
          <MaintPanel />
        </Deferred>
      </div>
    </div>
  }
}
