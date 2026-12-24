//! WSPR 弱信号传播报告（像素风）：保留旧版「页头 + 核心概念 + 使用要点」。
//!
//! 现代风按设计板 `pg_wspr` 落成 S9「mW 链路台」（`modern/`），两套视图共用
//! `ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES}` 原文。

use ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelWsprPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.wspr-weak-signal-propagation") subtitle=move || t("knowledge.weak-signal-propagation-reports")>
      <ConceptsSection title="核心概念" items=WSPR_CONCEPTS />
      <BulletSection title="使用要点" items=WSPR_NOTES />
    </KnowledgePage>
  }
}
