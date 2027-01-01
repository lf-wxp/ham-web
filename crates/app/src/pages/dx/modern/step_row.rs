//! 一条追台四拍：编号 / 标签 / 英文名 / 读法键 + 原文整句 + 要做 + 禁止 / 条件。
//!
//! 编号按行序号 01–04；标签、读法键与动作 / 边界只从 `DX_TIPS` 原文摘词（含汉字的摘词
//! 走三语词条）；正文经 `kt_tracked` 挂知识库词典，顺序与 `DX_TIPS` 一致。

use ham_web_core::dx::{DX_TIP_META, DX_TIPS};
use ham_web_core::text::format_two_digits;
use leptos::prelude::*;

use super::labels::{
  boundary_label_text, tip_action_text, tip_boundary_text, tip_key_text, tip_tag_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn DxStepRow(index: usize) -> impl IntoView {
  let meta = DX_TIP_META.get(index).copied().unwrap_or(DX_TIP_META[0]);
  let text = DX_TIPS.get(index).copied().unwrap_or("");
  let no = format_two_digits(index + 1);
  let boundary_kind = if meta.conditional { "cond" } else { "ban" };

  view! {
    <li class="md-dx-step" data-tone=meta.tone data-boundary=boundary_kind>
      <div class="md-dx-step-head">
        <span class="md-dx-step-no md-mono">{no}</span>
        <span class="md-dx-step-tag">{move || tip_tag_text(meta.tag)}</span>
        <span class="md-dx-step-en md-mono">{meta.en}</span>
        <span class="md-dx-step-key md-mono">{move || tip_key_text(meta.key)}</span>
      </div>
      <p class="md-dx-step-text">{move || kt_tracked(text)}</p>
      <div class="md-dx-step-rule">
        <span class="md-dx-step-do">
          <i>{move || t("knowledge.dx-do-label")}</i>
          {move || tip_action_text(meta.action)}
        </span>
        <span class="md-dx-step-boundary">
          <i>{move || boundary_label_text(meta.boundary_label)}</i>
          {move || tip_boundary_text(meta.boundary)}
        </span>
      </div>
    </li>
  }
}
