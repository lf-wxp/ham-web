//! 像素风天线阵列与相控阵页：保留旧版页头 + 三个区块。

use ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TIPS, ARRAY_TYPES};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

/// 像素风天线阵列与相控阵页。
#[component]
pub fn PixelAntennaArrayPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.antenna-arrays-title") subtitle=move || t("knowledge.stacking-gain-beamforming-common")>
      <ConceptsSection title="核心概念" items=ARRAY_CONCEPTS />
      <ConceptsSection title="常见阵列类型" items=ARRAY_TYPES />
      <BulletSection title="设计要点" items=ARRAY_TIPS />
    </KnowledgePage>
  }
}
