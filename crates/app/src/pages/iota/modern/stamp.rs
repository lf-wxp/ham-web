//! 岛组档案印记：112px 圆形示意印记（外圈断线、内圈细线、刻度与 `ISLANDS ON THE AIR` /
//! `IOTA` / `AS-xxx` / `RSGB`），旋转 -6°。
//!
//! 整体 `role="img"` + 三语 `aria-label` 说明这是版式印记、不是奖状或凭证；
//! 内部文字只服务读图，不写呼号、日期、成绩或证书编号。

use leptos::prelude::*;

use super::labels::{stamp_aria_text, stamp_code_text};
use ham_web_core::iota::IOTA_ISSUER;

#[component]
pub(super) fn IotaStamp() -> impl IntoView {
  let code = stamp_code_text();
  let aria_code = code.clone();
  view! {
    <div class="md-iota-stamp" role="img" aria-label=move || stamp_aria_text(&aria_code)>
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <circle class="md-iota-stamp-ring" cx="60" cy="60" r="56"></circle>
        <circle class="md-iota-stamp-ring2" cx="60" cy="60" r="48"></circle>
        <path class="md-iota-stamp-tick" d="M60 4v6M60 110v6M4 60h6M110 60h6"></path>
        <path class="md-iota-stamp-tick" d="M17 35l5 3M98 82l5 3M17 85l5-3M98 38l5-3"></path>
        <text x="60" y="36" text-anchor="middle" class="md-iota-stamp-text md-iota-stamp-text--small">
          "ISLANDS"
        </text>
        <text x="60" y="47" text-anchor="middle" class="md-iota-stamp-text md-iota-stamp-text--small">
          "ON THE AIR"
        </text>
        <text x="60" y="72" text-anchor="middle" class="md-iota-stamp-text--mark">
          "IOTA"
        </text>
        <text x="60" y="86" text-anchor="middle" class="md-iota-stamp-text md-iota-stamp-text--code">
          {code}
        </text>
        <text x="60" y="99" text-anchor="middle" class="md-iota-stamp-text md-iota-stamp-text--tiny">
          {IOTA_ISSUER}
        </text>
      </svg>
    </div>
  }
}
