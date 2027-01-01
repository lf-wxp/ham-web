//! 页头右栏「分裂台」：A/B 双轨 + UP 连线 + DX 窗口条 + 三格读数 + 示意注。
//!
//! 整块是 `role="img"` 的示意组合，读法由 `aria-label` 给出；轨道的 A/B 分工与
//! up 幅度来自概念 01–02，窗口刻度来自概念 03，都是原文摘录。图形只表达关系，
//! 不写绝对频率或实时读数。

use leptos::prelude::*;

use super::labels::{
  console_aria_text, up_full_text, up_parts, window_edges, window_range, window_title_text,
};
use crate::i18n::t;

#[component]
pub(super) fn DxSplitConsole() -> impl IntoView {
  let (up_range, up_unit) = up_parts();
  let range = window_range();
  let (low, high) = window_edges();

  view! {
    <div class="md-dx-console" role="img" aria-label=console_aria_text>
      <div class="md-dx-console-head">
        <span>{move || t("knowledge.dx-console-title")}</span>
        <span class="md-mono">"A / B"</span>
      </div>
      <div class="md-dx-console-body">
        <div class="md-dx-pair" aria-hidden="true">
          <div class="md-dx-vfo" data-vfo="a">
            <span class="md-dx-vfo-label">
              <b class="md-mono">"A"</b>
              {move || t("knowledge.dx-console-rx")}
            </span>
            <span class="md-dx-rail"><i class="md-dx-rail-mark"></i></span>
          </div>
          <div class="md-dx-vfo" data-vfo="b">
            <span class="md-dx-vfo-label">
              <b class="md-mono">"B"</b>
              {move || t("knowledge.dx-console-tx")}
            </span>
            <span class="md-dx-rail"><i class="md-dx-rail-mark"></i></span>
          </div>
          <span class="md-dx-split-link"></span>
          <span class="md-dx-split-up md-mono">{move || up_full_text()}</span>
        </div>
        <div class="md-dx-window">
          <div class="md-dx-window-head">
            <span>{move || window_title_text()}</span>
            <span class="md-mono">{range}</span>
          </div>
          <div class="md-dx-window-bar" aria-hidden="true"><i></i></div>
          <div class="md-dx-window-scale md-mono">
            <span>{low}</span>
            <span>{move || t("knowledge.dx-window-use")}</span>
            <span>{high}</span>
          </div>
        </div>
        <div class="md-dx-console-read">
          <div>
            <span>{move || t("knowledge.dx-read-rx")}</span>
            <b>"DX RX"</b>
          </div>
          <div>
            <span>{move || t("knowledge.dx-read-tx")}</span>
            <b>"DX TX"</b>
          </div>
          <div>
            <span>"UP"</span>
            <b class="md-mono">{up_range}</b>
            <i>{up_unit}</i>
          </div>
        </div>
        <p class="md-dx-console-note">{move || t("knowledge.dx-console-note")}</p>
      </div>
    </div>
  }
}
