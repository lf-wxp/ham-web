//! 页头：眉标 + 30px 标题 + 派生读数 + 副标题 + 窄屏「听辨台」锚点 + 范围说明 + 静态标签。
//!
//! 复用 `ModernPageHead`：读数进 `badge`、静态标签与数据注进 `actions`、
//! 「听辨台」锚点与范围说明走 `children`（由 `33-phonetic.css` 的网格定位到副标题同行；
//! 桌面听辨台常驻右栏并吸顶，锚点只在 <1024 的窄屏显示）。

use leptos::prelude::*;

use super::{LISTEN_ID, head_note_text, jump_to_listen, scope_text, summary_text};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPageHead};
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn PhoneticHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-phon-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-phon-head-side">
        <div class="md-phon-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("knowledge.qcode-tag-index")}</Badge>
        </div>
        <span class="md-phon-head-note">{move || head_note_text()}</span>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("morse.phonetic-kicker")
      title=Signal::derive(move || t("shell.phonetic-alphabet"))
      subtitle=Signal::derive(move || t("morse.itu-phonetic-alphabet-spell"))
      badge=badge
      actions=actions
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
    </ModernPageHead>
  }
}
