//! 03 便携要点面板：导语 + 四张要点卡（轻装 / 频段 / 公告 / 安全）+ 装包带 + 脚注。
//!
//! 四张卡按 `PORTABLE_TIP_META` 派生，顺序同 `PORTABLE_TIPS`；面板走 `ModernPanel`
//! 默认正文内距，页面只给块间上 / 下间距与卡片内距。

use ham_web_core::portable::PORTABLE_TIP_META;
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::pack_strip::PortablePackStrip;
use super::tip_card::PortableTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PortableTipsPanel() -> impl IntoView {
  let cards = (0..PORTABLE_TIP_META.len())
    .map(|index| view! { <PortableTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-por-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-por-tips-title"
      aria_labelledby="md-por-tips-title"
      id="md-por-tips"
      title=TextValue::i18n("knowledge.por-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-por-intro-p">{move || t("knowledge.por-tips-intro")}</p>
      <div class="md-por-tips">{cards}</div>
      <PortablePackStrip />
      <ModernPanelFoot>{move || t("knowledge.por-tips-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
