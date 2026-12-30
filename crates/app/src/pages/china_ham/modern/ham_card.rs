//! 03 业余手台（UHF）身份证卡：编号 / 名称 / 「需证书 + 执照」标签 / 430–440 段条 / 脚注。
//!
//! 段条按频率等比放置 XW-2 卫星上行范围（`ham_uplink_inset()`，CSS 百分比保留小数点，
//! 不随语言换逗号）；只示意卫星上行落在段内，不是整段占宽。

use ham_web_core::china_ham::{ham_band_range, ham_uplink_inset};
use leptos::prelude::*;

use super::labels::{ham_aria_text, ham_foot_text, ham_note_text, localize_number};
use crate::i18n::t;

#[component]
pub(super) fn ChmHamCard() -> impl IntoView {
  let (left, width) = ham_uplink_inset();
  let inset_style = format!("left:{left};width:{width}");

  view! {
    <article class="md-chm-id" data-tone="gold">
      <header class="md-chm-id-head">
        <span class="md-chm-id-no md-mono" aria-hidden="true">"02"</span>
        <h4 class="md-chm-id-title">{move || t("knowledge.china-ham-ham")}</h4>
        <span class="md-chm-id-stamp">{move || t("knowledge.chm-stamp-ham")}</span>
      </header>
      <div class="md-chm-ham" role="img" aria-label=ham_aria_text>
        <div class="md-chm-ham-head">
          <span class="md-mono">{move || localize_number(ham_band_range().0)}</span>
          <span>{move || t("knowledge.chm-band-ham-role")}</span>
          <span class="md-mono">
            {move || format!("{} MHz", localize_number(ham_band_range().1))}
          </span>
        </div>
        <div class="md-chm-ham-bar" aria-hidden="true">
          <span class="md-chm-ham-inset" style=inset_style></span>
        </div>
        <div class="md-chm-ham-foot">
          <span class="md-mono">{move || ham_foot_text()}</span>
          <span>{move || t("knowledge.chm-ham-foot")}</span>
        </div>
      </div>
      <p class="md-chm-id-note">{move || ham_note_text()}</p>
    </article>
  }
}
