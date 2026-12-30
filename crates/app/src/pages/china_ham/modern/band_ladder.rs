//! 页头右栏频段归属梯：卫星下行 / 409 公众对讲机 / 430–440 业余 UHF（含卫星上行）三行 + 注。
//!
//! 只表达归属与嵌套，不按频率等比、不表示功率、场强或许可范围；整块 `role="img"`，
//! 读屏由完整 `aria-label` 承担，行内文字与图注都是它的装饰子节点（`role="img"` 下的
//! 子节点对辅助技术是呈现性内容，所以图注里的 U/V 反相与 409 不在业余段内也写进了
//! `knowledge.chm-band-aria`，两处措辞保持同步）。范围全部取自
//! `ham_web_core::china_ham` 的表内派生（下行 / 上行 / 公众段 / 业余段）。

use ham_web_core::china_ham::{ham_band_range, pmr_band_range, xw2_downlink_range};
use leptos::prelude::*;

use super::labels::{
  band_aria_text, band_down_tag_text, band_ham_meta_text, band_pmr_tag_text, pair_range,
};
use crate::i18n::t;

#[component]
pub(super) fn ChmBandLadder() -> impl IntoView {
  view! {
    <div class="md-chm-band" role="img" aria-label=band_aria_text>
      <div class="md-chm-band-head">
        <span>{move || t("knowledge.chm-band-title")}</span>
        <span class="md-mono">{move || t("knowledge.chm-band-scale")}</span>
      </div>
      <div class="md-chm-band-row" data-tone="blue">
        <span class="md-chm-band-dot" aria-hidden="true"></span>
        <div class="md-chm-band-body">
          <span class="md-chm-band-range md-mono">
            {move || {
              let (start, end) = xw2_downlink_range();
              pair_range(&start, &end)
            }}
            <i>"MHz"</i>
          </span>
          <span class="md-chm-band-role">{move || t("knowledge.chm-band-down-role")}</span>
        </div>
        <span class="md-chm-band-tag">{move || band_down_tag_text()}</span>
      </div>
      <div class="md-chm-band-row" data-tone="green">
        <span class="md-chm-band-dot" aria-hidden="true"></span>
        <div class="md-chm-band-body">
          <span class="md-chm-band-range md-mono">
            {move || {
              let (start, end) = pmr_band_range();
              pair_range(start, end)
            }}
            <i>"MHz"</i>
          </span>
          <span class="md-chm-band-role">{move || t("knowledge.chm-band-pmr-role")}</span>
        </div>
        <span class="md-chm-band-tag">{move || band_pmr_tag_text()}</span>
      </div>
      <div class="md-chm-band-row" data-tone="gold">
        <span class="md-chm-band-dot" aria-hidden="true"></span>
        <div class="md-chm-band-body">
          <span class="md-chm-band-range md-mono">
            {move || {
              let (start, end) = ham_band_range();
              pair_range(start, end)
            }}
            <i>"MHz"</i>
          </span>
          <span class="md-chm-band-role">
            {move || t("knowledge.chm-band-ham-role")}
            <i>{move || band_ham_meta_text()}</i>
          </span>
        </div>
        <span class="md-chm-band-tag">{move || t("knowledge.lor-band-license-licensed")}</span>
      </div>
      <p class="md-chm-band-note">{move || t("knowledge.chm-band-note")}</p>
    </div>
  }
}
