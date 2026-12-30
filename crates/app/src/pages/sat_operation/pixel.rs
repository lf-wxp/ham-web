//! 卫星通联操作（像素风）：页头 + 浅色说明卡 + 四组清单（旧版保留）。

use ham_web_core::sat_operation::{DOPPLER_TIPS, FM_STEPS, INVERT_RULES, SAT_ETIQUETTE};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, StepsSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelSatOperationPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.satellite-operating") subtitle=move || t("knowledge.the-complete-qso-procedure")>
      <section class=crate::kit::card_class_with("p-4 text-sm text-muted-foreground")>
        <span>{move || t("knowledge.first-go-to")}</span>
        <a href="/satellites" class="mx-1 text-primary">
          {move || t("knowledge.amateur-satellites")}
        </a>
        <span>{move || t("knowledge.to-look-up-pass")}</span>
      </section>
      <StepsSection title="FM 卫星通联步骤" items=FM_STEPS />
      <ConceptsSection title="线性转发器 · 边带倒置" items=INVERT_RULES />
      <BulletSection title="多普勒补偿" items=DOPPLER_TIPS />
      <BulletSection title="通联格式与礼仪" items=SAT_ETIQUETTE />
    </KnowledgePage>
  }
}
