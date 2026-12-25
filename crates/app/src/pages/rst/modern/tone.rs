//! T · 音调（9 级，仅 CW）：9 行竖梯 —— 代码 + 9 点 + 含义。
//!
//! 不提供试听：现有能力只有 S 档试听，T 的 9 级只用文字与点阵表达。

use ham_web_core::rst::TONE;
use leptos::prelude::*;

use super::{T_ID, T_TITLE_ID, tone_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{
  ModernPanel, ModernPanelFoot, ModernStepMeter, PanelFootStyle, PanelTitleTag, StepShape,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RstTone() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(tone_meta_text));
  let total = TONE.len() as u8;

  view! {
    <ModernPanel
      id=T_ID
      tabindex="-1"
      aria_labelledby=T_TITLE_ID
      title_id=T_TITLE_ID
      class="md-rst-channel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rst-t-panel")
      meta=meta
    >
      <div class="md-rst-rows">
        {TONE
          .iter()
          .enumerate()
          .map(|(index, &(code, meaning))| {
            let level = (index + 1) as u8;
            view! {
              <div class="md-rst-row md-rst-row--t">
                <span class="md-rst-code md-mono">{move || kt_tracked(code)}</span>
                <ModernStepMeter
                  shape=StepShape::Dot
                  filled=Signal::stored(level)
                  total=Signal::stored(total)
                />
                <span class="md-rst-meaning">{move || kt_tracked(meaning)}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("knowledge.rst-t-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
