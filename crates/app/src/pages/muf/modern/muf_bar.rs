//! 可靠度条：01 推荐前 4 与 02 点对点十条共用（波段 + 轨道 + 读数）。
//!
//! 条长等于可靠度；不可用时轨道退为灰线、读数写「不可用」，文字始终承载语义。

use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn MufBar(
  /// 波段名（如 `10m`）。
  band: String,
  /// 可靠度（0–100）。
  pct: f64,
  /// 是否不可用（轨道灰、读数写「不可用」）。
  unusable: bool,
) -> impl IntoView {
  view! {
    <div class="md-muf-bar" data-unusable=if unusable { "1" } else { "0" }>
      <span class="md-muf-bar-band md-mono">{band}</span>
      <span class="md-muf-bar-rail" style=format!("--pct:{pct:.1}%") aria-hidden="true">
        <i></i>
      </span>
      <span class="md-muf-bar-read md-mono">
        {move || {
          if unusable {
            t("radio.unusable")
          } else {
            tf("radio.usable", &[&format!("{pct:.0}")])
          }
        }}
      </span>
    </div>
  }
}
