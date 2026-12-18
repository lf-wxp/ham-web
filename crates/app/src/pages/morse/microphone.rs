//! 两套皮肤共用的 CW 麦克风会话。解码结果跟随组件，音频资源只活到本次监听结束。

use ham_web_core::cw_decoder::Reception;
use js_sys::{Object, Reflect};
use leptos::prelude::*;
use leptos::task::spawn_local;
use wasm_bindgen::prelude::*;
use wasm_bindgen_futures::JsFuture;
use web_sys::{
  AnalyserNode, AudioContext, BiquadFilterNode, BiquadFilterType, MediaStream,
  MediaStreamConstraints, MediaStreamTrack,
};

use crate::i18n::t;
use crate::util::{js_error_message, window};

/// 轮询周期（毫秒）。点划时长按音频时钟算，不受定时器迟到影响。
const TICK_MS: i32 = 10;
/// 分析器只保留最近一段采样，缓冲开到上限可容忍约 0.7 秒的主线程卡顿（48 kHz）。
const FFT_SIZE: u32 = 32768;
/// 包络检测的块长（秒）。
const BLOCK_SECS: f64 = 0.005;
/// 600 Hz 时带宽约 40 Hz。
const FILTER_Q: f32 = 15.0;
/// 电平表不必每次轮询都重绘。
const METER_EVERY: u32 = 4;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Status {
  Idle,
  Starting,
  Listening,
}

#[derive(Clone, Copy)]
pub(super) struct Microphone {
  pub(super) supported: bool,
  pub(super) status: RwSignal<Status>,
  pub(super) error: RwSignal<Option<String>>,
  pub(super) tone: RwSignal<u32>,
  pub(super) text: RwSignal<String>,
  pub(super) pending: RwSignal<String>,
  pub(super) wpm: RwSignal<f64>,
  pub(super) level: RwSignal<f32>,
  pub(super) keyed: RwSignal<bool>,
  reception: StoredValue<Reception>,
  session: StoredValue<Option<Session>, LocalStorage>,
}

impl Microphone {
  pub(super) fn new() -> Self {
    let session = StoredValue::new_local(None);
    on_cleanup(move || session.set_value(None));
    Self {
      supported: window()
        .navigator()
        .media_devices()
        .is_ok_and(|devices| !devices.is_undefined() && !devices.is_null()),
      status: RwSignal::new(Status::Idle),
      error: RwSignal::new(None),
      tone: RwSignal::new(600),
      text: RwSignal::new(String::new()),
      pending: RwSignal::new(String::new()),
      wpm: RwSignal::new(0.0),
      level: RwSignal::new(0.0),
      keyed: RwSignal::new(false),
      reception: StoredValue::new(Reception::new()),
      session,
    }
  }

  pub(super) fn button_text(self) -> String {
    match self.status.get() {
      Status::Idle => t("morse.start-listening"),
      Status::Starting => t("morse.requesting-microphone"),
      Status::Listening => t("common.stop"),
    }
  }

  pub(super) fn toggle(self) {
    match self.status.get_untracked() {
      Status::Idle if self.supported => {
        self.error.set(None);
        self.status.set(Status::Starting);
        // 授权请求无法取消。卸载后仍要接收浏览器交回的流，让 Session 释放所有轨道。
        spawn_local(async move {
          if let Err(e) = self.start().await
            && self.status.try_get_untracked() == Some(Status::Starting)
          {
            self.stop();
            self.error.set(Some(error_message(&e)));
          }
        });
      }
      Status::Listening => self.stop(),
      Status::Idle | Status::Starting => {}
    }
  }

  async fn start(self) -> Result<(), JsValue> {
    let mut session = Session::request().await?;
    // 等待授权期间既可能调音，也可能离开页面；只用仍在场的最新读数。
    let (Some(Status::Starting), Some(hz)) = (
      self.status.try_get_untracked(),
      self.tone.try_get_untracked(),
    ) else {
      return Ok(());
    };
    let resume = session.connect(self, hz)?;
    // 恢复音频也可能一直挂起；先把资源交给组件，卸载不能依赖 Promise 返回。
    self.session.set_value(Some(session));
    resume.await?;
    if self.status.try_get_untracked() == Some(Status::Starting) {
      self.status.set(Status::Listening);
    }
    Ok(())
  }

  fn stop(self) {
    self.session.set_value(None);
    self.keyed.set(false);
    self.level.set(0.0);
    self.status.set(Status::Idle);
  }

  pub(super) fn set_tone(self, hz: u32) {
    self.tone.set(hz);
    self.session.with_value(|session| {
      if let Some(sampler) = session.as_ref().and_then(|s| s.sampler.as_ref()) {
        sampler.filter.frequency().set_value(hz as f32);
      }
    });
  }

  pub(super) fn clear(self) {
    self.reception.update_value(Reception::clear);
    self.text.set(String::new());
    self.pending.set(String::new());
  }
}

fn error_message(error: &JsValue) -> String {
  let denied = Reflect::get(error, &"name".into())
    .ok()
    .and_then(|name| name.as_string())
    .is_some_and(|name| name == "NotAllowedError");
  if denied {
    t("morse.no-microphone-permission-allow")
  } else {
    js_error_message(error)
  }
}

/// 从授权成功起就持有流，建图或注册定时器中途失败也走同一个释放路径。
struct Session {
  stream: MediaStream,
  ctx: Option<AudioContext>,
  sampler: Option<Sampler>,
}

struct Sampler {
  filter: BiquadFilterNode,
  interval: i32,
  _tick: Closure<dyn FnMut()>,
}

impl Session {
  async fn request() -> Result<Self, JsValue> {
    // 回声消除、降噪和自动增益会把稳定的单音当作噪声压掉。
    let audio = Object::new();
    for key in ["echoCancellation", "noiseSuppression", "autoGainControl"] {
      Reflect::set(&audio, &key.into(), &JsValue::FALSE)?;
    }
    let constraints = MediaStreamConstraints::new();
    constraints.set_audio(&audio);
    let devices = window().navigator().media_devices()?;
    let stream = JsFuture::from(devices.get_user_media_with_constraints(&constraints)?)
      .await?
      .dyn_into()?;
    Ok(Self {
      stream,
      ctx: None,
      sampler: None,
    })
  }

  fn connect(&mut self, mic: Microphone, hz: u32) -> Result<JsFuture, JsValue> {
    let ctx = self.ctx.insert(AudioContext::new()?);
    let source = ctx.create_media_stream_source(&self.stream)?;
    let filter = ctx.create_biquad_filter()?;
    filter.set_type(BiquadFilterType::Bandpass);
    filter.frequency().set_value(hz as f32);
    filter.q().set_value(FILTER_Q);
    let analyser = ctx.create_analyser()?;
    analyser.set_fft_size(FFT_SIZE);
    analyser.set_smoothing_time_constant(0.0);
    source.connect_with_audio_node(&filter)?;
    filter.connect_with_audio_node(&analyser)?;

    let tick = sampling_tick(ctx.clone(), analyser, mic);
    let interval = window().set_interval_with_callback_and_timeout_and_arguments_0(
      tick.as_ref().unchecked_ref(),
      TICK_MS,
    )?;
    self.sampler = Some(Sampler {
      filter,
      interval,
      _tick: tick,
    });
    Ok(JsFuture::from(ctx.resume()?))
  }
}

impl Drop for Session {
  fn drop(&mut self) {
    // 先停轮询，避免定时器读到已关闭的分析器。
    if let Some(sampler) = &self.sampler {
      window().clear_interval_with_handle(sampler.interval);
      let _ = sampler.filter.disconnect();
    }
    for track in self.stream.get_tracks() {
      if let Ok(track) = track.dyn_into::<MediaStreamTrack>() {
        track.stop();
      }
    }
    if let Some(ctx) = &self.ctx {
      let _ = ctx.close();
    }
  }
}

fn sampling_tick(
  clock: AudioContext,
  analyser: AnalyserNode,
  mic: Microphone,
) -> Closure<dyn FnMut()> {
  let mut buf = vec![0f32; FFT_SIZE as usize];
  let rate = f64::from(clock.sample_rate());
  let block = ((rate * BLOCK_SECS) as usize).max(1);
  let block_ms = block as f64 / rate * 1000.0;
  let mut processed = clock.current_time();
  let mut ticks = 0u32;
  Closure::<dyn FnMut()>::new(move || {
    if mic.status.try_get_untracked() != Some(Status::Listening) {
      return;
    }
    let mut fresh = ((clock.current_time() - processed) * rate) as usize;
    if fresh > buf.len() {
      // 标签页长时间挂起后，跳过已被分析器覆盖的部分。
      processed += (fresh - buf.len()) as f64 / rate;
      fresh = buf.len();
    }
    let blocks = fresh / block;
    if blocks == 0 {
      return;
    }
    analyser.get_float_time_domain_data(&mut buf);
    let start = buf.len() - blocks * block;
    processed += (blocks * block) as f64 / rate;
    ticks = ticks.wrapping_add(1);
    mic.reception.update_value(|dec| {
      let mut rms = 0.0;
      for chunk in buf[start..].chunks_exact(block) {
        rms = (chunk.iter().map(|x| x * x).sum::<f32>() / block as f32).sqrt();
        dec.push(rms, block_ms);
      }
      if mic.keyed.get_untracked() != dec.keyed() {
        mic.keyed.set(dec.keyed());
      }
      if mic.text.with_untracked(|text| text != dec.text()) {
        mic.text.set(dec.text().to_owned());
        mic.wpm.set(dec.wpm());
      }
      if mic
        .pending
        .with_untracked(|pending| pending != dec.pending())
      {
        mic.pending.set(dec.pending().to_owned());
      }
      if ticks.is_multiple_of(METER_EVERY) {
        mic.level.set(dec.relative(rms));
      }
    });
  })
}
