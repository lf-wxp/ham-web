//! 4 项读数：奖状 `07` 张 / 颁发机构 `04` 家 / 计数对象 `07` 类 / 原文 `28` 段。
//!
//! 四格共用一条 `--md-border` 分隔（Gap Decorations，`<720` 两行 2×2）；读数只来自
//! core 的数组长度与派生函数，不画个人进度、不补示例数字。

use ham_web_core::awards::{award_count, award_segment_count, issuer_count, object_count};
use leptos::prelude::*;

use super::labels::{awards_range_text, issuers_note_text, pad2, segments_note_text};
use crate::i18n::t;

#[component]
pub(super) fn AwReadout() -> impl IntoView {
  view! {
    <div
      class="md-aw-readout"
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      <div class="md-aw-readout-cell" role="listitem" data-tone="accent">
        <span class="md-aw-readout-value md-mono">
          <b>{move || { let n = award_count(); pad2(n) }}</b>
          <span>{move || t("knowledge.aw-readout-unit-awards")}</span>
        </span>
        <span class="md-aw-readout-label">
          {move || t("log.col-award")}
        </span>
        <i class="md-aw-readout-note">{move || awards_range_text()}</i>
      </div>
      <div class="md-aw-readout-cell" role="listitem" data-tone="gold">
        <span class="md-aw-readout-value md-mono">
          <b>{move || { let n = issuer_count(); pad2(n) }}</b>
          <span>{move || t("knowledge.aw-readout-unit-issuers")}</span>
        </span>
        <span class="md-aw-readout-label">
          {move || t("knowledge.aw-readout-label-issuers")}
        </span>
        <i class="md-aw-readout-note">{move || issuers_note_text()}</i>
      </div>
      <div class="md-aw-readout-cell" role="listitem" data-tone="green">
        <span class="md-aw-readout-value md-mono">
          <b>{move || { let n = object_count(); pad2(n) }}</b>
          <span>{move || t("knowledge.aw-readout-unit-objects")}</span>
        </span>
        <span class="md-aw-readout-label">
          {move || t("knowledge.aw-readout-label-objects")}
        </span>
        <i class="md-aw-readout-note">
          {move || t("knowledge.aw-readout-objects-note")}
        </i>
      </div>
      <div class="md-aw-readout-cell" role="listitem" data-tone="violet">
        <span class="md-aw-readout-value md-mono">
          <b>{move || { let n = award_segment_count(); pad2(n) }}</b>
          <span>{move || t("knowledge.bn-readout-segments")}</span>
        </span>
        <span class="md-aw-readout-label">
          {move || t("knowledge.el-origin-label")}
        </span>
        <i class="md-aw-readout-note">{move || segments_note_text()}</i>
      </div>
    </div>
  }
}
