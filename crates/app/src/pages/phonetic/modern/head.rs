//! 页头：眉标 + 30px 标题 + 派生读数 + 副标题 + 窄屏「听辨台」锚点 + 范围说明 + 静态标签。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（本页不显示等宽后缀，只渲染读数）：数据注进右栏，
//! 「听辨台」锚点与范围说明作子节点（由 `33-phonetic.css` 的网格定位到副标题同行；桌面听辨台
//! 常驻右栏并吸顶，锚点只在 `<1024` 的窄屏显示）。

use leptos::prelude::*;

use super::{LISTEN_ID, head_note_text, jump_to_listen, scope_text, summary_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, MIcon, ModernIcon, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PhoneticHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <span class="md-phon-head-note">{move || head_note_text()}</span>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-phon-count md-mono",
        side: "md-phon-head-side",
      }
      kicker=TextValue::i18n("morse.phonetic-kicker")
      title=Signal::derive(move || t("shell.phonetic-alphabet"))
      subtitle=Signal::derive(move || t("morse.itu-phonetic-alphabet-spell"))
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <a
        class="md-phon-jump"
        href=format!("#{LISTEN_ID}")
        on:click=move |ev| {
          if !crate::after_paint::is_plain_click(&ev) {
            return;
          }
          ev.prevent_default();
          jump_to_listen();
        }
      >
        {move || t("morse.phonetic-listen-name")}
        <ModernIcon kind=MIcon::ChevronDown />
      </a>
      <p class="md-phon-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
