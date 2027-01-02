//! 01 解剖条 / ANATOMY STRIP：`B / G / 4 / XYZ / —` 五段 + 示例说明 + 解析输入与 5 项读数。
//!
//! 五段由 `CALLSIGN_ANATOMY` 派生（前四段示例字符与结构表一致，第五段是可选斜杠）；
//! 解析由 `parse_callsign` 实时重算，输入框默认 `EXAMPLE_CALL`（`BG4XYZ`）。

use leptos::prelude::*;

use super::anatomy_seg::AnatomySeg;
use super::labels::{anatomy_count, anatomy_meta_text};
use super::parse_box::ParseBox;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AnatomyPanel(input: RwSignal<String>) -> impl IntoView {
  let segments = (0..anatomy_count())
    .map(|index| view! { <AnatomySeg index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cls-anatomy"
      title_tag=PanelTitleTag::H2
      title_id="cls-anatomy-title"
      aria_labelledby="cls-anatomy-title"
      id="cls-anatomy"
      title=TextValue::i18n("knowledge.cls-anatomy-title")
      meta=TextValue::from(Signal::derive(anatomy_meta_text))
    >
      <div class="md-cls-anatomy-strip">{segments}</div>
      <p class="md-cls-anatomy-note">{move || t("radio.taking-bg4xyz-as-an")}</p>
      <ParseBox input=input />
    </ModernPanel>
  }
}
