//! DX 远距离通信技巧（像素风）：旧版「页头 + 核心概念 + 追台要点」两段静态内容。

use ham_web_core::dx::{DX_CONCEPTS, DX_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelDxPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.dx-techniques") subtitle=move || t("radio.split-operation-dx-window")>
      <ConceptsSection title="核心概念" items=DX_CONCEPTS />
      <BulletSection title="追台要点" items=DX_TIPS />
    </KnowledgePage>
  }
}
