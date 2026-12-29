//! 功率放大器（像素风）：保留旧版「核心概念 + 使用要点」两张卡。

use ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelAmplifierPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.amplifiers") subtitle=move || t("knowledge.power-amplification-linearity-imd")>
      <ConceptsSection title="核心概念" items=PA_CONCEPTS />
      <BulletSection title="使用要点" items=PA_TIPS />
    </KnowledgePage>
  }
}
