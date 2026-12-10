//! 一行词条：术语列固定 132px，释义列自适应；行间只用分隔线，不做卡片。
//!
//! 术语的等宽 / 中文字体按是不是 ASCII 分：Q 码与缩语用等宽（`18px`），中文术语换展示体
//! （`16px`），不让等宽字把汉字拉宽。英文全称、别名只作 meta，不参与主阅读顺序。
//! 「常用」橙点由列表根节点的 `data-all` 统一控制显隐（见 `dict_panel`）：常用视图里
//! 每条都常用，逐行画点只是噪声。

use ham_web_core::glossary::GlossaryEntry;
use leptos::prelude::*;

use crate::i18n::t;

/// 一条简语词条。
#[component]
pub(super) fn SlangRow(entry: &'static GlossaryEntry) -> impl IntoView {
  let cjk = !entry.term.is_ascii();
  let has_aliases = !entry.aliases.is_empty();
  view! {
    <div class="md-qcode-row">
      <dt class="md-qcode-term" data-cjk=cjk.to_string()>
        <span class="md-qcode-term-head">
          // 点槽位始终在场：只在常用项画点会让「全部」视图的术语列逐行错位。
          <span class="md-qcode-common">
            {entry
              .common
              .then(|| {
                view! {
                  <span class="md-qcode-dot" aria-hidden="true"></span>
                  <span class="sr-only">{move || t("knowledge.common")}</span>
                }
              })}
          </span>
          <b>{move || crate::data::kt_tracked(entry.term.as_str())}</b>
        </span>
        {entry
          .en
          .as_deref()
          .map(|en| view! { <em>{en}</em> })}
      </dt>
      <dd class="md-qcode-body">
        <p>{move || crate::data::kt_tracked(entry.desc.as_str())}</p>
        {has_aliases
          .then(|| {
            view! {
              <span class="md-qcode-alias">
                {move || t("knowledge.also-known-as")} " "
                {move || {
                  let sep = t("knowledge.qcode-alias-sep");
                  entry
                    .aliases
                    .iter()
                    .map(|a| crate::data::kt_tracked(a))
                    .collect::<Vec<_>>()
                    .join(&sep)
                }}
              </span>
            }
          })}
      </dd>
    </div>
  }
}
