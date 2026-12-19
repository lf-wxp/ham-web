//! 业余电视（像素风）：保留旧版概念与类型、操作要点两张清单卡。
//!
//! 现代风按设计板 `pg_atv` 落成 S9「图像台」（`modern/`），两套视图共用
//! `ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS}` 的静态常量。

use ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage};
use crate::i18n::t;

#[component]
pub(super) fn PixelAtvPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.amateur-tv-title") subtitle=move || t("knowledge.atv-amateur-television-datv")>
      <ConceptsSection title="概念与类型" items=ATV_CONCEPTS />
      <BulletSection title="操作要点" items=ATV_TIPS />
    </KnowledgePage>
  }
}
