//! 文件剖面面板：4 张概念卡 + 一份 Cabrillo 样例纸面（16 行头信息 / 11 列 QSO 行 /
//! END-OF-LOG）+ 记分带。
//!
//! 面板口径 `4 条概念 · 16 行头信息 · 11 列 QSO 行` 由数组长度派生；概念卡是按钮，
//! 点击跳到对应区段（Cabrillo → 本面板、头信息 / QSO 行 / 记分各自锚点），
//! 跳转高亮与焦点移交由页面壳的 `on_jump` 统一处理。

use ham_web_core::cabrillo::CABRILLO_CONCEPTS;
use leptos::prelude::*;

use super::ANATOMY_ID;
use super::concept_card::CbConceptCard;
use super::jump::SectionJumps;
use super::labels::{anatomy_meta_text, concepts_aria_text};
use super::score_band::CbScoreBand;
use super::sheet::CbSheet;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CbAnatomyPanel(jumps: SectionJumps) -> impl IntoView {
  jumps.retry_on_mount();
  let concepts = CABRILLO_CONCEPTS
    .iter()
    .enumerate()
    .map(|(index, _)| {
      view! {
        <div role="listitem">
          <CbConceptCard index=index on_jump=jumps.request />
        </div>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      id=ANATOMY_ID
      tabindex="-1"
      aria_labelledby="cb-anatomy-title"
      title_id="cb-anatomy-title"
      class="md-cb-anatomy"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.cb-anatomy-title")
      meta=TextValue::from(Signal::derive(anatomy_meta_text))
    >
      <div class="md-cb-anatomy-body">
        <div class="md-cb-concepts" role="list" aria-label=concepts_aria_text>
          {concepts}
        </div>
        <CbSheet />
        <CbScoreBand />
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.cb-anatomy-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
