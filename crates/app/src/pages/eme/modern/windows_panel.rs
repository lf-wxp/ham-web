//! 03 可用窗口 / WINDOWS：本台块（橙轨）+ 共同块（蓝轨）+ 24 h 窗口条与截断注记。
//!
//! 本台窗口始终显示；共同块只在填了对方网格时出现：对方网格非法显示原文句，
//! 没填则不画共同块（与旧版 `Mutual` 三个分支一致）。无窗口时显示「24 小时内没有。」；
//! 面板尾保留 `radio.eme-note` 的仰角与多普勒口径。

use ham_web_core::eme_plan::Mutual;
use leptos::prelude::*;

use super::super::PlannerState;
use super::window_block::window_block;
use super::windows_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WindowsPanel(state: PlannerState) -> impl IntoView {
  let plan = state.plan;
  let meta = Signal::derive(move || {
    windows_meta_text(plan.with(|opt| opt.as_ref().map_or(0, |p| p.mine.len())))
  });

  view! {
    <ModernPanel
      class="md-eme-windows"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-windows-title"
      aria_labelledby="md-eme-windows-title"
      title=TextValue::i18n("knowledge.eme-windows-title")
      meta=TextValue::from(meta)
    >
      {move || match plan.read().as_ref() {
        None => {
          view! { <p class="md-eme-empty">{state.empty_reason()}</p> }.into_any()
        }
        Some(p) => {
          let mutual_block = match &p.mutual {
            Mutual::NotRequested => None,
            Mutual::InvalidGrid => Some(
              view! {
                <div class="md-eme-window-note" role="note" data-slot="eme-invalid-dx">
                  <p>{move || t("radio.eme-invalid-dx")}</p>
                </div>
              }
              .into_any(),
            ),
            Mutual::Windows(list) => Some(window_block(list, p.now, true).into_any()),
          };
          view! {
            {window_block(&p.mine, p.now, false)}
            {mutual_block}
            <ModernPanelFoot class="md-eme-panel-foot">
              {move || t("knowledge.eme-windows-foot")}
            </ModernPanelFoot>
            <p class="md-eme-note">{move || t("radio.eme-note")}</p>
          }
          .into_any()
        }
      }}
    </ModernPanel>
  }
}
