//! 01 主要项目面板：导语 + 三张项目卡（SOTA / POTA / WWFF）+ 脚注。
//!
//! 三张卡按 `PORTABLE_PROGRAM_META` 派生，顺序同 `PORTABLE_PROGRAMS`；面板走
//! `ModernPanel` 默认正文内距，页面只给块间上 / 下间距与卡片内距。

use ham_web_core::portable::PORTABLE_PROGRAM_META;
use leptos::prelude::*;

use super::labels::programs_meta_text;
use super::program_card::PortableProgramCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PortableProgramsPanel() -> impl IntoView {
  let cards = (0..PORTABLE_PROGRAM_META.len())
    .map(|index| view! { <PortableProgramCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-por-programs-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-por-programs-title"
      aria_labelledby="md-por-programs-title"
      id="md-por-programs"
      title=TextValue::i18n("knowledge.por-programs-title")
      meta=TextValue::from(Signal::derive(programs_meta_text))
    >
      <p class="md-por-intro-p">{move || t("knowledge.por-programs-intro")}</p>
      <div class="md-por-programs">{cards}</div>
      <ModernPanelFoot>{move || t("knowledge.por-programs-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
