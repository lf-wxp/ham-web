//! 01 电离层剖面：四层按高度自上而下 F2 → D（层码 + 高度 / 层名 + 昼夜 / 作用旗标 +
//! 说明 + 派生键）。
//!
//! 层名、高度与说明取自 `LAYERS`；层码、昼夜 / 作用旗标、派生键与层色取自 `LAYER_META`，
//! 展示顺序取自 `LAYER_ORDER_TOP_DOWN`。

use ham_web_core::propagation::{LAYER_META, LAYER_ORDER_TOP_DOWN, LAYERS};
use leptos::prelude::*;

use super::{layers_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn LayersPanel() -> impl IntoView {
  let rows = LAYER_ORDER_TOP_DOWN
    .iter()
    .map(|&index| {
      let (name, range, desc) = LAYERS[index];
      let meta = LAYER_META[index];
      let flag = meta
        .state
        .label()
        .map(|label| view! { <span class="md-pr-layer-flag">{translated(label)}</span> });
      view! {
        <li
          class="md-pr-layer"
          data-layer=meta.key.to_ascii_lowercase()
          data-tone=meta.tone.as_str()
        >
          <div class="md-pr-layer-key">
            <span class="md-pr-layer-code md-mono">{meta.key}</span>
            <span class="md-pr-layer-alt md-mono">{translated(range)}</span>
          </div>
          <div class="md-pr-layer-main">
            <div class="md-pr-layer-head">
              <h3>{translated(name)}</h3>
              <span class="md-pr-layer-en md-mono">{meta.en}</span>
              {flag}
              <span class="md-pr-layer-role">{translated(meta.role)}</span>
            </div>
            <p>{translated(desc)}</p>
            <div class="md-pr-layer-keys">
              <span>{translated(meta.note)}</span>
            </div>
          </div>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pr-layers"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pr-layers-title"
      aria_labelledby="md-pr-layers-title"
      title=TextValue::i18n("knowledge.prp-layers-title")
      meta=TextValue::from(Signal::derive(layers_meta_text))
    >
      <ol class="md-pr-layer-list">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.prp-layers-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
