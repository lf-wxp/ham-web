//! 翻卡面板的卡面：正面一个字符、背面释义，点击卡面或按钮翻面。
//!
//! 设计板 `review.js` 的 `F.panel--inset` 卡面（44px 展示字 + 一行说明 + 描边按钮）。
//! 面板外壳（标题栏与「第 N / M 张」）由页面渲染，本组件只画卡面与朗读 / 试听。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanelBody;
use crate::morse_audio::play_morse;
use crate::speech::speak_en;
use crate::ui::{Button, Size, Variant};

use super::{Card, MORSE_WPM};

/// 卡面正面的字号：短词（Q 简语、字母、点划）用设计板的 44px 档，长术语收一档，
/// 避免西语 / 中文长词在 320px 上撑出横向滚动。42px 也是 6 的倍数（`check-ui` 的网格）。
fn front_size(chars: usize) -> &'static str {
  match chars {
    0..=6 => "text-[42px]",
    7..=12 => "text-3xl",
    _ => "text-2xl",
  }
}

#[component]
pub(super) fn FlipCard(
  card: Card,
  /// 当前是否已翻到背面（页面持有：评级与键盘快捷键都读它）。
  revealed: RwSignal<bool>,
  /// 翻面 / 收起：页面负责把 `revealed` 翻转，并在翻开时播放摩尔斯。
  on_flip: Callback<()>,
  /// 评级后让本卡面接过焦点：评级按钮随翻面态变禁用，焦点会掉回 `body`，键盘用户每张都要重新 Tab。
  /// 本组件在换卡时重建，挂载后读一次并清掉。
  refocus: RwSignal<bool>,
) -> impl IntoView {
  let face = NodeRef::<leptos::html::Button>::new();
  Effect::new(move |_| {
    if let Some(button) = face.get()
      && refocus.get_untracked()
    {
      refocus.set(false);
      // 程序化聚焦不会让鼠标 / 触屏用户看到焦点环（`:focus-visible` 只在键盘模态下命中）。
      let _ = button.focus();
    }
  });
  let front = card.front.clone();
  let hint = card.hint.clone();
  let back = card.back.clone();
  let detail = card.detail.clone();
  let speak = card.speak.clone();
  let morse = card.morse;
  let size = front_size(card.front.chars().count());

  view! {
    <ModernPanelBody stack=true class="min-h-[180px] items-center justify-center gap-4">
      <button
        type="button"
        node_ref=face
        // 卡面就是翻面按钮本身：读屏先听到「翻面查看答案」，再听卡上的字符。
        class="flex w-full flex-col items-center gap-3 text-center"
        on:click=move |_| on_flip.run(())
      >
        <span class="sr-only">
          {move || {
            if revealed.get() {
              t("knowledge.back-of-the-card")
            } else {
              t("knowledge.flip-to-see-the")
            }
          }}
        </span>
        <span class="md-label">
          {move || {
            if revealed.get() {
              t("exam.card-back-label")
            } else {
              t("exam.card-front-label")
            }
          }}
        </span>
        {move || {
          if revealed.get() {
            view! {
              <span class="text-lg leading-relaxed" data-testid="card-back">
                {back.clone()}
              </span>
              {detail.clone().map(|d| view! { <span class="md-muted md-sm">{d}</span> })}
            }
              .into_any()
          } else {
            view! {
              <span class=format!("font-mono break-words leading-tight tracking-wide {size}")>
                {front.clone()}
              </span>
              {hint.clone().map(|h| view! { <span class="md-muted md-sm">{h}</span> })}
              <span class="md-muted md-sm">{move || t("exam.click-press-space-or")}</span>
            }
              .into_any()
          }
        }}
      </button>
      <div class="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant=Variant::Outline
          size=Size::Sm
          on_click=Callback::new(move |_| on_flip.run(()))
        >
          {move || {
            if revealed.get() {
              t("exam.hide-definition")
            } else {
              t("exam.flip-for-definition")
            }
          }}
        </Button>
        {speak
          .map(|w| {
            view! {
              <Button
                variant=Variant::Ghost
                size=Size::Sm
                on_click=Callback::new(move |_| speak_en(&w))
              >
                {move || t("exam.read-aloud")}
              </Button>
            }
          })}
        {morse
          .map(|code| {
            view! {
              <Button
                variant=Variant::Ghost
                size=Size::Sm
                on_click=Callback::new(move |_| play_morse(code, MORSE_WPM))
              >
                {move || t("exam.preview")}
              </Button>
            }
          })}
      </div>
    </ModernPanelBody>
  }
}
