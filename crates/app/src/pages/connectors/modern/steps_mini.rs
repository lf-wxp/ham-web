//! 安装五步速览：`INSTALL 5` + 五步编号标签；它是 03B 的目录，不重复正文。

use ham_web_core::connectors::INSTALL_META;
use leptos::prelude::*;

use super::labels::install_word_key;
use crate::i18n::t;

#[component]
pub(super) fn CnStepsMini() -> impl IntoView {
  let steps = INSTALL_META
    .iter()
    .map(|meta| {
      let no = meta.no;
      let key = meta.key;
      view! {
        <span role="listitem">
          <b class="md-mono">{no}</b>
          {move || t(install_word_key(key))}
        </span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-cn-steps-mini"
      role="list"
      aria-label=move || t("knowledge.cn-steps-mini-aria")
    >
      <span class="md-cn-steps-mini-label md-mono" aria-hidden="true">
        {move || t("knowledge.cn-steps-mini-label")}
      </span>
      {steps}
    </div>
  }
}
