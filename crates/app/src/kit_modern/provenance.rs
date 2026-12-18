//! 现代风溯源行（设计板 `.s9-ec-provenance`）：书图标 + 「依据」+ 来源原文 + 右侧核对日期。
//!
//! 依据文本走 `kt_tracked`（知识库文案），只有核心溯源表里存在该域时才渲染 ——
//! 来源没把握就不标。与像素风的 `common::ProvenanceNote` 分工相同、形态不同：
//! 这是现代风的通用页尾行，任何静态参考页都可以直接挂。
//!
//! 像素风的单行文案「依据 XX，YYYY-MM 核对」仍由 `ProvenanceNote` 负责，
//! 两套皮肤不共享类名与 DOM 结构。

use leptos::prelude::*;

use crate::data;
use crate::i18n::{t, tf};

use super::{MIcon, ModernIcon};

#[component]
pub fn ModernProvenance(domain: &'static str) -> impl IntoView {
  let entry = data::use_provenance(domain);
  view! {
    {entry.map(|p| {
      view! {
        <div class="md-provenance">
          <ModernIcon kind=MIcon::Book class="md-provenance-ico" />
          <span>{move || t("common.provenance-based-on")}</span>
          <span class="md-provenance-source">{move || data::kt_tracked(p.source)}</span>
          <span class="md-provenance-date md-mono">
            {move || tf("common.provenance-checked-on", &[p.checked_on])}
          </span>
        </div>
      }
    })}
  }
}
