//! 页头右栏的信号窗口（380px）：只画电平上下限与相对位置。
//!
//! 上端是 1dB 压缩点 / 三阶截点，下端是噪底 / MDS，中间标动态范围；选择性与镜像抑制
//! 属于频率轴，用窗口下方两行小字指回指标牌。绘图区 `role="img"` + 三语 `aria-label`，
//! 标题、侧注与读图注在绘图区之外保持可读。窗口不标 dBm 读数、量程或测试条件。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn RcvWindow() -> impl IntoView {
  view! {
    <div class="md-rcv-window">
      <div class="md-rcv-window-head">
        <span>{move || t("knowledge.rcv-window-title")}</span>
        <span class="md-mono">{move || t("knowledge.pws-net-flag")}</span>
      </div>
      <div
        class="md-rcv-window-body"
        role="img"
        aria-label=move || t("knowledge.rcv-window-aria")
      >
        <div class="md-rcv-window-axis" aria-hidden="true">
          <span class="md-mono">{move || t("knowledge.rcv-axis-strong")}</span>
          <div class="md-rcv-window-ticks">
            {(0..7).map(|_| view! { <i></i> }).collect_view()}
          </div>
          <span class="md-mono">{move || t("knowledge.rcv-axis-weak")}</span>
        </div>
        <div class="md-rcv-window-plot">
          <div class="md-rcv-window-zone" data-zone="ceil">
            <span class="md-rcv-window-zone-label">
              {move || t("knowledge.rcv-zone-ceil")}
            </span>
            <div class="md-rcv-window-chips">
              <span>{move || t("knowledge.rcv-chip-p1db")}</span>
              <span>{move || t("knowledge.rcv-chip-ip3")}</span>
            </div>
          </div>
          <div class="md-rcv-window-dr">
            <i aria-hidden="true"></i>
            <div class="md-rcv-window-dr-label">
              <b>{move || t("knowledge.trx-chip-dynamic-range")}</b>
              <em>{move || t("knowledge.rcv-dr-sub")}</em>
            </div>
            <i aria-hidden="true"></i>
          </div>
          <div class="md-rcv-window-zone" data-zone="floor">
            <span class="md-rcv-window-zone-label">
              {move || t("knowledge.rcv-zone-floor")}
            </span>
            <div class="md-rcv-window-chips">
              <span>{move || t("knowledge.trx-fig-range-low-text")}</span>
              <span>{move || t("knowledge.rcv-chip-floor")}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="md-rcv-window-side">
        <span>
          <b class="md-mono">"SENS"</b>
          {move || t("knowledge.rcv-side-sens")}
        </span>
        <span>
          <b class="md-mono">"SEL · IMG"</b>
          {move || t("knowledge.rcv-side-sel")}
        </span>
      </div>
      <p class="md-rcv-window-note">{move || t("knowledge.rcv-window-note")}</p>
    </div>
  }
}
