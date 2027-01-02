//! 像素风 `/repeater`：保留旧版知识页结构（概念网格 + 数字中继表 + 查询卡 + 互联网网关）。

use ham_web_core::repeater::{DIGITAL_GATEWAYS, INTERNET_GATEWAYS, REPEATER_CONCEPTS};
use leptos::prelude::*;

use super::pixel_lookup::RepeaterLookup;
use crate::components::common::{ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelRepeaterPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.repeaters-gateways") subtitle=move || t("radio.repeater-principles-digital-repeaters")>
      <ConceptsSection title="中继台概念" items=REPEATER_CONCEPTS />
      <TableSection
        title="数字中继与网关"
        headers=&["类型", "协议", "说明"]
        rows=DIGITAL_GATEWAYS
        class="min-w-[560px]"
      />
      // 中继台查询是交互组件，不是静态区块，必须保留在原来的位置。
      <RepeaterLookup />
      <ConceptsSection title="互联网网关" items=INTERNET_GATEWAYS inline=true />
    </KnowledgePage>
  }
}
