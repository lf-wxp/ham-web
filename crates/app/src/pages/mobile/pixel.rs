//! 车载 / 移动电台（像素风）：保留旧版「核心概念 + 安装要点 + 操作要点」三块。

use ham_web_core::mobile::{MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelMobilePage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.mobile-stations") subtitle=move || t("radio.mobile-installation-power-wiring")>
      <ConceptsSection title="核心概念" items=MOBILE_CONCEPTS />
      <ConceptsSection title="安装要点" items=MOBILE_INSTALL />
      <BulletSection title="操作要点" items=MOBILE_TIPS />
    </KnowledgePage>
  }
}
