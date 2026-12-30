//! 03 方向屏：头（方向屏 / SHIFT · DIRECTION ONLY）+ 示意图 + 三站读法注 + 读图注。
//!
//! 曲线只画偏高 → 归零 → 偏低的方向；刻度不表示真实 Hz 值。

use leptos::prelude::*;

use super::doppler_svg::SoDopplerSvg;
use crate::i18n::t;

#[component]
pub(super) fn SoDopplerScope() -> impl IntoView {
  view! {
    <div class="md-so-scope">
      <div class="md-so-scope-head">
        <span>{move || t("knowledge.so-scope-title")}</span>
        <span class="md-mono">{move || t("knowledge.so-scope-tag")}</span>
      </div>
      <SoDopplerSvg />
      <div
        class="md-so-dop-notes"
        role="list"
        aria-label=move || t("knowledge.so-doppler-notes-aria")
      >
        <span role="listitem">{move || t("knowledge.so-dop-note-aos")}</span>
        <span role="listitem">{move || t("knowledge.so-dop-note-tca")}</span>
        <span role="listitem">{move || t("knowledge.so-dop-note-los")}</span>
      </div>
      <p class="md-so-figure-note">{move || t("knowledge.so-doppler-note")}</p>
    </div>
  }
}
