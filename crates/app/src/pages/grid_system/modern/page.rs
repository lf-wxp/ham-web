//! 现代风 Maidenhead 网格定位页：页头（4 级索引卡）→ 01 字位拆解 →（首帧后）02 精度阶梯
//! →（首帧后）03 三条读法。
//!
//! 页头与 01 在首屏同步挂载；02 与 03 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::chars_panel::GrCharsPanel;
use super::head::GrHead;
use super::ladder_panel::GrLadderPanel;
use super::notes_panel::GrNotesPanel;
use crate::components::common::Deferred;

/// 02 精度阶梯占位高度（rem）。
const LADDER_PLACEHOLDER: &str = "36rem";
/// 03 三条读法占位高度（rem）。
const NOTES_PLACEHOLDER: &str = "13rem";

#[component]
pub(crate) fn ModernGridSystemPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-gr-page">
        <GrHead />
        <GrCharsPanel />
        <Deferred min_height=LADDER_PLACEHOLDER>
          <GrLadderPanel />
        </Deferred>
        <Deferred min_height=NOTES_PLACEHOLDER>
          <GrNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
