//! 01 候选盘的求解器模型格：可加载（状态 + 模板 id + 打开链接）或暂无可用模型（`—`）。
//!
//! 两个模板 id 指向真实 `nec_templates`；链接点击写一次模板 id 再跳 `/nec`。
//! 「暂无可用模型」只给文字与 `—`，不放假链接、不补原因。

use leptos::prelude::*;

use super::labels::model_name_text;
use crate::i18n::{t, tf};
use crate::util::stash_nec_template;

#[component]
pub(super) fn PtModelCell(template: &'static str) -> impl IntoView {
  if template.is_empty() {
    return view! {
      <div class="md-pt-model-state" data-state="none">
        <i aria-hidden="true"></i>
        <span>{move || t("tools.nec-no-model")}</span>
      </div>
      <span class="md-pt-model-dash md-mono" aria-hidden="true">"—"</span>
    }
    .into_any();
  }

  view! {
    <div class="md-pt-model-state" data-state="ready">
      <i aria-hidden="true"></i>
      <span>{move || t("knowledge.pt-model-ready")}</span>
    </div>
    <span class="md-pt-template md-mono">{template}</span>
    <a
      class="md-pt-open"
      href="/nec"
      aria-label=move || tf("knowledge.ad-open-aria", &[&model_name_text(template)])
      on:click=move |_| stash_nec_template(template)
    >
      {move || t("tools.nec-open-in-solver")}
      " "
      <span aria-hidden="true">"→"</span>
    </a>
  }
  .into_any()
}
