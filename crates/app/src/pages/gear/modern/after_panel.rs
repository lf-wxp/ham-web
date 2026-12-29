//! 05 选购要点：6 条核心要点（编号 01–06 + 原句，经 `kt_tracked` 挂知识库词典）。
//!
//! 设计板的 05 页尾在这里只保留读者要看的选购要点；「相关主题」由路由外壳的
//! `RelatedTopics` 追加（`/gear` 在 `related::RELATED` 里），没有自测（`TOPIC_TOPS`
//! 无 `/gear`），也未挂 `ProvenanceNote`（来源写在 03 对比表的表下注释）。

use ham_web_core::gear::GEAR_TIPS;
use leptos::prelude::*;

use super::labels::after_meta_text;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GearAfterPanel() -> impl IntoView {
  let tips = GEAR_TIPS
    .iter()
    .enumerate()
    .map(|(index, text)| {
      let no = format!("{:02}", index + 1);
      view! {
        <div class="md-gear-tip" role="listitem">
          <span class="md-gear-tip-no md-mono" aria-hidden="true">
            {no}
          </span>
          <p>{move || kt_tracked(text)}</p>
        </div>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gear-after-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-gear-after-title"
      aria_labelledby="md-gear-after-title"
      id="md-gear-after"
      title=TextValue::i18n("knowledge.gear-after-title")
      meta=TextValue::from(Signal::derive(after_meta_text))
    >
      <div
        class="md-gear-tips"
        role="list"
        aria-label=move || t("common.buying-advice")
      >
        {tips}
      </div>
    </ModernPanel>
  }
}
