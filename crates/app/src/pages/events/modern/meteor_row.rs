//! 03 流星窗口的一行：序号 + 中文名 / IMO 英文名 / 正在活动标签 + 峰值（日期 + 状态）+
//! ZHR 数值与条（按本窗最大值线性缩放，已过峰值的条转灰）。
//!
//! 译名与 IMO 英文名写法相同（忽略连字符 / 空格 / 大小写）时不重复显示英文名；
//! 峰值单元格带完整读屏句（`峰值 12/14（2 天后）` 等），ZHR 条对读屏隐藏、数值可见。

use ham_web_core::meteor_showers::TimetableEntry;
use leptos::prelude::*;

use super::labels::{
  pad2, peak_aria_text, peak_md, peak_sub_text, show_en_name, shower_name, zhr_bar_width,
  zhr_number_text, zhr_value_text,
};
use crate::i18n::t;

#[component]
pub(super) fn EvMeteorRow(entry: TimetableEntry, index: usize, max: f64) -> impl IntoView {
  let passed = entry.peak_passed;
  let active = entry.active;
  let zhr = entry.shower.zhr;
  let en_shown = move || {
    show_en_name(&entry).then(|| {
      view! { <span class="md-ev-meteor-en md-mono">{entry.shower.name_en}</span> }
    })
  };
  let zhr_body = match zhr {
    Some(value) => view! {
      <span class="md-ev-meteor-zhr-head">
        <i class="md-mono">"ZHR"</i>
        " "
        <b class="md-mono">{zhr_number_text(value)}</b>
      </span>
    }
    .into_any(),
    None => view! {
      <span class="md-ev-meteor-zhr-head">
        <b>{move || zhr_value_text(None)}</b>
      </span>
    }
    .into_any(),
  };

  view! {
    <li
      class="md-ev-meteor"
      data-state=if passed { "passed" } else { "upcoming" }
      data-active=if active { "1" } else { "0" }
    >
      <span class="md-ev-meteor-no md-mono" aria-hidden="true">
        {pad2((index + 1) as u32)}
      </span>
      <div class="md-ev-meteor-name">
        <h3>{move || shower_name(&entry)}</h3>
        {en_shown}
        {active
          .then(|| {
            view! {
              <span class="md-ev-meteor-active">{move || t("knowledge.active-now")}</span>
            }
          })}
      </div>
      <div
        class="md-ev-meteor-peak"
        aria-label=Signal::derive(move || peak_aria_text(&entry))
      >
        <span class="sr-only">{move || peak_aria_text(&entry)}</span>
        <b class="md-mono">{move || peak_md(&entry)}</b>
        <span>{move || peak_sub_text(&entry)}</span>
      </div>
      <div class="md-ev-meteor-zhr">
        {zhr_body}
        <span class="md-ev-meteor-zhr-bar" aria-hidden="true">
          <i style=format!("width:{}", zhr_bar_width(zhr, max))></i>
        </span>
      </div>
    </li>
  }
}
