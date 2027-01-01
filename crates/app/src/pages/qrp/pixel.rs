//! 像素风 QRP 低功率操作：保留旧版三张卡片（核心概念 / 设备建议 / 操作要点）。

use ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelQrpPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.qrp-title")
      subtitle=move || t("knowledge.the-qrp-mindset-operating")
    >
      <ConceptsSection title="核心概念" items=QRP_CONCEPTS />
      <ConceptsSection title="设备建议" items=QRP_RIGS />
      <BulletSection title="操作要点" items=QRP_TIPS />
    </KnowledgePage>
  }
}
