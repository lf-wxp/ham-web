//! 像素风 SDR 速查：页头 + 核心概念 / 常用软件 / 在线收听三组概念网格（保留旧版）。

use ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR};
use leptos::prelude::*;

use crate::components::common::{ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelSdrPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.software-defined-radio-title") subtitle=move || t("radio.concepts-architecture-common-software")>
      <ConceptsSection title="核心概念" items=SDR_CONCEPTS />
      <ConceptsSection title="常用软件" items=SDR_SOFTWARE />
      <ConceptsSection title="在线收听（无需本地硬件）" items=WEB_SDR />
    </KnowledgePage>
  }
}
