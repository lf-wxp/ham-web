//! 结果读法四行（桌面显示，`<1024` 收起）：网格 / 95% 椭圆 / 残差 / 身后。
//!
//! 每行左侧是等宽短键、右侧是读法说明；只解释结果字段的含义与读法，不重复公式。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn ArdfReadGuide() -> impl IntoView {
  view! {
    <div
      class="md-ardf-readguide"
      role="group"
      aria-label=move || t("knowledge.ardf-readguide-label")
    >
      <div class="md-ardf-readguide-row">
        <b class="md-mono">{move || t("log.grid")}</b>
        <span>{move || t("knowledge.ardf-readguide-grid-text")}</span>
      </div>
      <div class="md-ardf-readguide-row">
        <b class="md-mono">{move || t("knowledge.ardf-readguide-ellipse")}</b>
        <span>{move || t("knowledge.ardf-readguide-ellipse-text")}</span>
      </div>
      <div class="md-ardf-readguide-row">
        <b class="md-mono">{move || t("knowledge.ardf-readguide-rms")}</b>
        <span>{move || t("knowledge.ardf-readguide-rms-text")}</span>
      </div>
      <div class="md-ardf-readguide-row">
        <b class="md-mono">{move || t("knowledge.ardf-readguide-behind")}</b>
        <span>{move || t("knowledge.ardf-readguide-behind-text")}</span>
      </div>
    </div>
  }
}
