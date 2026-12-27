//! 01 方向图台面板：`RadioGroup` 管 11 型互斥切换 → 左轨道 240px + 中间 360px 极坐标图 +
//! 右侧当前读数 → 图下读图说明 → 面板脚注。
//!
//! 选中型式与架高只在本组件内的两个信号里：切换只换曲线与读数，不写 URL、不落盘。

use ham_web_core::antenna_pattern::PatternKind;
use leptos::prelude::*;

use super::labels::{pattern_by_key, pattern_key, scope_meta_text};
use super::pattern_rail::AmtPatternRail;
use super::pattern_read::AmtPatternRead;
use super::pattern_stage::AmtPatternStage;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::{RadioGroup, TextValue};

#[component]
pub(super) fn AmtScopePanel() -> impl IntoView {
  let selected = RwSignal::new(PatternKind::DipoleE);
  let height_wl = RwSignal::new(0.5_f64);
  let value = Signal::derive(move || pattern_key(selected.get()).to_owned());
  let on_change = Callback::new(move |key: String| {
    if let Some(kind) = pattern_by_key(&key) {
      selected.set(kind);
    }
  });

  view! {
    <ModernPanel
      class="md-amt-scope-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amt-scope-title"
      aria_labelledby="md-amt-scope-title"
      id="md-amt-scope"
      title=TextValue::i18n("knowledge.amt-scope-title")
      meta=TextValue::from(Signal::derive(scope_meta_text))
    >
      <div class="md-amt-bench">
        <RadioGroup
          value=value
          on_change=on_change
          aria_label=Signal::derive(move || t("knowledge.amt-scope-aria"))
          class="md-amt-rail"
        >
          <AmtPatternRail />
        </RadioGroup>
        <AmtPatternStage selected=selected height_wl=height_wl />
        <AmtPatternRead selected=selected height_wl=height_wl />
      </div>
      <div class="md-amt-scope-note">
        <span class="md-amt-scope-note-head md-mono">
          {move || t("knowledge.amt-notes-head")}
        </span>
        <p>{move || t("radio.polar-plots-show-the")}</p>
      </div>
      <ModernPanelFoot>{move || t("knowledge.amt-scope-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
