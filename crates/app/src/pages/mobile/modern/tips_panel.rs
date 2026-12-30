//! 03 操作要点：4 张规则卡（驾驶 / 起伏 / 禁区 / 后缀）。
//!
//! 四条顺序照 `MOBILE_TIPS` / `MOB_TIP_META`；完整说明经 `kt_tracked` 走知识库词典；
//! 短名、场合与关键行映射到三语词条。面板口径只有可读计数与四个场合名。

use ham_web_core::mobile::MOB_TIP_META;
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::tip_card::MobTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MobTipsPanel() -> impl IntoView {
  let cards = (0..MOB_TIP_META.len())
    .map(|index| view! { <MobTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mob-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mob-tips-title"
      aria_labelledby="md-mob-tips-title"
      id="md-mob-tips"
      title=TextValue::i18n("knowledge.ms-ops-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-mob-intro-p">{move || t("knowledge.mob-tips-intro")}</p>
      <div class="md-mob-tips">{cards}</div>
    </ModernPanel>
  }
}
