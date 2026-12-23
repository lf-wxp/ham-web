//! 特殊传播方式（像素风）：保留旧版「页头 + 一张三列表格」。
//!
//! 现代风按设计板 `pg_special_prop` 落成 S9「三层路径图版」（`modern/`），两套视图共用
//! `ham_web_core::special_prop::SPECIAL_MODES` 原文。

use ham_web_core::special_prop::SPECIAL_MODES;
use leptos::prelude::*;

use crate::components::common::{KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelSpecialPropPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.special-propagation-title") subtitle=move || t("radio.eme-meteor-scatter-aurora")>
      <TableSection title="特殊传播方式" headers=&["方式", "原理", "特点"] rows=SPECIAL_MODES class="min-w-[640px]" />
    </KnowledgePage>
  }
}
