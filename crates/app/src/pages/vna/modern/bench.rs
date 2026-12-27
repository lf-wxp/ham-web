//! 页头双端口测试台卡片：头行（`双端口 / TWO-PORT` + `示意 · 非测量`）+ 320×156 双端口 SVG +
//! 两格读数（S11 反射 / 端口匹配、S21 传输 / 增益 / 插损）+ 读图注。
//!
//! 只画 `P1 → DUT → P2` 与 S11 / S21 两条路径，不标频率、功率或测量读数；图是语义图
//! （`role="img"` + 完整 `aria-label`）。

use leptos::prelude::*;

use super::bench_svg::VnaBenchSvg;
use crate::i18n::t;

#[component]
pub(super) fn VnaBench() -> impl IntoView {
  view! {
    <div class="md-vna-bench">
      <div class="md-vna-bench-head">
        <span>{move || t("knowledge.vna-bench-title")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-vna-bench-body">
        <VnaBenchSvg />
      </div>
      <div class="md-vna-bench-read">
        <div>
          <span class="md-mono">"S11"</span>
          <b>{move || t("knowledge.vna-word-reflect")}</b>
          <i>{move || t("knowledge.vna-word-port-match")}</i>
        </div>
        <div>
          <span class="md-mono">"S21"</span>
          <b>{move || t("knowledge.vna-word-transmit")}</b>
          <i>{move || t("knowledge.vna-word-gain-loss")}</i>
        </div>
      </div>
      <p class="md-vna-bench-note">{move || t("knowledge.vna-bench-note")}</p>
    </div>
  }
}
