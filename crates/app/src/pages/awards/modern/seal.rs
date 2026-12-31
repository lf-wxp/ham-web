//! 钢印 SVG：双环 + 刻度 + 环文（机构英文名 · ISSUER）+ 中心奖状缩写。
//!
//! 只作证书母题（`aria-hidden`），不替代机构字段；机构原文仍写在卡顶与登记卡里。
//! 环文与刻度随容器等比缩放，保持固定方形尺寸（卡片 54px / 样本 72px，按断点收档）。

use ham_web_core::awards::issuer_meta;
use leptos::prelude::*;

#[component]
pub(super) fn AwardSeal(
  /// 两位编号（生成唯一 `defs` id 用）。
  no: &'static str,
  /// 奖状简称（中心文字）。
  abbr: &'static str,
  /// 颁发机构原文（查钢印环文的英文名与色相）。
  issuer: &'static str,
  /// `defs` id 后缀：卡片为空串，样本用 `-specimen`，避免同页重复 id。
  #[prop(default = "")]
  suffix: &'static str,
) -> impl IntoView {
  let (en, _, _) = issuer_meta(issuer);
  let path_id = format!("md-aw-seal-{no}{suffix}");
  let href = format!("#{path_id}");
  let ring = format!("{en} · ISSUER · {en} · ISSUER · ");
  view! {
    <svg class="md-aw-seal" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <defs>
        <path id=path_id d="M36 7a29 29 0 1 1 0 58 29 29 0 1 1 0-58" />
      </defs>
      <circle class="md-aw-seal-ring" cx="36" cy="36" r="34" />
      <circle class="md-aw-seal-ring2" cx="36" cy="36" r="26" />
      <path
        class="md-aw-seal-ticks"
        d="M36 1.5v4M36 66.5v4M1.5 36h4M66.5 36h4M11.6 11.6l2.9 2.9M57.5 57.5l2.9 2.9M60.4 11.6l-2.9 2.9M14.5 57.5l-2.9 2.9"
      />
      <text class="md-aw-seal-ringtext">
        <textPath href=href>{ring}</textPath>
      </text>
      <text class="md-aw-seal-mark" x="36" y="39" text-anchor="middle">
        {abbr}
      </text>
      <text class="md-aw-seal-sub" x="36" y="52" text-anchor="middle">
        "ISSUER"
      </text>
    </svg>
  }
}
