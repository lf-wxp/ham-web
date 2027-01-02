//! 像素风 `/repeater-build`：保留旧版知识页结构（建设要素 + 维护要点）。

use ham_web_core::repeater_build::{REPEATER_BUILD, REPEATER_MAINT};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelRepeaterBuildPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.repeater-building-title") subtitle=move || t("radio.site-selection-duplexers-coverage")>
      <ConceptsSection title="建设要素" items=REPEATER_BUILD />
      <BulletSection title="维护要点" items=REPEATER_MAINT />
    </KnowledgePage>
  }
}
