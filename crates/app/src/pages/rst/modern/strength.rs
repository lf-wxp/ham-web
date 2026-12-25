//! S · 信号强度（9 级，可试听）：9 行竖梯 —— 试听键 + 代码 + 9 柱 + 含义。
//!
//! 试听是 700 Hz / 0.7 s 纯音，音量按 `ham_web_core::rst::level_of` 从 S1≈5% 递增到 S9≈85%；
//! 不新增播放态 / 波形 / 频谱。

use ham_web_core::rst::SIGNAL_STRENGTH;
use leptos::prelude::*;

use super::super::audio::SignalPlayer;
use super::{S_ID, S_TITLE_ID, strength_foot_text, strength_meta_text};
use crate::data::kt_tracked;
use crate::i18n::tf;
use crate::kit_modern::{
  MIcon, ModernIcon, ModernPanel, ModernPanelFoot, ModernStepMeter, PanelFootStyle, PanelTitleTag,
  StepShape,
};
use crate::ui::{Button, Size, TextValue, Variant};

#[component]
pub(super) fn RstStrength() -> impl IntoView {
  let player = SignalPlayer::new();
  let meta = TextValue::from(Signal::derive(strength_meta_text));
  let total = SIGNAL_STRENGTH.len() as u8;
  let foot = Signal::derive(strength_foot_text);

  view! {
    <ModernPanel
      id=S_ID
      tabindex="-1"
      aria_labelledby=S_TITLE_ID
      title_id=S_TITLE_ID
      class="md-rst-channel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rst-s-panel")
      meta=meta
    >
      <div class="md-rst-rows">
        {SIGNAL_STRENGTH
          .iter()
          .enumerate()
          .map(|(index, &(code, meaning))| {
            let level = (index + 1) as u8;
            let aria = TextValue::from(Signal::derive(move || {
              tf("common.preview", &[code])
            }));
            view! {
              <div class="md-rst-row">
                <Button
                  variant=Variant::Ghost
                  size=Size::IconXs
                  class="md-rst-play"
                  aria_label=aria
                  on_click=Callback::new(move |()| player.preview(index))
                >
                  <ModernIcon kind=MIcon::Play class="md-rst-play-icon" />
                </Button>
                <span class="md-rst-code md-mono">{move || kt_tracked(code)}</span>
                <ModernStepMeter
                  shape=StepShape::Bar
                  filled=Signal::stored(level)
                  total=Signal::stored(total)
                />
                <span class="md-rst-meaning">{move || kt_tracked(meaning)}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || foot.get()}</ModernPanelFoot>
    </ModernPanel>
  }
}
