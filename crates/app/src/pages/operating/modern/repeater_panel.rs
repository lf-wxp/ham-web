//! 04 中继台：上下行示意 + 4 条要点（2 × 2；`<720` 单列）。
//!
//! 四条顺序照 `REPEATER_TIPS` / `OP_REPEATER_META`；示意图只复述第 1、2 条的关系，
//! 读图注保留「示意 · 不标具体频率与亚音值」。

use ham_web_core::operating::REPEATER_TIPS;
use leptos::prelude::*;

use super::duplex_svg::OpDuplexSvg;
use super::labels::rpt_meta_text;
use super::repeater_card::OpRepeaterCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpRepeaterPanel() -> impl IntoView {
  let cards = (0..REPEATER_TIPS.len())
    .map(|index| view! { <OpRepeaterCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-op-rpt-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-op-rpt-title"
      aria_labelledby="md-op-rpt-title"
      id="md-op-rpt"
      title=TextValue::i18n("knowledge.op-rpt-title")
      meta=TextValue::from(Signal::derive(rpt_meta_text))
    >
      <p class="md-op-lead">{move || t("knowledge.op-rpt-intro")}</p>
      <div class="md-op-rpt-body">
        <div class="md-op-duplex">
          <OpDuplexSvg />
          <p class="md-op-duplex-cap md-mono">{move || t("knowledge.op-duplex-cap")}</p>
        </div>
        <ol class="md-op-rpt-list">{cards}</ol>
      </div>
    </ModernPanel>
  }
}
