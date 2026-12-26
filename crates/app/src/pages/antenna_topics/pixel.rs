//! 像素风旧版天线补充专题页：页头 + 八个同权区块（概念网格与项目符号交替）。

use ham_web_core::antenna_topics::{
  GAIN_CONCEPTS, GAIN_TIPS, LPDA_CONCEPTS, LPDA_TIPS, TRAP_CONCEPTS, TRAP_TIPS, VERTICAL_CONCEPTS,
  VERTICAL_TIPS,
};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::components::nec_template_link::NecTemplateLink;
use crate::i18n::t;

#[component]
pub(super) fn PixelAntennaTopicsPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.antenna-topics")
      subtitle=move || t("knowledge.antenna-topics-subtitle")
    >
      <ConceptsSection title="knowledge.antenna-topics-vertical" items=VERTICAL_CONCEPTS />
      <BulletSection title="knowledge.antenna-topics-vertical-tips" items=VERTICAL_TIPS />
      <ConceptsSection title="knowledge.antenna-topics-trap" items=TRAP_CONCEPTS />
      <BulletSection title="knowledge.antenna-topics-trap-tips" items=TRAP_TIPS />
      <ConceptsSection title="knowledge.antenna-topics-lpda" items=LPDA_CONCEPTS />
      <BulletSection title="knowledge.antenna-topics-lpda-tips" items=LPDA_TIPS />
      <div data-slot="lpda-model-link">
        <NecTemplateLink template="lpda-14-28mhz" />
      </div>
      <ConceptsSection title="knowledge.antenna-topics-gain" items=GAIN_CONCEPTS />
      <BulletSection title="knowledge.antenna-topics-gain-tips" items=GAIN_TIPS />
    </KnowledgePage>
  }
}
