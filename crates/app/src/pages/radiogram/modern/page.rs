//! 现代风 NTS Radiogram / ICS-213 报文页：页头 → 报文索引 → 两种格式 →
//! NTS 报文结构 →（首帧后）报头字段 → 优先级 → 处理指令 HX → ICS-213 字段。
//!
//! 页头、索引、两种格式与 NTS 报文结构在首屏同步挂载；03–06 在首屏以下，各包
//! 一层 `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾没有自测 / 相关主题（外壳不追加）。

use leptos::prelude::*;

use super::anatomy_panel::RgAnatomyPanel;
use super::formats_panel::RgFormatsPanel;
use super::head::RgHead;
use super::hx_panel::RgHxPanel;
use super::ics_panel::RgIcsPanel;
use super::index::RgIndex;
use super::preamble_panel::RgPreamblePanel;
use super::precedence_panel::RgPrecedencePanel;
use super::{HIGHLIGHT_MS, clear_jump_marks, jump_to_section};
use crate::components::common::Deferred;
use crate::util::HighlightTimer;

#[component]
pub(crate) fn ModernRadiogramPage() -> impl IntoView {
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_jump_marks);

  let on_jump = Callback::new(move |id: &'static str| {
    timer.clear();
    if jump_to_section(id) {
      timer.arm();
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-rg-page">
        <RgHead />
        <RgIndex on_jump=on_jump />
        <RgFormatsPanel on_jump=on_jump />
        <RgAnatomyPanel />
        <Deferred min_height="18rem">
          <RgPreamblePanel />
        </Deferred>
        <Deferred min_height="23rem">
          <RgPrecedencePanel />
        </Deferred>
        <Deferred min_height="11.5rem">
          <RgHxPanel />
        </Deferred>
        <Deferred min_height="43rem">
          <RgIcsPanel />
        </Deferred>
      </div>
    </div>
  }
}
