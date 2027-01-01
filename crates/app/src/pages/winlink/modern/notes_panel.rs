//! 04 应急用法与要点面板：第 1 条金色主条 + T2–T4 三张操作卡 + 边界提示。
//!
//! 第 1 条按 `winlink_lead_tip_index` 找主条，其余条目保持源顺序平行排列；
//! 页面不含网关清单、频点、时间表或账户数据。

use ham_web_core::winlink::{WINLINK_TIP_META, winlink_lead_tip_index};
use leptos::prelude::*;

use super::field_note::WinlinkFieldNote;
use super::labels::notes_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WinlinkNotesPanel() -> impl IntoView {
  let lead_index = winlink_lead_tip_index();
  let rest = (0..WINLINK_TIP_META.len())
    .filter(|&index| index != lead_index)
    .map(|index| view! { <WinlinkFieldNote index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wlk-notes"
      title_tag=PanelTitleTag::H2
      title_id="md-wlk-notes-title"
      aria_labelledby="md-wlk-notes-title"
      id="md-wlk-notes"
      title=TextValue::i18n("knowledge.wlk-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-wlk-note-lead">
        <WinlinkFieldNote index=lead_index />
      </div>
      <div class="md-wlk-note-grid">{rest}</div>
      <ModernPanelFoot>{move || t("knowledge.wlk-notes-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
