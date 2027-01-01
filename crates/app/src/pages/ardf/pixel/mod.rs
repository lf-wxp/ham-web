//! 像素风无线电测向 ARDF：保留旧版「核心概念 + 常用频段 + 测向交汇面板」。

mod df_panel;
mod df_row;

use ham_web_core::ardf::{ARDF_BANDS, ARDF_CONCEPTS};
use leptos::prelude::*;

use crate::components::common::{ConceptsSection, KnowledgePage};
use crate::i18n::t;
use df_panel::DfPanel;

#[component]
pub(super) fn PixelArdfPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.ardf-title")
      subtitle=move || t("knowledge.amateur-radio-direction-finding")
    >
      <ConceptsSection title="核心概念" items=ARDF_CONCEPTS />
      <ConceptsSection title="常用频段" items=ARDF_BANDS />
      <DfPanel />
    </KnowledgePage>
  }
}
