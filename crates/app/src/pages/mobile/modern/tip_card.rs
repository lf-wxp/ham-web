//! 一张操作规则卡：编号 / 短名 / 英文微标 / 场合 / 关键行 / 完整说明。
//!
//! 完整说明经 `kt_tracked` 走知识库词典；色相、短名、英文微标、场合与关键行来自
//! `MOB_TIP_META` 并映射到三语词条。卡片左侧 2px 色条区分四个场合，不补法规条文、
//! 路线建议或通联计划。

use ham_web_core::mobile::{MOB_TIP_META, MOBILE_TIPS};
use leptos::prelude::*;

use super::labels::{tip_key_key, tip_scene_at_key, tip_scene_when_key, tip_short_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MobTipCard(index: usize) -> impl IntoView {
  let text = MOBILE_TIPS[index];
  let meta = MOB_TIP_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let en = meta.en;
  let short = tip_short_key(meta.short);
  let when = tip_scene_when_key(meta.scene_when);
  let at = tip_scene_at_key(meta.scene_at);
  let key = tip_key_key(meta.key);

  view! {
    <article class="md-mob-tip" data-tone=tone data-no=no>
      <div class="md-mob-tip-head">
        <span class="md-mob-tip-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-mob-tip-short">{move || t(short)}</span>
        <span class="md-mob-tip-en md-mono">{en}</span>
      </div>
      <p class="md-mob-tip-scene">
        <span class="md-mono">{move || t(when)}</span>
        {move || t(at)}
      </p>
      <p class="md-mob-tip-key">{move || t(key)}</p>
      <p class="md-mob-tip-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
