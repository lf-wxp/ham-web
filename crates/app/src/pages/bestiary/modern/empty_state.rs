//! 空图鉴：从未遇到过干扰。整块通栏，一块暗屏 + `NO SIGNAL` + 标题 / 说明 / 去通联。
//!
//! 不显示 0 / 0 / 0 的三格读数 —— 空存档被读成「有图鉴但没内容」比留白更糟。

use ham_web_core::rig_panel::QrmKind;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernSpectrumSigil;
use crate::ui::{Badge, ButtonLink, Size, Variant};

/// 空图鉴状态。
#[component]
pub(super) fn DexEmptyState() -> impl IntoView {
  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-dex-state">
        <ModernSpectrumSigil
          kind=QrmKind::Garble
          strength=0.0
          size=96
        />
        <Badge>{move || t("rpg.dex-no-signal")}</Badge>
        <h2 class="md-dex-state-title">{move || t("rpg.dex-empty")}</h2>
        <p class="md-dex-state-note">{move || t("rpg.dex-empty-hint")}</p>
        <ButtonLink href="/map" variant=Variant::Default size=Size::Default>
          {move || t("rpg.to-map")}
        </ButtonLink>
      </div>
    </section>
  }
}
