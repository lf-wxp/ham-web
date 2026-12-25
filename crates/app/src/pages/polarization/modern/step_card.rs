//! 03 判断四问的一张检查卡：Q 编号 + 英文 + 问题 + 判据与读到 + 短说明。
//!
//! 问题、判据与说明只把 02 的要点改写成提问，不新增角度、损耗数值、距离或频率。

use ham_web_core::polarization::POLARIZATION_TIPS;
use leptos::prelude::*;

use super::{STEP_EN, STEP_JUDGE, STEP_READ, STEP_TITLE, TIP_TONES};
use crate::i18n::t;

#[component]
pub(super) fn PolStepCard(index: usize) -> impl IntoView {
  if POLARIZATION_TIPS.get(index).is_none() {
    return ().into_any();
  }
  let Some(&en_key) = STEP_EN.get(index) else {
    return ().into_any();
  };
  let Some(&title_key) = STEP_TITLE.get(index) else {
    return ().into_any();
  };
  let Some(&judge_key) = STEP_JUDGE.get(index) else {
    return ().into_any();
  };
  let Some(&read_key) = STEP_READ.get(index) else {
    return ().into_any();
  };
  let Some(&tone) = TIP_TONES.get(index) else {
    return ().into_any();
  };
  let no = format!("Q{}", index + 1);

  view! {
    <li class="md-pol-step" data-tone=tone>
      <div class="md-pol-step-top">
        <span class="md-pol-step-no md-mono">{no}</span>
        <span class="md-pol-step-en md-mono">{move || t(en_key)}</span>
      </div>
      <h3>{move || t(title_key)}</h3>
      <div class="md-pol-step-judge">
        <span class="md-pol-step-judge-k">{move || t(judge_key)}</span>
        <span class="md-pol-step-read md-mono">{move || t(read_key)}</span>
      </div>
      <p>{move || super::step_detail(index)}</p>
    </li>
  }
  .into_any()
}
