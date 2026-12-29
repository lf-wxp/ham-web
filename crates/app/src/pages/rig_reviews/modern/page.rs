//! 现代风设备评测文章页：页头（实测覆盖盘 + 三条口径）→ 4 项读数 → 00 评测索引 →
//! 01 五份档案 → 02 指标名词表。
//!
//! 页头、读数与索引同步挂载；01 档案与 02 名词表都在首屏以下，各自包 `Deferred`
//! 让出首帧。页内跳转（索引「定位」与指标名）由本页统一持有高亮计时器，只滚动、
//! 聚焦并短暂高亮目标，不改 URL。

use leptos::prelude::*;

use super::dossiers::RvwDossiers;
use super::glossary_panel::RvwGlossaryPanel;
use super::head::RvwHead;
use super::index_panel::RvwIndexPanel;
use super::readouts::RvwReadouts;
use super::{HIGHLIGHT_MS, clear_marks, jump_to};
use crate::components::common::Deferred;
use crate::util::HighlightTimer;

#[component]
pub(crate) fn ModernRigReviewsPage() -> impl IntoView {
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_marks);
  let on_jump = Callback::new(move |target: String| -> bool {
    // 目标不存在时保持原状（原型同样先判目标再清旧标记与旧计时）。
    if !jump_to(&target) {
      return false;
    }
    timer.clear();
    timer.arm();
    true
  });

  view! {
    <div class="md-root">
      <div class="md-page md-rvw-page">
        <RvwHead />
        <RvwReadouts />
        <RvwIndexPanel on_jump=on_jump />
        <Deferred min_height="208rem">
          <div class="md-rvw-dossiers">
            <RvwDossiers on_jump=on_jump />
          </div>
        </Deferred>
        <Deferred min_height="15rem">
          <RvwGlossaryPanel />
        </Deferred>
      </div>
    </div>
  }
}
