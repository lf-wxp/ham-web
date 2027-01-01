//! D5 日志路径：远征期间 / 结束 → Club Log · LoTW → 全球核对确认。
//!
//! 不标日志条数或上传时间；整块 `role="img"`，读法由 `aria-label` 给出。

use leptos::prelude::*;

use super::glyph::DxpGlyph;
use crate::i18n::t;

#[component]
pub(super) fn DxpLogFigure() -> impl IntoView {
  view! {
    <div class="md-dxp-log" role="img" aria-label=move || t("knowledge.dxp-log-aria")>
      <span class="md-dxp-log-step">
        <DxpGlyph kind="log" />
        <b>{move || t("knowledge.dxp-log-when")}</b>
      </span>
      <i class="md-dxp-log-arrow md-mono" aria-hidden="true">
        "→"
      </i>
      <span class="md-dxp-log-step" data-mid="1">
        <b>{move || t("knowledge.dxp-strip-log")}</b>
      </span>
      <i class="md-dxp-log-arrow md-mono" aria-hidden="true">
        "→"
      </i>
      <span class="md-dxp-log-step">
        <b>{move || t("knowledge.dxp-log-check")}</b>
      </span>
    </div>
  }
}
