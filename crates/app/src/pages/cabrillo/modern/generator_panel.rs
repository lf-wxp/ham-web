//! 生成器面板：标题行 + 左表单 / 右输出屏两栏 + 面板脚注。
//!
//! 桌面 `minmax(320px, 400px) + 1fr`；`<1024` 上下叠（表单在上、输出在下）。
//! 面板脚注保留本地通用说明（读取本机通联日志 / 不上传 / 纯文本），设计板脚注里的
//! 实现契约措辞不进产品页。

use leptos::prelude::*;

use super::GENERATE_ID;
use super::form::CbForm;
use super::generator::Generator;
use super::output_panel::CbOutputPanel;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CbGeneratorPanel() -> impl IntoView {
  let state = Generator::new();
  view! {
    <ModernPanel
      id=GENERATE_ID
      tabindex="-1"
      aria_labelledby="cb-generate-title"
      title_id="cb-generate-title"
      class="md-cb-gen"
      flush=true
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.cb-gen-title")
      meta=TextValue::i18n("knowledge.cb-gen-meta")
    >
      <div class="md-cb-gen-body">
        <CbForm state=state />
        <CbOutputPanel contest_id=state.contest_id generated=state.generated />
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.cb-gen-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
