//! 04 使用要点面板：导语 + 四行测量条件。
//!
//! 设计板脚注是来源 / 派生说明，按「设计期说明文字不进产品页」的口径不进产品；
//! 面板走 `ModernPanel` 默认 14px 正文内距，四行各自带边框与编号圆。

use ham_web_core::antenna_analyzer::ANALYZER_TIPS;
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::tip_row::AnzTipRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzTipsPanel() -> impl IntoView {
  let tips = (0..ANALYZER_TIPS.len())
    .map(|index| view! { <AnzTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-anz-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-anz-tips-title"
      aria_labelledby="md-anz-tips-title"
      id="md-anz-tips"
      title=TextValue::i18n("knowledge.anz-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-anz-intro">{move || t("knowledge.anz-tips-intro")}</p>
      <ol class="md-anz-tips" aria-label=move || t("knowledge.amt-tips-aria")>
        {tips}
      </ol>
    </ModernPanel>
  }
}
