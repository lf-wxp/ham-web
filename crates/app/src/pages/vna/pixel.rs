//! 像素风 VNA 矢量网络分析仪页：保留旧版速查（核心概念 + 测量流程 + 常见测量对象）。

use ham_web_core::vna::{VNA_CONCEPTS, VNA_STEPS, VNA_USES};
use leptos::prelude::*;

use crate::components::common::{ConceptsSection, KnowledgePage, StepsSection, TableSection};
use crate::i18n::t;

/// 像素风 VNA 矢量网络分析仪页。
#[component]
pub fn PixelVnaPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.vna-vector-network-analyzer") subtitle=move || t("knowledge.calibration-methods-and-antenna")>
      <ConceptsSection title="核心概念" items=VNA_CONCEPTS />
      <StepsSection title="测量流程" items=VNA_STEPS />
      <TableSection title="常见测量对象" headers=&["对象", "主要看", "意义"] rows=VNA_USES />
    </KnowledgePage>
  }
}
