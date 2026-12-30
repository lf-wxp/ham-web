//! 03 QSL 卡片：虚线卡边 + 右上角邮票形的内凹卡面，四格 2 × 2（A 双方呼号 /
//! B 确认内容 / C 双方信息 / D 签名）；`<480` 四格收一列。
//!
//! 四个区块顺序照 `QSL_FIELDS` / `OP_QSL_META`；区块名与说明逐字经 `kt_tracked`
//! 走知识库词典。卡面只写四个区块名与说明，不填示例内容；邮票与分格线是装饰。

use ham_web_core::operating::QSL_FIELDS;
use leptos::prelude::*;

use super::labels::{qsl_block_count_text, qsl_meta_text};
use super::qsl_cell::OpQslCell;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpQslPanel() -> impl IntoView {
  let cells = (0..QSL_FIELDS.len())
    .map(|index| view! { <OpQslCell index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-op-qsl-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-op-qsl-title"
      aria_labelledby="md-op-qsl-title"
      id="md-op-qsl"
      title=TextValue::i18n("knowledge.op-qsl-title")
      meta=TextValue::from(Signal::derive(qsl_meta_text))
    >
      <p class="md-op-lead">{move || t("knowledge.op-qsl-intro")}</p>
      <div class="md-op-qslcard">
        <div class="md-op-qslcard-head">
          <span class="md-op-qslcard-kicker md-mono">
            {move || t("knowledge.op-qsl-kicker")}
          </span>
          <span class="md-op-qslcard-stamp" aria-hidden="true">
            <b class="md-mono">"QSL"</b>
            <i></i>
          </span>
        </div>
        <div class="md-op-qslcard-grid">{cells}</div>
        <div class="md-op-qslcard-foot">
          <span class="md-op-qslcard-rule" aria-hidden="true"></span>
          <span class="md-mono">{move || qsl_block_count_text()}</span>
        </div>
      </div>
    </ModernPanel>
  }
}
