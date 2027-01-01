//! 邮件分发单（页头右栏 320px）：抬头 + 邮票 + 五个字段 + 脚注。
//!
//! 五个字段只从 `WINLINK_SLIP_META` 取；`role="group"` + 读屏名把字段值串成一句。
//! 分发单是总览，不是配置单，也不表示频点、网关数量或投递状态。

use ham_web_core::winlink::WINLINK_SLIP_META;
use leptos::prelude::*;

use super::labels::{slip_aria_text, slip_label_text, slip_value_text};
use super::stamp::WinlinkStamp;
use crate::i18n::t;

#[component]
pub(super) fn WinlinkSlip() -> impl IntoView {
  let fields = WINLINK_SLIP_META
    .iter()
    .map(|meta| {
      let key = meta.key;
      let label = meta.label;
      let value = meta.value;
      view! {
        <div data-key=key>
          <dt>{move || slip_label_text(label)}</dt>
          <dd>{move || slip_value_text(value)}</dd>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-wlk-slip" role="group" aria-label=Signal::derive(slip_aria_text)>
      <div class="md-wlk-slip-head">
        <span>{move || t("knowledge.wlk-slip-head")}</span>
        <span class="md-mono" aria-hidden="true">"WL·01"</span>
      </div>
      <div class="md-wlk-slip-body">
        <WinlinkStamp />
        <dl class="md-wlk-slip-fields">{fields}</dl>
      </div>
      <p class="md-wlk-slip-note">{move || t("knowledge.wlk-slip-note")}</p>
    </div>
  }
}
