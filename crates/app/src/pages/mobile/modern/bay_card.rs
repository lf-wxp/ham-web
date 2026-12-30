//! 一张安装工位卡：编号 / 字形 / 英文微标 / 工位名 / 位置 / 关键行 / 摘词 / 完整说明。
//!
//! 工位名与完整说明经 `kt_tracked` 走知识库词典；色相、字形、位置、关键行与摘词来自
//! `MOB_INSTALL_META` 并映射到三语词条。卡片上方 2px 色条区分四个工位，不补线径、
//! 安培数、功率或频率。

use ham_web_core::mobile::{MOB_INSTALL_META, MOBILE_INSTALL};
use leptos::prelude::*;

use super::bay_glyph::MobBayGlyph;
use super::labels::{bay_chip_key, bay_key_key, bay_where_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MobBayCard(index: usize) -> impl IntoView {
  let (name, text) = MOBILE_INSTALL[index];
  let meta = MOB_INSTALL_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let glyph = meta.glyph;
  let en = meta.en;
  let bay_key = bay_where_key(meta.bay);
  let key_key = bay_key_key(meta.key);
  let chips = meta
    .chips
    .iter()
    .map(|chip| {
      let key = bay_chip_key(chip);
      view! { <span>{move || t(key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-mob-bay" data-tone=tone data-no=no>
      <div class="md-mob-bay-head">
        <span class="md-mob-bay-no md-mono" aria-hidden="true">{no}</span>
        <MobBayGlyph kind=glyph />
        <span class="md-mob-bay-en md-mono">{en}</span>
      </div>
      <div class="md-mob-bay-title">
        <b class="md-mob-bay-name">{move || kt_tracked(name)}</b>
        <span class="md-mob-bay-where">{move || t(bay_key)}</span>
      </div>
      <p class="md-mob-bay-key">{move || t(key_key)}</p>
      <div class="md-mob-bay-chips">{chips}</div>
      <p class="md-mob-bay-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
