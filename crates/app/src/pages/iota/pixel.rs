//! 像素风 IOTA 海岛通联：保留旧版「页头 + 核心概念 + 参与要点」两段静态内容。

use ham_web_core::iota::{IOTA_CONCEPTS, IOTA_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelIotaPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.iota") subtitle=move || t("radio.islands-on-the-air")>
      <ConceptsSection title="核心概念" items=IOTA_CONCEPTS />
      <BulletSection title="参与要点" items=IOTA_TIPS />
    </KnowledgePage>
  }
}
