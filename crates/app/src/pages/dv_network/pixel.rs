//! 数字语音组网（像素风）：保留旧版两张表 + 一张定义卡 + 两列要点。
//!
//! 现代风按设计板 `pg_dv_network` 落成 S9「组网台」（`modern/`），两套视图共用
//! `ham_web_core::dv_network` 的静态常量。

use ham_web_core::dv_network::{
  ANALOG_LINK_TIPS, ANALOG_LINKS, DMR_BASICS, DV_NETWORK_TIPS, DV_NETWORKS,
};
use leptos::prelude::*;

use crate::components::common::{BulletSection, ConceptsSection, KnowledgePage, TableSection};
use crate::i18n::t;

#[component]
pub(super) fn PixelDvNetworkPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("shell.digital-voice") subtitle=move || t("knowledge.d-star-dmr-digital")>
      <TableSection title="主要网络" headers=&["网络", "厂商", "说明"] rows=DV_NETWORKS class="min-w-[520px]" />
      <ConceptsSection title="DMR 机理：时隙 / 色码 / Tier" items=DMR_BASICS />
      <BulletSection title="接入要点" items=DV_NETWORK_TIPS />
      <TableSection
        title="模拟中继联网（语音网关）"
        headers=&["网络", "厂商", "说明"]
        rows=ANALOG_LINKS
        class="min-w-[520px]"
      />
      <BulletSection title="联网接入要点" items=ANALOG_LINK_TIPS />
    </KnowledgePage>
  }
}
