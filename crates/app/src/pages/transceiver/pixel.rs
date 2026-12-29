//! 收发信机（像素风）：保留旧版「接收机关键指标表 + 核心概念 + 选购要点」。

use ham_web_core::transceiver::{BUYING_TIPS, RECEIVER_METRICS, TRANSCEIVER_CONCEPTS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelTransceiverPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.transceivers") subtitle=move || t("knowledge.receiver-specs-superheterodyne-architecture")>
      <TableSection title="接收机关键指标" headers=&["指标", "含义", "影响"] rows=RECEIVER_METRICS class="min-w-[640px]" />
      <ConceptsSection title="核心概念" items=TRANSCEIVER_CONCEPTS />
      <BulletSection title="选购要点" items=BUYING_TIPS />
    </KnowledgePage>
  }
}
