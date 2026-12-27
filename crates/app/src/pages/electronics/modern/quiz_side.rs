//! 识别台右侧栏：抽题与判分四条口径 + 三态说明（待作答 / 答对 / 答错）。
//!
//! 四条口径与三条状态只描述识别台真实行为，不新增题库或存储；`10 题源` 由
//! `COMPONENTS` 长度派生。窄屏下两卡并排（`<1024` 2 列、`<900` 单列）× 纵排。

use leptos::prelude::*;

use super::labels::{quiz_sources_text, rule_pick_body};
use crate::i18n::t;

/// 口径正文：普通整句，或含元件数占位符、需按 [`COMPONENTS`] 长度选复数的「抽题」整句。
#[derive(Clone, Copy)]
enum RuleBody {
  Text(&'static str),
  PickCount,
}

impl RuleBody {
  fn text(self) -> String {
    match self {
      Self::Text(key) => t(key),
      Self::PickCount => rule_pick_body(),
    }
  }
}

/// 四条口径：编号 / 标题词条 / 正文。`01 抽题` 的正文含元件数占位符（`10 题源` 派生）。
const RULES: [(&str, &str, RuleBody); 4] = [
  ("01", "knowledge.el-rule-pick-title", RuleBody::PickCount),
  (
    "02",
    "knowledge.el-rule-options-title",
    RuleBody::Text("knowledge.el-rule-options-body"),
  ),
  (
    "03",
    "knowledge.el-rule-judge-title",
    RuleBody::Text("knowledge.el-rule-judge-body"),
  ),
  (
    "04",
    "knowledge.el-rule-count-title",
    RuleBody::Text("knowledge.el-rule-count-body"),
  ),
];

/// 三态：编号 / 色相 / 标题词条 / 说明词条（「答对」复用 `exam.correct-summary`，
/// 「答错」复用 `learning.wrong`）。
const STATES: [(&str, &str, &str, &str); 3] = [
  (
    "01",
    "muted",
    "knowledge.el-state-idle-title",
    "knowledge.el-state-idle-body",
  ),
  (
    "02",
    "green",
    "exam.correct-summary",
    "knowledge.el-state-right-body",
  ),
  (
    "03",
    "red",
    "learning.wrong",
    "knowledge.el-state-wrong-body",
  ),
];

#[component]
pub(super) fn ElQuizSide() -> impl IntoView {
  let rules = RULES
    .iter()
    .map(|&(no, title_key, body)| {
      view! {
        <div class="md-el-rule">
          <span class="md-el-rule-key md-mono" aria-hidden="true">
            {no}
          </span>
          <div>
            <b>{move || t(title_key)}</b>
            <p>{move || body.text()}</p>
          </div>
        </div>
      }
    })
    .collect_view();

  let states = STATES
    .iter()
    .map(|&(no, tone, title_key, body_key)| {
      view! {
        <div class="md-el-state" data-tone=tone>
          <span class="md-el-state-no md-mono" aria-hidden="true">
            {no}
          </span>
          <div class="md-el-state-main">
            <b>{move || t(title_key)}</b>
            <p>{move || t(body_key)}</p>
          </div>
        </div>
      }
    })
    .collect_view();

  view! {
    <aside class="md-el-side">
      <div class="md-el-rules">
        <div class="md-el-side-head">
          <span class="md-mono">{move || t("knowledge.el-rules-head")}</span>
          <span class="md-mono">{move || quiz_sources_text()}</span>
        </div>
        {rules}
      </div>
      <div class="md-el-states">
        <div class="md-el-side-head">
          <span class="md-mono">{move || t("knowledge.el-states-head")}</span>
          <span class="md-mono">{move || t("knowledge.el-states-key")}</span>
        </div>
        {states}
      </div>
    </aside>
  }
}
