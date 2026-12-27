//! 像素风天线调试页：保留旧版页头 + 调试步骤 + 调试要点。

use ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, KnowledgePage, StepsSection};
use crate::i18n::t;

/// 像素风天线调试页。
#[component]
pub fn PixelAntennaTuningPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.antenna-tuning")
      subtitle=move || t("knowledge.antenna-analysers-trimming-workflow")
    >
      <StepsSection title="调试步骤" items=TUNING_STEPS />
      <BulletSection title="调试要点" items=TUNING_TIPS />
    </KnowledgePage>
  }
}
