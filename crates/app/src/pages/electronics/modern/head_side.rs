//! 页头右栏：符号墙 + 读图注（「十枚都是通用符号：只表达接线与极性，不标型号、
//! 数值或封装」）。
//!
//! 设计板栏顶的签名徽标（`STATIC · 编译期` / `SIG · TOOLS` / `10 符号`）按
//! 「设计期说明文字不进产品页」的口径不进产品；符号数量改由符号墙角标派生。

use leptos::prelude::*;

use super::symbol_wall::ElSymbolWall;
use crate::i18n::t;

#[component]
pub(super) fn ElHeadSide() -> impl IntoView {
  view! {
    <ElSymbolWall />
    <p class="md-el-side-note">{move || t("knowledge.el-side-note")}</p>
  }
}
