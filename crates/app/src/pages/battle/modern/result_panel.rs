//! 结算预览面板（设计板「结算 / RESULT」）：3 格信号条 + 口径注 + 图鉴入口。
//!
//! 战斗进行中它只画「还没拿到信号格」的空条（星级只有分出胜负才算得出来，
//! 见 `rpg::stars_of`）；真正的结算在战斗结束后由 `BattleResult` 给出。
//! 图鉴入口是给「打不过、想去看看干扰」的人留的出口，与页底「撤退」不是一件事。

use ham_web_core::rpg::MAX_STARS_PER_STAGE;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernSegMeter};
use crate::ui::{ButtonLink, Size, Variant};

/// 结算预览面板。
#[component]
pub(in crate::pages::battle) fn BattleResultPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title=Signal::derive(|| t("rpg.battle-result"))
      meta=Signal::derive(|| t("rpg.stars-rules-meta"))
    >
      <div class="md-battle-result-meter">
        <ModernSegMeter
          filled=Signal::stored(0u8)
          total=Signal::stored(MAX_STARS_PER_STAGE)
          decorative=true
        />
      </div>
      <p class="mt-3.5 text-xs text-muted-foreground">
        {move || t("rpg.battle-stars-note")}
      </p>
      <div class="mt-3.5">
        <ButtonLink
          href="/bestiary"
          variant=Variant::Outline
          size=Size::Sm
          class="w-full"
          arrow=true
        >
          {move || t("rpg.to-bestiary")}
        </ButtonLink>
      </div>
    </ModernPanel>
  }
}
