//! 像素风 QSL 卡片设计速查：保留旧版「必备信息 + 设计建议」两个 `KnowledgePage` 区块。

use ham_web_core::qsl_card::{QSL_DESIGN_TIPS, QSL_REQUIRED};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelQslCardPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.qsl-card-design-reference")
      subtitle=move || t("log.essential-information-design-advice")
    >
      <ConceptsSection title="必备信息" items=QSL_REQUIRED />
      <BulletSection title="设计建议" items=QSL_DESIGN_TIPS />
    </KnowledgePage>
  }
}
