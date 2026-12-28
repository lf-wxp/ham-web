//! 页头右栏：340px 13.8V 母线屏 + 读图注（只是读法示意，不读实时电压、电流或余量）。
//!
//! 设计板栏顶的签名徽标（`STATIC · 编译期` / `SIG · TOOLS` / `13.8V 母线`）按
//! 「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::busboard::PwBusboard;
use crate::i18n::t;

#[component]
pub(super) fn PwHeadSide() -> impl IntoView {
  view! {
    <PwBusboard />
    <p class="md-pw-side-note">{move || t("knowledge.pw-side-note")}</p>
  }
}
