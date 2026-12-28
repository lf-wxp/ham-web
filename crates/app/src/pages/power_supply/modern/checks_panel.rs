//! 03 选用四查：C1–C4 四张检查卡（查项 / 原句 / 摘词）+ 说明。
//!
//! 四条要点按 `SUPPLY_TIPS` 源顺序排列，编号 / 色相 / 查项 / 摘词由 `SUPPLY_CHECK_META`
//! 给出；摘词都是原句里出现的词，不新增推荐顺序或数值。

use ham_web_core::power_supply::SUPPLY_CHECK_META;
use leptos::prelude::*;

use super::check_card::PwsCheckCard;
use super::labels::checks_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwsChecksPanel() -> impl IntoView {
  let cards = (0..SUPPLY_CHECK_META.len())
    .map(|index| view! { <PwsCheckCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pws-checks-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pws-checks-title"
      aria_labelledby="md-pws-checks-title"
      id="md-pws-checks"
      title=TextValue::i18n("knowledge.pws-checks-title")
      meta=TextValue::from(Signal::derive(checks_meta_text))
    >
      <p class="md-pws-intro-p">{move || t("knowledge.pws-checks-intro")}</p>
      <div class="md-pws-check-grid">{cards}</div>
    </ModernPanel>
  }
}
