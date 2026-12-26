//! 03 使用要点面板：左侧功率下限刻度 + 右侧四行台账。
//!
//! 面板口径 = 可读计数 + 分组（`4 条 · 功率 / 时间 / 核验 / 边界`）；四条正文逐字，
//! 第 4 行是使用边界，单独用浅金底标出。

use ham_web_core::wspr::{WP_NOTE_META, WSPR_NOTES};
use leptos::prelude::*;

use super::notes_meta_text;
use super::power_floor::WpPowerFloor;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::knowledge_parts::{KeyedTipClasses, ModernKeyedTip};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WpOpsPanel() -> impl IntoView {
  let classes = KeyedTipClasses {
    row: "md-wp-note",
    number: "md-wp-note-no md-mono",
    main: "md-wp-note-main",
    top: "md-wp-note-top",
    tag: "md-wp-note-tag",
    key: "md-wp-note-key md-mono",
  };
  let rows = WSPR_NOTES
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      let meta = &WP_NOTE_META[index];
      let boundary = meta
        .boundary
        .then(|| view! { <span class="md-wp-note-flag md-mono">"BOUNDARY"</span> }.into_any());
      view! {
        <ModernKeyedTip
          classes=classes
          no=meta.no
          tone=meta.tone.as_str()
          text=text
          tag=meta.tag
          read=meta.key
          label_text=kt_tracked
          boundary=boundary
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wp-ops"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-wp-ops-title"
      aria_labelledby="md-wp-ops-title"
      title=TextValue::i18n("knowledge.wspr-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-wp-op-body">
        <WpPowerFloor />
        <ol class="md-wp-notes">{rows}</ol>
      </div>
      <ModernPanelFoot>
        {move || t("knowledge.wspr-ops-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
