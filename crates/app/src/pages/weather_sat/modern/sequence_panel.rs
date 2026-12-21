//! 过境序列面板：5 张步骤卡（①–⑤，准备 / 守听 / 录制三相位）+ 阶段口径。

use ham_web_core::weather_sat::APT_GUIDE;
use leptos::prelude::*;

use super::sequence_meta_text;
use super::step_card::StepCard;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SequencePanel() -> impl IntoView {
  let steps = (0..APT_GUIDE.len())
    .map(|index| view! { <StepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ws-sequence"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ws-sequence-panel")
      meta=TextValue::from(Signal::derive(sequence_meta_text))
    >
      // 自绘序号会去掉原生列表标记，显式保留 WebKit 的列表语义。
      <ol class="md-ws-steps" role="list">{steps}</ol>
    </ModernPanel>
  }
}
