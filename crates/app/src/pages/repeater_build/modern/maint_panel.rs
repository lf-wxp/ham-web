//! 02 维护四则面板：导语 + 2 × 2 维护卡（检测 / 日志 / 防雷 / 合规）+ 脚注。
//!
//! 面板走 `ModernPanel` 默认正文内距（四向 14px，不写 `flush`）；卡片顺序同 `REPEATER_MAINT`，
//! 只有 M1「定期」与 M3「雷雨季节前」带周期词，不补排期、不补检查表状态。

use ham_web_core::repeater_build::REPEATER_MAINT_META;
use leptos::prelude::*;

use super::labels::maint_meta_text;
use super::maint_card::MaintCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MaintPanel() -> impl IntoView {
  let cards = (0..REPEATER_MAINT_META.len())
    .map(|index| view! { <MaintCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rpb-maint-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-rpb-maint-title"
      aria_labelledby="md-rpb-maint-title"
      id="md-rpb-maint"
      title=TextValue::i18n("knowledge.rpb-maint-title")
      meta=TextValue::from(Signal::derive(maint_meta_text))
    >
      <p class="md-rpb-intro">{move || t("knowledge.rpb-maint-intro")}</p>
      <div
        class="md-rpb-maint-grid"
        role="list"
        aria-label=move || t("knowledge.rpb-maint-aria")
      >
        {cards}
      </div>
      <ModernPanelFoot>{move || t("knowledge.rpb-maint-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
