//! 极光通信（像素风）：保留旧版「核心概念 + 三列表格 + 预测与监测 + 操作要点」。
//!
//! 现代风按设计板 `pg_aurora` 落成 S9「极光椭圆台」（`modern/`），两套视图共用
//! `ham_web_core::aurora` 原文。

use ham_web_core::aurora::{AURORA_BANDS, AURORA_CONCEPTS, AURORA_FORECAST, AURORA_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelAuroraPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.aurora-communication") subtitle=move || t("knowledge.polar-region-reflection-on")>
      <ConceptsSection title="核心概念" items=AURORA_CONCEPTS />
      <TableSection title="常用波段" headers=&["波段", "频率", "说明"] rows=AURORA_BANDS />
      <ConceptsSection title="预测与监测" items=AURORA_FORECAST />
      <BulletSection title="操作要点" items=AURORA_TIPS />
    </KnowledgePage>
  }
}
