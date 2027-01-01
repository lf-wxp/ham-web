//! 现代风 QSL 卡片设计速查页面根：页头（计数 + 校样章）→ 3 项校样目录 →
//! 01 卡面剖面 + 02 必备信息（7:5 双栏）→（首帧后）03 设计四关。
//!
//! 页头、校样目录与 01 / 02 在首屏同步挂载；03 设计四关在首屏以下，包一层 `Deferred`
//! 让出首帧（占位取下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画。

use std::rc::Rc;

use leptos::prelude::*;

use super::card_panel::QslcCardPanel;
use super::head::QslcHead;
use super::index::QslcIndex;
use super::passes_panel::QslcPassesPanel;
use super::required_panel::QslcRequiredPanel;
use super::{HIGHLIGHT_MS, clear_jump_marks, jump_to_section};
use crate::components::common::Deferred;
use crate::util::{HighlightTimer, retry_on_frames};

/// 03 设计四关的占位高度（rem）：低于三语 × 多档宽度实测高度的下限。
pub(super) const PASSES_PLACEHOLDER: &str = "16.5rem";

/// 首帧点击跳转时最多补跳的帧数（约 0.5 秒，足够 `Deferred` 挂上）。
const JUMP_RETRY_FRAMES: u32 = 30;

#[component]
pub(crate) fn ModernQslCardPage() -> impl IntoView {
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_jump_marks);

  let on_jump = Callback::new(move |id: &'static str| {
    timer.clear();
    let attempt = Rc::new(move || {
      if !jump_to_section(id) {
        return false;
      }
      timer.arm();
      true
    });
    if !attempt() {
      // 目标面板还在 `Deferred` 里（首帧就点了跳转）：按帧补跳到它挂上为止。
      retry_on_frames(attempt, JUMP_RETRY_FRAMES);
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-qslc-page">
        <QslcHead on_jump=on_jump />
        <QslcIndex on_jump=on_jump />
        <div class="md-qslc-map">
          <QslcCardPanel />
          <QslcRequiredPanel />
        </div>
        <Deferred min_height=PASSES_PLACEHOLDER>
          <QslcPassesPanel />
        </Deferred>
      </div>
    </div>
  }
}
