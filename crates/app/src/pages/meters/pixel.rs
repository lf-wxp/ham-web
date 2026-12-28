//! 像素风测量仪表页：保留旧版「常用仪表」9 行三列表速查。

use ham_web_core::meters::METERS;
use leptos::prelude::*;

use crate::components::common::{KnowledgePage, TableSection};
use crate::i18n::t;

/// 像素风测量仪表页。
#[component]
pub fn PixelMetersPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.test-instruments")
      subtitle=move || t("tools.multimeters-swr-meters-power")
    >
      <TableSection
        title="常用仪表"
        headers=&["仪表", "测量对象", "用途"]
        rows=METERS
        class="min-w-[640px]"
      />
    </KnowledgePage>
  }
}
