//! 03 公众对讲机 vs 业余手台：两张身份证卡 + 6 维对读（维度 / 公众对讲机 / 业余手台）。
//!
//! 六维顺序照 `PMR_VS_HAM`；桌面 / 平板 3 列（维度 160px + 两列），`<720` 每维折成一张
//! 小卡片，列头隐藏、每格的小标题回到可见。

use ham_web_core::china_ham::PMR_VS_HAM;
use leptos::prelude::*;

use super::compare_row::ChmCompareRow;
use super::id_cards::ChmIdCards;
use super::labels::pair_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChmPairPanel() -> impl IntoView {
  let rows = (0..PMR_VS_HAM.len())
    .map(|index| view! { <ChmCompareRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-chm-pair-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-chm-pair-title"
      aria_labelledby="md-chm-pair-title"
      id="md-chm-pair"
      title=TextValue::i18n("knowledge.chm-pair-title")
      meta=TextValue::from(Signal::derive(pair_meta_text))
    >
      <ChmIdCards />
      <div class="md-chm-cmp-head" aria-hidden="true">
        <span>{move || t("knowledge.china-ham-dimension")}</span>
        <span>{move || t("knowledge.china-ham-pmr")}</span>
        <span>{move || t("knowledge.china-ham-ham")}</span>
      </div>
      <dl class="md-chm-cmp">{rows}</dl>
    </ModernPanel>
  }
}
