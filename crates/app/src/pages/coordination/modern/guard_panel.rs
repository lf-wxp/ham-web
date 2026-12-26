//! 05 要点与边界面板：前 4 条操作提醒 + 金边「边界 / SCOPE」块（最后一条）+ 脚注。
//!
//! 要点来自 `COORDINATION_TIPS`；操作条数与边界条数由 `tip_split()` 派生，边界块取
//! 最后一条（免责声明）。文字不变，只是把边界从编号列表里分出来单独呈现。

use ham_web_core::coordination::{COORDINATION_TIPS, tip_split};
use leptos::prelude::*;

use super::{boundary_nth_text, guard_foot_text, guard_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::knowledge_parts::ModernNumberedTips;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

/// 要点与边界面板标题 id（`aria-labelledby` 指向它）。
pub(super) const GUARD_TITLE_ID: &str = "md-co-guard-title";

/// 面板滚动锚点与测试定位 id。
pub(super) const GUARD_ID: &str = "md-co-guard";

#[component]
pub(super) fn GuardPanel() -> impl IntoView {
  let (ops, boundary) = tip_split();
  let tips = &COORDINATION_TIPS[..ops];
  let boundary_index = COORDINATION_TIPS.len().saturating_sub(1);
  let boundary_block = COORDINATION_TIPS
    .get(boundary_index)
    .copied()
    .filter(|_| boundary > 0)
    .map(|text| {
      view! {
        <div class="md-co-boundary">
          <div class="md-co-boundary-key">
            <span class="md-mono">{move || t("knowledge.co-boundary-label")}</span>
            <span>{move || boundary_nth_text(boundary_index + 1)}</span>
          </div>
          <p>{translated(text)}</p>
        </div>
      }
    });

  view! {
    <ModernPanel
      class="md-co-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=GUARD_TITLE_ID
      id=GUARD_ID
      aria_labelledby=GUARD_TITLE_ID
      title=Signal::derive(|| format!("05 {}", t("knowledge.co-guard-panel")))
      meta=TextValue::from(Signal::derive(guard_meta_text))
    >
      <ModernNumberedTips
        class="md-co-tips"
        row_class="md-co-tip"
        number_class="md-co-tip-no md-mono"
        tips=tips
      />
      {boundary_block}
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || guard_foot_text()}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
