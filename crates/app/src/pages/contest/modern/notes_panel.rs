//! 05 参赛要点：5 张编号便条（序号 + 摘词 tag + 原文），桌面 2 列（3 + 2），第 5 条跨两列。
//!
//! 摘词只从对应正文里摘出（`CONTEST_TIP_TAGS`），作扫读索引，不替代正文；正文逐条经
//! `core_text_tracked` 走译文词典。面板口径只留可读计数（`5 条`）。

use ham_web_core::contest_almanac::{CONTEST_TIP_TAGS, CONTEST_TIPS};
use leptos::prelude::*;

use super::labels::{notes_meta_text, pad2};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CtNotesPanel() -> impl IntoView {
  let rows = CONTEST_TIPS
    .iter()
    .zip(CONTEST_TIP_TAGS)
    .enumerate()
    .map(|(index, (tip, tag))| {
      view! {
        <li class="md-ct-note">
          <span class="md-ct-note-no md-mono">{pad2(index as u32 + 1)}</span>
          <span class="md-ct-note-tag md-mono">{tag}</span>
          <p>{move || crate::data::core_text_tracked(tip)}</p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ct-notes-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ct-notes-title"
      aria_labelledby="md-ct-notes-title"
      id="md-ct-notes"
      title=TextValue::i18n("knowledge.ct-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <ol class="md-ct-note-list">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.ct-notes-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
