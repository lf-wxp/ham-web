//! LoRa / Meshtastic / AREDN（像素风）：保留旧版概念 / 两张表 / 要点四块卡片。
//!
//! 现代风按设计板 `pg_lora` 落成 S9「数据网身份梯」（`modern/`），两套视图共用
//! `ham_web_core::lora_knowledge` 的静态常量。

use ham_web_core::lora_knowledge::{LORA_COMPLIANCE, LORA_CONCEPTS, LORA_PARAMS, LORA_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelLoraPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("knowledge.lora-meshtastic-aredn")
      subtitle=move || t("knowledge.lora-meshtastic-aredn-subtitle")
    >
      <ConceptsSection title="核心概念" items=LORA_CONCEPTS />
      <TableSection
        title="LoRa 调制参数"
        headers=&["参数", "取值", "取舍"]
        rows=LORA_PARAMS
        class="min-w-[680px]"
      />
      <TableSection
        title="合规差异"
        headers=&["频段", "法律身份", "执照与功率"]
        rows=LORA_COMPLIANCE
        class="min-w-[760px]"
      />
      <BulletSection title="要点" items=LORA_TIPS />
    </KnowledgePage>
  }
}
