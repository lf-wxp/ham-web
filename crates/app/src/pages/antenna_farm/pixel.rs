//! 像素风天线农场规划页：保留旧版页头 + 规划要素 + 实践要点。

use ham_web_core::antenna_farm::{FARM_FACTORS, FARM_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

/// 像素风天线农场规划页。
#[component]
pub fn PixelAntennaFarmPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.antenna-farms-title")
      subtitle=move || t("knowledge.multi-antenna-layouts-isolation")
    >
      <ConceptsSection title="规划要素" items=FARM_FACTORS />
      <BulletSection title="实践要点" items=FARM_TIPS />
    </KnowledgePage>
  }
}
