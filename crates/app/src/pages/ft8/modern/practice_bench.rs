//! QSO 序列台：FT8 标准通联练习（说明 / 角色 / 场景 / 记录 / 回合 / 三态反馈）。
//!
//! 剧本、判分与成绩全在 `ham_web_core::ft8_practice`（单测里每条报文都与 `ham-web-ft8`
//! 的打包逻辑对拍）；这里只负责渲染、选择与输入。台站信息读日志台站，缺失回退示例值。

use leptos::prelude::*;

use super::bench_meta_text;
use super::bench_scenario::BenchScenario;
use super::panel_foot::PanelFoot;
use super::practice_controls::PracticeControls;
use super::practice_feedback::PracticeFeedback;
use super::practice_log::PracticeLog;
use super::practice_turn::PracticeTurn;
use crate::components::ft8_practice::use_practice;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PracticeBench() -> impl IntoView {
  let practice = use_practice();
  let session = practice.session;
  let finished = Signal::from(practice.finished);

  view! {
    <div data-testid="ft8-practice">
      <ModernPanel
        class="md-ft8-bench"
        title_tag=PanelTitleTag::H2
        flush=true
        title=TextValue::i18n("knowledge.ft8-bench-panel")
        meta=TextValue::from(Signal::derive(bench_meta_text))
      >
        <p class="md-ft8-bench-intro">{move || t("radio.practice-intro")}</p>
        <PracticeControls role=practice.role restart=practice.restart />
        <BenchScenario session=session />
        <div class="md-ft8-bench-split">
          <PracticeLog session=session />
          <PracticeTurn session=session finished=finished input=practice.input send=practice.send />
          <PracticeFeedback session=session feedback=practice.feedback finished=finished />
        </div>
        <PanelFoot>{move || t("knowledge.ft8-practice-foot")}</PanelFoot>
      </ModernPanel>
    </div>
  }
}
