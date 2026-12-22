//! 02 传播方式的一张路径卡：`P1–P4` + 英文 + 频段旗标 / 形态示意图 / 名称 / 说明 / 旗标。
//!
//! 名称与说明取自 `PROPAGATION_MODES[index]`；编号、英文、频段、旗标、形态与语义色取自
//! `MODE_META[index]`；形态示意图只表达路径形状，不表示频率、距离、仰角或链路预算。

use ham_web_core::propagation::{MODE_META, PROPAGATION_MODES};
use leptos::prelude::*;

use super::path_glyph::PathGlyph;
use super::translated;

#[component]
pub(super) fn PathCard(index: usize) -> impl IntoView {
  let (name, desc) = PROPAGATION_MODES[index];
  let meta = MODE_META[index];
  let no = format!("P{}", index + 1);

  view! {
    <article class="md-pr-path" data-mode=meta.key data-tone=meta.tone.as_str()>
      <div class="md-pr-path-top">
        <span class="md-pr-path-no md-mono">{no}</span>
        <span class="md-pr-path-en md-mono">{meta.en}</span>
        <span class="md-pr-path-band md-mono">{translated(meta.band)}</span>
      </div>
      <PathGlyph kind=meta.key />
      <h3>{translated(name)}</h3>
      <p>{translated(desc)}</p>
      <div class="md-pr-path-tags">
        <span class="md-pr-tag">{translated(meta.reach)}</span>
        <span class="md-pr-tag">{translated(meta.scan)}</span>
      </div>
    </article>
  }
}
