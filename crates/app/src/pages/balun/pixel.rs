//! 像素风巴伦与不平衡变压器页：保留旧版页头 + 三段卡片。

use ham_web_core::balun::{BALUN_CONCEPTS, BALUN_RATIOS, BALUN_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

/// 像素风巴伦与不平衡变压器页。
#[component]
pub fn PixelBalunPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.baluns-and-ununs") subtitle=move || t("knowledge.balanced-to-unbalanced-impedance")>
      <ConceptsSection title="核心概念" items=BALUN_CONCEPTS />
      <TableSection title="阻抗比与用途" headers=&["阻抗比", "典型用途", "说明"] rows=BALUN_RATIOS class="min-w-[640px]" />
      <BulletSection title="绕制与选型要点" items=BALUN_TIPS />
    </KnowledgePage>
  }
}
