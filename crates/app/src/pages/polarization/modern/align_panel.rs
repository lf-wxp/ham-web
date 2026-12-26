//! 02 极化匹配面板：左侧正交对表仪 + 右侧四行要点 + 脚注。

use ham_web_core::polarization::POLARIZATION_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::align_instrument::PolAlignInstrument;
use super::{TIP_KEY, TIP_TAG, TIP_TONES, align_meta_text};
use crate::i18n::t;
use crate::kit_modern::knowledge_parts::{KeyedTipClasses, ModernKeyedTip};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PolAlignPanel() -> impl IntoView {
  let classes = KeyedTipClasses {
    row: "md-pol-tip",
    number: "md-pol-tip-no md-mono",
    main: "md-pol-tip-main",
    top: "md-pol-tip-top",
    tag: "md-pol-tip-tag",
    key: "md-pol-tip-key md-mono",
  };
  let rows = POLARIZATION_TIPS
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      view! {
        <ModernKeyedTip
          classes=classes
          no=format_ordinal(index)
          tone=TIP_TONES[index]
          text=text
          tag=TIP_TAG[index]
          read=TIP_KEY[index]
          label_text=t
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pol-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pol-align-title"
      aria_labelledby="md-pol-align-title"
      id="md-pol-align"
      title=TextValue::i18n("knowledge.pol-align-title")
      meta=TextValue::from(Signal::derive(align_meta_text))
    >
      <div class="md-pol-tips-body">
        <PolAlignInstrument />
        <ol class="md-pol-tips">{rows}</ol>
      </div>
      <ModernPanelFoot>
        {move || t("knowledge.pol-tips-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
