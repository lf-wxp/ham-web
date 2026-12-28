//! 电源供应（像素风）：保留旧版「电源类型表 + 概念网格 + 要点清单」。

use ham_web_core::power_supply::{SUPPLY_CONCEPTS, SUPPLY_TIPS, SUPPLY_TYPES};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelPowerSupplyPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.power-supplies") subtitle=move || t("tools.linear-supplies-switch-mode")>
      <TableSection title="电源类型" headers=&["类型", "原理", "特点"] rows=SUPPLY_TYPES class="min-w-[640px]" />
      <ConceptsSection title="稳压与供电概念" items=SUPPLY_CONCEPTS />
      <BulletSection title="选用要点" items=SUPPLY_TIPS />
    </KnowledgePage>
  }
}
