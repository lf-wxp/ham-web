//! 02 LoTW 六拍链路面板：6 张步骤卡（桌面 3×2 / 平板 2×3 / 窄屏 1×6）+ 两条边界标签 + 脚注。
//!
//! 面板走 `ModernPanel` 默认正文（卡片自带描边与圆角）；两条标签复述原文里的边界
//! 「本机签名 · 私钥不出本机」与「已上传 ≠ 已确认」，脚注只留阅读提示。

use ham_web_core::eqsl::LOTW_STEP_META;
use leptos::prelude::*;

use super::labels::steps_meta_text;
use super::step_card::EqslStepCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn EqslStepsPanel() -> impl IntoView {
  let cards = (0..LOTW_STEP_META.len())
    .map(|index| view! { <EqslStepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-eqsl-steps-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-eqsl-steps-title"
      aria_labelledby="md-eqsl-steps-title"
      id="md-eqsl-steps"
      title=TextValue::i18n("knowledge.eqsl-steps-title")
      meta=TextValue::from(Signal::derive(steps_meta_text))
    >
      <div class="md-eqsl-steps">{cards}</div>
      <div class="md-eqsl-chain-key">
        <Badge tone=BadgeTone::Green>{move || t("knowledge.eqsl-chip-local")}</Badge>
        <Badge tone=BadgeTone::Accent>{move || t("knowledge.eqsl-chip-uploaded")}</Badge>
      </div>
      <ModernPanelFoot>{move || t("knowledge.eqsl-steps-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
