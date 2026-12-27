//! 03 测量应用面板：导语 + 左侧扫频卡 + 右侧四条应用。
//!
//! 设计板脚注是来源 / 派生说明，按「设计期说明文字不进产品页」的口径不进产品；
//! 面板走 `ModernPanel` 默认 14px 正文内距。

use ham_web_core::antenna_analyzer::ANALYZER_USES;
use leptos::prelude::*;

use super::labels::uses_meta_text;
use super::sweep_card::AnzSweepCard;
use super::use_row::AnzUseRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzUsesPanel() -> impl IntoView {
  let uses = (0..ANALYZER_USES.len())
    .map(|index| view! { <AnzUseRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-anz-uses"
      title_tag=PanelTitleTag::H2
      title_id="md-anz-uses-title"
      aria_labelledby="md-anz-uses-title"
      id="md-anz-uses"
      title=TextValue::i18n("knowledge.anz-uses-title")
      meta=TextValue::from(Signal::derive(uses_meta_text))
    >
      <p class="md-anz-intro">{move || t("knowledge.anz-uses-intro")}</p>
      <div class="md-anz-uses-grid">
        <AnzSweepCard />
        <ol class="md-anz-uses-list" aria-label=move || t("knowledge.anz-uses-aria")>
          {uses}
        </ol>
      </div>
    </ModernPanel>
  }
}
