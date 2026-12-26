//! 走带：上一题 / 开始听题·暂停 / 下一题 + 位置注。
//!
//! 暂停键不再藏在题卡下方（走带在题面之前）；全页唯一实心行动色就是它。
//! 上一题 / 下一题首尾夹住不循环，加载 / 空来源 / 不支持时只禁用播放键。

use leptos::prelude::*;

use super::ListenState;
use super::labels::position_note;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn ListenTransport(state: ListenState) -> impl IntoView {
  view! {
    <div class="md-listen-transport">
      <Button
        variant=Variant::Outline
        size=Size::Default
        class="md-listen-prev"
        on_click=Callback::new(move |_| state.previous.run(()))
      >
        {move || t("exam.previous")}
      </Button>
      <Button
        variant=Variant::Default
        size=Size::Default
        class="md-listen-play"
        disabled=Signal::derive(move || {
          !state.supported || state.loading.get() || state.questions.with(|qs| qs.is_empty())
        })
        on_click=Callback::new(move |_| state.toggle.run(()))
      >
        <ModernIcon kind=MIcon::Volume />
        {move || {
          if state.phase.get().is_some() {
            t("exam.pause")
          } else {
            t("exam.start-listening")
          }
        }}
      </Button>
      <Button
        variant=Variant::Outline
        size=Size::Default
        class="md-listen-next"
        on_click=Callback::new(move |_| state.next.run(()))
      >
        {move || t("exam.next")}
      </Button>
      <span class="md-listen-save">
        {move || {
          if state.loading.get() || state.questions.with(|qs| qs.is_empty()) {
            return None;
          }
          let (shuffle, saved) = state
            .settings
            .with(|s| (s.shuffle, s.positions.contains_key(&s.source)));
          Some(view! {
            {(!shuffle)
              .then(|| {
                view! {
                  <span class="md-listen-save-ico" aria-hidden="true">
                    <ModernIcon kind=MIcon::Check />
                  </span>
                }
              })}
            <span>{position_note(shuffle, saved)}</span>
          })
        }}
      </span>
    </div>
  }
}
