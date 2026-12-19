//! 一条模式卡：序号沟槽 + 身份带（名称 / 类型 / 许可 / 平台）+ 类型与带宽读数 +
//! 10px 共用对数带宽轨道 + 文字带（概念 / 开源与用途）。
//!
//! 模式名、类型与带宽、开源与用途来自 `MODERN_DIGITAL_TABLE`，概念说明来自
//! `MODERN_DIGITAL_CONCEPTS` 同名条目；类型 / 许可徽标、带宽刻度与平台微标签
//! 全部由两句原文派生，整句照录。序号与轨道是装饰（`aria-hidden`）。

use ham_web_core::modern_digital_modes::{
  MODERN_DIGITAL_TABLE, concept_desc, license_profile, mode_kind,
};
use leptos::prelude::*;

use super::mode_track::ModeTrack;
use super::{license_key, license_tone, mode_key, ordinal, type_key, type_tone};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ModeRow(index: usize, row_index: usize, lane: &'static str) -> impl IntoView {
  let (name, type_bw, use_text) = MODERN_DIGITAL_TABLE[row_index];
  let concept = concept_desc(name).unwrap_or("");
  let kind = mode_kind(type_bw);
  let profile = license_profile(use_text);
  let key = mode_key(name);
  let no = ordinal(index);
  let type_tone_value = type_tone(kind);
  let license_tone_value = license_tone(profile.kind);

  view! {
    <article class="md-mdm-mode" data-lane=lane data-mode=key>
      <span class="md-mdm-mode-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-mdm-mode-id">
        <h3 class="md-mdm-mode-name">{move || kt_tracked(name)}</h3>
        <span class="md-mdm-type" data-type=type_tone_value>
          {move || t(type_key(kind))}
        </span>
        <span class="md-mdm-license" data-tone=license_tone_value>
          {move || t(license_key(profile.kind))}
        </span>
        {profile
          .platform
          .map(|platform| {
            view! { <span class="md-mdm-platform md-mono">{platform}</span> }
          })}
      </div>
      <div class="md-mdm-readout">
        <span class="md-mdm-readout-label">
          {move || t("knowledge.modern-digital-modes-type-bw")}
        </span>
        <span class="md-mdm-readout-value md-mono">{move || kt_tracked(type_bw)}</span>
      </div>
      <div class="md-mdm-bar">
        <ModeTrack type_bw=type_bw />
      </div>
      <div class="md-mdm-text">
        <div class="md-mdm-field md-mdm-field--desc">
          <span class="md-mdm-field-label">{move || t("knowledge.mdm-concept-label")}</span>
          <p class="md-mdm-field-value">{move || kt_tracked(concept)}</p>
        </div>
        <div class="md-mdm-field">
          <span class="md-mdm-field-label">
            {move || t("knowledge.modern-digital-modes-open-use")}
          </span>
          <p class="md-mdm-field-value">{move || kt_tracked(use_text)}</p>
        </div>
      </div>
    </article>
  }
}
