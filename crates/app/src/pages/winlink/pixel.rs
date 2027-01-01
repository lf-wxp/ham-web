//! 像素风 Winlink 无线邮件：保留旧版三张卡片（核心概念 / 常用调制方式 / 应急用法与要点）。

use ham_web_core::winlink::{WINLINK_CONCEPTS, WINLINK_MODES, WINLINK_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelWinlinkPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("knowledge.winlink-radio-email")
      subtitle=move || t("knowledge.send-and-receive-email")
    >
      <ConceptsSection title="radio.key-concepts-heading" items=WINLINK_CONCEPTS />
      <TableSection
        title="knowledge.common-modulation-modes"
        headers=&["common.method", "radio.type", "radio.notes"]
        rows=WINLINK_MODES
        class="min-w-[640px]"
      />
      <BulletSection title="knowledge.emergency-use-and-key" items=WINLINK_TIPS />
    </KnowledgePage>
  }
}
