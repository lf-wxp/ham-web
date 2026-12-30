//! 02 安装要点：4 张工位卡（P1–P4：电源 / 天线 / 降噪 / 接地）。
//!
//! 四条顺序照 `MOBILE_INSTALL` / `MOB_INSTALL_META`；工位名与完整说明逐字经
//! `kt_tracked` 走知识库词典，位置、关键行与摘词映射到三语词条；P1–P4 与页头安装图
//! 上的标记对应。

use ham_web_core::mobile::MOB_INSTALL_META;
use leptos::prelude::*;

use super::bay_card::MobBayCard;
use super::labels::install_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MobInstallPanel() -> impl IntoView {
  let cards = (0..MOB_INSTALL_META.len())
    .map(|index| view! { <MobBayCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mob-install-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mob-install-title"
      aria_labelledby="md-mob-install-title"
      id="md-mob-install"
      title=TextValue::i18n("knowledge.mob-install-title")
      meta=TextValue::from(Signal::derive(install_meta_text))
    >
      <p class="md-mob-intro-p">{move || t("knowledge.mob-install-intro")}</p>
      <div class="md-mob-bays">{cards}</div>
    </ModernPanel>
  }
}
