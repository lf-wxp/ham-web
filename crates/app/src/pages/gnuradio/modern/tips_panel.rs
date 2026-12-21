//! 上手链面板：一条竖向轨道串起 4 站（阶段名 + 英文小标 + 要点）。
//!
//! 阶段名（装第一张图 / 换模式 / 稳采样 / 接硬件）只从动作里摘出，不是完成状态；
//! 四站没有 checkbox、没有进度存档，脚注写明只表示上手顺序。

use ham_web_core::gnuradio::{GNU_RADIO_TIPS, GNU_TIP_META};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::tips_meta_text;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let tips = GNU_RADIO_TIPS
    .iter()
    .enumerate()
    .map(|(index, &tip)| {
      let meta = &GNU_TIP_META[index];
      let stage = meta.stage;
      let no = format_ordinal(index);
      view! {
        <li class="md-gnu-tip" data-tone=meta.tone.as_str()>
          <span class="md-gnu-tip-no md-mono" aria-hidden="true">{no}</span>
          <div class="md-gnu-tip-id">
            <h3 class="md-gnu-tip-stage">{move || kt_tracked(stage)}</h3>
            <span class="md-gnu-tip-en md-mono">{meta.en}</span>
          </div>
          <p class="md-gnu-tip-text">{move || kt_tracked(tip)}</p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gnu-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.gnu-tips-panel")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <ol class="md-gnu-tips">{tips}</ol>
      <ModernPanelFoot class="md-gnu-panel-foot">
        {move || t("knowledge.gnu-tips-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
