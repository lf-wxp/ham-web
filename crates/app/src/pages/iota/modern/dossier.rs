//! 页头右栏「岛组档案」：112px 示意印记 + 2×2 四格读数 + 非凭证说明。
//!
//! 四格读数的数值由 core 的集合长度 / 条目数派生（1 奖状计划 / 5 核心概念 /
//! 2 通联角色 / 4 参与要点）；印记只是版式装饰，明确标「示意印记 · 非凭证」，
//! 不写呼号、日期、成绩或证书编号。

use leptos::prelude::*;

use super::labels::dossier_readouts;
use super::stamp::IotaStamp;
use crate::i18n::t;

#[component]
pub(super) fn IotaDossier() -> impl IntoView {
  let readings = dossier_readouts();
  view! {
    <aside class="md-iota-dossier" aria-label=move || t("knowledge.iota-dossier-aria")>
      <svg
        class="md-iota-contour"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M26 132c14-30 40-46 72-44s55 19 66 44-3 51-33 62-73 4-92-19-21-27-13-43z"></path>
        <path d="M49 132c10-20 28-31 50-30s38 13 46 30-2 35-23 43-51 3-64-13-14-20-9-30z"></path>
        <path d="M72 133c7-12 17-18 28-18s22 8 26 18-2 20-14 25-28 2-35-8-8-12-5-17z"></path>
      </svg>
      <div class="md-iota-dossier-top">
        <div class="md-iota-stamp-wrap">
          <IotaStamp />
          <span class="md-iota-stamp-note">{move || t("knowledge.iota-stamp-note")}</span>
        </div>
        <div
          class="md-iota-readout"
          role="list"
          aria-label=move || t("knowledge.fl-readout-aria")
        >
          {readings
            .into_iter()
            .map(|(value, label_key)| {
              view! {
                <div class="md-iota-readout-cell" role="listitem">
                  <b class="md-iota-readout-value md-mono">{value}</b>
                  <span class="md-iota-readout-label">{move || t(label_key)}</span>
                </div>
              }
            })
            .collect_view()}
        </div>
      </div>
      <p class="md-iota-dossier-note">{move || t("knowledge.iota-dossier-note")}</p>
    </aside>
  }
}
