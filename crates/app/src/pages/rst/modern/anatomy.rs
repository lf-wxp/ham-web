//! 报告结构：一份 599 的解剖（5 / 9 / 9 三个数字位 + 试听 S9）与三条常用报告。
//!
//! 数字位是锚点链接，点一下跳到对应通道表（与索引共用 2s 高亮）；
//! 报法行是静态内容（token / 标题 / 说明 / 位数都来自 `RST_EXAMPLES`）。

use ham_web_core::rst::{READABILITY, RST_EXAMPLES, SIGNAL_STRENGTH, TONE};
use leptos::prelude::*;

use super::super::audio::SignalPlayer;
use super::{
  ANATOMY_ID, ANATOMY_TITLE_ID, R_ID, S_ID, T_ID, anatomy_meta_text, range_text, report_note_text,
};
use crate::after_paint::is_plain_click;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::{Badge, Button, Size, TextValue, Variant};

#[component]
pub(super) fn RstAnatomy(on_jump: Callback<&'static str>) -> impl IntoView {
  let meta = TextValue::from(Signal::derive(anatomy_meta_text));

  let player = SignalPlayer::new();
  let s9 = SIGNAL_STRENGTH.len().saturating_sub(1);
  let s9_code = SIGNAL_STRENGTH.last().map_or("S9", |&(code, _)| code);
  let preview = move || tf("common.preview", &[s9_code]);

  view! {
    <ModernPanel
      id=ANATOMY_ID
      tabindex="-1"
      aria_labelledby=ANATOMY_TITLE_ID
      title_id=ANATOMY_TITLE_ID
      class="md-rst-anatomy"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rst-anatomy-panel")
      meta=meta
    >
      <div class="md-rst-anatomy-body">
        <div class="md-rst-report">
          <div class="md-rst-report-head">
            <span class="md-rst-report-kicker md-mono">
              {move || t("knowledge.rst-report-kicker")}
            </span>
            <Badge>{move || t("knowledge.rst-sample-tag")}</Badge>
          </div>

          <div class="md-rst-report-digits">
            {[
              (READABILITY.len(), "knowledge.rst-digit-r", R_ID),
              (SIGNAL_STRENGTH.len(), "knowledge.rst-digit-s", S_ID),
              (TONE.len(), "knowledge.rst-digit-t", T_ID),
            ]
              .into_iter()
              .map(|(count, label_key, target)| {
                view! {
                  <a
                    class="md-rst-digit"
                    href=format!("#{target}")
                    on:click=move |ev| {
                      if !is_plain_click(&ev) {
                        return;
                      }
                      ev.prevent_default();
                      on_jump.run(target);
                    }
                  >
                    <span class="md-rst-digit-no md-mono">{count}</span>
                    <span class="md-rst-digit-label">{move || t(label_key)}</span>
                    <span class="md-rst-digit-range md-mono">
                      {range_text(count)}
                    </span>
                  </a>
                }
              })
              .collect_view()}
          </div>

          <div class="md-rst-report-actions">
            <Button
              variant=Variant::Outline
              size=Size::Sm
              aria_label=Signal::derive(move || tf("knowledge.rst-play-s9-aria", &[&preview()]))
              on_click=Callback::new(move |()| player.preview(s9))
            >
              {preview}
            </Button>
            <span class="md-rst-report-note">{move || report_note_text()}</span>
          </div>

          <p class="md-rst-report-foot">{move || t("knowledge.rst-report-foot")}</p>
        </div>

        <div class="md-rst-forms">
          {RST_EXAMPLES
            .iter()
            .map(|&(token, desc)| {
              let (title_key, len_key) = match token {
                "59" => ("knowledge.rst-example-voice", "knowledge.rst-example-two"),
                "599" => ("knowledge.rst-example-cw", "knowledge.rst-example-three"),
                _ => ("knowledge.rst-example-rule", "radio.rule"),
              };
              view! {
                <div class="md-rst-form">
                  <span class="md-rst-form-token md-mono">{token}</span>
                  <span class="md-rst-form-main">
                    <b>{move || t(title_key)}</b>
                    <span>{move || kt_tracked(desc)}</span>
                  </span>
                  <span class="md-rst-form-len md-mono">{move || t(len_key)}</span>
                </div>
              }
            })
            .collect_view()}
          <p class="md-rst-forms-foot">{move || t("knowledge.rst-forms-foot")}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
