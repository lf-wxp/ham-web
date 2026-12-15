//! 现代风首屏的交互式传播模拟：原来的「发射塔 + 同心电波」现在是可调节的传播路径示意。
//!
//! 视觉沿用首页主视觉自己的语言 —— 极光、几何外圆、虚线内圈、垂直轴线、月晕与地平线网格，
//! 只把「塔在发波」这一层做成可交互。读数、场景、方式/昼夜与三列滑杆按流程竖排，不再把
//! 控件压在插画上。数学在 `ham_web_core::propagation`（纯逻辑 + 单测），这里只画 SVG 与控件。

use ham_web_core::propagation::{
  HEIGHT_MAX_M, HEIGHT_MIN_M, LabReading, Mode, POWER_MAX_KW, POWER_MIN_KW, format_distance,
  format_frequency, index_from_freq,
};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::{Chip, ChipGroup, Slider};

/// 地平线高度（viewBox 坐标）。
const GROUND_Y: f64 = 200.0;
/// 发射塔中心线。
const TX_X: f64 = 210.0;
/// 近端接收机。
const RX1_X: f64 = 302.0;
/// 远端接收机。
const RX2_X: f64 = 368.0;

/// 画面内文字的模式词条 key。
pub(super) const fn mode_key(mode: Mode) -> &'static str {
  match mode {
    Mode::Ground => "home.prop-mode-ground",
    Mode::Sky => "home.prop-mode-sky",
    Mode::Space => "home.prop-mode-space",
  }
}

/// 三档路径的透明度：当前方式是主角，另外两条只留轮廓。
fn emphasis(mode: Mode, want: Mode) -> f64 {
  if mode == want { 1.0 } else { 0.16 }
}

#[component]
pub(super) fn PropagationLab(
  /// 频率滑杆刻度（0–1000，对数）与下面三档参数由 `ModernHero` 持有：
  /// 首屏左侧要同时显示读数，状态必须提到共同父级。
  freq_index: RwSignal<f64>,
  power_kw: RwSignal<f64>,
  height_m: RwSignal<f64>,
  night: RwSignal<bool>,
  reading: Memo<LabReading>,
) -> impl IntoView {
  let mode = move || reading.get().mode;
  let freq_text = move || format_frequency(reading.get().freq_mhz);

  let pick_mode = Callback::new(move |key: String| {
    let Some(m) = Mode::ALL.into_iter().find(|m| m.key() == key) else {
      return;
    };
    freq_index.set(index_from_freq(m.preset_mhz()));
  });
  let pick_period = Callback::new(move |key: String| night.set(key == "night"));

  // 天线高度决定塔高：10 m 时 80px，300 m 时 140px（viewBox 坐标）。
  let mast = move || {
    80.0
      + (height_m.get().clamp(HEIGHT_MIN_M, HEIGHT_MAX_M) - HEIGHT_MIN_M)
        / (HEIGHT_MAX_M - HEIGHT_MIN_M)
        * 60.0
  };
  let tx_top = move || GROUND_Y - mast();

  // 主路径与它的静态辉光底线共用同一段几何：辉光是另一条不动的粗线，
  // 不给会无限流动的虚线挂 `filter`（滤镜每帧都要重栅格化）。
  let sky_path = move || {
    format!(
      "M{TX_X} {:.1} C232 {:.1} 252 84 274 76 C308 84 342 150 368 196",
      tx_top(),
      tx_top() - 24.0,
    )
  };
  let space_path = move || {
    format!(
      "M{TX_X} {:.1} Q262 {:.1} {RX1_X} 194",
      tx_top(),
      tx_top() - 20.0
    )
  };

  let scene_label = move || {
    let r = reading.get();
    let mode = t(mode_key(r.mode));
    let freq = format_frequency(r.freq_mhz);
    let coverage = format_distance(r.coverage_km);
    tf("home.prop-scene-label", &[&mode, &freq, &coverage])
  };

  view! {
    <div class="md-lab-body">
      <div class="md-hero-art md-home-art">
        <div class="md-aurora" aria-hidden="true"></div>
        <svg
          class="md-lab-scene"
          viewBox="0 20 420 210"
          role="img"
          aria-label=scene_label
          data-night=move || if night.get() { "1" } else { "0" }
        >
        <defs>
          <linearGradient id="md-lab-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0.85" />
            <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0.1" />
          </linearGradient>
          <linearGradient id="md-lab-mast" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0.95" />
            <stop offset="100%" stop-color="var(--md-blue)" stop-opacity="0.25" />
          </linearGradient>
          // 竖线 / 横线的包围盒宽或高为 0，`objectBoundingBox` 的渐变描边不会渲染：
          // 这两条线的渐变必须用用户坐标。
          <linearGradient
            id="md-lab-horizon"
            gradientUnits="userSpaceOnUse"
            x1="8"
            y1="0"
            x2="412"
            y2="0"
          >
            <stop offset="0%" stop-color="var(--md-violet)" stop-opacity="0" />
            <stop offset="50%" stop-color="var(--md-blue)" stop-opacity="0.55" />
            <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0" />
          </linearGradient>
          <linearGradient
            id="md-lab-axis"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="20"
            x2="0"
            y2="230"
          >
            <stop offset="0%" stop-color="var(--md-blue)" stop-opacity="0" />
            <stop offset="22%" stop-color="var(--md-blue)" stop-opacity="0.18" />
            <stop offset="78%" stop-color="var(--md-blue)" stop-opacity="0.18" />
            <stop offset="100%" stop-color="var(--md-blue)" stop-opacity="0" />
          </linearGradient>
          <radialGradient id="md-lab-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--md-lab-halo)" stop-opacity="0.5" />
            <stop offset="42%" stop-color="var(--md-violet)" stop-opacity="0.14" />
            <stop offset="72%" stop-color="var(--md-violet)" stop-opacity="0" />
            <stop offset="100%" stop-color="var(--md-violet)" stop-opacity="0" />
          </radialGradient>
        </defs>

        // ---- 几何底盘：2:1 宽画幅里的正圆底盘 / 轴 / 虚线内圈 / 月晕 ----
        // 保持正圆不拉伸成椭圆；按 2:1 画幅收小半径，让圆完整落在 y=20..230 内，
        // 既不靠容器上下硬裁切，也不改变图形本身的形状。
        <circle class="md-lab-chassis" cx="210" cy="125" r="98" />
        <line class="md-lab-axis" x1="210" y1="20" x2="210" y2="230" />
        <circle class="md-lab-chassis-dash" cx="210" cy="125" r="74" />
        <circle class="md-lab-halo" cx="210" cy="110" r="88" fill="url(#md-lab-halo)" />

        // 星点：夜间才亮。
        <g class="md-lab-stars" aria-hidden="true">
          <circle cx="52" cy="50" r="1.6" />
          <circle cx="96" cy="34" r="1.1" />
          <circle cx="352" cy="58" r="1.6" />
          <circle cx="392" cy="38" r="1.1" />
          <circle cx="330" cy="26" r="1" />
          <circle cx="24" cy="112" r="1" />
        </g>

        // ---- 电离层：天波的反射面 ----
        <g aria-hidden="true">
          <path
            class="md-lab-iono-line"
            d="M8 66 C78 50 140 76 210 62 S342 76 412 58"
            opacity=move || if mode() == Mode::Sky { 0.8 } else { 0.28 }
          />
          <path
            class="md-lab-iono-line"
            d="M8 82 C78 68 140 92 210 80 S342 92 412 76"
            stroke-dasharray="5 8"
            opacity=move || if mode() == Mode::Sky { 0.45 } else { 0.16 }
          />
        </g>

        // ---- 远山 + 地平线 ----
        <path d="M0 200 L60 168 L108 186 L150 162 L210 192 L268 158 L322 188 L368 170 L420 200 Z" fill="var(--md-blue)" opacity="0.10" />
        <path d="M0 200 L52 182 L96 196 L150 176 L210 198 L270 180 L330 196 L378 184 L420 200 Z" fill="var(--md-violet)" opacity="0.12" />
        <path class="md-lab-horizon" d="M8 200h404" />

        // ---- 地波：沿地表绕射 ----
        <g
          class="md-lab-wave-group"
          opacity=move || emphasis(mode(), Mode::Ground)
          data-active=move || (mode() == Mode::Ground).then_some("1")
        >
          <path class="md-lab-glow md-lab-wave-ground" d="M196 198 C242 184 300 186 368 196" />
          <path
            class="md-lab-wave md-lab-wave-ground"
            d="M196 198 C242 184 300 186 368 196"
            stroke-width=move || if mode() == Mode::Ground { 2.6 } else { 1.3 }
          />
          <path
            class="md-lab-wave md-lab-wave-ground md-lab-wave-echo"
            d="M196 198 C254 176 330 190 404 196"
          />
        </g>

        // ---- 天波：电离层折射 ----
        <g
          class="md-lab-wave-group"
          opacity=move || emphasis(mode(), Mode::Sky)
          data-active=move || (mode() == Mode::Sky).then_some("1")
        >
          <path class="md-lab-glow md-lab-wave-sky" d=sky_path />
          <path
            class="md-lab-wave md-lab-wave-sky"
            d=sky_path
            stroke-width=move || if mode() == Mode::Sky { 2.6 } else { 1.3 }
          />
          <path
            class="md-lab-wave md-lab-wave-sky md-lab-wave-echo"
            d="M274 76 C312 92 342 150 368 196"
          />
          <circle class="md-lab-bounce" cx="274" cy="76" r="3.4" />
        </g>

        // ---- 空间波：视距直传 ----
        <g
          class="md-lab-wave-group"
          opacity=move || emphasis(mode(), Mode::Space)
          data-active=move || (mode() == Mode::Space).then_some("1")
        >
          <path class="md-lab-glow md-lab-wave-space" d=space_path />
          <path
            class="md-lab-wave md-lab-wave-space"
            d=space_path
            stroke-width=move || if mode() == Mode::Space { 2.6 } else { 1.3 }
          />
          <path
            class="md-lab-wave md-lab-wave-space md-lab-wave-echo"
            d=move || format!("M{TX_X} {:.1} Q292 {:.1} 404 196", tx_top(), tx_top() + 50.0)
          />
        </g>

        // ---- 发射塔 ----
        <g class="md-lab-tower" aria-hidden="true">
          <rect
            x=TX_X - 19.0
            y=GROUND_Y - 4.0
            width="38"
            height="7"
            rx="2"
            fill="var(--md-surface-3)"
          />
          <path
            d=move || {
              format!(
                "M{:.1} {GROUND_Y} L{TX_X} {:.1} L{:.1} {GROUND_Y}",
                TX_X - 14.0,
                tx_top(),
                TX_X + 14.0,
              )
            }
          />
          {(1..=4)
            .map(|i| {
              let at = i as f64 / 5.0;
              view! {
                <path
                  class="md-lab-tower-rung"
                  d=move || {
                    format!(
                      "M{:.1} {:.1} L{:.1} {:.1}",
                      TX_X - 14.0 + at * 14.0,
                      GROUND_Y - mast() * at,
                      TX_X + 14.0 - at * 14.0,
                      GROUND_Y - mast() * at,
                    )
                  }
                />
              }
            })
            .collect_view()}
          <circle cx=TX_X cy=tx_top r="4.5" class="md-lab-beacon" />
          <circle cx=TX_X cy=tx_top r="9" class="md-lab-beacon-ring" />
          <circle cx=TX_X cy=tx_top r="26" class="md-lab-ring-echo" opacity="0.4" />
          <circle cx=TX_X cy=tx_top r="39" class="md-lab-ring-echo" opacity="0.22" />
        </g>

        // ---- 同心电波：功率越大越亮 ----
        <g fill="none" aria-hidden="true">
          // 三圈错峰的负相位写在 CSS 的 `:nth-of-type`，不在这里拼行内 style。
          {(0..3)
            .map(|_| {
              view! {
                <circle
                  cx=TX_X
                  cy=tx_top
                  r="28"
                  class="md-lab-ring"
                  stroke-opacity=move || 0.28 + power_kw.get() / 260.0
                />
              }
            })
            .collect_view()}
        </g>

        // ---- 接收端：两台地面站，近端 / 远端 ----
        <g class="md-lab-rx" aria-hidden="true">
          <path d=format!("M{RX1_X} 199 L{RX1_X} 186 L{:.1} 181 L{:.1} 186 L{:.1} 199 Z", RX1_X + 6.0, RX1_X + 12.0, RX1_X + 12.0) />
          <path d=format!("M{:.1} 181 L{:.1} 170", RX1_X + 6.0, RX1_X + 6.0) />
          <circle cx=RX1_X + 6.0 cy="168" r="2.4" class="md-lab-rx-led" />

          <path d=format!("M{RX2_X} 199 L{RX2_X} 176 L{:.1} 170 L{:.1} 176 L{:.1} 199 Z", RX2_X + 7.0, RX2_X + 14.0, RX2_X + 14.0) />
          <path d=format!("M{:.1} 176 L{:.1} 158", RX2_X + 7.0, RX2_X + 7.0) />
          <circle cx=RX2_X + 7.0 cy="155" r="3" class="md-lab-rx-led" />
        </g>
        </svg>
      </div>

      <div class="md-lab-chips">
        <ChipGroup
          value=Signal::derive(move || mode().key().to_owned())
          on_change=pick_mode
          aria_label=Signal::derive(move || t("log.field-propagation"))
        >
          <Chip value="ground">{move || t("home.prop-mode-ground")}</Chip>
          <Chip value="sky">{move || t("home.prop-mode-sky")}</Chip>
          <Chip value="space">{move || t("home.prop-mode-space")}</Chip>
        </ChipGroup>
        <ChipGroup
          value=Signal::derive(move || if night.get() { "night".to_owned() } else { "day".to_owned() })
          on_change=pick_period
          aria_label=Signal::derive(move || t("home.propagation-period"))
        >
          <Chip value="day">{move || t("radio.day")}</Chip>
          <Chip value="night">{move || t("radio.night")}</Chip>
        </ChipGroup>
      </div>

      <div class="md-lab-controls">
        <div class="md-lab-control">
          <div class="md-lab-control-head">
            <span class="md-label">{move || t("home.prop-frequency")}</span>
            <span class="md-lab-control-value">{freq_text}</span>
          </div>
          <Slider
            value=Signal::derive(move || freq_index.get())
            on_change=Callback::new(move |v| freq_index.set(v))
            min=0.0
            max=1_000.0
            step=1.0
            aria_label=Signal::derive(move || t("home.prop-frequency"))
            aria_valuetext=Signal::derive(freq_text)
          />
        </div>
        <div class="md-lab-control">
          <div class="md-lab-control-head">
            <span class="md-label">{move || t("home.prop-power")}</span>
            <span class="md-lab-control-value">
              {move || format!("{:.0} kW", power_kw.get())}
            </span>
          </div>
          <Slider
            value=Signal::derive(move || power_kw.get())
            on_change=Callback::new(move |v| power_kw.set(v))
            min=POWER_MIN_KW
            max=POWER_MAX_KW
            step=1.0
            aria_label=Signal::derive(move || t("home.prop-power"))
            aria_valuetext=Signal::derive(move || format!("{:.0} kW", power_kw.get()))
          />
        </div>
        <div class="md-lab-control">
          <div class="md-lab-control-head">
            <span class="md-label">{move || t("home.prop-height")}</span>
            <span class="md-lab-control-value">
              {move || format!("{:.0} m", height_m.get())}
            </span>
          </div>
          <Slider
            value=Signal::derive(move || height_m.get())
            on_change=Callback::new(move |v| height_m.set(v))
            min=HEIGHT_MIN_M
            max=HEIGHT_MAX_M
            step=5.0
            aria_label=Signal::derive(move || t("home.prop-height"))
            aria_valuetext=Signal::derive(move || format!("{:.0} m", height_m.get()))
          />
        </div>
      </div>

      <p class="md-home-note md-lab-note">
        {move || tf("home.prop-note", &[&format_distance(reading.get().reference_km)])}
      </p>
    </div>
  }
}
