//! 操作纪律面板：4 条操作要点（硬件 / 接入 / 传播 / 频率）+ 脚注。
//!
//! 容器是 `ol`（`role="list"` 保留 WebKit 列表语义），每行序号 `aria-hidden`；
//! 第 4 条（频率）以金色强调，但含义同时由「频率」「勿占话音频率」文字承担。

use ham_web_core::packet::{PACKET_TIP_META, PACKET_TIPS};
use leptos::prelude::*;

use super::tips_meta_text;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::knowledge_parts::ModernTipFields;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag, TipsPanelClasses};
use crate::ui::TextValue;

#[component]
pub(super) fn DisciplinePanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-pkt-tips-panel",
    list: "md-pkt-tips",
    row: "md-pkt-tip",
    number: "md-pkt-tip-no md-mono",
    tag: "md-pkt-tip-domain",
    text: "md-pkt-tip-text",
  };
  let rows = PACKET_TIPS
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      let meta = PACKET_TIP_META[index];
      let tone = meta.tone.map_or("", |tone| tone.as_str());
      view! {
        <li class=classes.row data-domain=meta.id data-tone=tone>
          <ModernTipFields
            classes=classes
            index=index
            text=text
            tag=meta.domain
            label_text=kt_tracked
            en=meta.en
            keyword=("md-pkt-tip-key md-mono", meta.key)
          />
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class=classes.panel
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.pkt-tips-panel")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <ol class=classes.list role="list">{rows}</ol>
      <ModernPanelFoot>
        {move || t("knowledge.pkt-tips-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
