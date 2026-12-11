//! 本轮规则（idle 右栏）：未答按答错计入 / 交卷前不显示对错 / 到点自动交卷。
//!
//! 三条都沿用现有考试词条（同一套规则口径），不新造第二套说法。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel};
use crate::ui::TextValue;

/// 本轮规则。
#[component]
pub(super) fn RulesPanel() -> impl IntoView {
  let rows = [
    ("learning.daily-unanswered-counted-wrong", MIcon::Alert),
    ("exam.no-instant-grade", MIcon::CircleDot),
    ("exam.rules-sim-time", MIcon::Clock),
  ];
  view! {
    <ModernPanel title=TextValue::i18n("learning.daily-rules")>
      <div class="md-daily-rules">
        {rows
          .into_iter()
          .map(|(key, icon)| {
            view! {
              <div class="md-daily-rule">
                <ModernIcon kind=icon />
                <span>{move || t(key)}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
    </ModernPanel>
  }
}
