//! 全部消除：活跃为 0 但已消除 > 0。给出结论与下一步，不画「已消除条目」。
//!
//! `rpg-bestiary` 只存已消除的错题 key，没有题目快照 / 专题 / 到期信息；画出来只能是
//! 假数据，所以这里只保留完成态与计数（计数在左栏读数里）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{Badge, BadgeTone, ButtonLink, Size, Variant};

/// 全部消除状态。
#[component]
pub(super) fn DexClearedState() -> impl IntoView {
  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-dex-state">
        <span class="md-dex-state-icon">
          <ModernIcon kind=MIcon::Check />
        </span>
        <Badge tone=BadgeTone::Green>{move || t("rpg.dex-all-clear")}</Badge>
        <h2 class="md-dex-state-title">{move || t("rpg.dex-cleared")}</h2>
        <p class="md-dex-state-note">{move || t("rpg.dex-cleared-hint")}</p>
        <ButtonLink href="/map" variant=Variant::Default size=Size::Default>
          {move || t("rpg.to-map")}
        </ButtonLink>
      </div>
    </section>
  }
}
