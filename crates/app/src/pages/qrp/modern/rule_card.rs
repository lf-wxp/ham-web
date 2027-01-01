//! 一张上台要点卡：第 1 条总则（`lead`，通栏放大）与 02–04 三张平行卡共用同一结构。
//!
//! 总则卡是四条里唯一被放大的（24px 编号 + 15px 正文）；短标签经词条映射，正文经
//! `kt_tracked` 走知识库词典。窄屏下 02–04 由 CSS 收成一条连续清单，英文小标隐藏。

use ham_web_core::qrp::{QRP_TIP_META, QRP_TIPS};
use leptos::prelude::*;

use super::labels::tip_tag_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn QrpRuleCard(
  index: usize,
  /// 是否为第 1 条总则（通栏、wash 底 + 2px 行动色左线）。
  #[prop(optional)]
  lead: bool,
) -> impl IntoView {
  let meta = QRP_TIP_META[index];
  let body = QRP_TIPS[index];
  let key = meta.key;
  let no = meta.no;
  let tag = meta.tag;
  let en = meta.en;
  let class = if lead {
    "md-qrp-rule-lead"
  } else {
    "md-qrp-rule"
  };

  view! {
    <article class=class data-key=key>
      <div class="md-qrp-rule-top">
        <span class="md-qrp-rule-no md-mono">{no}</span>
        <span class="md-qrp-rule-tag">{move || tip_tag_text(tag)}</span>
        <span class="md-qrp-rule-en md-mono">{en}</span>
      </div>
      <p>{move || kt_tracked(body)}</p>
    </article>
  }
}
