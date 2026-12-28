//! 母线台一条口径：编号 + 标签 / 主读数 / 副注 + 要点整句。
//!
//! 整句原文取 `POWER_TIPS[rule.tip]` 经 `kt_tracked` 呈现，不拆分改写。

use ham_web_core::power::{POWER_BUS_RULES, POWER_TIPS};
use leptos::prelude::*;

use super::labels::{rule_label_key, rule_sub_key, rule_title_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwBusRule(index: usize) -> impl IntoView {
  let rule = POWER_BUS_RULES[index];
  let key = rule.key;
  let no = rule.no;
  let label_key = rule_label_key(key);
  let title_key = rule_title_key(key);
  let sub_key = rule_sub_key(key);
  let tip = POWER_TIPS[rule.tip];

  view! {
    <li class="md-pw-rule">
      <span class="md-pw-rule-no md-mono">{no}</span>
      <div class="md-pw-rule-main">
        <div class="md-pw-rule-head">
          <b>{move || t(label_key)}</b>
          <span class="md-mono">{move || t(title_key)}</span>
          <i>{move || t(sub_key)}</i>
        </div>
        <p>{move || kt_tracked(tip)}</p>
      </div>
    </li>
  }
}
