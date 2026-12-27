//! 03B 安装五步的一步：编号 / 词 / 摘词 chips / 原文整句。

use ham_web_core::connectors::{INSTALL_META, INSTALL_TIPS};
use leptos::prelude::*;

use super::labels::{install_chips, install_word_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnInstallStep(index: usize) -> impl IntoView {
  let Some(meta) = INSTALL_META.get(index) else {
    return ().into_any();
  };
  let Some(&text) = INSTALL_TIPS.get(index) else {
    return ().into_any();
  };
  let key = meta.key;
  let chips = install_chips(key)
    .iter()
    .map(|&chip| view! { <span>{move || t(chip)}</span> })
    .collect_view();

  view! {
    <li class="md-cn-step" data-tone=meta.tone>
      <span class="md-cn-step-no md-mono">{meta.no}</span>
      <div class="md-cn-step-main">
        <div class="md-cn-step-top">
          <b class="md-cn-step-key">{move || t(install_word_key(key))}</b>
          <span class="md-cn-step-chips">{chips}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
    </li>
  }
  .into_any()
}
