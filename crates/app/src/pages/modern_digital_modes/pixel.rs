//! 现代数字模式（像素风）：保留旧版核心概念、模式对比三列表与要点清单。
//!
//! 现代风按设计板 `pg_modern_digital_modes` 落成 S9「数字链路台」（`modern/`），
//! 两套视图共用 `ham_web_core::modern_digital_modes` 的静态常量。

use ham_web_core::modern_digital_modes::{
  MODERN_DIGITAL_CONCEPTS, MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS,
};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelModernDigitalModesPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("knowledge.modern-digital-modes")
      subtitle=move || t("knowledge.modern-digital-modes-subtitle")
    >
      <ConceptsSection title="核心概念" items=MODERN_DIGITAL_CONCEPTS />
      <TableSection
        title="模式对比"
        headers=&["模式", "类型与带宽", "开源与用途"]
        rows=MODERN_DIGITAL_TABLE
        class="min-w-[640px]"
      />
      <BulletSection title="要点" items=MODERN_DIGITAL_TIPS />
    </KnowledgePage>
  }
}
