//! 00 评测索引：五行目录，列出型号 / 档位 / 实测状态 / 数据时间 / 已有结论。
//!
//! 「定位」只跳到本页对应档案，不筛选、不排序、不做比较；面板走 `ModernPanel` 默认
//! 正文内距 14px，列表行用负外边距贴到面板左右内沿（设计板同一口径）。

use ham_web_core::gear;
use ham_web_core::rig_reviews::RIG_REVIEWS;
use leptos::prelude::*;

use super::index_row::RvwIndexRow;
use super::labels::index_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RvwIndexPanel(on_jump: Callback<String, bool>) -> impl IntoView {
  let rows = RIG_REVIEWS
    .iter()
    .enumerate()
    .filter_map(|(index, review)| {
      let gear = gear::by_id(review.rig_id)?;
      Some(view! { <RvwIndexRow index=index gear=gear on_jump=on_jump /> })
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rvw-index"
      title_tag=PanelTitleTag::H2
      title_id="md-rvw-index-title"
      aria_labelledby="md-rvw-index-title"
      id="md-rvw-index"
      title=TextValue::i18n("knowledge.rvw-index-title")
      meta=TextValue::from(Signal::derive(index_meta_text))
    >
      <p class="md-rvw-intro-p">{move || t("knowledge.rvw-index-intro")}</p>
      <div class="md-rvw-idx" role="list">{rows}</div>
    </ModernPanel>
  }
}
