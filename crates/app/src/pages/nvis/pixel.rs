//! 像素风 NVIS 页：保留旧版页头 + 核心概念 + 应用与要点两张卡。

use ham_web_core::nvis::{NVIS_CONCEPTS, NVIS_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

/// 像素风 NVIS 近垂直入射天波页。
#[component]
pub fn PixelNvisPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.nvis") subtitle=move || t("radio.antenna-techniques-for-close")>
      <ConceptsSection title="核心概念" items=NVIS_CONCEPTS />
      <BulletSection title="应用与要点" items=NVIS_TIPS />
    </KnowledgePage>
  }
}
