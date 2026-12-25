//! 02 读数卡：编号 + 术语 + 原文 + 换算 / 公式块 + 读法键。
//!
//! 原文经 `kt_tracked` 走知识库词典；`**正值**` 按强调渲染为粗体；
//! 第 3 张的换算行与第 4 张的公式块都拆自第 6、7 条原文。

use ham_web_core::feedline::{MATCHING, MATCHING_CONVERSIONS, emphasis_parts, feedline_number};
use leptos::prelude::*;

use super::{MATCH_TONES, READING_KEY_LABELS, RL_FORMULA, reading_read_text, reading_tag_text};
use crate::data::kt_tracked;
use crate::i18n::{decimal_comma, t};

#[component]
pub(super) fn FlReadCard(reading: usize) -> impl IntoView {
  let index = 3 + reading;
  let Some(&(term, text)) = MATCHING.get(index) else {
    return ().into_any();
  };
  let Some(&tone) = MATCH_TONES.get(index) else {
    return ().into_any();
  };
  let Some(&key_label) = READING_KEY_LABELS.get(reading) else {
    return ().into_any();
  };

  let extra = match reading {
    2 => Some(
      view! {
        <div class="md-fl-convert">
          {MATCHING_CONVERSIONS
            .iter()
            .map(|&(vswr, rl)| {
              view! {
                <span>
                  <b class="md-mono">{move || feedline_number(vswr, decimal_comma())}</b>
                  <i class="md-mono">{move || feedline_number(rl, decimal_comma())}</i>
                </span>
              }
            })
            .collect_view()}
        </div>
      }
      .into_any(),
    ),
    3 => Some(
      view! {
        <div class="md-fl-rl">
          <b class="md-mono">{RL_FORMULA}</b>
          <span>{move || t("knowledge.fl-rl-note")}</span>
        </div>
      }
      .into_any(),
    ),
    _ => None,
  };

  let body = move || {
    emphasis_parts(&kt_tracked(text))
      .into_iter()
      .map(|(part, strong)| {
        if strong {
          view! { <strong>{part.to_owned()}</strong> }.into_any()
        } else {
          view! { <span>{part.to_owned()}</span> }.into_any()
        }
      })
      .collect_view()
  };

  view! {
    <article class="md-fl-readcard" data-tone=tone>
      <div class="md-fl-readcard-top">
        <span class="md-fl-readcard-tag md-mono">{move || reading_tag_text(reading)}</span>
        <span class="md-fl-readcard-en md-mono">"READING"</span>
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <p>{body}</p>
      {extra}
      <div class="md-fl-card-key">
        <span>{move || t(key_label)}</span>
        <b class="md-mono">{move || reading_read_text(reading)}</b>
      </div>
    </article>
  }
  .into_any()
}
