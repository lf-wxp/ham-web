//! 页头证书样本：取自第 01 张 DXCC，金色顶边 + 双线内框 + 72px 钢印 + 两枚摘词。
//!
//! 整体是 `role="img"` 的示意样本（内部文字只服务读图），不写呼号、日期、成绩或
//! 证书编号；全称、机构与基本规则逐字取自 `AWARDS[0]`，经 `kt_tracked` 挂知识库词典。

use ham_web_core::awards::{AWARDS, award_count, award_meta};
use leptos::prelude::*;

use super::labels::{note_text, pad2, unit_text, value_text};
use super::seal::AwardSeal;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn AwSpecimen() -> impl IntoView {
  let (abbr, full, issuer, rule) = AWARDS[0];
  let meta = award_meta(0);
  let no = meta.no;
  let total = pad2(award_count());
  view! {
    <div
      class="md-aw-specimen"
      data-tone=meta.tone
      role="img"
      aria-label=move || {
        tf(
          "knowledge.aw-specimen-aria",
          &[abbr, &kt_tracked(issuer), &kt_tracked(rule)],
        )
      }
    >
      <div class="md-aw-specimen-head">
        <span class="md-mono">{move || t("knowledge.aw-specimen-head")}</span>
        <span class="md-mono">
          {move || tf("knowledge.aw-card-no", &[no, &total])}
        </span>
      </div>
      <div class="md-aw-specimen-main">
        <div class="md-aw-specimen-abbr md-mono">{abbr}</div>
        <span class="md-aw-specimen-seal">
          <AwardSeal no=no abbr=abbr issuer=issuer suffix="-specimen" />
        </span>
      </div>
      <p class="md-aw-specimen-name">{move || kt_tracked(full)}</p>
      <p class="md-aw-specimen-rule">{move || kt_tracked(rule)}</p>
      <div class="md-aw-specimen-chips">
        <span>
          {move || tf("knowledge.aw-specimen-chip", &[&value_text(meta), &unit_text(meta)])}
        </span>
        <span>{move || note_text(meta)}</span>
      </div>
      <div class="md-aw-specimen-foot">
        <span class="md-mono">
          {move || tf("knowledge.aw-issuer-line", &[&kt_tracked(issuer)])}
        </span>
        <span class="md-mono">{move || t("knowledge.aw-specimen-schematic")}</span>
      </div>
    </div>
  }
}
