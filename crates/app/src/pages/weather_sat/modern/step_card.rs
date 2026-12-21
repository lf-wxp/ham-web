//! 一张过境步骤卡：节点（标题原文的 ①–⑤）+ 相位标签 + 名称 + 描述 + 可选链接。
//!
//! 标题序号从原文拆成节点、正文只保留名称；描述与链接逐字经知识库词典渲染，
//! 只有原字段带链接的 ③ / ④ / ⑤ 才有出口，①② 不补占位。

use ham_web_core::weather_sat::APT_GUIDE;
use leptos::prelude::*;

use super::{STEP_PHASE, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn StepCard(index: usize) -> impl IntoView {
  let (raw_title, desc, link) = APT_GUIDE[index];
  let phase = &STEP_PHASE[index];
  let phase_attr = phase.key;
  let phase_key = phase.label_key;
  let raw_node = raw_title
    .chars()
    .next()
    .filter(|ch| matches!(ch, '①'..='⑤'));
  let node = raw_node.map(String::from).unwrap_or_else(|| ordinal(index));
  let label_id = format!("md-ws-step-{}", index + 1);
  let title_id = label_id.clone();

  view! {
    <li
      class="md-ws-step"
      data-phase=phase_attr
      aria-labelledby=label_id
    >
      <span class="md-ws-step-node md-mono" aria-hidden="true">
        {node}
      </span>
      <span class="md-ws-step-phase md-mono">{move || t(phase_key)}</span>
      // 按标题跳转时也要能听到原文序号，视觉上只在节点显示一次。
      <h3 class="md-ws-step-title" id=title_id aria-label=move || kt_tracked(raw_title)>
        {move || {
          let localized = kt_tracked(raw_title);
          let name = match raw_node {
            Some(node_ch) => localized.trim_start_matches(node_ch).trim(),
            None => localized.trim(),
          };
          name.to_owned()
        }}
      </h3>
      <p class="md-ws-step-desc">{move || kt_tracked(desc)}</p>
      {link.map(|href| {
        view! {
          <a class="md-ws-step-link" href=href>
            {move || t("knowledge.ws-step-go")}
            " "
            <span class="md-mono">{href}</span>
            " "
            <span aria-hidden="true">"→"</span>
          </a>
        }
      })}
    </li>
  }
}
