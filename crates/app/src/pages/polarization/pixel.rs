//! 像素风天线极化页：保留旧版页头 + 两个区块。

use ham_web_core::polarization::{POLARIZATION_TIPS, POLARIZATION_TYPES};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

/// 像素风天线极化页。
#[component]
pub fn PixelPolarizationPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.polarization") subtitle=move || t("knowledge.horizontal-vertical-circular-polarisation")>
      <ConceptsSection title="极化类型" items=POLARIZATION_TYPES />
      <BulletSection title="选择与匹配要点" items=POLARIZATION_TIPS />
    </KnowledgePage>
  }
}
