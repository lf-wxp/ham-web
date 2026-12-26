//! 接收机面板（题源 / 播放读数 / 阶段轨 / 走带 / 行为注）。
//!
//! 面板头 meta 只留可读计数（`A 类 · 35 题`）；语音不可用时在面板顶部给出 `role=alert`
//! 告警（`ModernCallout` 的 danger 语气自带该角色），播放键禁用、题面仍可读。

use leptos::prelude::*;

use super::ListenState;
use super::labels::receiver_meta;
use super::now::ListenNow;
use super::rail::ListenRail;
use super::source_row::ListenSourceRow;
use super::transport::ListenTransport;
use crate::i18n::t;
use crate::kit_modern::{CalloutTone, ModernCallout, ModernPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn ListenReceiver(state: ListenState) -> impl IntoView {
  view! {
    <ModernPanel
      class="md-listen-receiver"
      title=TextValue::i18n("exam.listen-receiver")
      meta=TextValue::from(Signal::derive(move || {
        receiver_meta(
          state.settings.with(|s| s.source),
          state.questions.with(|qs| qs.len()),
          state.loading.get(),
        )
      }))
      flush=true
    >
      {(!state.supported).then(|| {
        view! {
          <div class="md-listen-alert">
            <ModernCallout tone=CalloutTone::Danger>
              {move || t("exam.this-browser-does-not")}
            </ModernCallout>
          </div>
        }
      })}
      <ListenSourceRow state=state />
      <div class="md-listen-status">
        <ListenNow state=state />
        <ListenRail state=state />
      </div>
      <ListenTransport state=state />
      <div class="md-listen-notes">
        <span>{move || t("exam.listen-position-note")}</span>
      </div>
    </ModernPanel>
  }
}
