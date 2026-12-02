//! 麦克风 CW 解码：带通滤波 + 包络检测得到按键时序，交给核心解码器还原文字。

use crate::ui::{BarMeter, BarSize, ProgressTone};
use std::cell::RefCell;
use std::rc::Rc;

use ham_web_core::cw_decoder::Reception;
use js_sys::{Object, Reflect};
use leptos::prelude::*;
use leptos::task::spawn_local;
use wasm_bindgen::prelude::*;
use wasm_bindgen_futures::JsFuture;
use web_sys::{
  AnalyserNode, AudioContext, BiquadFilterNode, BiquadFilterType, MediaStream,
  MediaStreamConstraints,
};

use crate::i18n::{t, tf};
use crate::ui::{Button, Input, Size, Slider, Variant, card_title_class};
use crate::util::{copy_text, js_error_message, window};

/// 轮询周期（毫秒）。时序以音频时钟为准，定时器迟到不影响点划判断。
const TICK_MS: i32 = 10;
/// 分析缓冲：32768 点（`AnalyserNode` 上限）在 48 kHz 下约 680 ms。
///
/// 取的是「最近 N 个采样」的快照，定时器迟到超过这段时长就会丢样本；一丢样本，点划的
/// 起止时刻就对不上，页面卡顿时解码会整段发散。缓冲开到上限，可容忍约 0.7 s 的主线程卡顿。
const FFT_SIZE: u32 = 32768;
/// 包络检测的块长（秒）。
const BLOCK_SECS: f64 = 0.005;
/// 带通滤波器 Q 值：600 Hz 时带宽约 40 Hz。
const FILTER_Q: f32 = 15.0;
/// 每隔多少个周期刷新一次电平表。
const METER_EVERY: u32 = 4;

/// 运行中的音频链路。
struct Session {
  ctx: AudioContext,
  stream: MediaStream,
  filter: BiquadFilterNode,
  interval: i32,
  _tick: Closure<dyn FnMut()>,
}

impl Session {
  fn stop(self) {
    // 先停轮询再关音频上下文：反过来的话定时器还会读已关闭的 analyser。
    window().clear_interval_with_handle(self.interval);
    let _ = self.filter.disconnect();
    for t in self.stream.get_tracks() {
      if let Ok(t) = t.dyn_into::<web_sys::MediaStreamTrack>() {
        t.stop();
      }
    }
    let _ = self.ctx.close();
  }
}

fn audio_constraints() -> MediaStreamConstraints {
  // 关闭回声消除 / 降噪 / 自动增益：它们会把稳定的单音当作噪声压掉
  let audio = Object::new();
  for key in ["echoCancellation", "noiseSuppression", "autoGainControl"] {
    let _ = Reflect::set(&audio, &key.into(), &JsValue::FALSE);
  }
  let c = MediaStreamConstraints::new();
  c.set_audio(&audio);
  c
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Status {
  Idle,
  Starting,
  Listening,
}

#[component]
pub fn CwDecoder() -> impl IntoView {
  let supported = window().navigator().media_devices().is_ok();
  let status = RwSignal::new(Status::Idle);
  let error = RwSignal::new(None::<String>);
  let tone = RwSignal::new(600u32);
  let text = RwSignal::new(String::new());
  let pending = RwSignal::new(String::new());
  let target = RwSignal::new(String::new());
  let wpm = RwSignal::new(0.0f64);
  let level = RwSignal::new(0.0f32);
  let keyed = RwSignal::new(false);
  let session = StoredValue::new_local(None::<Session>);
  let reception = StoredValue::new_local(Rc::new(RefCell::new(Reception::new())));

  let stop = move || {
    if let Some(s) = session.try_update_value(Option::take).flatten() {
      s.stop();
    }
    keyed.set(false);
    level.set(0.0);
    status.set(Status::Idle);
  };

  let start = move || {
    error.set(None);
    status.set(Status::Starting);
    spawn_local(async move {
      let result: Result<Session, JsValue> = async {
        let devices = window().navigator().media_devices()?;
        let stream: MediaStream =
          JsFuture::from(devices.get_user_media_with_constraints(&audio_constraints())?)
            .await?
            .dyn_into()?;
        let ctx = AudioContext::new()?;
        let _ = ctx.resume();
        let source = ctx.create_media_stream_source(&stream)?;
        let filter = ctx.create_biquad_filter()?;
        filter.set_type(BiquadFilterType::Bandpass);
        #[allow(clippy::cast_precision_loss)]
        filter.frequency().set_value(tone.get_untracked() as f32);
        filter.q().set_value(FILTER_Q);
        let analyser: AnalyserNode = ctx.create_analyser()?;
        analyser.set_fft_size(FFT_SIZE);
        analyser.set_smoothing_time_constant(0.0);
        source.connect_with_audio_node(&filter)?;
        filter.connect_with_audio_node(&analyser)?;

        // 电平 → 按键时序 → 文字整条链路都在 `Reception` 里（同一份实现有单测），
        // 页面只负责按音频时钟切块并把块送进去。
        let dec = reception.get_value();
        let mut buf = vec![0f32; FFT_SIZE as usize];
        let clock = ctx.clone();
        let rate = f64::from(ctx.sample_rate());
        #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
        let block = ((rate * BLOCK_SECS) as usize).max(1);
        // 一块代表的音频时长（毫秒）：块长由采样数算出，所以主线程迟到不影响点划时长。
        #[allow(clippy::cast_precision_loss)]
        let block_ms = block as f64 / rate * 1000.0;
        // 已处理到的音频时间（秒）
        let mut processed = clock.current_time();
        let mut ticks = 0u32;
        let tick = Closure::<dyn FnMut()>::new(move || {
          let now = clock.current_time();
          #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
          let mut fresh = ((now - processed) * rate) as usize;
          if fresh > buf.len() {
            // 标签页被挂起过：丢弃缓冲之外的部分
            #[allow(clippy::cast_precision_loss)]
            let skipped = (fresh - buf.len()) as f64 / rate;
            processed += skipped;
            fresh = buf.len();
          }
          let blocks = fresh / block;
          if blocks == 0 {
            return;
          }
          analyser.get_float_time_domain_data(&mut buf);
          let start = buf.len() - blocks * block;
          let mut d = dec.borrow_mut();
          let mut rms = 0.0;
          for chunk in buf[start..].chunks_exact(block) {
            #[allow(clippy::cast_precision_loss)]
            {
              rms = (chunk.iter().map(|x| x * x).sum::<f32>() / block as f32).sqrt();
            }
            d.push(rms, block_ms);
          }
          #[allow(clippy::cast_precision_loss)]
          {
            processed += (blocks * block) as f64 / rate;
          }
          if keyed.get_untracked() != d.keyed() {
            keyed.set(d.keyed());
          }
          if text.with_untracked(|t| t != d.text()) {
            text.set(d.text().to_owned());
            wpm.set(d.wpm());
          }
          if pending.with_untracked(|p| p != d.pending()) {
            pending.set(d.pending().to_owned());
          }
          ticks = ticks.wrapping_add(1);
          if ticks.is_multiple_of(METER_EVERY) {
            level.set(d.relative(rms));
          }
        });
        let interval = window().set_interval_with_callback_and_timeout_and_arguments_0(
          tick.as_ref().unchecked_ref(),
          TICK_MS,
        )?;
        Ok(Session {
          ctx,
          stream,
          filter,
          interval,
          _tick: tick,
        })
      }
      .await;
      match result {
        // 用户在等待授权时离开了页面或点了停止
        Ok(s) if status.try_get_untracked() != Some(Status::Starting) => s.stop(),
        Ok(s) => {
          session.set_value(Some(s));
          status.set(Status::Listening);
        }
        Err(e) => {
          let denied = Reflect::get(&e, &"name".into())
            .ok()
            .and_then(|n| n.as_string())
            .is_some_and(|n| n == "NotAllowedError");
          error.set(Some(if denied {
            t("morse.no-microphone-permission-allow")
          } else {
            js_error_message(&e)
          }));
          status.set(Status::Idle);
        }
      }
    });
  };

  let set_tone = move |hz: u32| {
    tone.set(hz);
    session.with_value(|s| {
      if let Some(s) = s {
        #[allow(clippy::cast_precision_loss)]
        s.filter.frequency().set_value(hz as f32);
      }
    });
  };

  let clear = move || {
    reception.with_value(|d| d.borrow_mut().clear());
    text.set(String::new());
    pending.set(String::new());
  };

  on_cleanup(move || {
    if let Some(s) = session.try_update_value(Option::take).flatten() {
      s.stop();
    }
  });

  view! {
    <section class=crate::kit::card_class() aria-labelledby="cw-decoder-title">
      <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
        <div class="mr-auto">
          <h2 id="cw-decoder-title" class=card_title_class("")>{move || t("morse.cw-decoding-microphone")}</h2>
          <p class="text-xs text-muted-foreground">{move || t("morse.hold-the-microphone-near")}</p>
        </div>
        <Button
          variant=Variant::Default
          size=Size::Sm
          disabled=Signal::derive(move || !supported || status.get() == Status::Starting)
          on_click=Callback::new(move |_| if status.get_untracked() == Status::Idle { start() } else { stop() })
        >
          {move || match status.get() {
            Status::Idle => t("morse.start-listening"),
            Status::Starting => t("morse.requesting-microphone"),
            Status::Listening => t("common.stop"),
          }}
        </Button>
      </div>
      <div class="space-y-3 p-4">
        {(!supported).then(|| view! {
          <p role="alert" class="text-sm text-gold-text">{move || t("morse.this-browser-cannot-access")}</p>
        })}
        {move || error.get().map(|e| view! { <p role="alert" class="text-sm text-hp-text">{e}</p> })}
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <label class="inline-flex items-center gap-2">
            {move || t("morse.tone")}
            <Slider
              value=Signal::derive(move || f64::from(tone.get()))
              on_change=Callback::new(move |v: f64| set_tone(v.round() as u32))
              min=300.0
              max=1200.0
              step=10.0
              class="w-32"
              aria_label=Signal::derive(move || t("morse.tone-frequency"))
              aria_valuetext=Signal::derive(move || format!("{} Hz", tone.get()))
            />
            <span class="w-14 tabular-nums text-foreground">{move || format!("{} Hz", tone.get())}</span>
          </label>
          <span class="inline-flex items-center gap-1.5">
            <span
              class=move || if keyed.get() { "h-2.5 w-2.5 bg-win/70" } else { "h-2.5 w-2.5 bg-muted-foreground/30" }
              aria-hidden="true"
            ></span>
            {move || t("morse.key")}
          </span>
          // `div` 而不是 `span`：`BarMeter` 渲染 `<div>`，span 包 div 是非法嵌套。
          <div class="inline-flex items-center gap-1.5">
            {move || t("morse.level")}
            <BarMeter
              value=Signal::derive(move || f64::from(level.get()) * 100.0)
              size=BarSize::Sm
              class="w-24"
            />
          </div>
          <span class="tabular-nums" data-testid="cw-wpm">
            {move || if text.with(String::is_empty) { t("morse.speed") } else { tf("common.speed-wpm-approx", &[&format!("{:.0}", wpm.get())]) }}
          </span>
        </div>
        <div
          role="log"
          aria-label=move || t("morse.decoded-result")
          class="min-h-24 whitespace-pre-wrap break-all bg-inset p-3 font-mono text-sm leading-relaxed"
        >
          {move || text.get()}
          <span class="text-muted-foreground">{move || pending.get()}</span>
          {move || (text.with(String::is_empty) && pending.with(String::is_empty)).then(|| view! {
            <span class="text-muted-foreground">{move || if status.get() == Status::Listening { t("morse.listening") } else { t("morse.the-decoded-result-appears") }}</span>
          })}
        </div>
        <div class="space-y-2">
          <label class="flex items-center gap-2 text-xs text-muted-foreground">
            {move || t("morse.reference-text")}
            <Input
              value=target
              on_change=Callback::new(move |v: String| target.set(v))
              placeholder=Signal::derive(move || t("morse.enter-target-text-and"))
              class="h-8 min-w-0 flex-1 px-2 font-mono uppercase"
            />
          </label>
          {move || {
            let t: String = target
              .get()
              .chars()
              .filter(|c| !c.is_whitespace())
              .map(|c| c.to_ascii_uppercase())
              .collect();
            let d: String = text
              .get()
              .chars()
              .filter(|c| !c.is_whitespace())
              .map(|c| c.to_ascii_uppercase())
              .collect();
            if t.is_empty() {
              return ().into_any();
            }
            let matched = t.chars().zip(d.chars()).take_while(|(a, b)| a == b).count();
            let total = t.chars().count();
            let pct = if total == 0 { 0.0 } else { matched as f64 / total as f64 * 100.0 };
            view! {
              <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <span class="tabular-nums">{tf("common.matched", &[&(matched).to_string(), &(total).to_string()])}</span>
                <BarMeter
                  value=pct
                  tone=ProgressTone::Green
                  size=BarSize::Sm
                  class="flex-1"
                />
              </div>
            }.into_any()
          }}
        </div>
        <div class="flex gap-2">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| clear())
          >{move || t("learning.clear")}</Button>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| text.with_untracked(|t| copy_text(t.trim())))
          >{move || t("morse.copy")}</Button>
        </div>
      </div>
    </section>
  }
}
