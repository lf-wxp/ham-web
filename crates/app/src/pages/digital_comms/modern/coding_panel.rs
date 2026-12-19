//! 信道编码与差错控制面板：7 条编码按目的分成检错 / 纠错 / 抗突发三族，
//! 按原文顺序连续切分；族头给编码块示意与说明，行内保留原理与用途 / 特点。
//!
//! 分组是呈现派生，编码名 / 原理 / 用途 / 特点逐字照录 core；编码块只表达
//! 「数据 + 校验 / 纠错 / 重排」的关系，不表示真实码长。

use ham_web_core::digital_comms::CodingFamily;
use leptos::prelude::*;

use super::coding_family::CodingFamilyBlock;
use super::coding_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CodingPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(coding_meta_text));
  let families = (0..CodingFamily::ALL.len())
    .map(|index| view! { <CodingFamilyBlock index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-coding-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-coding-panel")
      meta=meta
    >
      <div class="md-dcm-code-families">{families}</div>
      <PanelFoot>{move || t("knowledge.dcm-coding-foot")}</PanelFoot>
    </ModernPanel>
  }
}
