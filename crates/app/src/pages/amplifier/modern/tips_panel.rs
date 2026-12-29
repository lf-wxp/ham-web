//! 02 使用要点：四道边界条 + 4 张边界卡。
//!
//! 四条顺序照 core（模式 → 驻波 → 推动 → 散热），不改写成其它顺序；边界条把每条的一行
//! 摘词提到前面，完整整句仍在卡底。面板口径只有可读计数；卡片不含型号、功率档或价格。

use ham_web_core::amplifier::PA_TIP_META;
use leptos::prelude::*;

use super::labels::{rail_key, tips_meta_text};
use super::tip_card::AmpTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AmpTipsPanel() -> impl IntoView {
  let rails = PA_TIP_META
    .iter()
    .map(|meta| {
      let no = meta.no;
      let tone = meta.tone;
      let rail = rail_key(meta.rail);
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{no}</b>
          {move || t(rail)}
        </span>
      }
    })
    .collect_view();
  let cards = (0..PA_TIP_META.len())
    .map(|index| view! { <AmpTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-amp-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amp-tips-title"
      aria_labelledby="md-amp-tips-title"
      id="md-amp-tips"
      title=TextValue::i18n("knowledge.amp-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-amp-intro-p">{move || t("knowledge.amp-tips-intro")}</p>
      <div
        class="md-amp-guardrail"
        role="list"
        aria-label=move || t("knowledge.amp-guardrail-aria")
      >
        {rails}
      </div>
      <div class="md-amp-tips">{cards}</div>
    </ModernPanel>
  }
}
