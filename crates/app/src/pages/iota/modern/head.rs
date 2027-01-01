//! 页头：眉标 + 30px 标题 + 等宽后缀 `ISLANDS ON THE AIR` + 副标题 + 两段范围说明 +
//! 主办标签；右栏是 380px 岛组档案卡（112px 示意印记 + 1 / 5 / 2 / 4 四格读数 +
//! 非凭证说明，`<1024` 落到下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（计数已由右栏档案卡承接，不另放计数行）；
//! 设计板的签名徽标（`SIG · READ`）按「设计期说明文字不进产品页」的口径不进产品，
//! 保留领域标签 `RSGB · 主办`。

use leptos::prelude::*;

use super::dossier::IotaDossier;
use super::labels::intro_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn IotaHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <IotaDossier /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mono",
        side: "md-iota-head-side",
      }
      kicker=TextValue::i18n("knowledge.iota-kicker")
      title=Signal::derive(move || t("shell.iota"))
      subtitle=Signal::derive(move || t("radio.islands-on-the-air"))
      suffix=InstrumentSuffix {
        class: "md-iota-title-en",
        text: Signal::derive(move || t("knowledge.iota-title-en")),
      }
      counts=InstrumentCounts::None
      side=side
    >
      <div class="md-iota-head-main">
        <p class="md-iota-scope">{move || intro_text()}</p>
        <p class="md-iota-scope md-iota-bound">{move || t("knowledge.iota-bound")}</p>
        <div class="md-iota-tags">
          <span class="md-iota-tag">{move || t("knowledge.iota-tag-issuer")}</span>
        </div>
      </div>
    </ModernInstrumentHead>
  }
}
