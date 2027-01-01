//! DX 远征（像素风）：旧版「页头 + 核心概念 + 追远征台要点」两张卡。

use ham_web_core::dxpedition::{DXPED_CONCEPTS, DXPED_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelDxpeditionPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("radio.dxpeditions") subtitle=move || t("radio.dxpeditions-and-chasing-rare")>
      <ConceptsSection title="核心概念" items=DXPED_CONCEPTS />
      <BulletSection title="追远征台要点" items=DXPED_TIPS />
    </KnowledgePage>
  }
}
