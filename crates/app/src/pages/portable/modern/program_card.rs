//! 一张主要项目卡：编号 / 场地字形 / 英文小标 / 项目名 / 场地 / 全称 / 说明 / 关键行与玩法。
//!
//! 全称与说明经 `kt_tracked` 走知识库词典；编号、英文小标、字形、色相与摘词来自
//! `PORTABLE_PROGRAM_META`。卡片本身不是链接，没有交互。

use ham_web_core::portable::{PORTABLE_PROGRAM_META, PORTABLE_PROGRAMS};
use leptos::prelude::*;

use super::labels::{program_field_text, program_key_text, program_play_text};
use super::program_glyph::PortableProgramGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn PortableProgramCard(index: usize) -> impl IntoView {
  let meta = PORTABLE_PROGRAM_META[index];
  let (code, full, desc) = PORTABLE_PROGRAMS[index];

  view! {
    <article class="md-por-program" data-key=meta.key data-tone=meta.tone>
      <div class="md-por-program-head">
        <span class="md-por-program-no md-mono" aria-hidden="true">{meta.no}</span>
        <PortableProgramGlyph kind=meta.glyph />
        <span class="md-por-program-en md-mono">{meta.en}</span>
      </div>
      <div class="md-por-program-title">
        <h4 class="md-mono">{code}</h4>
        <span class="md-por-program-field">{move || program_field_text(meta.field)}</span>
      </div>
      <p class="md-por-program-full">{move || kt_tracked(full)}</p>
      <p class="md-por-program-desc">{move || kt_tracked(desc)}</p>
      <div class="md-por-program-foot">
        <span class="md-por-program-key">{move || program_key_text(meta.key_line)}</span>
        <span class="md-por-program-play">{move || program_play_text(meta.play)}</span>
      </div>
    </article>
  }
}
