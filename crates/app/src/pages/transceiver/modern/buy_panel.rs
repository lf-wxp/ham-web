//! 03 选购：4 张决策卡（短名 / 关键行 / 摘词 / 原句）。
//!
//! 四条按 `BUYING_TIPS` 源顺序排列（用途 → 指标 → 扩展 → 预算），短名 / 关键行 / 摘词由
//! `TRX_TIP_META` 给出；不补型号、价格、功率档或推荐清单。

use ham_web_core::transceiver::BUYING_TIPS;
use leptos::prelude::*;

use super::buy_card::TrxBuyCard;
use super::labels::{buy_intro_text, buy_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TrxBuyPanel() -> impl IntoView {
  let cards = (0..BUYING_TIPS.len())
    .map(|index| view! { <TrxBuyCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-trx-buy-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-trx-buy-title"
      aria_labelledby="md-trx-buy-title"
      id="md-trx-buy"
      title=TextValue::i18n("knowledge.trx-buy-title")
      meta=TextValue::from(Signal::derive(buy_meta_text))
    >
      <p class="md-trx-intro-p">{move || buy_intro_text()}</p>
      <div class="md-trx-buy-grid">{cards}</div>
    </ModernPanel>
  }
}
