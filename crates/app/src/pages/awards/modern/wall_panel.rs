//! 01 奖状墙面板：7 张证书 + 1 张登记卡。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；7 张证书按 `AWARDS` 原序排列，
//! 不按门槛重排、不做难度判断；面板脚注只保留读者需要的门槛边界提示。

use ham_web_core::awards::award_count;
use leptos::prelude::*;

use super::award_card::AwAwardCard;
use super::labels::wall_meta_text;
use super::placard::AwPlacard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AwWallPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-aw-wall-title"
      aria_labelledby="md-aw-wall-title"
      id="md-aw-wall"
      class="md-aw-wall-panel"
      title=TextValue::i18n("knowledge.aw-wall-title")
      meta=TextValue::from(Signal::derive(wall_meta_text))
    >
      <p class="md-aw-panel-intro">{move || t("knowledge.aw-wall-intro")}</p>
      <div class="md-aw-wall">
        {(0..award_count())
          .map(|index| view! { <AwAwardCard index=index /> })
          .collect_view()}
        <AwPlacard />
      </div>
      <ModernPanelFoot>{move || t("knowledge.aw-wall-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
