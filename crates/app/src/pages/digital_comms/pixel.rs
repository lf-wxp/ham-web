//! 数字通信原理（像素风）：保留旧版概念 / 四张对照表 / 链路 / 要点七块卡片。
//!
//! 现代风按设计板 `pg_digital_comms` 落成 S9「数字链路台」（`modern/`），两套视图共用
//! `ham_web_core::digital_comms` 的静态常量。

use ham_web_core::digital_comms::{
  CHANNEL_CODING, DIGITAL_CONCEPTS, DIGITAL_FORMULAS, DIGITAL_SCHEMES, DIGITAL_STEPS, DIGITAL_TIPS,
  WEAK_SIGNAL_PROTOCOLS,
};
use leptos::prelude::*;

use crate::components::common::{
  BulletSection, ConceptsSection, KnowledgePage, StepsSection, TableSection,
};
use crate::i18n::t;

#[component]
pub(super) fn PixelDigitalCommsPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.digital-communications") subtitle=move || t("knowledge.how-bits-travel-reliably")>
      <ConceptsSection title="核心概念" items=DIGITAL_CONCEPTS />
      <TableSection
        title="数字调制方式"
        headers=&["方式", "每符号比特", "特点"]
        rows=DIGITAL_SCHEMES
        class="min-w-[720px]"
      />
      <TableSection
        title="关键公式"
        headers=&["名称", "公式", "含义"]
        rows=DIGITAL_FORMULAS
        class="min-w-[720px]"
      />
      <TableSection
        title="信道编码与差错控制"
        headers=&["编码", "原理", "用途 / 特点"]
        rows=CHANNEL_CODING
        class="min-w-[720px]"
      />
      <TableSection
        title="弱信号协议机理"
        headers=&["协议", "调制与周期", "机理"]
        rows=WEAK_SIGNAL_PROTOCOLS
        class="min-w-[560px]"
      />
      <StepsSection title="数字通信链路" items=DIGITAL_STEPS />
      <BulletSection title="要点" items=DIGITAL_TIPS />
    </KnowledgePage>
  }
}
