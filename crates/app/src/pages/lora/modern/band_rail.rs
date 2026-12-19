//! 频段尺：把 433.05–434.79 MHz 的 ISM 子段画进 430–440 MHz 业余段内部，
//! 470–510 MHz 单列，868 / 915 MHz 隔在「境外 · 不适用」的虚线段里。
//!
//! 频段范围取自 `LORA_COMPLIANCE`；430→915 的轴距非等比，只示意归属关系；
//! ISM 子段按 433.05–434.79 在 430–440 中的位置等比放置（30.5% / 17.4%）。

use ham_web_core::lora_knowledge::{BAND_AMATEUR, LORA_COMPLIANCE, LoraLicense, band_parts};
use leptos::prelude::*;

use super::{
  RAIL_SEGMENTS, license_key, rail_aria_text, rail_caption_text, rail_inner_style,
  rail_segment_tone,
};
use crate::i18n::t;

#[component]
pub(super) fn BandRail() -> impl IntoView {
  let inner_style = rail_inner_style();
  let segments = RAIL_SEGMENTS
    .iter()
    .enumerate()
    .map(|(index, segment)| {
      let (range, _) = band_parts(LORA_COMPLIANCE[segment.band_index].0);
      let tone = rail_segment_tone(segment.band_index);
      let role_key = segment.role_key;
      let span = segment.span.to_string();
      // 内嵌的 ISM 子段挂在业余段那一段里；按行下标判，不依赖段在尺上的位置。
      let inner = (segment.band_index == BAND_AMATEUR).then(|| {
        view! {
          <span class="md-lor-rail-inner" data-tone="green" style=inner_style.clone()></span>
        }
      });
      let gap = (index + 1 < RAIL_SEGMENTS.len()).then(|| {
        view! { <span class="md-lor-rail-gap" aria-hidden="true">"···"</span> }
      });
      view! {
        <div class="md-lor-rail-seg" data-tone=tone data-span=span>
          <span class="md-lor-rail-band md-mono">{range}</span>
          <span class="md-lor-rail-role">{move || t(role_key)}</span>
          {inner}
        </div>
        {gap}
      }
    })
    .collect_view();

  view! {
    <div class="md-lor-rail">
      // 图形本身是「位置示意」；图注与图例留在图外，读屏仍能读到。
      <div class="md-lor-rail-row" role="img" aria-label=Signal::derive(rail_aria_text)>
        {segments}
      </div>
      <div class="md-lor-rail-caption">
        <span class="md-lor-rail-pin" aria-hidden="true"></span>
        {move || rail_caption_text()}
      </div>
      <div class="md-lor-rail-legend">
        <span>
          <i data-tone="gold"></i>
          {move || t(license_key(LoraLicense::Licensed))}
        </span>
        <span>
          <i data-tone="green"></i>
          {move || t(license_key(LoraLicense::Exempt))}
        </span>
        <span>
          <i data-tone="muted"></i>
          // 与第三段角色同词（「境外 · 不适用」）：中文释义唯一，不另开重复词条。
          {move || t("knowledge.lor-rail-role-abroad")}
        </span>
        <span class="md-lor-rail-note">{move || t("knowledge.lor-rail-note")}</span>
      </div>
    </div>
  }
}
