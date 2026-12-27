//! 01 测量工具的一张仪表卡：编号 / 类型 / 英文微标签 + 名称 + 说明 + 仪器小图 +
//! 「读数」摘词 + 「选型」提示。
//!
//! 名称、类型与说明经 `kt_tracked` 走知识库词典；读数摘词与选型提示走 core 元数据映射的
//! 界面词条。读数与选型两行用 `margin-top: auto` 把读数行沉到卡底，三张卡底部对齐。

use ham_web_core::antenna_analyzer::{ANALYZER_TOOL_META, ANALYZER_TOOLS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::fig::{AnzFig, AnzFigKind};
use super::labels::{tool_read_key, tool_use_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzToolCard(index: usize) -> impl IntoView {
  let Some(&(name, kind, text)) = ANALYZER_TOOLS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = ANALYZER_TOOL_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let en = meta.en;
  let key = meta.key;
  let fig = AnzFigKind::tool(key);

  view! {
    <article class="md-anz-tool" data-tone=tone>
      <div class="md-anz-tool-top">
        <span class="md-anz-tool-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-anz-tool-type">{move || kt_tracked(kind)}</span>
        <span class="md-anz-tool-en md-mono">{en}</span>
      </div>
      <h3 class="md-anz-tool-name">{move || kt_tracked(name)}</h3>
      <p class="md-anz-tool-text">{move || kt_tracked(text)}</p>
      <div class="md-anz-tool-figure">
        <AnzFig kind=fig />
      </div>
      <div class="md-anz-tool-read">
        <span>{move || t("knowledge.anz-read-label")}</span>
        <b>{move || t(tool_read_key(key))}</b>
      </div>
      <div class="md-anz-tool-use">
        <span>{move || t("knowledge.cn-advice-tag")}</span>
        <b>{move || t(tool_use_key(key))}</b>
      </div>
    </article>
  }
  .into_any()
}
