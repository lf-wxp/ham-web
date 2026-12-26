//! NOAA APT 解码器页面：上传 APT 录音，交由 Web Worker 在后台线程解码。

use leptos::prelude::*;
use wasm_bindgen::JsValue;
use web_sys::File;

use crate::components::common::{DecodeIntake, PageContainer, PageHeader};
use crate::decode_session::{DecodeConfig, DecodeSession};
use crate::icons::IconKind;
use crate::ui::{ButtonLink, FileDropZone, Size, Variant};
use crate::util::set_title;

use super::apt_result_view::{AptRender, AptResultView};
use super::apt_worker::parse_message;
use crate::i18n::{t, tf};

/// 允许的最大 WAV 体积（字节）。
///
/// 解码会在 Worker 里把整段音频读入内存并重采样到 20800 Hz（每采样一个 `f32`），
/// 峰值内存可达文件体积的数倍。不设上限时，误选一个几百 MB 的录音会直接把标签页
/// 拖垮；96 MB 足够容纳 44.1 kHz 单声道约 15 分钟 —— 正好是一次典型过境的长度。
const MAX_BYTES: u64 = 96 * 1024 * 1024;

/// 解析 Worker 结果并把像素渲染成三张 PNG data URL；渲染失败当作解码失败。
fn parse_and_render(raw: &JsValue) -> Result<AptRender, String> {
  let p = parse_message(raw)?;
  AptRender::new(
    p.width,
    p.height,
    p.lines,
    p.source_sample_rate,
    p.duration_seconds,
    p.channel_a,
    p.channel_b,
    p.false_color,
  )
}

#[component]
pub fn AptDecoderPage() -> impl IntoView {
  set_title("radio.noaa-apt-decoder");

  let session = DecodeSession::new(DecodeConfig {
    codec: "apt",
    max_bytes: MAX_BYTES,
    transfer: false,
    parse: parse_and_render,
    too_large: |mb, max| tf("tools.file-too-large-about", &[mb, max]),
    timed_out: || t("tools.decoding-timed-out"),
    failed: || t("radio.decoding-failed-make-sure"),
  });
  let DecodeSession {
    result, file_name, ..
  } = session;

  let reset = move |_| session.reset();
  let on_file = Callback::new(move |file: File| session.start(file, || Ok(JsValue::NULL)));

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("radio.noaa-apt-decoder")
        subtitle=move || t("radio.audio-am-demodulation-image")
        actions=ViewFn::from(move || {
          view! {
            <ButtonLink href="/weather-sat" variant=Variant::Outline size=Size::Sm>
              {move || t("radio.receiving-quick-reference")}
            </ButtonLink>
          }
        })
      />

      <PageContainer class="space-y-5">
        <section class="border bg-card p-4 text-sm text-muted-foreground">
          <p>
            {move || t("radio.upload-apt-audio-received")}
            {move || t("common.decoding-runs-in-a")}
            {move || t("common.a-typical-pass-lasts")}
            <a href="/satellites" class="text-primary">{move || t("radio.pass-predictions")}</a>
            {move || t("radio.record-in-advance-the")}
          </p>
        </section>

        <section class="border bg-card p-4">
          <DecodeIntake state=session note=file_name>
            <FileDropZone
              on_file=on_file
              accept=".wav,audio/wav,audio/x-wav,audio/*"
              title=Signal::derive(move || t("tools.choose-an-apt-recording"))
              icon=IconKind::Satellite
              hint=Signal::derive(move || t("tools.recommended-record-with-rtl"))
              disabled=session.processing
            />
          </DecodeIntake>

          {move || {
            result.get().map(|r| {
              view! {
                <AptResultView render=r file_name=file_name.get_untracked() on_reset=Callback::new(reset) />
              }
            })
          }}
        </section>
      </PageContainer>
    </div>
  }
}
