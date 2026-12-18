//! 现代风 RST 信号报告页：页头 → 通道索引 → 报告结构 → R 横条 / S·T 双列 → 判读练习。

use leptos::prelude::*;

use super::anatomy::RstAnatomy;
use super::drills::RstDrills;
use super::head::RstHead;
use super::index::RstIndex;
use super::readability::RstReadability;
use super::strength::RstStrength;
use super::tone::RstTone;
use super::{HIGHLIGHT_MS, clear_jump_marks, jump_to_section};
use crate::util::HighlightTimer;

#[component]
pub(crate) fn ModernRstPage() -> impl IntoView {
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_jump_marks);

  let on_jump = Callback::new(move |id: &'static str| {
    timer.clear();
    if jump_to_section(id) {
      timer.arm();
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-rst-page">
        <RstHead />
        <RstIndex on_jump=on_jump />
        <RstAnatomy on_jump=on_jump />
        <RstReadability />
        <div class="md-rst-st-grid">
          <RstStrength />
          <RstTone />
        </div>
        <RstDrills />
      </div>
    </div>
  }
}
