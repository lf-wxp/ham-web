//! PSK31 解码器：上传 PSK31 录音（WAV），在浏览器本地解调为文本。
//!
//! 解码复用 `ham-web-core::psk31`（纯 Rust DSP），WAV 解析复用 `ham-web-apt`，音频不上传服务器。

use leptos::prelude::*;
use leptos::task::spawn_local;
use web_sys::File;

use crate::components::common::{DecodeIntake, DecodeIntakeState, PageContainer, PageHeader};
use crate::icons::IconKind;
use crate::ui::{Button, FileDropZone, NumberField, Size, Variant};
use crate::util::set_title;

use crate::i18n::{t, tf};

#[component]
pub fn PskDecodePage() -> impl IntoView {
  set_title("radio.psk31-decoder");

  let processing = RwSignal::new(false);
  let result = RwSignal::new(None::<String>);
  let error = RwSignal::new(None::<String>);
  let file_name = RwSignal::new(String::new());
  let center = RwSignal::new(1000.0f64);

  let on_file = Callback::new(move |file: File| {
    if processing.get_untracked() {
      return;
    }
    processing.set(true);
    error.set(None);
    result.set(None);
    file_name.set(file.name());
    let c = center.get_untracked();
    spawn_local(async move {
      let bytes = crate::decode_worker::read_file_bytes(&file).await;
      // 读取期间可能已经离页，此时既不必在主线程解码，也不能再写页面信号。
      if processing.is_disposed() {
        return;
      }
      match bytes {
        Ok(bytes) => match ham_web_apt::parse_wav(&bytes) {
          Ok((samples, rate)) => {
            let text = ham_web_core::psk31::decode_psk31(&samples, rate, c as f32);
            if text.is_empty() {
              error.set(Some(t("radio.no-text-decoded-make")));
            } else {
              result.set(Some(text));
            }
          }
          Err(_) => error.set(Some(t("radio.not-a-valid-wav"))),
        },
        Err(e) => error.set(Some(e)),
      }
      processing.set(false);
    });
  });

  let reset = move |_| {
    result.set(None);
    error.set(None);
    file_name.set(String::new());
  };

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("radio.psk31-decoder")
        subtitle=move || t("radio.bpsk-31-25-baud")
        actions=ViewFn::from(move || {
          view! {
            <a
              href="/modes"
              class="border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {move || t("radio.digital-modes-reference")}
            </a>
          }
        })
      />

      <PageContainer class="space-y-5">
        <section class=crate::kit::card_class_with("p-4 text-sm text-muted-foreground")>
          <p>
            {move || t("radio.upload-a-psk31-audio")}
            " "
            {move || t("radio.the-carrier-is-usually")}
          </p>
        </section>

        <section class=crate::kit::card_pad_class()>
          <DecodeIntake state=DecodeIntakeState::local(processing, result, error)>
            <div class="space-y-3">
              <FileDropZone
                on_file=on_file
                accept=".wav,audio/wav,audio/x-wav,audio/*"
                title=Signal::derive(move || t("radio.select-psk31-recording-wav"))
                icon=IconKind::AudioLines
                disabled=processing
                id="psk-file"
              />
              <label class="flex items-center gap-2 text-sm">
                <span class="text-xs text-muted-foreground">{move || t("radio.carrier-frequency-hz")}</span>
                <NumberField
                  value=Signal::derive(move || center.get().to_string())
                  on_change=Callback::new(move |v: String| {
                    if let Ok(v) = v.trim().parse::<f64>() {
                      center.set(v);
                    }
                  })
                  step=10.0
                  min=200.0
                  max=3000.0
                  class="w-28"
                  controls=false
                />
              </label>
            </div>
          </DecodeIntake>

          {move || {
            result.get().map(|text| {
              view! {
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-sm text-muted-foreground">{tf("radio.decoded", &[&file_name.get()])}</span>
                    <Button
                      variant=Variant::Outline
                      size=Size::Sm
                      on_click=reset
                    >
                      {t("radio.choose-another")}
                    </Button>
                  </div>
                  <pre class=crate::kit::tile_class("whitespace-pre-wrap break-words p-4 text-sm font-mono")>{text}</pre>
                </div>
              }
            })
          }}
        </section>
      </PageContainer>
    </div>
  }
}
