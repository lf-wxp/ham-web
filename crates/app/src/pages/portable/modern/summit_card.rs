//! 02 结果区（SOTA 山峰命中卡）：编号 / 峰名 / 地区 / 海拔 / 积分 / 坐标 / 本地激活次数。
//!
//! 只显示接口返回的 7 个字段；本地激活次数只读日志（不区分大小写匹配 `my_sota_ref` /
//! `my_pota_ref`），不写回、不补示例次数。

use ham_web_core::portable::PORTABLE_MODE_META;
use leptos::prelude::*;

use super::super::lookup::{PortableLookupState, SummitInfo, coord_text};
use super::labels::result_readout_aria_text;
use crate::i18n::t;

#[component]
pub(super) fn LookupSummitCard(state: PortableLookupState, info: SummitInfo) -> impl IntoView {
  let reference = info.reference.clone();
  let local = move || state.local_count(&reference);
  let coord = coord_text(info.latitude, info.longitude);
  let altitude = format!("{} m", info.altitude_m);
  let points = info.points.to_string();
  let mode = PORTABLE_MODE_META[0];

  view! {
    <article class="md-por-result" data-tone=mode.tone>
      <div class="md-por-result-head">
        <span class="md-por-result-tag md-mono" data-tone=mode.tone>
          {mode.code}
        </span>
        <span class="md-por-result-kind md-mono">{mode.en}</span>
      </div>
      <div class="md-por-result-title-row">
        <span class="md-por-result-ref md-mono">{info.reference.clone()}</span>
        <h4 class="md-por-result-title">{info.name}</h4>
        <span class="md-por-result-region">{info.region}</span>
      </div>
      <div
        class="md-por-result-readout"
        role="list"
        aria-label=move || result_readout_aria_text(&t("radio.sota-summits"))
      >
        <span role="listitem">
          <i>{move || t("radio.altitude").trim().to_owned()}</i>
          <b class="md-mono">{altitude}</b>
        </span>
        <span role="listitem">
          <i>{move || t("knowledge.por-field-points")}</i>
          <b class="md-mono">{points}</b>
        </span>
        <span role="listitem">
          <i>{move || t("knowledge.por-field-coord")}</i>
          <b class="md-mono">{coord}</b>
        </span>
      </div>
      <div class="md-por-result-local">
        <span>{move || t("radio.logged-locally").trim().to_owned()}</span>
        <b class="md-mono">{local}</b>
        <span>{move || t("radio.times").trim().to_owned()}</span>
        <span class="md-por-result-field md-mono">"my_sota_ref"</span>
      </div>
    </article>
  }
}
