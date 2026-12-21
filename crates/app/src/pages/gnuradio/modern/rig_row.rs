//! 一条机型行：端口小图 + 名称与定位标签 + 覆盖 + 说明。
//!
//! 名称与说明来自 `SDR_HARDWARE[index]`（经知识库词典）；覆盖与定位标签来自
//! `GNU_HARDWARE_META[index]`（只摘原文用词，缺项渲染 — 并附提示文字）。
//! 端口小图只画 connector 与三根引线，不暗示任何机型外形，`aria-hidden`。

use ham_web_core::gnuradio::{GNU_HARDWARE_META, SDR_HARDWARE};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RigRow(index: usize) -> impl IntoView {
  let (name, _, desc) = SDR_HARDWARE[index];
  let meta = &GNU_HARDWARE_META[index];
  let label_id = format!("md-gnu-rig-{}", index + 1);
  let labelled_by = label_id.clone();
  let tags = meta
    .tags
    .iter()
    .map(|&tag| view! { <span class="md-gnu-rig-tag">{move || kt_tracked(tag)}</span> })
    .collect_view();
  let cover = if meta.cover.is_empty() {
    view! {
      <b
        class="md-gnu-rig-cover-value md-mono md-gnu-rig-cover-value--empty"
        title=move || t("knowledge.gnu-cover-empty")
      >
        "—"
      </b>
    }
    .into_any()
  } else {
    let value = meta.cover;
    view! {
      <b class="md-gnu-rig-cover-value md-mono">{move || kt_tracked(value)}</b>
    }
    .into_any()
  };

  view! {
    <article class="md-gnu-rig" data-rig=(index + 1).to_string() aria-labelledby=labelled_by>
      <span class="md-gnu-rig-port" aria-hidden="true">
        <svg class="md-gnu-rig-port-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle class="md-gnu-port-ring" cx="9" cy="12" r="4.5"></circle>
          <circle class="md-gnu-port-dot" cx="9" cy="12" r="1.6"></circle>
          <path class="md-gnu-port-pin" d="M14 9h6 M14 12h8 M14 15h5"></path>
        </svg>
      </span>
      <div class="md-gnu-rig-id">
        <h4 class="md-gnu-rig-name" id=label_id>{move || kt_tracked(name)}</h4>
        <div class="md-gnu-rig-tags">{tags}</div>
      </div>
      <div class="md-gnu-rig-cover">
        <span class="md-gnu-rig-label">{move || t("knowledge.gnu-cover")}</span>
        {cover}
      </div>
      <p class="md-gnu-rig-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
