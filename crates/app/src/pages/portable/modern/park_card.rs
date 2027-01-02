//! 02 结果区（POTA 公园命中卡）：编号 / 公园名 / 实体 / 网格 / 坐标 / 本地激活次数。
//!
//! 只显示接口返回的 6 个字段；本地激活次数只读日志（不区分大小写匹配 `my_sota_ref` /
//! `my_pota_ref`），不写回、不补示例次数。

use ham_web_core::portable::PORTABLE_MODE_META;
use leptos::prelude::*;

use super::super::lookup::{ParkInfo, PortableLookupState, coord_text};
use super::labels::result_readout_aria_text;
use crate::i18n::t;

#[component]
pub(super) fn LookupParkCard(state: PortableLookupState, info: ParkInfo) -> impl IntoView {
  let reference = info.reference.clone();
  let local = move || state.local_count(&reference);
  let coord = coord_text(info.latitude, info.longitude);
  let mode = PORTABLE_MODE_META[1];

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
        <span class="md-por-result-region">{info.entity}</span>
      </div>
      <div
        class="md-por-result-readout"
        role="list"
        aria-label=move || result_readout_aria_text(&t("radio.pota-parks"))
      >
        <span role="listitem">
          <i>{move || t("radio.grid").trim().to_owned()}</i>
          <b class="md-mono">{info.grid}</b>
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
        <span class="md-por-result-field md-mono">"my_pota_ref"</span>
      </div>
    </article>
  }
}
