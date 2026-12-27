//! 02 史密斯圆图面板：导语 + 左侧圆图卡 + 右侧四条概念。
//!
//! 设计板脚注是来源 / 派生说明，按「设计期说明文字不进产品页」的口径不进产品；
//! 面板走 `ModernPanel` 默认 14px 正文内距，圆图卡与概念行各自带边框。

use ham_web_core::antenna_analyzer::SMITH_CONCEPTS;
use leptos::prelude::*;

use super::chart_card::AnzChartCard;
use super::concept_row::AnzConceptRow;
use super::labels::chart_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzChartPanel() -> impl IntoView {
  let concepts = (0..SMITH_CONCEPTS.len())
    .map(|index| view! { <AnzConceptRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-anz-chart"
      title_tag=PanelTitleTag::H2
      title_id="md-anz-chart-title"
      aria_labelledby="md-anz-chart-title"
      id="md-anz-chart"
      title=TextValue::i18n("knowledge.anz-chart-title")
      meta=TextValue::from(Signal::derive(chart_meta_text))
    >
      <p class="md-anz-intro">{move || t("knowledge.anz-chart-intro")}</p>
      <div class="md-anz-chart-layout">
        <AnzChartCard />
        <ol class="md-anz-concepts" aria-label=move || t("knowledge.anz-chart-concepts-aria")>
          {concepts}
        </ol>
      </div>
    </ModernPanel>
  }
}
