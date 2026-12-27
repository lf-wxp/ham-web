//! 02 识别台：题面 + 四选一 + 计数与下一题 + 题源，右侧是抽题与判分口径和三态。
//!
//! 页内唯一可交互模块：题干、正确项与三个干扰项都来自同一张 `COMPONENTS` 表，没有
//! 第二套题库；计数只在本次浏览内存里累计。渲染由共享 `ModernDrillOption` 与
//! `ChoiceDrill` 状态机承担，本组件只排版。

use leptos::prelude::*;

use super::quiz_card::ElQuizCard;
use super::quiz_side::ElQuizSide;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ElQuizPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-el-quiz-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-el-quiz-title"
      aria_labelledby="md-el-quiz-title"
      id="md-el-quiz"
      title=TextValue::i18n("knowledge.el-quiz-title")
      meta=TextValue::i18n("knowledge.el-quiz-meta")
    >
      <div class="md-el-quiz-grid">
        <ElQuizCard />
        <ElQuizSide />
      </div>
    </ModernPanel>
  }
}
