//! 06 精度说明 / ACCURACY：独立横条（左 150px 键 + 右侧正文整句），左侧 3px 竖线；
//! 把「估算 / 向下取整 / 秒级偏差 / 在线以现场为准」从脚注抬到正文层。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn BcAccuracy() -> impl IntoView {
  view! {
    <section class="md-panel md-bc-acc" aria-labelledby="md-bc-acc-title">
      <div class="md-bc-acc-key">
        <span class="md-bc-acc-el md-mono">
          {move || t("knowledge.bc-acc-el")}
        </span>
        <h2 class="md-bc-acc-title" id="md-bc-acc-title">
          {move || t("knowledge.bc-acc-title")}
        </h2>
      </div>
      <p class="md-bc-acc-text">
        {move || t("knowledge.time-slots-are-estimated")}
      </p>
    </section>
  }
}
