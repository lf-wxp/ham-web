//! 转发器表的一个频率格：读屏全称（`sr-only`）+ 窄屏短标签 + 方向符 + 等宽数值与单位。
//!
//! 数值拆成「数字 + 单位」只为排版（数值 14px、单位 10px）；西语界面的小数点按
//! `decimal_comma()` 换成逗号。桌面端方向符（↓ / ↑ / •）染色，窄屏卡片里换成短标签行。

use leptos::prelude::*;

use super::labels::{freq_unit, freq_value};
use crate::i18n::t;

#[component]
pub(super) fn ChmXw2Cell(
  dir: &'static str,
  key_key: &'static str,
  short_key: &'static str,
  glyph: &'static str,
  raw: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-chm-xw2-cell" data-dir=dir>
      <span class="sr-only">{move || t(key_key)}</span>
      <span class="md-chm-xw2-short" aria-hidden="true">{move || t(short_key)}</span>
      <span class="md-chm-xw2-dir" aria-hidden="true">{glyph}</span>
      <span class="md-chm-xw2-value">
        <b>{move || freq_value(raw)}</b>
        <i>{move || format!(" {}", freq_unit(raw))}</i>
      </span>
    </div>
  }
}
