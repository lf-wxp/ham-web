//! 现代风天线型式页：页头（增益量级尺）→ 4 项读数 → 01 型式册 → 02 用途索引 → 03 理论要点。
//!
//! 页头、读数与 01 型式册在首屏可见，同步挂载；02 用途索引与 03 理论要点在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::head::AnHead;
use super::pick_panel::PickPanel;
use super::readouts::AnReadouts;
use super::register_panel::RegisterPanel;
use super::theory_panel::TheoryPanel;
use super::{focus_card, zero_percent_style};
use crate::components::common::Deferred;
use crate::util::HighlightTimer;

/// 跳转高亮时长（与设计板 `S9.motion.footnote` 同值）。
const HIGHLIGHT_MS: u64 = 1600;

#[component]
pub(crate) fn ModernAntennasPage() -> impl IntoView {
  let active = RwSignal::new(None::<&'static str>);
  let timer = HighlightTimer::new(HIGHLIGHT_MS, move || {
    let _ = active.try_set(None);
  });
  let jump = Callback::new(move |abbr: &'static str| {
    if focus_card(abbr) {
      active.set(Some(abbr));
      timer.arm();
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-an-page" style=zero_percent_style()>
        <AnHead />
        <AnReadouts />
        <RegisterPanel active=active />
        <Deferred min_height="19rem">
          <PickPanel jump=jump />
        </Deferred>
        <Deferred min_height="23rem">
          <TheoryPanel />
        </Deferred>
      </div>
    </div>
  }
}
