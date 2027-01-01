//! 01 / 05 项目：56px `IOTA` 字标 + 英文副名 + 定义 + 底部 `RSGB` 方印。
//!
//! 术语与定义逐字取自 `IOTA_CONCEPTS[0]`，经 `kt_tracked` 挂知识库词典；
//! `RSGB` 主办方印取 core 的 `IOTA_ISSUER`。

use ham_web_core::iota::{IOTA_CONCEPTS, IOTA_ISSUER};
use leptos::prelude::*;

use super::labels::concept_no_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn IotaProgramBlock() -> impl IntoView {
  let (term, desc) = IOTA_CONCEPTS[0];
  view! {
    <div class="md-iota-program">
      <span class="md-iota-concept-no md-mono">{concept_no_text(0)}</span>
      <h3 class="md-iota-wordmark">{move || kt_tracked(term)}</h3>
      <span class="md-iota-wordmark-en md-mono">{move || t("knowledge.iota-title-en")}</span>
      <p class="md-iota-def">{move || kt_tracked(desc)}</p>
      <div class="md-iota-issuer">
        <span class="md-iota-issuer-seal md-mono">{IOTA_ISSUER}</span>
        <span class="md-iota-issuer-label">{move || t("knowledge.iota-issuer-label")}</span>
      </div>
    </div>
  }
}
