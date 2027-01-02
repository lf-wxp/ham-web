//! 03 中继台数据库查询 / LOOKUP DESK：流程条 → 查询条 → CHIRP 子面板 → 结果区 →
//! 无线电地平线子块 → 两条脚注。
//!
//! 整页只有这一块会发请求与写文件；状态与动作在共享 `lookup.rs`，这里只做现代风排版。
//! 查询条 / 筛选 / CHIRP 子面板的条件出现时机沿用旧页：有结果后才出现筛选与 CHIRP。

use leptos::prelude::*;

use super::labels::{desk_meta_text, desk_note_text};
use super::lookup_chirp::RptLookupChirp;
use super::lookup_horizon::RptLookupHorizon;
use super::lookup_query::RptLookupQuery;
use super::lookup_results::RptLookupResults;
use super::lookup_steps::RptLookupSteps;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::pages::repeater::lookup::RepeaterLookupState;
use crate::ui::TextValue;

#[component]
pub(super) fn RptLookupPanel() -> impl IntoView {
  let state = RepeaterLookupState::new();
  // 筛选词的重算挂防抖副本（≤500 行也要按一次筛选算一次），输入框仍绑实时 `state.filter`；
  // 计数、流程条、结果区与导出共用这一份，保证「屏幕上这批 = 导出的这批」。
  let query = crate::debounced::use_debounced(state.filter, crate::debounced::SEARCH_DEBOUNCE);

  view! {
    <ModernPanel
      id="rpt-desk"
      class="md-rpt-desk"
      title_tag=PanelTitleTag::H2
      title_id="rpt-desk-title"
      aria_labelledby="rpt-desk-title"
      title=TextValue::i18n("knowledge.rpt-desk-title")
      meta=TextValue::from(Signal::derive(move || desk_meta_text(state, &query.get())))
    >
      <p class="md-rpt-intro">{move || t("knowledge.rpt-desk-intro")}</p>
      <RptLookupSteps state=state query=query />
      <RptLookupQuery state=state query=query />
      {move || {
        state
          .payload
          .with(Option::is_some)
          .then(|| view! { <RptLookupChirp state=state query=query /> })
      }}
      <RptLookupResults state=state query=query />
      <RptLookupHorizon selected=state.horizon_target />
      <ModernPanelFoot>
        <span>{move || t("radio.data-from-the-public")}</span>
        <span>{move || desk_note_text()}</span>
      </ModernPanelFoot>
    </ModernPanel>
  }
}
