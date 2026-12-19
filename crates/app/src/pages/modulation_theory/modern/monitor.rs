//! 页头右侧的载波监看：A / f / φ 三条参数各配一条示意波形与对应方式，
//! 底部是调制指数 m / β 的深浅刻度。
//!
//! 波形与刻度只是总览（`aria-hidden`），不承载唯一信息；参数名、方式与刻度词
//! 保留为真实文本，窄屏（<720）整块收起，三组信息仍在调制方式组头里。

use ham_web_core::modulation_theory::{MOD_CONCEPTS, param_modes_text};
use leptos::prelude::*;

use super::wave_glyph::WaveGlyph;
use super::{CONCEPT_DEPTH, PARAMS};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CarrierMonitor() -> impl IntoView {
  let (depth_term, _) = MOD_CONCEPTS[CONCEPT_DEPTH];
  let params = PARAMS
    .iter()
    .map(|param| {
      view! {
        <div class="md-mdt-param" data-param=param.id>
          <span class="md-mdt-param-name">{move || t(param.name_key)}</span>
          <span class="md-mdt-param-wave" aria-hidden="true">
            <WaveGlyph kind=param.wave />
          </span>
          <span class="md-mdt-param-modes md-mono">{param_modes_text(param.schemes)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-mdt-monitor">
      <div class="md-mdt-monitor-head">
        <span>{move || t("knowledge.mdt-monitor-title")}</span>
        <span class="md-mono">"A · f · φ"</span>
      </div>
      {params}
      <div class="md-mdt-depth">
        <div class="md-mdt-depth-head">
          <span>{move || kt_tracked(depth_term)}</span>
          <span class="md-mono">"DEPTH"</span>
        </div>
        <div class="md-mdt-depth-track">
          <i aria-hidden="true"></i>
          <i aria-hidden="true"></i>
          <i aria-hidden="true"></i>
          <i aria-hidden="true"></i>
          <i aria-hidden="true"></i>
          <span class="md-mdt-depth-scale">
            {move || t("knowledge.mdt-depth-shallow")}
          </span>
          <span class="md-mdt-depth-scale" data-side="hi">
            {move || t("knowledge.mdt-depth-deep")}
          </span>
        </div>
      </div>
    </div>
  }
}
