//! 页头星座监看：BPSK / QPSK / 16QAM 三个 72×48 小星座（1 / 2 / 4 bit），
//! 下方是「点越密每符号比特越多」提示与 `Rs × log₂M = Rb`、`Eb/N0` 两条关系。
//!
//! 星座只是总览（`aria-hidden`），不承载唯一信息；名称、每符号比特与关系式
//! 都是真实文本，窄屏（<720）整块收起，三种方式仍在调制阶梯里。

use ham_web_core::digital_comms::Scheme;
use leptos::prelude::*;

use super::constellation_glyph::ConstellationGlyph;
use crate::i18n::t;

const CELLS: [Scheme; 3] = [Scheme::Bpsk, Scheme::Qpsk, Scheme::Qam16];

#[component]
pub(super) fn ConstellationMonitor() -> impl IntoView {
  let cells = CELLS
    .into_iter()
    .filter_map(|scheme| {
      let kind = scheme.constellation()?;
      Some(view! {
        <div class="md-dcm-const-cell">
          <span class="md-dcm-const-name md-mono">{scheme.code()}</span>
          <ConstellationGlyph kind=kind />
          <span class="md-dcm-const-bits md-mono">{scheme.bits()}" bit"</span>
        </div>
      })
    })
    .collect_view();

  view! {
    <div class="md-dcm-monitor">
      <div class="md-dcm-monitor-head">
        <span>{move || t("knowledge.dcm-monitor-title")}</span>
        <span class="md-mono">"I / Q"</span>
      </div>
      <div class="md-dcm-consts">{cells}</div>
      <p class="md-dcm-monitor-note">{move || t("knowledge.dcm-monitor-note")}</p>
      <div class="md-dcm-monitor-rule">
        <span class="md-mono">"Rs × log₂M = Rb"</span>
        <span class="md-mono">{move || t("knowledge.dcm-monitor-rule")}</span>
      </div>
    </div>
  }
}
