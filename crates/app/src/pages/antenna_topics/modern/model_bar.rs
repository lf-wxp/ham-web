//! 03 模型条：`lpda-14-28mhz` 模板 id、振子与交叉线计数、求解器侧名称与对拍口径，
//! 右侧「在求解器中打开」链接（点击写一次模板 id 交给 `/nec`）。

use ham_web_core::antenna_topics::ATP_MODEL_TEMPLATE;
use leptos::prelude::*;

use super::labels::{model_head_text, model_name_text, model_tag_text};
use crate::i18n::{t, tf};
use crate::util::stash_nec_template;

#[component]
pub(super) fn AtpModelBar() -> impl IntoView {
  let head = model_head_text();

  view! {
    <div class="md-atp-model">
      <div class="md-atp-model-main">
        <div class="md-atp-model-head">
          <span class="md-mono">{head}</span>
          <span class="md-atp-model-tag md-mono">{move || model_tag_text()}</span>
        </div>
        <b>{move || model_name_text()}</b>
        <p>{move || t("knowledge.atp-model-note")}</p>
      </div>
      <a
        class="md-atp-open"
        href="/nec"
        aria-label=move || tf("knowledge.ad-open-aria", &[&model_name_text()])
        on:click=move |_| stash_nec_template(ATP_MODEL_TEMPLATE)
      >
        {move || t("tools.nec-open-in-solver")}
        " "
        <span aria-hidden="true">"→"</span>
      </a>
    </div>
  }
}
