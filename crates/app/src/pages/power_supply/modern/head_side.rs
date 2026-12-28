//! 页头右栏：320px 13.8V 母线示意 + 读图注。
//!
//! 设计板栏顶的签名徽标按「设计期说明文字不进产品页」的口径不进产品；示意只画汇流关系，
//! 不读实测纹波、电流或压降。

use leptos::prelude::*;

use super::net::PwsNet;
use crate::i18n::t;

#[component]
pub(super) fn PwsHeadSide() -> impl IntoView {
  view! {
    <PwsNet />
    <p class="md-pws-side-note">{move || t("knowledge.pws-side-note")}</p>
  }
}
