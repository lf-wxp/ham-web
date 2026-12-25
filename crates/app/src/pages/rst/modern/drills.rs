//! 判读练习：一块面板装两台仪器（听信号判断 S 值 + RST 测验），中缝 1px 竖线。
//!
//! 两台仪器互不影响：各自的计数只在内存、各自「下一题」重抽，刷新清零；
//! 面板底部的口径注说明两者都不写 URL / 存储。

use leptos::prelude::*;

use super::drills_meta_text;
use super::listen::RstListen;
use super::quiz::RstQuiz;
use super::{DRILLS_ID, DRILLS_TITLE_ID};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RstDrills() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(drills_meta_text));

  view! {
    <ModernPanel
      id=DRILLS_ID
      tabindex="-1"
      aria_labelledby=DRILLS_TITLE_ID
      title_id=DRILLS_TITLE_ID
      class="md-rst-drills"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rst-drills-panel")
      meta=meta
    >
      <div class="md-rst-drills-body">
        <RstListen />
        <RstQuiz />
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.rst-drills-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
