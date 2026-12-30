//! 02 线性转发器 · 边带倒置：镜像条 + 2 张模式卡（V/u、U/v）+ 3 张规则卡
//! （边带倒置 / 频率倒置 / 透明管道）。
//!
//! 五条顺序照 `INVERT_RULES` / `SAT_INVERT_META`；前两条是模式，后三条是同一条铁律的三个面。

use ham_web_core::sat_operation::{INVERT_RULES, SAT_INVERT_META};
use leptos::prelude::*;

use super::labels::{invert_meta_text, invert_title_text};
use super::mirror_figure::SoMirrorFigure;
use super::mode_card::SoModeCard;
use super::rule_card::SoRuleCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SoInvertPanel() -> impl IntoView {
  let modes = (0..INVERT_RULES.len())
    .filter(|&index| SAT_INVERT_META[index].group == "mode")
    .map(|index| view! { <SoModeCard index=index /> })
    .collect_view();
  let rules = (0..INVERT_RULES.len())
    .filter(|&index| SAT_INVERT_META[index].group == "rule")
    .map(|index| view! { <SoRuleCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-so-invert-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-so-invert-title"
      aria_labelledby="md-so-invert-title"
      id="md-so-invert"
      title=TextValue::from(Signal::derive(invert_title_text))
      meta=TextValue::from(Signal::derive(invert_meta_text))
    >
      <p class="md-so-lead">{move || t("knowledge.so-invert-intro")}</p>
      <SoMirrorFigure />
      <div class="md-so-mode-grid">{modes}</div>
      <div class="md-so-rule-grid">{rules}</div>
    </ModernPanel>
  }
}
