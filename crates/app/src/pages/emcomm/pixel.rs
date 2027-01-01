//! 像素风应急通信 EmComm：保留旧版三张卡片（组织与概念 / 应急常用频率 / 操作要点）。

use ham_web_core::emcomm::{EMCOMM_CONCEPTS, EMCOMM_FREQS, EMCOMM_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelEmcommPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.emergency-comms-title")
      subtitle=move || t("knowledge.ares-amateur-emergency-service")
    >
      <ConceptsSection title="组织与概念" items=EMCOMM_CONCEPTS />
      <ConceptsSection title="应急常用频率" items=EMCOMM_FREQS />
      <BulletSection title="操作要点" items=EMCOMM_TIPS />
    </KnowledgePage>
  }
}
