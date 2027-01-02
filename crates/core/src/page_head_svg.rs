//! 页头示意 SVG 的响应式重绘几何。
//!
//! 窄屏页头右栏落到页头下方并铺满宽度时，图形不能横向拉伸、也不能把卡片等比拉高：
//! 保持图形自身高度上限不变，把 viewBox 宽度按当前显示宽度重算，再按新坐标系排布
//! 网格、曲线、节点与标签。这里只做纯计算，DOM 观察与渲染在 `crates/app`。

use std::fmt::Write;

/// 过境窗原始 viewBox 宽高与窄屏高度上限（与 `60-weather-sat.css` / 设计板一致）。
pub const PASS_VIEW_WIDTH: f64 = 280.0;
pub const PASS_VIEW_HEIGHT: f64 = 156.0;
pub const PASS_MAX_HEIGHT: f64 = 165.0;

/// SSTV 接收屏原始 viewBox 宽高与窄屏高度上限。
pub const SSTV_VIEW_WIDTH: f64 = 240.0;
pub const SSTV_VIEW_HEIGHT: f64 = 135.0;
pub const SSTV_MAX_HEIGHT: f64 = 167.0;

fn num(value: f64) -> String {
  let rounded = (value * 100.0).round() / 100.0;
  let value = if rounded == 0.0 { 0.0 } else { rounded };
  if value.fract() == 0.0 {
    format!("{value:.0}")
  } else {
    let mut text = format!("{value:.2}");
    while text.ends_with('0') {
      text.pop();
    }
    text
  }
}

/// 按当前显示宽度算出新的 viewBox 宽度：显示高度不超过 `max_height`，
/// 宽度未超过原始比例时保持原 viewBox 宽度。
pub fn redraw_view_width(
  display_width: f64,
  base_width: f64,
  view_height: f64,
  max_height: f64,
) -> f64 {
  if !display_width.is_finite() || display_width <= 0.0 || base_width <= 0.0 || view_height <= 0.0 {
    return base_width;
  }
  let natural_height = display_width * view_height / base_width;
  let display_height = natural_height.min(max_height);
  if display_height <= 0.0 {
    return base_width;
  }
  (view_height * display_width / display_height).max(base_width)
}

/// 过境窗在美国气象卫星页头的重绘几何（viewBox 坐标系）。
pub struct WeatherPassGeometry {
  pub view_box: String,
  pub h_grid: String,
  pub v_grid: String,
  pub horizon: String,
  pub arc: String,
  pub center_line: String,
  pub satellite_rect_x: String,
  pub satellite_marks: String,
  pub window_bar: String,
  pub tca_x: String,
  pub los_x: String,
  pub pass_x: String,
}

/// 气象卫星接收页头过境窗几何：横向展开弧线与时间窗，图标 / 字号保持不变。
pub fn weather_pass_geometry(display_width: f64) -> WeatherPassGeometry {
  let vw = redraw_view_width(
    display_width,
    PASS_VIEW_WIDTH,
    PASS_VIEW_HEIGHT,
    PASS_MAX_HEIGHT,
  );
  let right = vw - 8.0;
  let cx = vw / 2.0;
  let h_grid = [26.0, 56.0, 86.0, 116.0]
    .iter()
    .map(|y| format!("M8 {y}H{}", num(right)))
    .collect::<Vec<_>>()
    .join("");
  let v_grid = [0.2, 0.4, 0.6, 0.8]
    .iter()
    .map(|t| format!("M{} 20v108", num(vw * t)))
    .collect::<Vec<_>>()
    .join("");
  WeatherPassGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(PASS_VIEW_HEIGHT)),
    h_grid,
    v_grid,
    horizon: format!("M8 124H{}", num(right)),
    arc: format!("M10 124Q{} -6 {} 124", num(cx), num(vw - 10.0)),
    center_line: format!("M{} 124v-64", num(cx)),
    satellite_rect_x: num(cx - 5.0),
    satellite_marks: format!(
      "M{} 59h-7M{} 59h7M{} 54v-3M{} 54v-3",
      num(cx - 5.0),
      num(cx + 5.0),
      num(cx - 3.0),
      num(cx + 3.0)
    ),
    window_bar: format!(
      "M10 134H{}M10 134v5M{} 134v5",
      num(vw - 10.0),
      num(vw - 10.0)
    ),
    tca_x: num(cx),
    los_x: num(vw - 10.0),
    pass_x: num(cx),
  }
}

/// SSTV 接收屏在美国气象卫星页头的重绘几何（viewBox 坐标系）。
pub struct SstvScreenGeometry {
  pub view_box: String,
  pub frame_width: String,
  pub scan_lines: String,
  pub sun_x: String,
  pub wave: String,
  pub baseline: String,
  pub corners: String,
  pub dashed: String,
}

fn rel_path(start_x: f64, start_y: f64, segments: &[(&str, &[f64])], sx: f64) -> String {
  let mut d = format!("M{} {}", num(start_x), num(start_y));
  for (cmd, vals) in segments {
    d.push(' ');
    d.push_str(cmd);
    d.push(' ');
    let parts: Vec<String> = vals
      .iter()
      .enumerate()
      .map(|(i, v)| if i % 2 == 0 { num(v * sx) } else { num(*v) })
      .collect();
    d.push_str(&parts.join(" "));
  }
  d
}

/// SSTV 慢扫描电视页头接收屏几何：横向拉长波形与扫描线，太阳 / 光标保持正圆。
pub fn sstv_screen_geometry(display_width: f64) -> SstvScreenGeometry {
  let vw = redraw_view_width(
    display_width,
    SSTV_VIEW_WIDTH,
    SSTV_VIEW_HEIGHT,
    SSTV_MAX_HEIGHT,
  );
  let right = vw - 8.0;
  let sun_x = 8.0 + (vw - 16.0) * (148.0 / 224.0);
  let sx = (vw - 64.0) / 176.0;
  let wave = rel_path(
    8.0,
    88.0,
    &[
      ("c", &[20.0, -10.0, 34.0, -26.0, 54.0, -22.0]),
      ("s", &[26.0, 14.0, 44.0, 10.0]),
      ("s", &[30.0, -16.0, 48.0, -14.0]),
      ("s", &[22.0, 6.0, 30.0, 8.0]),
    ],
    sx,
  );
  let scan_lines = [21.0, 34.0, 47.0, 60.0, 73.0, 86.0, 99.0, 112.0]
    .iter()
    .map(|y| format!("M8 {y}H{}", num(right)))
    .collect::<Vec<_>>()
    .join("");
  SstvScreenGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SSTV_VIEW_HEIGHT)),
    frame_width: num(vw - 16.0),
    scan_lines,
    sun_x: num(sun_x),
    wave,
    baseline: format!("M8 94H{}", num(right)),
    corners: format!("M8 12v-3M8 12H5M{} 123v3M{} 123h3", num(right), num(right)),
    dashed: format!("M8 123H{}", num(right)),
  }
}

// ---------------------------------------------------------------------------
// 页头监看小图（固定高度、按容器宽度横向重绘）
//
// 采样监看 / 载波监看 / 星座监看 / 双通道监看 / I-Q 曲线是页头右栏里的
// 固定高度小图（CSS `width: 100%` + 写死高度）。窄屏页头右栏铺满整宽后，
// 如果只让 SVG 元素拉满而 `viewBox` 不动，图形会缩在中间、两边留白；按
// §3「页头右栏与窄屏示意」重绘：高度锁在原紧凑上限，`viewBox` 宽度按显示
// 宽度重算，几何只按 x 缩放（y、字号、描边与圆半径保持原单位）。
// ---------------------------------------------------------------------------

use crate::digital_comms::glyph::Constellation;
use crate::dsp_basics::FilterGlyph;
use crate::dsp_basics::glyph::{MONITOR_QUANTIZED_STEP, MONITOR_STEMS, MONITOR_WAVE};
use crate::special_prop::SpTraceKind;
use crate::voacap::{HOURS_PER_DAY, Heatmap, curve_y_max, owf_for};

enum PathToken {
  Cmd(char),
  Num(f64),
}

fn path_tokens(d: &str) -> Vec<PathToken> {
  let chars: Vec<char> = d.chars().collect();
  let mut tokens = Vec::new();
  let mut i = 0;
  while i < chars.len() {
    let ch = chars[i];
    if ch.is_ascii_alphabetic() {
      tokens.push(PathToken::Cmd(ch));
      i += 1;
      continue;
    }
    if ch.is_ascii_whitespace() || ch == ',' {
      i += 1;
      continue;
    }
    let start = i;
    if ch == '+' || ch == '-' {
      i += 1;
    }
    while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '.') {
      i += 1;
    }
    if i < chars.len() && (chars[i] == 'e' || chars[i] == 'E') {
      i += 1;
      if i < chars.len() && (chars[i] == '+' || chars[i] == '-') {
        i += 1;
      }
      while i < chars.len() && chars[i].is_ascii_digit() {
        i += 1;
      }
    }
    let text: String = chars[start..i].iter().collect();
    match text.parse::<f64>() {
      Ok(value) if value.is_finite() => tokens.push(PathToken::Num(value)),
      _ => debug_assert!(false, "路径数字无法解析：{text:?}"),
    }
  }
  tokens
}

/// 把路径 `d` 的横坐标做仿射变换 `x' = a + b * x`；`scale_arc_rx` 为 false 时弧半径保持原值
/// （避免圆形 / 圆角路径被压成椭圆），只移动端点。
fn affine_path_x_with(d: &str, a: f64, b: f64, scale_arc_rx: bool) -> String {
  let tokens = path_tokens(d);
  let mut out = String::new();
  let mut i = 0;
  while i < tokens.len() {
    let PathToken::Cmd(cmd) = tokens[i] else {
      i += 1;
      continue;
    };
    i += 1;
    let upper = cmd.to_ascii_uppercase();
    let rel = cmd.is_ascii_lowercase();
    let arity = match upper {
      'M' | 'L' | 'T' => 2,
      'H' | 'V' => 1,
      'C' => 6,
      'S' | 'Q' => 4,
      'A' => 7,
      _ => 0,
    };
    let mut args = Vec::new();
    while let Some(PathToken::Num(value)) = tokens.get(i) {
      args.push(*value);
      i += 1;
    }
    out.push(cmd);
    if arity == 0 || args.is_empty() {
      continue;
    }
    let map_x = |value: f64| if rel { b * value } else { a + b * value };
    for (chunk_index, chunk) in args.chunks(arity).enumerate() {
      if chunk_index > 0 {
        out.push(' ');
      }
      for (j, value) in chunk.iter().enumerate() {
        if j > 0 {
          out.push(' ');
        }
        let mapped = match upper {
          'H' => map_x(*value),
          'V' => *value,
          'A' => match j {
            0 if scale_arc_rx => b * value,
            5 => map_x(*value),
            _ => *value,
          },
          _ => {
            if j % 2 == 0 {
              map_x(*value)
            } else {
              *value
            }
          }
        };
        out.push_str(&num(mapped));
      }
    }
  }
  out
}

/// 把路径 `d` 的横坐标做仿射变换 `x' = a + b * x`：绝对 x / `H` 与弧终点按 `a + b * x`，
/// 相对 dx / `h` 与弧 `rx` 乘 `b`，y / `v` / 弧 `ry` 不变。
fn affine_path_x(d: &str, a: f64, b: f64) -> String {
  affine_path_x_with(d, a, b, true)
}

/// 把路径 `d` 的横坐标统一乘 `k`：绝对 x、相对 dx、`h` 与弧 `rx` 改写，y / `v` / 弧 `ry` 不变。
fn scale_path_x(d: &str, k: f64) -> String {
  affine_path_x(d, 0.0, k)
}

/// 把 `x,y x,y …` 折线点串的 x 乘 `k`，y 原样保留（点串由采样公式生成，格式固定）。
fn scale_points_x(points: &str, k: f64) -> String {
  points
    .split_whitespace()
    .map(|pair| {
      let mut parts = pair.split(',');
      let x_text = parts.next().unwrap_or_default();
      let x = x_text.parse::<f64>().unwrap_or_else(|_| {
        debug_assert!(false, "点串横坐标无法解析：{x_text:?}");
        0.0
      });
      let y = parts.next().unwrap_or("0");
      format!("{},{}", num(x * k), y)
    })
    .collect::<Vec<_>>()
    .join(" ")
}

/// 采样监看（`/dsp`）原始 `viewBox` 与固定高度上限（`52-dsp.css` / 设计板一致）。
pub const DSP_MONITOR_VIEW_WIDTH: f64 = 132.0;
pub const DSP_MONITOR_VIEW_HEIGHT: f64 = 36.0;
pub const DSP_MONITOR_MAX_HEIGHT: f64 = 22.0;

/// 采样监看三条迹线的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct DspMonitorGeometry {
  pub view_box: String,
  /// 连续正弦 / 采样底稿的折线点串。
  pub wave: String,
  /// 量化阶梯路径。
  pub step: String,
  /// 采样竖线的 `(x, y)` 坐标字符串。
  pub stems: Vec<(String, String)>,
}

/// 采样监看重绘几何：高度锁定 22px，`viewBox` 宽度随容器宽度展开，x 坐标同比缩放。
pub fn dsp_monitor_geometry(display_width: f64) -> DspMonitorGeometry {
  let vw = redraw_view_width(
    display_width,
    DSP_MONITOR_VIEW_WIDTH,
    DSP_MONITOR_VIEW_HEIGHT,
    DSP_MONITOR_MAX_HEIGHT,
  );
  let k = vw / DSP_MONITOR_VIEW_WIDTH;
  DspMonitorGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(DSP_MONITOR_VIEW_HEIGHT)),
    wave: scale_points_x(&MONITOR_WAVE, k),
    step: scale_path_x(&MONITOR_QUANTIZED_STEP, k),
    stems: MONITOR_STEMS
      .iter()
      .map(|stem| (num(f64::from(stem.x) * k), stem.y.clone()))
      .collect(),
  }
}

/// 星座监看（`/digital-comms`）原始 `viewBox` 与固定高度上限（`50-digital-comms.css` / 设计板一致）。
pub const DCM_MONITOR_VIEW_WIDTH: f64 = 72.0;
pub const DCM_MONITOR_VIEW_HEIGHT: f64 = 48.0;
pub const DCM_MONITOR_MAX_HEIGHT: f64 = 38.0;

/// 星座监看的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct DcmMonitorGeometry {
  pub view_box: String,
  /// 星座坐标轴。
  pub axis: String,
  /// 星座点的 `(cx, cy)` 坐标字符串；半径保持原值由调用方给。
  pub dots: Vec<(String, String)>,
}

/// 星座监看重绘几何：高度锁定 38px，坐标轴与点位的 x 随容器宽度展开。
pub fn dcm_monitor_geometry(kind: Constellation, display_width: f64) -> DcmMonitorGeometry {
  let vw = redraw_view_width(
    display_width,
    DCM_MONITOR_VIEW_WIDTH,
    DCM_MONITOR_VIEW_HEIGHT,
    DCM_MONITOR_MAX_HEIGHT,
  );
  let k = vw / DCM_MONITOR_VIEW_WIDTH;
  let (dots, _radius) = kind.spec();
  DcmMonitorGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(DCM_MONITOR_VIEW_HEIGHT)),
    axis: scale_path_x("M8 40h56M36 6v34", k),
    dots: dots
      .iter()
      .map(|&(x, y)| {
        let x = x.parse::<f64>().unwrap_or_else(|_| {
          debug_assert!(false, "星座点位横坐标无法解析：{x:?}");
          0.0
        });
        (num(x * k), (*y).to_owned())
      })
      .collect(),
  }
}

/// 双通道监看（`/rtty`）原始 `viewBox` 与固定高度上限（`54-rtty.css` / 设计板一致）。
pub const RTTY_MONITOR_VIEW_WIDTH: f64 = 120.0;
pub const RTTY_MONITOR_VIEW_HEIGHT: f64 = 28.0;
pub const RTTY_MONITOR_MAX_HEIGHT: f64 = 26.0;

/// 双通道监看的迹线形态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RttyMonitorKind {
  /// RTTY：两个音高之间切换的方波。
  Fsk,
  /// PSK31：相位在中点翻转的正弦。
  Bpsk,
}

/// 双通道监看的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct RttyMonitorGeometry {
  pub view_box: String,
  /// 基准线（FSK 上下两条，BPSK 中轴一条）。
  pub guide: String,
  /// 主迹线。
  pub wave: String,
  /// BPSK 的相移中线；FSK 为空字符串，不渲染。
  pub marker: String,
}

const RTTY_FSK_WAVE: &str = "M0 20h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12v12h12V8h12";
const RTTY_BPSK_WAVE: &str =
  "M0 14c5-9 10-9 15 0s10 9 15 0 10-9 15 0 10 9 15 0c5 9 10 9 15 0s10-9 15 0 10 9 15 0 10-9 15 0";

/// 双通道监看重绘几何：高度锁定 26px，波形横向拉开，相移中线跟着移到中点。
pub fn rtty_monitor_geometry(display_width: f64, kind: RttyMonitorKind) -> RttyMonitorGeometry {
  let vw = redraw_view_width(
    display_width,
    RTTY_MONITOR_VIEW_WIDTH,
    RTTY_MONITOR_VIEW_HEIGHT,
    RTTY_MONITOR_MAX_HEIGHT,
  );
  let k = vw / RTTY_MONITOR_VIEW_WIDTH;
  let view_box = format!("0 0 {} {}", num(vw), num(RTTY_MONITOR_VIEW_HEIGHT));
  match kind {
    RttyMonitorKind::Fsk => RttyMonitorGeometry {
      view_box,
      guide: scale_path_x("M0 8h120M0 20h120", k),
      wave: scale_path_x(RTTY_FSK_WAVE, k),
      marker: String::new(),
    },
    RttyMonitorKind::Bpsk => RttyMonitorGeometry {
      view_box,
      guide: scale_path_x("M0 14h120", k),
      wave: scale_path_x(RTTY_BPSK_WAVE, k),
      marker: format!("M{} 2v24", num(vw / 2.0)),
    },
  }
}

/// SDR 页头 I/Q 曲线（`/sdr`）原始 `viewBox` 与固定高度上限（`56-sdr.css` / 设计板一致）。
pub const SDR_IQ_VIEW_WIDTH: f64 = 132.0;
pub const SDR_IQ_VIEW_HEIGHT: f64 = 32.0;
pub const SDR_IQ_MAX_HEIGHT: f64 = 26.0;

/// SDR 页头 I/Q 曲线的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct SdrIqGeometry {
  pub view_box: String,
  pub axis: String,
  pub i: String,
  pub q: String,
}

/// SDR 页头 I/Q 曲线重绘几何：高度锁定 26px，两条曲线与横轴随容器宽度展开。
pub fn sdr_iq_geometry(display_width: f64) -> SdrIqGeometry {
  let vw = redraw_view_width(
    display_width,
    SDR_IQ_VIEW_WIDTH,
    SDR_IQ_VIEW_HEIGHT,
    SDR_IQ_MAX_HEIGHT,
  );
  let k = vw / SDR_IQ_VIEW_WIDTH;
  SdrIqGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SDR_IQ_VIEW_HEIGHT)),
    axis: scale_path_x("M2 16h128", k),
    i: scale_path_x(
      "M2 16c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0 17-10 26 0",
      k,
    ),
    q: scale_path_x(
      "M2 23.5c4.25 0 8.5-2.5 13-7.5c9-10 17-10 26 0s17 10 26 0 17-10 26 0 17 10 26 0c4.5-5 8.75-7.5 13-7.5",
      k,
    ),
  }
}

// ---------------------------------------------------------------------------
// 页内示意小图（随卡片 / 容器宽度横向重绘，不拉伸）
//
// 卡片内的滤波器响应、接收链迹线、FM 效应、AFSK / G3RUH 波形、统计卡火花线与
// 特殊传播路径剖面：CSS 以写死高度（或铺满容器）呈现，之前靠
// `preserveAspectRatio="none"` 横向拉伸，圆环 / 月球 / 条形等图元会被压扁。
// 统一做法：viewBox 高度保持设计高度，宽度按元素盒子的宽高比换算
// （`box_view_width`），让默认 `xMidYMid meet` 的两轴缩放一致；路径按 x 重排，
// 图标 / 圆点 / 条形保持原尺寸，只随锚点平移或按可读间距分布。
// ---------------------------------------------------------------------------

/// 盒宽高比对应的 viewBox 宽度：`view_height * display_width / display_height`，
/// 尺寸无效（未布局 / 隐藏）时回退原宽，保持服务端首帧几何。
fn box_view_width(
  display_width: f64,
  display_height: f64,
  base_width: f64,
  view_height: f64,
) -> f64 {
  if !display_width.is_finite()
    || !display_height.is_finite()
    || display_width <= 0.0
    || display_height <= 0.0
    || base_width <= 0.0
    || view_height <= 0.0
  {
    return base_width;
  }
  let vw = view_height * display_width / display_height;
  if vw.is_finite() { vw } else { base_width }
}

/// 以固定步长 2、纵坐标基准 `base` 生成正弦折线点串（`x,y`，保留两位小数）。
fn sine_points(start: f64, end: f64, base: f64, amp: f64, freq: f64, phase_ref: f64) -> String {
  let mut out = String::new();
  let mut x = start;
  while x <= end + 1e-6 {
    if !out.is_empty() {
      out.push(' ');
    }
    let y = base - amp * ((x - phase_ref) * freq).sin();
    let _ = write!(out, "{},{}", num(x), num(y));
    x += 2.0;
  }
  out
}

/// 特殊传播方式路径剖面的圆点（`cx` / `cy` / `r`）。
#[derive(Debug, PartialEq)]
pub struct SpTraceDot {
  pub cx: String,
  pub cy: &'static str,
  pub r: &'static str,
}

/// 特殊传播方式路径剖面的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct SpTraceGeometry {
  pub view_box: String,
  pub guide_24: String,
  pub guide_52: String,
  pub guide_80: String,
  pub ground: String,
  pub station: String,
  pub line: String,
  pub line_b: String,
  pub body: String,
  pub body_rect_x: String,
  pub antenna: String,
  pub streak: String,
  pub aurora: String,
  pub bound: String,
  pub dots: Vec<SpTraceDot>,
}

/// 路径剖面原始 `viewBox`（与 `67-special-prop.css` / 设计板一致）。
pub const SP_TRACE_VIEW_WIDTH: f64 = 420.0;
pub const SP_TRACE_VIEW_HEIGHT: f64 = 120.0;

/// 特殊传播方式路径剖面几何：层线与路径两端随宽度展开，月牙 / 卫星 / 极光帘保持原尺寸。
pub fn sp_trace_geometry(
  kind: SpTraceKind,
  display_width: f64,
  display_height: f64,
) -> SpTraceGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    SP_TRACE_VIEW_WIDTH,
    SP_TRACE_VIEW_HEIGHT,
  );
  let left = 26.0;
  let right = vw - 26.0;
  let cx = vw / 2.0;
  let ax = |x: f64| left + (x - left) * (vw - 52.0) / 368.0;
  let guide = |y: f64| format!("M0 {y}h{}", num(vw));
  let dot = |cx: f64, cy: &'static str, r: &'static str| SpTraceDot { cx: num(cx), cy, r };
  let mut geo = SpTraceGeometry {
    view_box: format!("0 0 {} {SP_TRACE_VIEW_HEIGHT}", num(vw)),
    guide_24: guide(24.0),
    guide_52: guide(52.0),
    guide_80: guide(80.0),
    ground: guide(108.0),
    station: format!("M{} 108v-7 M{} 108v-7", num(left), num(right)),
    line: String::new(),
    line_b: String::new(),
    body: String::new(),
    body_rect_x: String::new(),
    antenna: String::new(),
    streak: String::new(),
    aurora: String::new(),
    bound: String::new(),
    dots: Vec::new(),
  };
  match kind {
    SpTraceKind::Eme => {
      geo.line = format!(
        "M{} 108C{} 102 {} 34 {} 26 {} 34 {} 102 {} 108",
        num(left),
        num(ax(90.0)),
        num(ax(154.0)),
        num(cx),
        num(ax(266.0)),
        num(ax(330.0)),
        num(right)
      );
      let dx = cx - 210.0;
      geo.body = format!(
        "M{} 15a7 7 0 1 0 5 11.8 5.4 5.4 0 1 1-5-11.8Z",
        num(211.0 + dx)
      );
      geo.dots.push(dot(cx, "26", "1.5"));
    }
    SpTraceKind::Satellite => {
      geo.line = format!("M{} 108L{} 37", num(left), num(ax(191.0)));
      geo.line_b = format!("M{} 37L{} 108", num(ax(229.0)), num(right));
      let dx = cx - 210.0;
      geo.body_rect_x = num(202.0 + dx);
      geo.antenna = format!(
        "M{} 36h-13 M{} 36h13 M{} 28V18 M{} 44v5",
        num(202.0 + dx),
        num(218.0 + dx),
        num(210.0 + dx),
        num(210.0 + dx)
      );
      geo.dots.push(dot(cx, "36", "1.6"));
    }
    SpTraceKind::MeteorScatter => {
      geo.line = format!(
        "M{} 108C{} 100 {} 66 {} 54",
        num(left),
        num(ax(92.0)),
        num(ax(152.0)),
        num(cx)
      );
      geo.line_b = format!(
        "M{} 54C{} 66 {} 100 {} 108",
        num(cx),
        num(ax(268.0)),
        num(ax(328.0)),
        num(right)
      );
      let dx = cx - 210.0;
      geo.streak = format!("M{} 44l36 13", num(178.0 + dx));
      geo.dots.push(dot(cx, "54", "2.2"));
      geo.dots.push(dot(190.0 + dx, "47", "1.2"));
      geo.dots.push(dot(226.0 + dx, "60", "1.1"));
      geo.dots.push(dot(238.0 + dx, "53", ".9"));
    }
    SpTraceKind::Aurora => {
      let px = ax(300.0);
      let dx = px - 300.0;
      geo.line = format!(
        "M{} 108C{} 100 {} 66 {} 50 {} 58 {} 82 {} 108",
        num(left),
        num(ax(96.0)),
        num(ax(184.0)),
        num(px),
        num(ax(336.0)),
        num(ax(364.0)),
        num(right)
      );
      geo.aurora = format!(
        "M{} 36c7 13 3 24 9 36 M{} 30c8 15 3 29 10 42 M{} 38c7 13 3 24 9 36 M{} 46c6 11 2 20 8 30",
        num(280.0 + dx),
        num(300.0 + dx),
        num(320.0 + dx),
        num(340.0 + dx)
      );
      geo.dots.push(dot(px, "50", "1.8"));
    }
    SpTraceKind::TropoScatter => {
      geo.line = format!(
        "M{} 108C{} 94 {} 80 {} 80 {} 80 {} 94 {} 108",
        num(left),
        num(ax(92.0)),
        num(ax(152.0)),
        num(cx),
        num(ax(268.0)),
        num(ax(328.0)),
        num(right)
      );
      for (x, cy, r) in [
        (142.0, "78", "1.2"),
        (160.0, "88", "1.4"),
        (180.0, "74", "1"),
        (198.0, "90", "1.3"),
        (218.0, "78", "1.5"),
        (238.0, "88", "1.1"),
        (258.0, "76", "1.3"),
        (278.0, "88", "1"),
        (292.0, "80", "1.2"),
      ] {
        geo.dots.push(dot(ax(x), cy, r));
      }
    }
    SpTraceKind::Duct => {
      geo.line = format!(
        "M{} 108C{} 102 {} 84 {} 86S{} 92 {} 82S{} 90 {} 80S{} 88 {} 108",
        num(left),
        num(ax(60.0)),
        num(ax(76.0)),
        num(ax(110.0)),
        num(ax(168.0)),
        num(ax(206.0)),
        num(ax(272.0)),
        num(ax(310.0)),
        num(ax(366.0)),
        num(right)
      );
      let bx = ax(70.0);
      let bw = ax(380.0) - bx;
      geo.bound = format!("M{} 74h{} M{} 96h{}", num(bx), num(bw), num(bx), num(bw));
      geo.dots.push(dot(ax(206.0), "82", "1.6"));
    }
  }
  geo
}

/// 滤波器卡示意响应的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct DspFilterGeometry {
  pub view_box: String,
  pub axis: String,
  pub line: String,
  pub noise: String,
  pub peak: String,
  pub mask: String,
}

/// 滤波器示意原始 `viewBox`（与 `52-dsp.css` / 设计板一致）。
pub const DSP_FILTER_VIEW_WIDTH: f64 = 120.0;
pub const DSP_FILTER_VIEW_HEIGHT: f64 = 44.0;

/// 滤波器示意几何：响应曲线沿横轴展开，相关峰三角保持原宽并居中。
pub fn dsp_filter_geometry(
  kind: FilterGlyph,
  display_width: f64,
  display_height: f64,
) -> DspFilterGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    DSP_FILTER_VIEW_WIDTH,
    DSP_FILTER_VIEW_HEIGHT,
  );
  let width = vw - 16.0;
  let mut geo = DspFilterGeometry {
    view_box: format!("0 0 {} {DSP_FILTER_VIEW_HEIGHT}", num(vw)),
    axis: String::new(),
    line: String::new(),
    noise: String::new(),
    peak: String::new(),
    mask: String::new(),
  };
  match kind {
    FilterGlyph::Linear => {
      geo.axis = format!("M8 38h{}M8 38V6", num(width));
      geo.line = format!("M8 34L{} 8", num(vw - 8.0));
    }
    FilterGlyph::Nonlinear => {
      let k = width / 104.0;
      geo.axis = format!("M8 38h{}M8 38V6", num(width));
      geo.line = format!(
        "M8 34c{} 0 {} -2 {} -12s{} -12 {} -12",
        num(30.0 * k),
        num(44.0 * k),
        num(62.0 * k),
        num(30.0 * k),
        num(42.0 * k)
      );
    }
    FilterGlyph::Matched => {
      let k = width / 104.0;
      geo.axis = format!("M8 38h{}", num(width));
      geo.noise = affine_path_x(
        "M8 32l8 3 6-2 8 4 7-3 8 2 8-1 7 3 8-4 8 2 7-3 9 1 8 2 8-3",
        8.0 * (1.0 - k),
        k,
      );
      let cx = vw / 2.0;
      geo.peak = format!("M{} 36l14-24 14 24", num(cx - 14.0));
    }
    FilterGlyph::Antialias => {
      let k = width / 108.0;
      geo.axis = format!("M8 40h{}", num(width));
      geo.mask = affine_path_x("M8 13h42c10 0 13 3 17 12s7 12 15 12h34", 8.0 * (1.0 - k), k);
    }
  }
  geo
}

/// 接收链迹线上的一根竖线。
#[derive(Debug, PartialEq)]
pub struct StageStem {
  pub x: String,
  pub y2: String,
  pub keep: bool,
}

/// 接收链第 2 站的时域条带（宽 / 高保持原尺寸，位置随宽度分布）。
#[derive(Debug, PartialEq)]
pub struct StageBand {
  pub x: String,
  pub y: &'static str,
  pub w: &'static str,
  pub h: &'static str,
}

/// 接收链六站迹线的重绘几何（`viewBox` 坐标系；未使用的字段为空）。
#[derive(Debug, PartialEq)]
pub struct DspStageGeometry {
  pub view_box: String,
  pub weak: String,
  pub strong: String,
  pub arrow: String,
  pub axis: String,
  pub bands: Vec<StageBand>,
  pub ghost: String,
  pub stems: Vec<StageStem>,
  pub mask: String,
  pub bits: String,
}

/// 接收链迹线原始 `viewBox`（与 `52-dsp.css` / 设计板一致）。
pub const DSP_STAGE_VIEW_WIDTH: f64 = 132.0;
pub const DSP_STAGE_VIEW_HEIGHT: f64 = 44.0;

/// 接收链第 `index` 站（0–5）的迹线几何；箭尖、条带宽度与方波位数不随宽度变形。
pub fn dsp_stage_geometry(
  index: usize,
  display_width: f64,
  display_height: f64,
) -> DspStageGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    DSP_STAGE_VIEW_WIDTH,
    DSP_STAGE_VIEW_HEIGHT,
  );
  let cx = vw / 2.0;
  let mut geo = DspStageGeometry {
    view_box: format!("0 0 {} {DSP_STAGE_VIEW_HEIGHT}", num(vw)),
    weak: String::new(),
    strong: String::new(),
    arrow: String::new(),
    axis: String::new(),
    bands: Vec::new(),
    ghost: String::new(),
    stems: Vec::new(),
    mask: String::new(),
    bits: String::new(),
  };
  match index {
    0 => {
      geo.weak = sine_points(4.0, cx - 10.0, 22.0, 4.0, 0.32, 4.0);
      geo.strong = sine_points(cx + 10.0, vw - 4.0, 22.0, 12.0, 0.32, cx + 10.0);
      geo.arrow = format!("M{} 30V14m-4 4l4-4 4 4", num(cx));
    }
    1 => {
      let tail_a = (vw - 56.0).max(41.0);
      let tail_b = (vw - 40.0).max(tail_a + 8.0);
      let mid = (41.0 + tail_a) / 2.0;
      geo.axis = format!("M6 38h{}", num((vw - 12.0).max(0.0)));
      geo.bands = vec![
        StageBand {
          x: "18".into(),
          y: "14",
          w: "9",
          h: "24",
        },
        StageBand {
          x: "34".into(),
          y: "20",
          w: "7",
          h: "18",
        },
        StageBand {
          x: num(tail_a),
          y: "26",
          w: "8",
          h: "12",
        },
        StageBand {
          x: num(tail_b),
          y: "29",
          w: "6",
          h: "9",
        },
      ];
      geo.arrow = format!("M{} 26h18m-4-4l4 4-4 4", num(mid - 9.0));
    }
    2 => {
      geo.ghost = sine_points(0.0, vw, 22.0, 10.0, 0.13, 0.0);
      let k = ((vw - 22.0) / 110.0).max(0.0);
      let mut base_x = 8.0;
      while base_x <= 118.0 + 1e-6 {
        let x = 8.0 + (base_x - 8.0) * k;
        geo.stems.push(StageStem {
          x: num(x),
          y2: num(22.0 - 10.0 * (x * 0.13).sin()),
          keep: false,
        });
        base_x += 10.0;
      }
    }
    3 => {
      let k = ((vw - 12.0) / 120.0).max(0.0);
      let map_x = |x: f64| 6.0 + (x - 6.0) * k;
      let mut x = 6.0;
      while x <= 62.0 + 1e-6 {
        geo.stems.push(StageStem {
          x: num(map_x(x)),
          y2: num(22.0 - 9.0 * (x * 0.18).sin()),
          keep: false,
        });
        x += 6.0;
      }
      let mut x = 82.0;
      while x <= 124.0 + 1e-6 {
        geo.stems.push(StageStem {
          x: num(map_x(x)),
          y2: num(22.0 - 9.0 * (x * 0.18).sin()),
          keep: true,
        });
        x += 14.0;
      }
      geo.mask = format!("M{} 8v32M{} 12v24", num(map_x(64.0)), num(map_x(74.0)));
    }
    4 => {
      geo.axis = format!("M6 38h{}", num((vw - 12.0).max(0.0)));
      geo.mask = format!(
        "M6 30h34c8 0 10 2 13 7s6 5 12 5h{}",
        num((vw - 71.0).max(0.0))
      );
      geo.bits = format!("M{} 30v-8h8v8h8v-8h8v8h8", num((vw - 62.0).max(6.0)));
    }
    5 => {
      let wave_w = (vw - 24.0).max(0.0);
      geo.strong = sine_points(0.0, wave_w, 24.0, 8.0, 0.26, 0.0);
      geo.arrow = format!("M{} 22h10m-4-4l4 4-4 4", num((vw - 16.0).max(0.0)));
    }
    _ => {}
  }
  geo
}

/// FM 四效应示意图的种类。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FmGlyphKind {
  Capture,
  Threshold,
  Improve,
  Emphasis,
}

/// FM 信噪比改善示意图的一根柱（宽固定 18，位置与高度随种类给定）。
#[derive(Debug, PartialEq)]
pub struct FmBar {
  pub x: String,
  pub y: &'static str,
  pub h: &'static str,
}

/// FM 四效应示意图的重绘几何（`viewBox` 坐标系；未使用的字段为空）。
#[derive(Debug, PartialEq)]
pub struct FmGlyphGeometry {
  pub view_box: String,
  pub strong: String,
  pub weak: String,
  pub axis: String,
  pub curve: String,
  pub dash: String,
  pub bars: Vec<FmBar>,
  pub pre: String,
  pub de: String,
}

/// FM 示意图原始 `viewBox`（与 `49-modulation-theory.css` / 设计板一致）。
pub const FM_GLYPH_VIEW_WIDTH: f64 = 132.0;
pub const FM_GLYPH_VIEW_HEIGHT: f64 = 46.0;

/// FM 四效应几何：波形与预加重曲线沿横轴展开，三根柱保持 18 宽并在两端之间均布。
pub fn fm_glyph_geometry(
  kind: FmGlyphKind,
  display_width: f64,
  display_height: f64,
) -> FmGlyphGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    FM_GLYPH_VIEW_WIDTH,
    FM_GLYPH_VIEW_HEIGHT,
  );
  let mut geo = FmGlyphGeometry {
    view_box: format!("0 0 {} {FM_GLYPH_VIEW_HEIGHT}", num(vw)),
    strong: String::new(),
    weak: String::new(),
    axis: String::new(),
    curve: String::new(),
    dash: String::new(),
    bars: Vec::new(),
    pre: String::new(),
    de: String::new(),
  };
  match kind {
    FmGlyphKind::Capture => {
      let u = 15.0 * (vw - 12.0) / 120.0;
      let wave = |amp: f64| {
        let mut d = format!(
          "M6 23c{} {} {} {} {} 0",
          num(u / 3.0),
          num(-amp),
          num(u * 2.0 / 3.0),
          num(-amp),
          num(u)
        );
        for step in 0..7 {
          let dy = if step % 2 == 0 { amp } else { -amp };
          let _ = write!(d, "s{} {} {} 0", num(u * 2.0 / 3.0), num(dy), num(u));
        }
        d
      };
      geo.strong = wave(13.0);
      geo.weak = wave(5.0);
    }
    FmGlyphKind::Threshold => {
      let k = (vw - 16.0) / 116.0;
      geo.axis = format!("M8 40h{}M8 40V6", num(vw - 16.0));
      geo.curve = format!(
        "M8 39c{} -1 {} -2 {} -6 {} -5 {} -13 {} -18 {} -4 {} -5 {} -5",
        num(18.0 * k),
        num(28.0 * k),
        num(36.0 * k),
        num(8.0 * k),
        num(12.0 * k),
        num(24.0 * k),
        num(12.0 * k),
        num(34.0 * k),
        num(56.0 * k)
      );
      geo.dash = format!("M{} 8v32", num(8.0 + 46.0 * k));
    }
    FmGlyphKind::Improve => {
      let c1 = 31.0;
      let c3 = vw - 33.0;
      let c2 = (c1 + c3) / 2.0;
      geo.axis = format!("M10 40h{}", num(vw - 20.0));
      for (cx, y, h) in [(c1, "30", "10"), (c2, "22", "18"), (c3, "12", "28")] {
        geo.bars.push(FmBar {
          x: num(cx - 9.0),
          y,
          h,
        });
      }
    }
    FmGlyphKind::Emphasis => {
      let k = (vw - 16.0) / 116.0;
      geo.axis = format!("M8 23h{}", num(vw - 16.0));
      geo.pre = format!(
        "M8 34c{} 0 {} -2 {} -8s{} -10 {} -12",
        num(26.0 * k),
        num(44.0 * k),
        num(60.0 * k),
        num(34.0 * k),
        num(56.0 * k)
      );
      geo.de = format!(
        "M8 12c{} 0 {} 2 {} 8s{} 10 {} 12",
        num(26.0 * k),
        num(44.0 * k),
        num(60.0 * k),
        num(34.0 * k),
        num(56.0 * k)
      );
    }
  }
  geo
}

const PACKET_BELL_MARK: &str = "M0 9c6.25-9 18.75-9 25 0s18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0 18.75-9 25 0 18.75 9 25 0";
const PACKET_BELL_SPACE: &str = "M0 9c3.4-9 10.2-9 13.6 0s10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0 10.2 9 13.6 0 10.2-9 13.6 0";

/// Bell 202 示波屏的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct PacketBellGeometry {
  pub view_box: String,
  pub mark: String,
  pub space: String,
}

/// Bell 202 双音示波屏原始 `viewBox`（与 `61-packet.css` / 设计板一致）。
pub const PACKET_BELL_VIEW_WIDTH: f64 = 300.0;
pub const PACKET_BELL_VIEW_HEIGHT: f64 = 18.0;

/// Bell 202 示波屏几何：两种音高的波形按当前宽度重算 cycle 宽度，高度锁 18。
pub fn packet_bell_geometry(display_width: f64, display_height: f64) -> PacketBellGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    PACKET_BELL_VIEW_WIDTH,
    PACKET_BELL_VIEW_HEIGHT,
  );
  let k = vw / PACKET_BELL_VIEW_WIDTH;
  PacketBellGeometry {
    view_box: format!("0 0 {} {PACKET_BELL_VIEW_HEIGHT}", num(vw)),
    mark: scale_path_x(PACKET_BELL_MARK, k),
    space: scale_path_x(PACKET_BELL_SPACE, k),
  }
}

const PACKET_DIRECT_WAVE: &str =
  "M0 28h18V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24V8h24v20h24";

/// G3RUH 方波示波屏的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct PacketDirectGeometry {
  pub view_box: String,
  pub wave: String,
}

/// G3RUH 方波屏原始 `viewBox`（与 `61-packet.css` / 设计板一致）。
pub const PACKET_DIRECT_VIEW_WIDTH: f64 = 300.0;
pub const PACKET_DIRECT_VIEW_HEIGHT: f64 = 34.0;

/// G3RUH 方波屏几何：比特位宽随当前宽度等比展开，方波上下沿与高度不变。
pub fn packet_direct_geometry(display_width: f64, display_height: f64) -> PacketDirectGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    PACKET_DIRECT_VIEW_WIDTH,
    PACKET_DIRECT_VIEW_HEIGHT,
  );
  let k = vw / PACKET_DIRECT_VIEW_WIDTH;
  PacketDirectGeometry {
    view_box: format!("0 0 {} {PACKET_DIRECT_VIEW_HEIGHT}", num(vw)),
    wave: scale_path_x(PACKET_DIRECT_WAVE, k),
  }
}

const STAT_SPARK_BASE: &str =
  "M0 14 L12 11 L24 13 L36 7 L48 10 L60 5 L72 9 L84 4 L96 8 L108 3 L120 5";

/// 统计卡装饰火花线的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct StatSparkGeometry {
  pub view_box: String,
  pub path: String,
}

/// 统计卡火花线原始 `viewBox`（与 `01-base.css` / 设计板一致）。
pub const STAT_SPARK_VIEW_WIDTH: f64 = 120.0;
pub const STAT_SPARK_VIEW_HEIGHT: f64 = 18.0;

/// 统计卡火花线几何：折线按当前宽度横向展开，高度保持 18，不拉伸折点形状。
pub fn stat_spark_geometry(display_width: f64, display_height: f64) -> StatSparkGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    STAT_SPARK_VIEW_WIDTH,
    STAT_SPARK_VIEW_HEIGHT,
  );
  StatSparkGeometry {
    view_box: format!("0 0 {} {STAT_SPARK_VIEW_HEIGHT}", num(vw)),
    path: affine_path_x(STAT_SPARK_BASE, 0.0, vw / STAT_SPARK_VIEW_WIDTH),
  }
}

/// 页内图例按盒子宽高比重绘后的 `viewBox` 与内部标记。
#[derive(Debug, PartialEq)]
pub struct SvgFitGeometry {
  pub view_box: String,
  pub markup: String,
}

fn scale_num_attr(value: &str, k: f64) -> String {
  let parts: Vec<&str> = value
    .trim()
    .split(|c: char| c == ',' || c.is_whitespace())
    .filter(|part| !part.is_empty())
    .collect();
  if parts.is_empty() {
    return value.to_owned();
  }
  parts
    .iter()
    .map(|part| {
      part
        .parse::<f64>()
        .map_or_else(|_| (*part).to_owned(), |value| num(value * k))
    })
    .collect::<Vec<_>>()
    .join(" ")
}

fn scale_points_attr(points: &str, k: f64) -> String {
  points
    .split_whitespace()
    .map(|pair| {
      pair.split_once(',').map_or_else(
        || pair.to_owned(),
        |(x, y)| format!("{},{}", scale_num_attr(x, k), y),
      )
    })
    .collect::<Vec<_>>()
    .join(" ")
}

fn scale_translate_x(value: &str, k: f64) -> String {
  let trimmed = value.trim();
  let Some(rest) = trimmed
    .strip_prefix("translate(")
    .and_then(|s| s.strip_suffix(')'))
  else {
    return value.to_owned();
  };
  let parts: Vec<&str> = rest
    .split(|c: char| c == ',' || c.is_whitespace())
    .filter(|s| !s.is_empty())
    .collect();
  if parts.is_empty() {
    return value.to_owned();
  }
  let x = scale_num_attr(parts[0], k);
  if let Some(y) = parts.get(1) {
    format!("translate({x} {y})")
  } else {
    format!("translate({x})")
  }
}

/// 把 SVG 内部标记的横坐标统一乘 `k`：矩形 / 圆 / 线的 x 与宽、折线点的 x、文本 x、
/// `<g transform="translate(...)">` 的 x 改写；圆半径、文字字号、描边宽度与 y 不变。
fn scale_svg_markup_x(markup: &str, k: f64) -> String {
  let chars: Vec<char> = markup.chars().collect();
  let mut out = String::with_capacity(markup.len() + markup.len() / 8);
  let mut i = 0;
  while i < chars.len() {
    if chars[i] != '<' {
      out.push(chars[i]);
      i += 1;
      continue;
    }
    if chars.get(i + 1) == Some(&'!') {
      let start = i;
      if chars.get(i + 2) == Some(&'-') && chars.get(i + 3) == Some(&'-') {
        i += 4;
        while i + 2 < chars.len()
          && !(chars[i] == '-' && chars[i + 1] == '-' && chars[i + 2] == '>')
        {
          i += 1;
        }
        i = (i + 3).min(chars.len());
      } else {
        while i < chars.len() && chars[i] != '>' {
          i += 1;
        }
        i = (i + 1).min(chars.len());
      }
      out.extend(&chars[start..i]);
      continue;
    }
    if chars.get(i + 1) == Some(&'/') {
      let start = i;
      while i < chars.len() && chars[i] != '>' {
        i += 1;
      }
      i = (i + 1).min(chars.len());
      out.extend(&chars[start..i]);
      continue;
    }
    i += 1;
    let mut name = String::new();
    while i < chars.len() && !chars[i].is_whitespace() && chars[i] != '>' && chars[i] != '/' {
      name.push(chars[i]);
      i += 1;
    }
    let tag = name.to_ascii_lowercase();
    let mut attrs: Vec<(String, String)> = Vec::new();
    let mut self_close = false;
    loop {
      while i < chars.len() && chars[i].is_whitespace() {
        i += 1;
      }
      if i >= chars.len() {
        break;
      }
      if chars[i] == '>' {
        i += 1;
        break;
      }
      if chars[i] == '/' {
        if chars.get(i + 1) == Some(&'>') {
          self_close = true;
          i += 2;
          break;
        }
        i += 1;
        continue;
      }
      let mut attr_name = String::new();
      while i < chars.len()
        && !chars[i].is_whitespace()
        && chars[i] != '='
        && chars[i] != '>'
        && chars[i] != '/'
      {
        attr_name.push(chars[i]);
        i += 1;
      }
      while i < chars.len() && chars[i].is_whitespace() {
        i += 1;
      }
      let mut attr_value = String::new();
      if i < chars.len() && chars[i] == '=' {
        i += 1;
        while i < chars.len() && chars[i].is_whitespace() {
          i += 1;
        }
        if i < chars.len() && (chars[i] == '"' || chars[i] == '\'') {
          let quote = chars[i];
          i += 1;
          let start = i;
          while i < chars.len() && chars[i] != quote {
            i += 1;
          }
          attr_value = chars[start..i].iter().collect();
          if i < chars.len() {
            i += 1;
          }
        } else {
          let start = i;
          while i < chars.len() && !chars[i].is_whitespace() && chars[i] != '>' {
            i += 1;
          }
          attr_value = chars[start..i].iter().collect();
        }
      }
      if !attr_name.is_empty() {
        attrs.push((attr_name, attr_value));
      }
    }
    out.push('<');
    out.push_str(&name);
    for (attr_name, attr_value) in &attrs {
      let lower = attr_name.to_ascii_lowercase();
      let mapped = match (tag.as_str(), lower.as_str()) {
        ("path", "d") => affine_path_x_with(attr_value, 0.0, k, false),
        ("polyline" | "polygon", "points") => scale_points_attr(attr_value, k),
        ("rect", "x" | "width")
        | ("circle" | "ellipse", "cx")
        | ("line", "x1" | "x2")
        | ("text" | "tspan", "x" | "dx")
        | ("use", "x") => scale_num_attr(attr_value, k),
        ("g", "transform") => scale_translate_x(attr_value, k),
        _ => attr_value.clone(),
      };
      out.push(' ');
      out.push_str(attr_name);
      out.push_str("=\"");
      out.push_str(&mapped);
      out.push('"');
    }
    if self_close {
      out.push_str(" />");
    } else {
      out.push('>');
    }
  }
  out
}

/// 页内图例小图按盒子宽高比重绘：`viewBox` 高度保持设计高度、宽度按盒子比例换算，
/// 标记按 x 系数展开；尺寸无效时回退原宽与原标记。
pub fn fit_svg_geometry(
  base_width: f64,
  base_height: f64,
  display_width: f64,
  display_height: f64,
  markup: &str,
) -> SvgFitGeometry {
  if !base_width.is_finite() || !base_height.is_finite() || base_width <= 0.0 || base_height <= 0.0
  {
    return SvgFitGeometry {
      view_box: format!(
        "0 0 {} {}",
        num(base_width.max(1.0)),
        num(base_height.max(1.0))
      ),
      markup: markup.to_owned(),
    };
  }
  let vw = box_view_width(display_width, display_height, base_width, base_height);
  let k = vw / base_width;
  SvgFitGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(base_height)),
    markup: if (k - 1.0).abs() < 0.001 {
      markup.to_owned()
    } else {
      scale_svg_markup_x(markup, k)
    },
  }
}

// ---------------------------------------------------------------------------
// 传播预测页头：频率闸门尺（10 个 HF 波段刻点 + LUF / OWF / MUF 三道闸门）
// ---------------------------------------------------------------------------

/// 频率闸门原始 `viewBox` 宽高与窄屏高度上限（与 `71-muf.css` / 设计板一致）。
pub const MUF_GATE_VIEW_WIDTH: f64 = 340.0;
pub const MUF_GATE_VIEW_HEIGHT: f64 = 150.0;
pub const MUF_GATE_MAX_HEIGHT: f64 = 144.0;

/// 闸门尺横轴的两端频率（MHz）与示意闸门位置：LUF 11.4、MUF 26.8。
const MUF_GATE_AXIS_MIN: f64 = 1.8;
const MUF_GATE_AXIS_MAX: f64 = 28.4;
const MUF_GATE_LUF_MHZ: f64 = 11.4;
const MUF_GATE_MUF_MHZ: f64 = 26.8;
/// 横轴两端等距留白，宽屏只展开中间的频率区间。
const MUF_GATE_LEFT: f64 = 24.0;
/// 7.1 MHz 及以下的低波段刻点更淡。
const MUF_GATE_LOW_BAND_MAX_MHZ: f64 = 7.1;

/// 频率闸门的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct MufGateGeometry {
  pub view_box: String,
  /// 闸门尺内部标记：三段底色、两条基线、10 个波段刻点、三道闸门、OWF 圆点与刻度文字。
  pub markup: String,
}

/// 频率闸门重绘几何：高度不超过 144px，十道频率刻度与三道闸门随容器宽度横向展开。
///
/// 闸门位置是概念示意（OWF = 85% × MUF），不表示当前路径的读数。
/// 字号、描边与刻点半径保持原 `viewBox` 单位，不随宽度缩放。
#[must_use]
pub fn muf_gate_geometry(display_width: f64) -> MufGateGeometry {
  let vw = redraw_view_width(
    display_width,
    MUF_GATE_VIEW_WIDTH,
    MUF_GATE_VIEW_HEIGHT,
    MUF_GATE_MAX_HEIGHT,
  );
  let right = vw - MUF_GATE_LEFT;
  let axis_w = right - MUF_GATE_LEFT;
  let x_of = |freq: f64| {
    MUF_GATE_LEFT + (freq - MUF_GATE_AXIS_MIN) / (MUF_GATE_AXIS_MAX - MUF_GATE_AXIS_MIN) * axis_w
  };
  let luf_x = x_of(MUF_GATE_LUF_MHZ);
  let muf_x = x_of(MUF_GATE_MUF_MHZ);
  let owf_x = x_of(owf_for(MUF_GATE_MUF_MHZ));
  let mut markup = String::new();
  let _ = write!(
    markup,
    concat!(
      r#"<rect class="md-muf-gate-band" data-tone="gold" x="{:.1}" y="52" width="{:.1}" height="48"></rect>"#,
      r#"<rect class="md-muf-gate-band" data-tone="green" x="{:.1}" y="52" width="{:.1}" height="48"></rect>"#,
      r#"<rect class="md-muf-gate-band" data-tone="muted" x="{:.1}" y="52" width="{:.1}" height="48"></rect>"#,
      r#"<path class="md-muf-gate-axis" d="M24 100h{:.1}"></path>"#,
      r#"<path class="md-muf-gate-bands" d="M24 76h{:.1}"></path>"#,
    ),
    luf_x,
    owf_x - luf_x,
    owf_x,
    muf_x - owf_x,
    muf_x,
    right - muf_x,
    axis_w,
    axis_w,
  );
  for &(_, freq) in crate::voacap::HF_BANDS {
    let cx = x_of(freq);
    let class = if freq <= MUF_GATE_LOW_BAND_MAX_MHZ {
      "md-muf-gate-dot md-muf-gate-dot--low"
    } else {
      "md-muf-gate-dot"
    };
    let _ = write!(
      markup,
      r#"<circle class="{class}" cx="{cx:.1}" cy="76" r="2.2"></circle>"#
    );
  }
  let _ = write!(
    markup,
    concat!(
      r#"<path class="md-muf-gate-line" data-kind="luf" d="M{:.1} 44v58"></path>"#,
      r#"<path class="md-muf-gate-line" data-kind="owf" d="M{:.1} 44v58"></path>"#,
      r#"<path class="md-muf-gate-line" data-kind="muf" d="M{:.1} 44v58"></path>"#,
      r#"<circle class="md-muf-gate-owf" cx="{:.1}" cy="76" r="3"></circle>"#,
      r#"<text class="md-muf-gate-label" data-kind="luf" x="{:.1}" y="36" text-anchor="middle">LUF</text>"#,
      r#"<text class="md-muf-gate-label" data-kind="owf" x="{:.1}" y="36" text-anchor="end">OWF</text>"#,
      r#"<text class="md-muf-gate-label" data-kind="muf" x="{:.1}" y="36" text-anchor="start">MUF</text>"#,
      r#"<text class="md-muf-gate-scale" x="24" y="120">1.8</text>"#,
      r#"<text class="md-muf-gate-scale" x="{:.1}" y="120" text-anchor="end">28.4 MHz</text>"#,
    ),
    luf_x,
    owf_x,
    muf_x,
    owf_x,
    luf_x,
    owf_x - 4.0,
    muf_x + 4.0,
    right,
  );
  MufGateGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(MUF_GATE_VIEW_HEIGHT)),
    markup,
  }
}

/// 中继台上下行示意的原稿尺寸：`viewBox="0 0 320 190"`。
pub const OP_DUPLEX_VIEW_WIDTH: f64 = 320.0;
pub const OP_DUPLEX_VIEW_HEIGHT: f64 = 190.0;
/// 显示高度上限：原稿 320 × 190 在 342px 内容宽（360px 宽容器减两侧内距）下的高度。
pub const OP_DUPLEX_MAX_HEIGHT: f64 = 203.0;
/// 亚音胶囊宽：按最长译文（es `Subtono (CTCSS)` 16px 等宽实测约 149 单位）加两侧留白取 176；
/// 初版 120 只够中文与英文，西语会溢出胶囊。
pub const OP_DUPLEX_TONE_WIDTH: f64 = 176.0;

/// 中继台上下行示意图的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct OpDuplexGeometry {
  pub view_box: String,
  pub right_box_x: String,
  pub repeater_x: String,
  pub up_arrow: String,
  pub down_arrow: String,
  pub up_label_x: String,
  pub down_label_x: String,
  pub offset_line: String,
  pub offset_label_x: String,
  pub tone_x: String,
  pub tone_width: String,
  pub tone_text_x: String,
}

/// 上下行示意重绘几何：两端电台 / 中继台方框保持 84 × 76 原尺寸，左右箭头、频差括号与
/// 亚音胶囊按容器宽度横向展开，文字标签随画幅居中；显示高度不超过 203px。
#[must_use]
pub fn op_duplex_geometry(display_width: f64) -> OpDuplexGeometry {
  let vw = redraw_view_width(
    display_width,
    OP_DUPLEX_VIEW_WIDTH,
    OP_DUPLEX_VIEW_HEIGHT,
    OP_DUPLEX_MAX_HEIGHT,
  );
  const BOX_LEFT: f64 = 8.0;
  const BOX_W: f64 = 84.0;
  let right_box = vw - BOX_LEFT - BOX_W;
  let mid = vw / 2.0;
  let up_start = BOX_LEFT + BOX_W + 4.0;
  let up_end = right_box - 8.0;
  let down_start = right_box - 4.0;
  let down_end = BOX_LEFT + BOX_W + 8.0;
  let offset_x = up_end - 6.0;
  OpDuplexGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(OP_DUPLEX_VIEW_HEIGHT)),
    right_box_x: num(right_box),
    repeater_x: num(right_box + BOX_W / 2.0),
    up_arrow: format!(
      "M{} 76H{}M{} 70l8 6-8 6",
      num(up_start),
      num(up_end),
      num(up_end - 8.0)
    ),
    down_arrow: format!(
      "M{} 108H{}M{} 102l-8 6 8 6",
      num(down_start),
      num(down_end),
      num(down_end + 8.0)
    ),
    up_label_x: num(mid),
    down_label_x: num(mid),
    offset_line: format!(
      "M{} 76V108M{} 76h5M{} 108h5",
      num(offset_x),
      num(offset_x - 5.0),
      num(offset_x - 5.0)
    ),
    offset_label_x: num(offset_x - 10.0),
    tone_x: num(mid - OP_DUPLEX_TONE_WIDTH / 2.0),
    tone_width: num(OP_DUPLEX_TONE_WIDTH),
    tone_text_x: num(mid),
  }
}

/// 逐时曲线的查看时刻不改变预测结果，单独更新标记即可。
#[derive(Debug, Default, PartialEq)]
pub struct MufCurveGeometry {
  pub view_box: String,
  pub muf: String,
  pub luf: String,
  width: f64,
}

impl MufCurveGeometry {
  // 与 71-muf.css 的 40px 刻度盒中心对齐，首尾标签也完整落在图内。
  fn hour_x(&self, hour: usize) -> f64 {
    20.0 + (self.width - 40.0) * hour as f64 / HOURS_PER_DAY as f64
  }

  #[must_use]
  pub fn marker(&self, hour: usize) -> String {
    let x = self.hour_x(hour.min(HOURS_PER_DAY - 1));
    format!("M{x:.1} 18V114")
  }

  fn path(&self, series: &[f64], y_max: f64) -> String {
    let mut path = String::new();
    // 预报按日循环，24:00 仅复用首个采样点，不能多造一列可选时刻。
    for (hour, value) in series.iter().chain(series.first()).enumerate() {
      let cmd = if hour == 0 { "M" } else { " L" };
      let x = self.hour_x(hour);
      let y = 114.0 - (value / y_max).clamp(0.0, 1.0) * 96.0;
      let _ = write!(path, "{cmd} {x:.1} {y:.1}");
    }
    path
  }
}

/// 同一张开窗矩阵的两条曲线共用纵轴与 24 个 UTC 小时间隔。
#[must_use]
pub fn muf_curve_geometry(map: &Heatmap, width: f64, height: f64) -> MufCurveGeometry {
  let width = box_view_width(width, height, 1000.0, 132.0);
  let y_max = curve_y_max(&map.muf_hourly);
  let mut geo = MufCurveGeometry {
    width,
    view_box: format!("0 0 {} 132", num(width)),
    ..Default::default()
  };
  geo.muf = geo.path(&map.muf_hourly, y_max);
  geo.luf = geo.path(&map.luf_hourly, y_max);
  geo
}

/// WSPR 页头链路仪原始 viewBox 宽高与窄屏高度上限。
pub const WP_GLOBE_VIEW_WIDTH: f64 = 340.0;
pub const WP_GLOBE_VIEW_HEIGHT: f64 = 150.0;
pub const WP_GLOBE_MAX_HEIGHT: f64 = 150.0;

/// WSPR 页头链路仪的重绘几何（viewBox 坐标系）。
#[derive(Debug, PartialEq)]
pub struct WpGlobeGeometry {
  pub view_box: String,
  /// 链路仪内部标记：网格、球面、三枚接收点、三条虚线、WSPRnet 报告牌与标签。
  pub markup: String,
}

/// WSPR 链路仪重绘几何：高度不超过 150px，球面与三枚接收点保持原尺寸与形状，
/// 只在更宽的容器里把两端锚点（TX 与 WSPRnet）与球面中心横向展开。
///
/// 只表达「mW 级信标 → 传播 → 接收站 → WSPRnet」的形态；不表示覆盖范围、台站数量、
/// 频率、距离、仰角或链路预算。
#[must_use]
pub fn wp_globe_geometry(display_width: f64) -> WpGlobeGeometry {
  let vw = redraw_view_width(
    display_width,
    WP_GLOBE_VIEW_WIDTH,
    WP_GLOBE_VIEW_HEIGHT,
    WP_GLOBE_MAX_HEIGHT,
  );
  let delta = (vw - WP_GLOBE_VIEW_WIDTH).max(0.0);
  let gx = 196.0 + delta / 2.0;
  let node_x = 272.0 + delta;
  let (r1x, r1y) = (gx - 37.0, 38.0);
  let (r2x, r2y) = (gx + 40.0, 65.0);
  let (r3x, r3y) = (gx + 15.0, 124.0);
  let grid = [22.0, 48.0, 74.0, 100.0, 126.0]
    .iter()
    .map(|y| format!("M8 {y}h{}", num(vw - 16.0)))
    .collect::<Vec<_>>()
    .join("");
  let mut markup = String::new();
  let _ = write!(
    markup,
    r#"<path class="md-wp-globe-grid" d="{grid}"></path>"#
  );
  let _ = write!(
    markup,
    concat!(
      r#"<circle class="md-wp-globe-ball" cx="{gx}" cy="76" r="51"></circle>"#,
      r#"<ellipse class="md-wp-globe-line" cx="{gx}" cy="76" rx="51" ry="20"></ellipse>"#,
      r#"<ellipse class="md-wp-globe-line" cx="{gx}" cy="76" rx="51" ry="38"></ellipse>"#,
      r#"<ellipse class="md-wp-globe-line" cx="{gx}" cy="76" rx="20" ry="51"></ellipse>"#,
      r#"<ellipse class="md-wp-globe-line" cx="{gx}" cy="76" rx="38" ry="51"></ellipse>"#,
      r#"<path class="md-wp-globe-axis" d="M{axis_l} 76h102M{gx} 25v102"></path>"#,
      r#"<path class="md-wp-globe-path" d="M50 109L{r1x} {r1y}"></path>"#,
      r#"<path class="md-wp-globe-path" d="M50 109L{r2x} {r2y}" opacity=".55"></path>"#,
      r#"<path class="md-wp-globe-path" d="M50 109L{r3x} {r3y}" opacity=".32"></path>"#,
      r#"<path class="md-wp-globe-uplink" d="M{r2x} {r2y}L{up_x} 40"></path>"#,
      r#"<path class="md-wp-globe-mast" d="M50 116v-7"></path>"#,
      r#"<circle class="md-wp-globe-tx" cx="50" cy="105" r="3.4"></circle>"#,
      r#"<circle class="md-wp-globe-tx-wave" cx="50" cy="105" r="7"></circle>"#,
      r#"<circle class="md-wp-globe-rx" cx="{r1x}" cy="{r1y}" r="2.8"></circle>"#,
      r#"<circle class="md-wp-globe-rx" cx="{r2x}" cy="{r2y}" r="2.8"></circle>"#,
      r#"<circle class="md-wp-globe-rx" cx="{r3x}" cy="{r3y}" r="2.8"></circle>"#,
      r#"<rect class="md-wp-globe-node" x="{node_x}" y="22" width="56" height="26" rx="2"></rect>"#,
      r#"<path class="md-wp-globe-node-line" d="M{node_l1} 30h42M{node_l1} 35h42M{node_l1} 40h30"></path>"#,
      r#"<text class="md-wp-globe-t" x="50" y="136" text-anchor="middle">TX</text>"#,
      r#"<text class="md-wp-globe-t" x="{rx_label_x}" y="86">RX</text>"#,
      r#"<text class="md-wp-globe-t" x="{node_label_x}" y="61" text-anchor="middle">WSPRnet</text>"#,
    ),
    gx = num(gx),
    axis_l = num(gx - 51.0),
    r1x = num(r1x),
    r1y = num(r1y),
    r2x = num(r2x),
    r2y = num(r2y),
    r3x = num(r3x),
    r3y = num(r3y),
    up_x = num(node_x + 4.0),
    node_x = num(node_x),
    node_l1 = num(node_x + 7.0),
    rx_label_x = num(gx + 55.0),
    node_label_x = num(node_x + 28.0),
  );
  WpGlobeGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(WP_GLOBE_VIEW_HEIGHT)),
    markup,
  }
}

/// 相控阵孔径示意图的原始 viewBox 宽高、高度上限与单元行列数。
pub const AA_APERTURE_VIEW_WIDTH: f64 = 380.0;
pub const AA_APERTURE_VIEW_HEIGHT: f64 = 250.0;
pub const AA_APERTURE_MAX_HEIGHT: f64 = 262.0;
pub const AA_APERTURE_COLS: usize = 6;
pub const AA_APERTURE_ROWS: usize = 4;

/// 相控阵孔径示意图的重绘几何（viewBox 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct AaApertureGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 相控阵孔径示意图：按当前显示宽度重算 viewBox 宽度（显示高度封顶 262px），
/// 6 列 × 4 行单元与移相器保持原尺寸，列距随画幅拉开，主瓣与波前接到右缘。
pub fn aa_aperture_geometry(display_width: f64) -> AaApertureGeometry {
  let vw = redraw_view_width(
    display_width,
    AA_APERTURE_VIEW_WIDTH,
    AA_APERTURE_VIEW_HEIGHT,
    AA_APERTURE_MAX_HEIGHT,
  );
  let frame_x = 14.0;
  let frame_w = vw - 80.0;
  let frame_right = frame_x + frame_w;
  let step = (frame_w - 60.0) / 5.0;
  let mut markup = String::new();
  let _ = write!(
    markup,
    r#"<rect class="md-aa-frame" x="14" y="20" width="{}" height="190" rx="6"></rect>"#,
    num(frame_w)
  );
  for c in 0..AA_APERTURE_COLS {
    for r in 0..AA_APERTURE_ROWS {
      let x = 36.0 + c as f64 * step;
      let y = 44.0 + r as f64 * 34.0;
      let _ = write!(
        markup,
        r#"<rect class="md-aa-el" x="{}" y="{}" width="16" height="16" rx="2"></rect>"#,
        num(x),
        num(y)
      );
    }
  }
  let _ = write!(
    markup,
    r#"<path class="md-aa-feed" d="M18 204H{}"></path>"#,
    num(frame_right - 14.0)
  );
  for c in 0..AA_APERTURE_COLS {
    let x = 44.0 + c as f64 * step;
    let _ = write!(
      markup,
      concat!(
        r#"<path class="md-aa-feed" d="M{} 162V204"></path>"#,
        r#"<rect class="md-aa-ps" x="{}" y="176" width="14" height="14" rx="2"></rect>"#,
        r#"<text class="md-aa-svg-label" x="{}" y="187">φ</text>"#,
      ),
      num(x),
      num(x - 7.0),
      num(x - 4.0),
    );
  }
  let bx = frame_x + 162.0 * (frame_w / 300.0);
  let ex = vw - 28.0;
  let px = |x: f64| bx + (x - 176.0) * (ex - bx) / 176.0;
  let _ = write!(
    markup,
    r#"<path class="md-aa-beam" d="M{} 128C{} 108 {} 74 {} 36"></path>"#,
    num(bx),
    num(px(232.0)),
    num(px(292.0)),
    num(ex),
  );
  let _ = write!(
    markup,
    r#"<path class="md-aa-beam-head" d="M{} 36l-17 2 8 13z"></path>"#,
    num(ex)
  );
  let _ = write!(
    markup,
    concat!(
      r#"<g class="md-aa-wave">"#,
      r#"<path d="M{} 106Q{} 86 {} 74"></path>"#,
      r#"<path d="M{} 94Q{} 74 {} 62"></path>"#,
      r#"<path d="M{} 82Q{} 62 {} 50"></path>"#,
      "</g>",
    ),
    num(px(224.0)),
    num(px(244.0)),
    num(px(266.0)),
    num(px(252.0)),
    num(px(272.0)),
    num(px(294.0)),
    num(px(280.0)),
    num(px(300.0)),
    num(px(322.0)),
  );
  markup.push_str(concat!(
    r#"<text class="md-aa-svg-label" x="18" y="14">APERTURE</text>"#,
    r#"<text class="md-aa-svg-label" x="18" y="232">Δφ · PHASE GRADIENT</text>"#,
  ));
  AaApertureGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(AA_APERTURE_VIEW_HEIGHT)),
    markup,
  }
}

/// 极化波前仪的原始 viewBox 宽高与高度上限。
pub const POL_WAVEFRONT_VIEW_WIDTH: f64 = 320.0;
pub const POL_WAVEFRONT_VIEW_HEIGHT: f64 = 180.0;
pub const POL_WAVEFRONT_MAX_HEIGHT: f64 = 180.0;

/// 极化波前仪的重绘几何（viewBox 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct PolWavefrontGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 天线极化页头波前仪：四种电场轨迹叠在同一张波前平面上。
///
/// 显示高度封顶 180px；圆 / 椭圆 / 圆极化环保持原尺寸居中，只延长横轴虚线，
/// 水平与垂直矢量随中心平移，不随画幅拉伸。
pub fn pol_wavefront_geometry(display_width: f64) -> PolWavefrontGeometry {
  let vw = redraw_view_width(
    display_width,
    POL_WAVEFRONT_VIEW_WIDTH,
    POL_WAVEFRONT_VIEW_HEIGHT,
    POL_WAVEFRONT_MAX_HEIGHT,
  );
  let cx = vw / 2.0;
  let inset = (78.0 - (vw - 320.0) * 0.25).max(24.0);
  let mut markup = String::new();
  let _ = write!(
    markup,
    r#"<path class="md-pol-s-axis" d="M{} 90h{}M{} 14v152"></path>"#,
    num(inset),
    num(vw - 2.0 * inset),
    num(cx),
  );
  let _ = write!(
    markup,
    concat!(
      r#"<circle class="md-pol-s-ring" cx="{}" cy="90" r="64"></circle>"#,
      r#"<ellipse class="md-pol-s-ellipse" cx="{}" cy="90" rx="57" ry="22" transform="rotate(-22 {} 90)"></ellipse>"#,
      r#"<circle class="md-pol-s-circle" cx="{}" cy="90" r="40"></circle>"#,
      r#"<path class="md-pol-s-spin" d="M{} 62l7-2-1 7"></path>"#,
    ),
    num(cx),
    num(cx),
    num(cx),
    num(cx),
    num(cx + 30.0),
  );
  let _ = write!(
    markup,
    concat!(
      r#"<path class="md-pol-s-h" d="M{} 90h136"></path>"#,
      r#"<path class="md-pol-s-hhead" d="M{} 90l8-4M{} 90l8 4M{} 90l-8-4M{} 90l-8 4"></path>"#,
      r#"<path class="md-pol-s-v" d="M{} 26v128"></path>"#,
      r#"<path class="md-pol-s-vhead" d="M{} 26l-4 8M{} 26l4 8M{} 154l-4-8M{} 154l4-8"></path>"#,
      r#"<circle class="md-pol-s-dot" cx="{}" cy="90" r="2.4"></circle>"#,
      r#"<text class="md-pol-s-label" x="{}" y="94">H</text>"#,
      r#"<text class="md-pol-s-label" x="{}" y="20">V</text>"#,
    ),
    num(cx - 68.0),
    num(cx - 68.0),
    num(cx - 68.0),
    num(cx + 68.0),
    num(cx + 68.0),
    num(cx),
    num(cx),
    num(cx),
    num(cx),
    num(cx),
    num(cx),
    num(cx + 76.0),
    num(cx + 8.0),
  );
  PolWavefrontGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(POL_WAVEFRONT_VIEW_HEIGHT)),
    markup,
  }
}

/// 馈线页头驻波表的原始 viewBox 宽高与高度上限。
pub const FL_GAUGE_VIEW_WIDTH: f64 = 320.0;
pub const FL_GAUGE_VIEW_HEIGHT: f64 = 150.0;
pub const FL_GAUGE_MAX_HEIGHT: f64 = 150.0;

/// 馈线页头驻波表的重绘几何（viewBox 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct FlGaugeGeometry {
  pub view_box: String,
  pub markup: String,
}

fn escape_xml_text(text: &str) -> String {
  text
    .replace('&', "&amp;")
    .replace('<', "&lt;")
    .replace('>', "&gt;")
}

/// 天线匹配与馈线页头驻波表：横轴按反射系数 0–0.6 展开，标出五档点位与百分比。
///
/// 显示高度封顶 150px；左端固定 x=28、右端固定 x=vw−20，中间三段区间、刻度与
/// 文字按 `x' = a + b·x`（a = 28·(1−b)，b = (vw−48)/272）横向展开；刻度点半径与
/// 字号保持原单位，开口箭头 7×8 只跟随红段右端平移（箭尖距右端 4）。
/// `reflected_label` 是 SVG 右上角的轴名，由调用方按界面语言传入；
/// `decimal_comma` 为真时 VSWR 档位文字改用逗号小数（西语），百分比为整数不受影响。
pub fn fl_gauge_geometry(
  display_width: f64,
  reflected_label: &str,
  decimal_comma: bool,
) -> FlGaugeGeometry {
  let vw = redraw_view_width(
    display_width,
    FL_GAUGE_VIEW_WIDTH,
    FL_GAUGE_VIEW_HEIGHT,
    FL_GAUGE_MAX_HEIGHT,
  );
  let b = (vw - 48.0) / 272.0;
  let a = 28.0 * (1.0 - b);
  let x = |value: f64| a + b * value;
  let mut markup = String::new();
  let _ = write!(
    markup,
    concat!(
      r#"<line class="md-fl-g-zone md-fl-g-green" x1="28" y1="86" x2="{}" y2="86"></line>"#,
      r#"<line class="md-fl-g-zone md-fl-g-gold" x1="{}" y1="86" x2="{}" y2="86"></line>"#,
      r#"<line class="md-fl-g-zone md-fl-g-red" x1="{}" y1="86" x2="{}" y2="86"></line>"#,
    ),
    num(x(179.0)),
    num(x(179.0)),
    num(x(255.0)),
    num(x(255.0)),
    num(x(300.0)),
  );
  for tick in [28.0, 119.0, 179.0, 255.0] {
    let _ = write!(
      markup,
      r#"<line class="md-fl-g-tick" x1="{}" y1="78" x2="{}" y2="94"></line>"#,
      num(x(tick)),
      num(x(tick)),
    );
  }
  for (tone, value) in [
    ("green", 28.0),
    ("green", 119.0),
    ("gold", 179.0),
    ("accent", 255.0),
  ] {
    let _ = write!(
      markup,
      r#"<circle class="md-fl-g-dot" data-tone="{tone}" cx="{}" cy="86" r="4"></circle>"#,
      num(x(value)),
    );
  }
  let _ = write!(
    markup,
    r#"<path class="md-fl-g-open" d="M{} 82l7 4-7 4"></path>"#,
    num(x(300.0) - 11.0),
  );
  for (value, anchor, text) in [
    (28.0, "start", "1.0"),
    (119.0, "middle", "1.5"),
    (179.0, "middle", "2.0"),
    (255.0, "middle", "3.0"),
    (300.0, "end", "&gt;3"),
  ] {
    let text = crate::feedline::feedline_number(text, decimal_comma);
    let _ = write!(
      markup,
      r#"<text class="md-fl-g-v" x="{}" y="62" text-anchor="{anchor}">{text}</text>"#,
      num(x(value)),
    );
  }
  for (value, anchor, text) in [
    (28.0, "start", "0%"),
    (119.0, "middle", "4%"),
    (179.0, "middle", "11%"),
    (255.0, "middle", "25%"),
    (300.0, "end", "&gt;25%"),
  ] {
    let _ = write!(
      markup,
      r#"<text class="md-fl-g-p" x="{}" y="114" text-anchor="{anchor}">{text}</text>"#,
      num(x(value)),
    );
  }
  let _ = write!(
    markup,
    concat!(
      r#"<text class="md-fl-g-axis-label" x="28" y="32" text-anchor="start">VSWR</text>"#,
      r#"<text class="md-fl-g-axis-label" x="{}" y="32" text-anchor="end">{}</text>"#,
    ),
    num(x(300.0)),
    escape_xml_text(reflected_label),
  );
  FlGaugeGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(FL_GAUGE_VIEW_HEIGHT)),
    markup,
  }
}

/// 巴伦页头转换示意的原始 viewBox 宽高与高度上限。
pub const BN_FIGURE_VIEW_WIDTH: f64 = 320.0;
pub const BN_FIGURE_VIEW_HEIGHT: f64 = 150.0;
pub const BN_FIGURE_MAX_HEIGHT: f64 = 150.0;

/// 巴伦页头转换示意的重绘几何（viewBox 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct BnFigureGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 巴伦与不平衡变压器页头转换示意：左侧不平衡同轴（芯线 + 外皮 + 接地），
/// 中间磁芯与两组绕组，右侧平衡两线。
///
/// 显示高度封顶 150px；磁芯与绕组保持原尺寸并居中（`cx = 150 + (vw−320)/2`），
/// 两侧连线只按新宽度拉长，标签字号不缩放。
pub fn bn_figure_geometry(display_width: f64) -> BnFigureGeometry {
  let vw = redraw_view_width(
    display_width,
    BN_FIGURE_VIEW_WIDTH,
    BN_FIGURE_VIEW_HEIGHT,
    BN_FIGURE_MAX_HEIGHT,
  );
  let cx = 150.0 + (vw - 320.0) / 2.0;
  let left_coil = cx - 4.0;
  let right_coil = cx + 4.0;
  let coax_x = left_coil - 28.0;
  let pair_x = right_coil + 42.0;
  let load_x = vw - 58.0;
  let end_x = vw - 20.0;
  let markup = format!(
    concat!(
      r#"<text class="md-bn-fg-label" x="20" y="36" text-anchor="start">COAX · 50 Ω</text>"#,
      r#"<line class="md-bn-fg-line" x1="20" y1="56" x2="{coax_x}" y2="56"></line>"#,
      r#"<line class="md-bn-fg-shield" x1="20" y1="94" x2="{coax_x}" y2="94"></line>"#,
      r#"<path class="md-bn-fg-ground" d="M52 94v6 M44 100h16 M47 104h10 M50 108h4"></path>"#,
      r#"<text class="md-bn-fg-label" x="20" y="130" text-anchor="start">UNBALANCED</text>"#,
      r#"<line class="md-bn-fg-line" x1="{coax_x}" y1="56" x2="{left_coil}" y2="56"></line>"#,
      r#"<line class="md-bn-fg-line" x1="{coax_x}" y1="94" x2="{left_coil}" y2="94"></line>"#,
      r#"<path class="md-bn-fg-coil" d="M{left_coil} 56a10 9.5 0 0 0 0 19a10 9.5 0 0 0 0 19"></path>"#,
      r#"<line class="md-bn-fg-core" x1="{left_coil}" y1="42" x2="{left_coil}" y2="108"></line>"#,
      r#"<line class="md-bn-fg-core" x1="{right_coil}" y1="42" x2="{right_coil}" y2="108"></line>"#,
      r#"<path class="md-bn-fg-coil" d="M{right_coil} 56a10 9.5 0 0 1 0 19a10 9.5 0 0 1 0 19"></path>"#,
      r#"<line class="md-bn-fg-line" x1="{right_coil}" y1="56" x2="{pair_x}" y2="56"></line>"#,
      r#"<line class="md-bn-fg-line" x1="{right_coil}" y1="94" x2="{pair_x}" y2="94"></line>"#,
      r#"<line class="md-bn-fg-line" x1="{pair_x}" y1="56" x2="{load_x}" y2="56"></line>"#,
      r#"<line class="md-bn-fg-line" x1="{pair_x}" y1="94" x2="{load_x}" y2="94"></line>"#,
      r#"<path class="md-bn-fg-load" d="M{load_x} 56l30-8 M{load_x} 94l30 8"></path>"#,
      r#"<text class="md-bn-fg-ratio" x="{cx}" y="32" text-anchor="middle">N1 : N2</text>"#,
      r#"<text class="md-bn-fg-label" x="{end_x}" y="130" text-anchor="end">BALANCED</text>"#,
    ),
    coax_x = num(coax_x),
    left_coil = num(left_coil),
    right_coil = num(right_coil),
    pair_x = num(pair_x),
    load_x = num(load_x),
    cx = num(cx),
    end_x = num(end_x),
  );
  BnFigureGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(BN_FIGURE_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 天线补充专题：陷阱谐振曲线与 LPDA 楔形（面板内示意图）
// ---------------------------------------------------------------------------

/// 陷阱谐振曲线原稿 viewBox 宽高与显示高度上限（与 `86-antenna-topics.css` 一致）。
pub const ATP_TRAP_VIEW_WIDTH: f64 = 320.0;
/// 陷阱谐振曲线原稿高度。
pub const ATP_TRAP_VIEW_HEIGHT: f64 = 150.0;
/// 陷阱谐振曲线显示高度上限。
pub const ATP_TRAP_MAX_HEIGHT: f64 = 150.0;

/// 陷阱谐振曲线的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct AtpTrapGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 02 陷阱谐振曲线：横轴 28..(vw−24)，f0 在画幅中线；曲线控制点按横向比例展开，
/// 文字与描边保持原单位。原稿 320 宽时与设计板坐标一致（f0 = 160）。
#[must_use]
pub fn atp_trap_geometry(display_width: f64) -> AtpTrapGeometry {
  let vw = redraw_view_width(
    display_width,
    ATP_TRAP_VIEW_WIDTH,
    ATP_TRAP_VIEW_HEIGHT,
    ATP_TRAP_MAX_HEIGHT,
  );
  let k = ((vw - 52.0) / 268.0).max(0.0);
  let mid = vw / 2.0;
  let axis_right = vw - 24.0;
  let curve_end = vw - 28.0;
  let markup = format!(
    concat!(
      r#"<line class="md-atp-trap-axis" x1="28" y1="124" x2="{axis_right}" y2="124"></line>"#,
      r#"<line class="md-atp-trap-axis" x1="28" y1="18" x2="28" y2="124"></line>"#,
      r#"<line class="md-atp-trap-grid" x1="28" y1="97" x2="{axis_right}" y2="97"></line>"#,
      r#"<line class="md-atp-trap-grid" x1="28" y1="70" x2="{axis_right}" y2="70"></line>"#,
      r#"<line class="md-atp-trap-grid" x1="28" y1="43" x2="{axis_right}" y2="43"></line>"#,
      r#"<line class="md-atp-trap-f0" x1="{mid}" y1="22" x2="{mid}" y2="124"></line>"#,
      r#"<path class="md-atp-trap-curve" d="M28 116 C {c1} 112, {c2} 30, {mid} 28 C {c3} 26, {c4} 112, {curve_end} 116"></path>"#,
      r#"<text class="md-atp-trap-label" x="30" y="138">LOW · INDUCTIVE</text>"#,
      r#"<text class="md-atp-trap-label" x="{mid}" y="16" text-anchor="middle">f0 · HIGH Z</text>"#,
      r#"<text class="md-atp-trap-label" x="{curve_end}" y="138" text-anchor="end">HIGH · CAPACITIVE</text>"#,
    ),
    axis_right = num(axis_right),
    mid = num(mid),
    c1 = num(mid - 80.0 * k),
    c2 = num(mid - 40.0 * k),
    c3 = num(mid + 40.0 * k),
    c4 = num(mid + 80.0 * k),
    curve_end = num(curve_end),
  );
  AtpTrapGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(ATP_TRAP_VIEW_HEIGHT)),
    markup,
  }
}

/// LPDA 楔形原稿 viewBox 宽高与显示高度上限（与 `86-antenna-topics.css` 一致）。
pub const ATP_WEDGE_VIEW_WIDTH: f64 = 460.0;
/// LPDA 楔形原稿高度。
pub const ATP_WEDGE_VIEW_HEIGHT: f64 = 270.0;
/// LPDA 楔形显示高度上限。
pub const ATP_WEDGE_MAX_HEIGHT: f64 = 270.0;

/// LPDA 楔形的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct AtpWedgeGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 03 LPDA 楔形示意：12 根振子按 `τ`、`σ` 排在两条楔形边上；横向随容器展开，
/// 竖向与字号 / 描边保持原尺寸，活动区与波束位置随振子横向位置移动。
/// 原稿 460 宽时与设计板几何一致；活动区只是示意，不代入频率。
#[must_use]
pub fn atp_wedge_geometry(display_width: f64) -> AtpWedgeGeometry {
  use crate::antenna_topics::{
    ATP_LPDA_ACTIVE_END, ATP_LPDA_ACTIVE_START, ATP_LPDA_SIGMA, ATP_LPDA_TAU,
    ATP_LPDA_WEDGE_ELEMENTS, lpda_wedge_elements,
  };

  let vw = redraw_view_width(
    display_width,
    ATP_WEDGE_VIEW_WIDTH,
    ATP_WEDGE_VIEW_HEIGHT,
    ATP_WEDGE_MAX_HEIGHT,
  );
  let elements = lpda_wedge_elements(ATP_LPDA_TAU, ATP_LPDA_SIGMA, ATP_LPDA_WEDGE_ELEMENTS);
  let boom = elements.last().map_or(1.0, |&(position, _)| position);
  let x0 = 42.0;
  let span = (vw - 80.0).max(1.0);
  let y0 = 120.0;
  // 竖向比例沿用 460 宽原稿的 380 / 臂长：宽度变化时只横向展开，不把振子拉长。
  let scale_y = 380.0 / boom;
  let points: Vec<(f64, f64, f64)> = elements
    .iter()
    .map(|&(position, length)| {
      let cx = x0 + position * span / boom;
      let half = 0.5 * length * scale_y;
      (cx, y0 - half, y0 + half)
    })
    .collect();
  let mut element_markup = String::new();
  for (index, &(cx, top, bottom)) in points.iter().enumerate() {
    let class = if (ATP_LPDA_ACTIVE_START..=ATP_LPDA_ACTIVE_END).contains(&index) {
      "md-atp-wedge-el md-atp-wedge-el-active"
    } else {
      "md-atp-wedge-el"
    };
    let _ = write!(
      element_markup,
      r#"<line class="{class}" x1="{cx}" y1="{top}" x2="{cx}" y2="{bottom}"></line>"#,
      cx = num(cx),
      top = num(top),
      bottom = num(bottom),
    );
  }
  let top_line = points
    .iter()
    .map(|&(cx, top, _)| format!("{},{}", num(cx), num(top)))
    .collect::<Vec<_>>()
    .join(" ");
  let bottom_line = points
    .iter()
    .map(|&(cx, _, bottom)| format!("{},{}", num(cx), num(bottom)))
    .collect::<Vec<_>>()
    .join(" ");
  let active_left = points
    .get(ATP_LPDA_ACTIVE_START.saturating_sub(1))
    .map_or(x0, |point| point.0);
  let active_right = points
    .get(ATP_LPDA_ACTIVE_END + 1)
    .or_else(|| points.last())
    .map_or(x0 + span, |point| point.0);
  let active_mid = (active_left + active_right) / 2.0;
  let (bo_left, bo_right) = (x0 - 10.0, x0 + span + 14.0);
  let shortest_x = x0 + span;
  let beam_start = x0 + span * 150.0 / 380.0;
  let beam_end = x0 + span * 300.0 / 380.0;
  let markup = format!(
    concat!(
      r#"<rect class="md-atp-wedge-active" x="{active_left}" y="24" width="{active_width}" height="192"></rect>"#,
      r#"<polyline class="md-atp-wedge-line" points="{top_line}"></polyline>"#,
      r#"<polyline class="md-atp-wedge-line" points="{bottom_line}"></polyline>"#,
      r#"<line class="md-atp-wedge-boom" x1="{bo_left}" y1="120" x2="{bo_right}" y2="120"></line>"#,
      r#"<circle class="md-atp-wedge-feed" cx="42" cy="120" r="3"></circle>"#,
      "{element_markup}",
      r#"<text class="md-atp-wedge-label" x="42" y="8">FEED</text>"#,
      r#"<text class="md-atp-wedge-label" x="{shortest_x}" y="58" text-anchor="end">SHORTEST</text>"#,
      r#"<text class="md-atp-wedge-label" x="{active_mid}" y="224" text-anchor="middle">ACTIVE ZONE</text>"#,
      r#"<path class="md-atp-wedge-beam" d="M{beam_start} 242 h{beam_len} M{beam_end} 242 l-8 -4 M{beam_end} 242 l-8 4"></path>"#,
      r#"<text class="md-atp-wedge-label" x="{beam_start}" y="258">BEAM</text>"#,
    ),
    active_left = num(active_left),
    active_width = num((active_right - active_left).max(0.0)),
    top_line = top_line,
    bottom_line = bottom_line,
    bo_left = num(bo_left),
    bo_right = num(bo_right),
    shortest_x = num(shortest_x),
    element_markup = element_markup,
    active_mid = num(active_mid),
    beam_start = num(beam_start),
    beam_len = num((beam_end - beam_start).max(0.0)),
    beam_end = num(beam_end),
  );
  AtpWedgeGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(ATP_WEDGE_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 天线架设：页头架设剖面（三种支撑 + H/G/F/S 位置）
// ---------------------------------------------------------------------------

/// 天线架设页头剖面原稿 viewBox 宽高与显示高度上限（与 `87-antenna-installation.css` 一致）。
pub const AI_FIGURE_VIEW_WIDTH: f64 = 320.0;
/// 原稿 viewBox 高度。
pub const AI_FIGURE_VIEW_HEIGHT: f64 = 172.0;
/// viewBox 纵向起点（地面排线画到 y=174..181，留出底部余量）。
pub const AI_FIGURE_VIEW_Y: f64 = 24.0;
/// 显示高度上限。
pub const AI_FIGURE_MAX_HEIGHT: f64 = 174.0;

/// 天线架设页头剖面的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct AiFigureGeometry {
  pub view_box: String,
  pub markup: String,
}

fn ai_translate(dx: f64) -> String {
  if dx.abs() < 0.005 {
    return String::new();
  }
  format!(r#" transform="translate({} 0)""#, num(dx))
}

/// 格构塔的横档与交叉斜撑：只按塔自身坐标绘制，不随页宽拉伸。
fn ai_lattice_markup() -> String {
  let mut parts = String::new();
  let mut y = 168.0;
  while y >= 56.0 - 1e-9 {
    let half = 12.0 - (168.0 - y) * 0.0345;
    let _ = write!(
      parts,
      r#"<path d="M{:.1} {}H{:.1}"></path>"#,
      240.0 - half,
      num(y),
      240.0 + half
    );
    y -= 14.0;
  }
  let mut y = 168.0;
  while y > 56.0 + 1e-9 {
    let h1 = 12.0 - (168.0 - y) * 0.0345;
    let h2 = 12.0 - (154.0 - y) * 0.0345;
    let _ = write!(
      parts,
      r#"<path d="M{:.1} {}L{:.1} {}" opacity=".55"></path>"#,
      240.0 - h1,
      num(y),
      240.0 + h2,
      num(y - 14.0)
    );
    y -= 28.0;
  }
  parts
}

fn ai_mark(x: f64, y: f64, mark: &str, tone: &str) -> String {
  format!(
    r#"<g class="md-ai-svg-key" data-tone="{tone}"><circle cx="{}" cy="{}" r="9"></circle><text x="{}" y="{}" text-anchor="middle">{mark}</text></g>"#,
    num(x),
    num(y),
    num(x),
    num(y + 3.4),
  )
}

/// 天线架设页头剖面：从左到右是安全电力杆、便携撑杆（S1）、带拉线的桅杆（S2）、
/// 格构铁塔（S3）、馈线进线与小屋，加 H/G/F/S 四个位置圆标。
///
/// 三种支撑、安全杆、小屋与圆标保持原尺寸，只按比例拉开间距；地面排线与
/// S1–S3 标注随宽度重排。显示高度封顶 174px；不标米数刻度、不画安全区。
#[must_use]
pub fn ai_figure_geometry(display_width: f64) -> AiFigureGeometry {
  let vw = redraw_view_width(
    display_width,
    AI_FIGURE_VIEW_WIDTH,
    AI_FIGURE_VIEW_HEIGHT,
    AI_FIGURE_MAX_HEIGHT,
  );
  let extra = (vw - AI_FIGURE_VIEW_WIDTH).max(0.0);
  let s1 = 66.0 + extra * 0.18;
  let s2 = 156.0 + extra * 0.45;
  let s3 = 240.0 + extra * 0.72;
  let d1 = s1 - 66.0;
  let d2 = s2 - 156.0;
  let d3 = s3 - 240.0;
  let d_r = extra;
  let mut hatch = String::new();
  let mut x = 14.0;
  while x <= vw - 18.0 {
    let _ = write!(hatch, "M{} 174l-5 7", num(x));
    x += 12.0;
  }
  let lattice = ai_lattice_markup();
  let wire_start = num(250.0 + d3 - d_r);
  let hline = num(96.0 + d2);
  let arrow = num(91.0 + d2);
  let leader = num(112.0 + d2);
  let marks = format!(
    "{}{}{}{}",
    ai_mark(96.0 + d2, 90.0, "H", "accent"),
    ai_mark(108.0 + d2, 142.0, "G", "blue"),
    ai_mark(294.0 + d_r, 132.0, "F", "green"),
    ai_mark(44.0, 44.0, "S", "gold"),
  );
  let markup = format!(
    concat!(
      r#"<g class="md-ai-svg-ground" aria-hidden="true"><path d="M8 168H{ground_right}"></path><path d="{hatch}"></path></g>"#,
      r#"<g class="md-ai-svg-safety" aria-hidden="true"><path d="M22 168V78"></path><path d="M12 84H32"></path><path d="M16 92H28"></path><path class="md-ai-svg-bolt" d="M24 38l-8 18h6l-3 14 12-19h-6l4-13z"></path></g>"#,
      r#"<g class="md-ai-svg-s1" aria-hidden="true"{t1}><path d="M66 168V108"></path><path d="M66 108V96"></path><path d="M58 108H74"></path><path d="M66 150L52 168M66 150L80 168" opacity=".55"></path></g>"#,
      r#"<g class="md-ai-svg-s2" aria-hidden="true"{t2}><path d="M156 168V66"></path><path d="M156 66L134 86M156 66L178 86"></path><path d="M156 74L138 108M134 114L116 160"></path><path d="M156 74L174 108M178 114L196 160"></path><circle class="md-ai-svg-ins" cx="136" cy="111" r="2.2"></circle><circle class="md-ai-svg-ins" cx="176" cy="111" r="2.2"></circle></g>"#,
      r#"<g class="md-ai-svg-s3" aria-hidden="true"{t3}><path d="M228 168L234 52M252 168L246 52"></path>{lattice}<path d="M216 40H264"></path><path d="M240 52V40"></path><path d="M222 31V49M240 27V53M256 32V48"></path></g>"#,
      r#"<g class="md-ai-svg-shack" aria-hidden="true"{tr}><path d="M274 168V152l16-9 16 9v16"></path><path d="M{wire_start} 150L274 158"></path><circle class="md-ai-svg-arr" cx="274" cy="158" r="3"></circle><path d="M290 168v8M283 176H297M286 180H294M289 184H291"></path></g>"#,
      r#"<g aria-hidden="true"><path class="md-ai-svg-hline" d="M{hline} 164V100"></path><path class="md-ai-svg-hline" d="M{arrow} 106l5-6 5 6"></path><path class="md-ai-svg-leader" d="M{leader} 138l10-5"></path>{marks}</g>"#,
      r#"<text class="md-ai-svg-tag" x="{s1}" y="190" text-anchor="middle">S1</text><text class="md-ai-svg-tag" x="{s2}" y="190" text-anchor="middle">S2</text><text class="md-ai-svg-tag" x="{s3}" y="190" text-anchor="middle">S3</text>"#,
    ),
    ground_right = num(vw - 8.0),
    hatch = hatch,
    t1 = ai_translate(d1),
    t2 = ai_translate(d2),
    t3 = ai_translate(d3),
    tr = ai_translate(d_r),
    lattice = lattice,
    wire_start = wire_start,
    hline = hline,
    arrow = arrow,
    leader = leader,
    marks = marks,
    s1 = num(s1),
    s2 = num(s2),
    s3 = num(s3),
  );
  AiFigureGeometry {
    view_box: format!(
      "0 {} {} {}",
      num(AI_FIGURE_VIEW_Y),
      num(vw),
      num(AI_FIGURE_VIEW_HEIGHT)
    ),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 天线农场：页头台站总图（场地边界 + 邻居 / 电力线 + 四类天线 + 间距 + 馈线 + 旋转切换）
// ---------------------------------------------------------------------------

/// 天线农场页头总图原稿 viewBox 宽高与显示高度上限（与 `88-antenna-farm.css` 一致）。
pub const AF_FIGURE_VIEW_WIDTH: f64 = 320.0;
/// 原稿 viewBox 高度。
pub const AF_FIGURE_VIEW_HEIGHT: f64 = 250.0;
/// 显示高度上限。
pub const AF_FIGURE_MAX_HEIGHT: f64 = 268.0;

/// 天线农场页头台站总图的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct AfFigureGeometry {
  pub view_box: String,
  pub markup: String,
}

fn af_translate(dx: f64) -> String {
  if dx.abs() < 0.005 {
    return String::new();
  }
  format!(r#" transform="translate({} 0)""#, num(dx))
}

fn af_key(x: f64, y: f64, mark: &str, tone: &str) -> String {
  format!(
    r#"<g class="md-af-svg-key" data-tone="{tone}"><circle cx="{}" cy="{}" r="8.5"></circle><text x="{}" y="{}" text-anchor="middle">{mark}</text></g>"#,
    num(x),
    num(y),
    num(x),
    num(y + 3.2),
  )
}

/// 天线农场页头台站总图：虚线方框是场地边界，左上角外是邻居房屋与电力线；场内右侧一座塔，
/// 从上到下依次是八木、垂直天线与东西向 HF 偶极，左侧另有一副南北向偶极并标出间距；
/// 馈线沿塔集中走线到左下角地网；塔顶旋转器、塔基切换器；A1–A6 与六条规划要素一一对应。
///
/// 宽度超过 320 时，场地边界、间距箭头与馈线横向展开，塔 / 天线 / 电力线与锚点保持原尺寸
/// 并随塔或右边界锚定；显示高度封顶 268px。不按比例，也不给间距与高度数值。
#[must_use]
pub fn af_figure_geometry(display_width: f64) -> AfFigureGeometry {
  let vw = redraw_view_width(
    display_width,
    AF_FIGURE_VIEW_WIDTH,
    AF_FIGURE_VIEW_HEIGHT,
    AF_FIGURE_MAX_HEIGHT,
  );
  let extra = (vw - AF_FIGURE_VIEW_WIDTH).max(0.0);
  let right = vw - 16.0;
  let x2 = 170.0 + extra;
  let mid = (104.0 + x2) / 2.0;
  let tx = af_translate(extra);
  let keys = format!(
    "{}{}{}{}{}{}",
    af_key(30.0, 48.0, "A1", "accent"),
    af_key(166.0 + extra, 64.0, "A2", "blue"),
    af_key(mid, 142.0, "A3", "green"),
    af_key(290.0 + extra, 130.0, "A4", "gold"),
    af_key(122.0, 232.0, "A5", "green"),
    af_key(274.0 + extra, 204.0, "A6", "blue"),
  );
  let markup = format!(
    concat!(
      r#"<g class="md-af-svg-site" aria-hidden="true"><path d="M16 32H{right}V218H16z" stroke-dasharray="5 4"></path><path d="M16 40v-8h8M{right} 40v-8h-8M16 210v8h8M{right} 210v8h-8"></path></g>"#,
      r#"<g class="md-af-svg-neighbor" aria-hidden="true"><path d="M30 32v-14l15-9 15 9v14"></path><path d="M38 32v-9h8v9"></path><g{tx}><path d="M288 32V6M278 13h20M282 18h12"></path><path d="M278 12Q264 19 248 15M282 17Q268 24 254 20" stroke-dasharray="3 3"></path></g></g>"#,
      r#"<g class="md-af-svg-tower" aria-hidden="true"{tx}><path d="M216 212L222 78M240 212L234 78"></path><path d="M218 190h20M219 168h18M220 146h16M221 124h14M222 102h12"></path><path d="M218 190l18-22M238 190l-18-22M219 168l16-22M237 168l-16-22M221 124l12-22M233 124l-12-22" opacity=".45"></path></g>"#,
      r#"<g class="md-af-svg-yagi" aria-hidden="true"{tx}><path d="M182 78h86"></path><path d="M192 66v24M214 62v32M258 70v16"></path><path d="M228 78v10"></path></g>"#,
      r#"<g class="md-af-svg-vert" aria-hidden="true"{tx}><path d="M198 112v30"></path><path d="M193 142h10"></path><circle cx="198" cy="112" r="1.8"></circle></g>"#,
      r#"<g class="md-af-svg-dipole" aria-hidden="true"{tx}><path d="M178 158h100"></path><path d="M178 153v10M278 153v10"></path><circle cx="228" cy="158" r="2.2"></circle></g>"#,
      r#"<g class="md-af-svg-dipole-alt" aria-hidden="true"><path d="M96 116v92"></path><path d="M91 116h10M91 208h10"></path><circle cx="96" cy="162" r="2.2"></circle></g>"#,
      r#"<g class="md-af-svg-dim" aria-hidden="true"><path d="M104 158H{x2}" stroke-dasharray="4 3"></path><path d="M104 158l7-3.5v7zM{x2} 158l-7-3.5v7z"></path><path d="M104 150v16M{x2} 150v16"></path></g>"#,
      r#"<g class="md-af-svg-feed" aria-hidden="true"><path d="M{feed_x} 158v54l-54 14H86" stroke-dasharray="5 3"></path><path d="M{vert_x} 142v70" stroke-dasharray="2 4" opacity=".7"></path><path d="M74 226h24M78 231h16M82 236h8"></path></g>"#,
      r#"<g class="md-af-svg-control" aria-hidden="true"{tx}><circle cx="228" cy="70" r="4.5"></circle><path d="M228 74v4"></path><rect x="242" y="196" width="14" height="11" rx="1"></rect><path d="M245 199h8M245 203h5"></path></g>"#,
      r#"<g class="md-af-svg-height" aria-hidden="true"{tx}><path d="M266 176V84"></path><path d="M262 90l4-6 4 6"></path></g>"#,
      r#"<g class="md-af-svg-marks" aria-hidden="true">{keys}<text class="md-af-svg-mark" x="{high_x}" y="96" text-anchor="start">HIGH</text><text class="md-af-svg-mark" x="{high_x}" y="182" text-anchor="start">LOW</text><text class="md-af-svg-mark" x="{mid_x}" y="174" text-anchor="middle">SPACING</text><text class="md-af-svg-mark" x="74" y="248" text-anchor="middle">GROUND</text></g>"#,
    ),
    right = num(right),
    tx = tx,
    x2 = num(x2),
    feed_x = num(228.0 + extra),
    vert_x = num(198.0 + extra),
    keys = keys,
    high_x = num(274.0 + extra),
    mid_x = num(mid),
  );
  AfFigureGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(AF_FIGURE_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 天线调试：页头扫频示意（横轴频率 / 纵轴驻波比，目标频率处谐振点最低）
// ---------------------------------------------------------------------------

/// 天线调试页头扫频示意原稿 viewBox 宽高与显示高度上限（与 `89-antenna-tuning.css` 一致）。
pub const AT_SCOPE_VIEW_WIDTH: f64 = 360.0;
/// 原稿 viewBox 高度。
pub const AT_SCOPE_VIEW_HEIGHT: f64 = 240.0;
/// 显示高度上限。
pub const AT_SCOPE_MAX_HEIGHT: f64 = 228.0;

/// 扫频示意里随界面语言变化的文字；`SWR`、`2.0`、`1.5` 是固定符号，不在此列。
pub struct AtScopeLabels<'a> {
  /// 横轴名（`频率`）。
  pub frequency: &'a str,
  /// 目标频率线的标签（`目标频率`）。
  pub target: &'a str,
  /// 谐振点圆点的标签（`谐振点`）。
  pub resonance: &'a str,
  /// 左侧方向（`偏低 · 偏长`）。
  pub low: &'a str,
  /// 右侧方向（`偏高 · 偏短`）。
  pub high: &'a str,
}

/// 天线调试页头扫频示意的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct AtScopeGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 天线调试页头扫频示意：横轴频率、纵轴驻波比；曲线在目标频率处最低（绿色谐振点），
/// 2.0 / 1.5 两条金色阈值线逐字来自第 04 步，底部左右箭头分别标「偏低 · 偏长」「偏高 · 偏短」。
/// 横轴名贴横轴右端上方（`y = 200`），与底部方向文字（`y = 232`）留出行距，不再相互压字。
///
/// 宽度超过 360 时按 `x' = a + b·x`（`b = (vw − 56)/304`、`a = vw/2 − 180b`）横向展开：
/// 坐标轴、阈值线、曲线与箭头随宽度拉伸，圆点半径、描边与字号保持原单位；
/// 显示高度封顶 228px。图不标频率与驻波读数，也不是测量结果。
#[must_use]
pub fn at_scope_geometry(display_width: f64, labels: &AtScopeLabels<'_>) -> AtScopeGeometry {
  let vw = redraw_view_width(
    display_width,
    AT_SCOPE_VIEW_WIDTH,
    AT_SCOPE_VIEW_HEIGHT,
    AT_SCOPE_MAX_HEIGHT,
  );
  let b = (vw - 56.0) / 304.0;
  let a = vw / 2.0 - 180.0 * b;
  let x = |value: f64| a + b * value;
  let left = x(28.0);
  let right = x(332.0);
  let center = x(180.0);
  let grid_h = [48.0, 92.0, 136.0, 180.0]
    .iter()
    .map(|&y| format!("M{} {y}H{}", num(left), num(right)))
    .collect::<String>();
  let grid_v = [72.0, 116.0, 160.0, 204.0, 248.0, 292.0]
    .iter()
    .map(|&value| format!("M{} 40V204", num(x(value))))
    .collect::<String>();
  let mut markup = String::new();
  let _ = write!(
    markup,
    concat!(
      r#"<g class="md-at-sweep-grid" aria-hidden="true"><path d="{grid_h}"></path><path d="{grid_v}"></path></g>"#,
      r#"<rect class="md-at-sweep-band" x="{band_x}" y="40" width="{band_w}" height="164" aria-hidden="true"></rect>"#,
      r#"<path class="md-at-sweep-axis" d="M{left} 40V204H{right}" aria-hidden="true"></path>"#,
      r#"<path class="md-at-sweep-threshold" d="M{left} 116H{right}" aria-hidden="true"></path>"#,
      r#"<path class="md-at-sweep-threshold" d="M{left} 156H{right}" aria-hidden="true"></path>"#,
      r#"<path class="md-at-sweep-target" d="M{center} 46V204" aria-hidden="true"></path>"#,
      r#"<path class="md-at-sweep-curve" d="{curve}" aria-hidden="true"></path>"#,
      r#"<circle class="md-at-sweep-dot" cx="{center}" cy="192" r="3.4" aria-hidden="true"></circle>"#,
      r#"<circle class="md-at-sweep-ring" cx="{center}" cy="192" r="7.4" aria-hidden="true"></circle>"#,
      r#"<text class="md-at-sweep-axis-label" x="{left}" y="30">SWR</text>"#,
      r#"<text class="md-at-sweep-axis-label" x="{right}" y="200" text-anchor="end">{frequency}</text>"#,
      r#"<text class="md-at-sweep-th-label" x="{th_x}" y="112">2.0</text>"#,
      r#"<text class="md-at-sweep-th-label" x="{th_x}" y="152">1.5</text>"#,
      r#"<text class="md-at-sweep-target-label" x="{center}" y="38" text-anchor="middle">{target}</text>"#,
      r#"<text class="md-at-sweep-dot-label" x="{dot_label_x}" y="188">{resonance}</text>"#,
      r#"<path class="md-at-sweep-arrow" d="{arrow_left}" aria-hidden="true"></path>"#,
      r#"<path class="md-at-sweep-arrow" d="{arrow_right}" aria-hidden="true"></path>"#,
      r#"<text class="md-at-sweep-dir" x="{left}" y="232">{low}</text>"#,
      r#"<text class="md-at-sweep-dir" x="{right}" y="232" text-anchor="end">{high}</text>"#,
    ),
    grid_h = grid_h,
    grid_v = grid_v,
    band_x = num(x(152.0)),
    band_w = num(b * 56.0),
    left = num(left),
    right = num(right),
    center = num(center),
    curve = affine_path_x("M32 66C86 74 128 136 180 192C232 136 274 74 328 66", a, b),
    th_x = num(x(334.0)),
    dot_label_x = num(x(194.0)),
    arrow_left = affine_path_x("M96 214H40M48 210l-8 4 8 4", a, b),
    arrow_right = affine_path_x("M264 214H320M312 210l8 4-8 4", a, b),
    frequency = escape_xml_text(labels.frequency),
    target = escape_xml_text(labels.target),
    resonance = escape_xml_text(labels.resonance),
    low = escape_xml_text(labels.low),
    high = escape_xml_text(labels.high),
  );
  AtScopeGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(AT_SCOPE_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// NVIS 近垂直入射天波：页头天顶覆盖盘（平面视角，同心环 0 / 250 / 500 km + 近垂直射线）
// ---------------------------------------------------------------------------

/// NVIS 天顶覆盖盘原稿 viewBox 宽高与显示高度上限（与 `92-nvis.css` / 设计板一致）。
pub const NVIS_DISC_VIEW_WIDTH: f64 = 300.0;
/// 原稿 viewBox 高度。
pub const NVIS_DISC_VIEW_HEIGHT: f64 = 176.0;
/// 显示高度上限。
pub const NVIS_DISC_MAX_HEIGHT: f64 = 160.0;

/// 天顶覆盖盘的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct NvisDiscGeometry {
  pub view_box: String,
  pub markup: String,
}

/// NVIS 天顶覆盖盘：中心站点 + 三条同心环（24 / 48 / 72）+ 指向天顶的行动色射线。
///
/// 宽度超过 300 时 viewBox 按 160px 高度上限横向展开，圆环、刻度、站点与射线
/// 保持原尺寸整体平移居中（`translate((vw − 300) / 2, 0)`）；收窄到原稿以下时
/// 回到原稿坐标系等比缩小。盘只做平面示意，不代表方向图、场强或链路预算。
#[must_use]
pub fn nvis_disc_geometry(display_width: f64) -> NvisDiscGeometry {
  let vw = redraw_view_width(
    display_width,
    NVIS_DISC_VIEW_WIDTH,
    NVIS_DISC_VIEW_HEIGHT,
    NVIS_DISC_MAX_HEIGHT,
  );
  let shift = (vw - NVIS_DISC_VIEW_WIDTH) / 2.0;
  let disc = concat!(
    r#"<circle class="md-nvis-disc-fill" cx="150" cy="88" r="72"></circle>"#,
    r#"<circle class="md-nvis-ring md-nvis-ring--outer" cx="150" cy="88" r="72"></circle>"#,
    r#"<circle class="md-nvis-ring" cx="150" cy="88" r="48"></circle>"#,
    r#"<circle class="md-nvis-ring md-nvis-ring--inner" cx="150" cy="88" r="24"></circle>"#,
    r#"<circle class="md-nvis-station-ring" cx="150" cy="88" r="7"></circle>"#,
    r#"<circle class="md-nvis-station" cx="150" cy="88" r="3.2"></circle>"#,
    r#"<path class="md-nvis-beam" d="M150 82V18"></path>"#,
    r#"<path class="md-nvis-beam-head" d="M145 18l5-9 5 9z"></path>"#,
    r#"<path class="md-nvis-disc-tick" d="M150 10v6M78 88h-6M222 88h6M150 166v-6"></path>"#,
  );
  let markup = if shift.abs() < 0.005 {
    disc.to_owned()
  } else {
    format!(r#"<g transform="translate({} 0)">{disc}</g>"#, num(shift))
  };
  NvisDiscGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(NVIS_DISC_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 线材与连接器：接头剖面
// ---------------------------------------------------------------------------

/// 接头剖面原稿 viewBox 宽高（与 `93-connectors.css` / 设计板一致）。
pub const CN_CROSS_VIEW_WIDTH: f64 = 340.0;
/// 原稿 viewBox 高度。
pub const CN_CROSS_VIEW_HEIGHT: f64 = 150.0;
/// 显示高度上限。
pub const CN_CROSS_MAX_HEIGHT: f64 = 150.0;

/// 接头剖面的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct CnCrossGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 线材与连接器页头接头剖面：左侧外护套与编织屏蔽、中间介质与中心针、右侧接头外壳、
/// 压接点与防水端面。
///
/// 宽度超过 340 时 viewBox 按 150px 高度上限横向展开：外护套、屏蔽、介质与中心针沿轴向
/// 拉长，接头外壳 / 螺母 / 压接点 / 防水端面整体右移（右缘距右边界 38，中心针伸出 2），
/// 压接点半径保持 4 不变。只画相对位置，不按实物比例，也不是任何具体型号的工程图。
#[must_use]
pub fn cn_cross_geometry(display_width: f64) -> CnCrossGeometry {
  let vw = redraw_view_width(
    display_width,
    CN_CROSS_VIEW_WIDTH,
    CN_CROSS_VIEW_HEIGHT,
    CN_CROSS_MAX_HEIGHT,
  );
  let delta = vw - CN_CROSS_VIEW_WIDTH;
  let shell_x = 198.0 + delta;
  let nut_x = 214.0 + delta;
  let face_x = 302.0 + delta;
  let markup = format!(
    concat!(
      r#"<rect class="md-cn-xs-jacket" x="10" y="46" width="{jacket_w}" height="58" rx="7"></rect>"#,
      r#"<rect class="md-cn-xs-braid" x="18" y="52" width="{braid_w}" height="9" rx="2"></rect>"#,
      r#"<rect class="md-cn-xs-braid" x="18" y="89" width="{braid_w}" height="9" rx="2"></rect>"#,
      r#"<rect class="md-cn-xs-diel" x="18" y="64" width="{diel_w}" height="22"></rect>"#,
      r#"<rect class="md-cn-xs-pin" x="18" y="71" width="{pin_w}" height="8" rx="4"></rect>"#,
      r#"<rect class="md-cn-xs-shell" x="{shell_x}" y="38" width="104" height="74" rx="8"></rect>"#,
      r#"<rect class="md-cn-xs-nut" x="{nut_x}" y="38" width="18" height="74"></rect>"#,
      r#"<line class="md-cn-xs-face" x1="{face_x}" y1="30" x2="{face_x}" y2="120"></line>"#,
      r#"<circle class="md-cn-xs-crimp" cx="{shell_x}" cy="84" r="4"></circle>"#,
    ),
    jacket_w = num(196.0 + delta),
    braid_w = num(188.0 + delta),
    diel_w = num(200.0 + delta),
    pin_w = num(286.0 + delta),
    shell_x = num(shell_x),
    nut_x = num(nut_x),
    face_x = num(face_x),
  );
  CnCrossGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(CN_CROSS_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 天线分析仪与史密斯圆图：页头史密斯盘小图
// ---------------------------------------------------------------------------

/// 页头史密斯盘小图的原始 viewBox 宽高（与设计板 / `94-antenna-analyzer.css` 一致）。
pub const ANZ_MINI_VIEW_WIDTH: f64 = 220.0;
/// 原稿 viewBox 高度。
pub const ANZ_MINI_VIEW_HEIGHT: f64 = 200.0;
/// 显示高度上限（圆图保持正圆，不随宽度拉高）。
pub const ANZ_MINI_MAX_HEIGHT: f64 = 200.0;

/// 史密斯圆图小盘的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct AnzMiniGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 天线分析仪页头史密斯盘（220×200）：外圈 Γ 平面、水平实轴、r=1 等电阻圆、
/// x=±1 等电抗弧、2 圈等驻波圆与 01–04 标记。
///
/// 宽度超过 220 时 viewBox 保持 200 高度上限横向展开：圆心居中，圆、标记与文字保持
/// 原尺寸，只把水平实轴向两侧延长（左右各留 14）。只画 Γ 平面几何，不标测量阻抗、
/// 驻波数值或仪器型号；图内文字只用 `+jX` / `-jX` / `Γ` / `50 Ω · 1:1`，中文由 HTML
/// 图例承载。
#[must_use]
pub fn anz_mini_geometry(display_width: f64) -> AnzMiniGeometry {
  let vw = redraw_view_width(
    display_width,
    ANZ_MINI_VIEW_WIDTH,
    ANZ_MINI_VIEW_HEIGHT,
    ANZ_MINI_MAX_HEIGHT,
  );
  let dx = (vw - ANZ_MINI_VIEW_WIDTH) / 2.0;
  let cx = 110.0 + dx;
  let mark = |x: f64, y: f64, no: &str| {
    format!(
      concat!(
        r#"<g transform="translate({x} {y})"><circle r="8"></circle>"#,
        r#"<text class="md-anz-mark-text" text-anchor="middle" dominant-baseline="central">{no}</text></g>"#,
      ),
      x = num(x + dx),
      y = num(y),
      no = no,
    )
  };
  let markup = format!(
    concat!(
      r#"<g class="md-anz-chart-frame" aria-hidden="true"><circle cx="{cx}" cy="100" r="82"></circle>"#,
      r#"<line x1="14" y1="100" x2="{line_right}" y2="100"></line></g>"#,
      r#"<g class="md-anz-chart-grid" aria-hidden="true"><circle cx="{grid_cx}" cy="100" r="41"></circle>"#,
      r#"<path d="M{arc_x} 100A82 82 0 0 1 {cx} 18"></path>"#,
      r#"<path d="M{arc_x} 100A82 82 0 0 0 {cx} 182"></path></g>"#,
      r#"<g class="md-anz-chart-swr" aria-hidden="true"><circle cx="{cx}" cy="100" r="41"></circle>"#,
      r#"<circle cx="{cx}" cy="100" r="27"></circle></g>"#,
      r#"<g class="md-anz-chart-marks" aria-hidden="true">"#,
      r#"<path class="md-anz-chart-leader" d="M{lead1_x1} 38L{lead1_x2} 52"></path>"#,
      r#"<path class="md-anz-chart-leader" d="M{lead2_x1} 32L{lead2_x2} 42"></path>"#,
      "{m1}{m2}{m3}{m4}</g>",
      r#"<text class="md-anz-chart-cap" x="{cx}" y="10" text-anchor="middle">+jX</text>"#,
      r#"<text class="md-anz-chart-cap" x="{cx}" y="196" text-anchor="middle">-jX</text>"#,
      r#"<text class="md-anz-chart-cap" x="14" y="94">Γ</text>"#,
      r#"<text class="md-anz-chart-center" x="{cx}" y="128" text-anchor="middle">50 Ω · 1:1</text>"#,
    ),
    cx = num(cx),
    line_right = num(vw - 14.0),
    grid_cx = num(151.0 + dx),
    arc_x = num(192.0 + dx),
    lead1_x1 = num(44.0 + dx),
    lead1_x2 = num(58.0 + dx),
    lead2_x1 = num(176.0 + dx),
    lead2_x2 = num(168.0 + dx),
    m1 = mark(38.0, 30.0, "01"),
    m2 = mark(110.0, 100.0, "02"),
    m3 = mark(139.0, 71.0, "03"),
    m4 = mark(184.0, 24.0, "04"),
  );
  AnzMiniGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(ANZ_MINI_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// VNA 矢量网络分析仪：页头双端口测试台
// ---------------------------------------------------------------------------

/// 页头双端口台的原始 viewBox 宽高（与设计板 / `95-vna.css` 一致）。
pub const VNA_BENCH_VIEW_WIDTH: f64 = 320.0;
/// 原稿 viewBox 高度。
pub const VNA_BENCH_VIEW_HEIGHT: f64 = 156.0;
/// 显示高度上限（窄屏页头右栏铺满时按该高度封顶横向展开）。
pub const VNA_BENCH_MAX_HEIGHT: f64 = 165.0;

/// 双端口测试台的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct VnaBenchGeometry {
  pub view_box: String,
  pub markup: String,
}

/// VNA 页头双端口台（320×156）：`P1 → DUT → P2` 与蓝色 `S11` 反射、绿色 `S21`
/// 正向传输两条路径。
///
/// 宽度超过 320 时 viewBox 保持 165 高度上限横向展开：P1 锚左、P2 锚右、DUT 居中，
/// 方框、箭头与文字保持原尺寸，只拉伸三条路径线与 S11 / S21 标签的中点。只画端口与
/// 两条路径，不标频率、功率或测量读数；图内文字只用 `P1` / `P2` / `DUT` / `S11` / `S21`。
#[must_use]
pub fn vna_bench_geometry(display_width: f64) -> VnaBenchGeometry {
  let vw = redraw_view_width(
    display_width,
    VNA_BENCH_VIEW_WIDTH,
    VNA_BENCH_VIEW_HEIGHT,
    VNA_BENCH_MAX_HEIGHT,
  );
  let p2_x = vw - 66.0;
  let dut_x = vw / 2.0 - 32.0;
  let dut_left = dut_x - 8.0;
  let dut_right = dut_x + 64.0;
  let markup = format!(
    concat!(
      r#"<g class="md-vna-bench-port" aria-hidden="true">"#,
      r#"<rect x="8" y="54" width="58" height="44" rx="4"></rect>"#,
      r#"<text x="37" y="80" text-anchor="middle">P1</text></g>"#,
      r#"<g class="md-vna-bench-port" aria-hidden="true">"#,
      r#"<rect x="{p2_x}" y="54" width="58" height="44" rx="4"></rect>"#,
      r#"<text x="{p2_text}" y="80" text-anchor="middle">P2</text></g>"#,
      r#"<g class="md-vna-bench-dut" aria-hidden="true">"#,
      r#"<rect x="{dut_x}" y="42" width="64" height="68" rx="4"></rect>"#,
      r#"<text x="{dut_text}" y="80" text-anchor="middle">DUT</text></g>"#,
      r#"<path class="md-vna-bench-in" d="M66 82H{dut_left}" aria-hidden="true"></path>"#,
      r#"<path class="md-vna-bench-in-head" d="M{in_head} 77l8 5-8 5z" aria-hidden="true"></path>"#,
      r#"<path class="md-vna-bench-s11" d="M{dut_left} 66H76" aria-hidden="true"></path>"#,
      r#"<path class="md-vna-bench-s11-head" d="M82 61l-8 5 8 5z" aria-hidden="true"></path>"#,
      r#"<path class="md-vna-bench-s21" d="M{dut_right} 76H{s21_end}" aria-hidden="true"></path>"#,
      r#"<path class="md-vna-bench-s21-head" d="M{s21_head} 71l8 5-8 5z" aria-hidden="true"></path>"#,
      r#"<text class="md-vna-bench-lab md-vna-bench-lab--s11" x="{s11_lab}" y="56" text-anchor="middle">S11</text>"#,
      r#"<text class="md-vna-bench-lab md-vna-bench-lab--s21" x="{s21_lab}" y="64" text-anchor="middle">S21</text>"#,
    ),
    p2_x = num(p2_x),
    p2_text = num(p2_x + 29.0),
    dut_x = num(dut_x),
    dut_text = num(dut_x + 32.0),
    dut_left = num(dut_left),
    in_head = num(dut_left - 6.0),
    dut_right = num(dut_right),
    s21_end = num(p2_x - 6.0),
    s21_head = num(p2_x - 12.0),
    s11_lab = num((dut_x + 68.0) / 2.0),
    s21_lab = num((dut_x + 58.0 + p2_x) / 2.0),
  );
  VnaBenchGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(VNA_BENCH_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// VNA 矢量网络分析仪：01 参数屏扫频屏
// ---------------------------------------------------------------------------

/// 扫频屏原始 viewBox 宽高（与设计板 / `95-vna.css` 一致）。
pub const VNA_SCREEN_VIEW_WIDTH: f64 = 440.0;
/// 原稿 viewBox 高度。
pub const VNA_SCREEN_VIEW_HEIGHT: f64 = 250.0;
/// 显示高度上限：容器更宽时按该高度封顶横向展开（对应 CSS `max-height: 300px`）。
pub const VNA_SCREEN_MAX_HEIGHT: f64 = 300.0;

/// 扫频屏（440×250）按 SVG 自身宽度重绘：宽度未超过 528px（`250 × 528 / 440 = 300px`）时
/// 保持原 `viewBox` 等比缩放；超过后显示高度锁在 300px，`viewBox` 宽度随宽度增长并按 x
/// 展开网格、曲线与标签位置，圆半径 / 字号 / 描边保持原单位不变。
#[must_use]
pub fn vna_screen_geometry(display_width: f64, markup: &str) -> SvgFitGeometry {
  let vw = if display_width.is_finite() && display_width > 0.0 {
    (VNA_SCREEN_VIEW_HEIGHT * display_width / VNA_SCREEN_MAX_HEIGHT).max(VNA_SCREEN_VIEW_WIDTH)
  } else {
    VNA_SCREEN_VIEW_WIDTH
  };
  let k = vw / VNA_SCREEN_VIEW_WIDTH;
  SvgFitGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(VNA_SCREEN_VIEW_HEIGHT)),
    markup: if (k - 1.0).abs() < 0.001 {
      markup.to_owned()
    } else {
      scale_svg_markup_x(markup, k)
    },
  }
}

// ---------------------------------------------------------------------------
// 测量实验室：页头实验台（TX → 驻波表 → 馈线 → 天线）
// ---------------------------------------------------------------------------

/// 页头实验台的原始 viewBox 宽高（与设计板 / `98-measurement-lab.css` 一致）。
pub const MLAB_BENCH_VIEW_WIDTH: f64 = 360.0;
/// 原稿 viewBox 高度。
pub const MLAB_BENCH_VIEW_HEIGHT: f64 = 188.0;
/// 显示高度上限（窄屏页头右栏铺满时按该高度封顶横向展开）。
pub const MLAB_BENCH_MAX_HEIGHT: f64 = 187.0;

/// 实验台（TX → 驻波表 → 馈线 → 天线）的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct MlabBenchGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 实验台里随界面语言变化的读数；`TX`、`SWR`、`FWD`、`REF`、`ANT` 与单位 `dB` 是固定符号，不在此列。
///
/// 数值由调用方从 [`crate::meters`] 的常量格式化（西语用逗号小数），几何只负责摆放。
pub struct MlabBenchLabels<'a> {
  /// 表头驻波读数（`3.0` / `3,0`）。
  pub meter: &'a str,
  /// 默认单程损耗（`0.5` / `0,5`）。
  pub loss: &'a str,
}

/// 测量实验室页头实验台（360×188）：TX 与驻波表锚左固定，天线锚右，表到天线之间
/// 接线 / 线圈 / 标签随宽度展开；方框、表盘、天线杆、箭头与文字保持原尺寸。
///
/// 只画正向与反射两条路径及默认读数，不标功率、频率或电缆型号。
#[must_use]
pub fn mlab_bench_geometry(display_width: f64, labels: &MlabBenchLabels<'_>) -> MlabBenchGeometry {
  let vw = redraw_view_width(
    display_width,
    MLAB_BENCH_VIEW_WIDTH,
    MLAB_BENCH_VIEW_HEIGHT,
    MLAB_BENCH_MAX_HEIGHT,
  );
  let k = (vw - 146.0) / 214.0;
  let ax = |x: f64| 146.0 + (x - 146.0) * k;
  let ant_x = ax(322.0);
  let feed_x = ax(290.0);
  let lab_x = ax(196.0);
  let coil_x = ax(184.0);
  let coil = affine_path_x_with(
    "M160 72c6-12 12 12 18 0s12 12 18 0 12 12 18 0",
    146.0 * (1.0 - k),
    k,
    false,
  );
  let markup = format!(
    concat!(
      r#"<g class="md-mlab-bench-box" aria-hidden="true">"#,
      r#"<rect x="10" y="50" width="56" height="46" rx="4"></rect>"#,
      r#"<text x="38" y="78" text-anchor="middle">TX</text></g>"#,
      r#"<g class="md-mlab-bench-dial" aria-hidden="true">"#,
      r#"<circle cx="112" cy="72" r="31"></circle>"#,
      r#"<path d="M87 79a26 26 0 0 1 50-15"></path>"#,
      r#"<path d="M112 72l16-17"></path>"#,
      r#"<circle cx="112" cy="72" r="3"></circle>"#,
      r#"<text x="112" y="116" text-anchor="middle">SWR {meter}</text></g>"#,
      r#"<g class="md-mlab-bench-line" aria-hidden="true">"#,
      r#"<path class="md-mlab-bench-fwd" d="M66 64H78M146 64H{feed_x}"></path>"#,
      r#"<path class="md-mlab-bench-fwd-head" d="M{feed_x} 64l-9 5v-10z"></path>"#,
      r#"<path class="md-mlab-bench-ref" d="M{feed_x} 88H146M78 88H66"></path>"#,
      r#"<path class="md-mlab-bench-ref-head" d="M74 83l-9 5 9 5z"></path></g>"#,
      r#"<g class="md-mlab-bench-line-lab" aria-hidden="true">"#,
      r#"<text x="{lab_x}" y="56" text-anchor="middle">FWD</text>"#,
      r#"<text x="{lab_x}" y="104" text-anchor="middle">REF</text></g>"#,
      r#"<g class="md-mlab-bench-coil" aria-hidden="true">"#,
      r#"<path d="{coil}"></path>"#,
      r#"<text x="{coil_x}" y="124" text-anchor="middle">L {loss} dB</text></g>"#,
      r#"<g class="md-mlab-bench-ant" aria-hidden="true">"#,
      r#"<path d="M{ant_x} 116V58M{ant_x} 74L{ant_left} 60M{ant_x} 74l20-14"#,
      r#"M{ant_x} 92l-16 10M{ant_x} 92l16 10"></path>"#,
      r#"<text x="{ant_x}" y="136" text-anchor="middle">ANT</text></g>"#,
    ),
    feed_x = num(feed_x),
    lab_x = num(lab_x),
    coil_x = num(coil_x),
    ant_x = num(ant_x),
    ant_left = num(ant_x - 20.0),
    coil = coil,
    meter = labels.meter,
    loss = labels.loss,
  );
  MlabBenchGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(MLAB_BENCH_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 功率放大器：1dB 压缩曲线与交调柱
// ---------------------------------------------------------------------------

/// 压缩曲线与交调柱原稿 viewBox 宽高（与设计板 `.s9-amp-comp` / `.s9-amp-imd` 一致）。
pub const PA_FIG_VIEW_WIDTH: f64 = 200.0;
/// 原稿 viewBox 高度。
pub const PA_FIG_VIEW_HEIGHT: f64 = 92.0;
/// 显示高度上限：宽容器下曲线高度不变，横轴向右延伸。
pub const PA_FIG_MAX_HEIGHT: f64 = 92.0;

/// 功放关系图（压缩曲线 / 交调柱）的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct PaFigGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 1dB 压缩曲线：虚线为线性延长、实线为实际增益，末端差 1 dB 即压缩点。
///
/// 宽度超过 200 时按 92px 高度上限横向展开：右端延伸到 `vw - 10`，曲线与 1 dB
/// 差标记按同一横向比例缩放，线宽与点半径不变；只画方向，不标 dB 值或频率。
#[must_use]
pub fn pa_comp_geometry(display_width: f64) -> PaFigGeometry {
  let vw = redraw_view_width(
    display_width,
    PA_FIG_VIEW_WIDTH,
    PA_FIG_VIEW_HEIGHT,
    PA_FIG_MAX_HEIGHT,
  );
  let right = num(vw - 10.0);
  let k = (vw - 10.0 - 12.0) / 178.0;
  let x = |value: f64| num(12.0 + (value - 12.0) * k);
  let markup = format!(
    concat!(
      r#"<path class="md-amp-comp-axis" d="M12 82H{right}M12 10V82"></path>"#,
      r#"<path class="md-amp-comp-ideal" d="M12 74L{right} 22" stroke-dasharray="4 4"></path>"#,
      r#"<path class="md-amp-comp-actual" d="M12 74L{x110} 45C{x140} 38 {x165} 35 {right} 38"></path>"#,
      r#"<circle class="md-amp-comp-dot" cx="{right}" cy="38" r="2.8"></circle>"#,
      r#"<path class="md-amp-comp-gap" d="M{x186} 24V37"></path>"#,
    ),
    right = right,
    x110 = x(110.0),
    x140 = x(140.0),
    x165 = x(165.0),
    x186 = x(186.0),
  );
  PaFigGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(PA_FIG_VIEW_HEIGHT)),
    markup,
  }
}

/// 交调柱：灰柱 = 多信号，紫柱 = 输出，金柱 = 交调产物；只画相对高度。
///
/// 宽度超过 200 时按 92px 高度上限横向展开：柱宽与高度不变，柱心按横向比例
/// 铺开，箭头与柱头同比例移动；不标频率、幅度或测试条件。
#[must_use]
pub fn pa_imd_geometry(display_width: f64) -> PaFigGeometry {
  let vw = redraw_view_width(
    display_width,
    PA_FIG_VIEW_WIDTH,
    PA_FIG_VIEW_HEIGHT,
    PA_FIG_MAX_HEIGHT,
  );
  let right = num(vw - 10.0);
  let k = (vw - 10.0 - 12.0) / 178.0;
  let bar = |x0: f64, y: f64, w: f64, h: f64| {
    let center = x0 + w / 2.0;
    format!(
      r#"<rect x="{}" y="{}" width="{}" height="{}" rx="1"></rect>"#,
      num(12.0 + (center - 12.0) * k - w / 2.0),
      num(y),
      num(w),
      num(h)
    )
  };
  let x1 = num(12.0 + (52.0 - 12.0) * k);
  let x2 = num(12.0 + (74.0 - 12.0) * k);
  let x2_head = num(12.0 + (74.0 - 12.0) * k - 2.0);
  let in_bars = format!(
    "{}{}",
    bar(22.0, 38.0, 6.0, 40.0),
    bar(36.0, 46.0, 6.0, 32.0)
  );
  let out_bars = format!(
    "{}{}",
    bar(104.0, 30.0, 6.0, 48.0),
    bar(132.0, 36.0, 6.0, 42.0)
  );
  let product_bars = format!(
    "{}{}{}",
    bar(90.0, 64.0, 5.0, 14.0),
    bar(118.0, 60.0, 5.0, 18.0),
    bar(152.0, 68.0, 5.0, 10.0)
  );
  let markup = format!(
    concat!(
      r#"<path class="md-amp-imd-axis" d="M12 78H{right}"></path>"#,
      r#"<g class="md-amp-imd-in">{in_bars}</g>"#,
      r#"<path class="md-amp-imd-arrow" d="M{x1} 58H{x2}" stroke-linecap="round"></path>"#,
      r#"<path class="md-amp-imd-arrowhead" d="M{x2_head} 54l6 4-6 4" stroke-linecap="round" stroke-linejoin="round"></path>"#,
      r#"<g class="md-amp-imd-out">{out_bars}</g>"#,
      r#"<g class="md-amp-imd-products">{product_bars}</g>"#,
    ),
    right = right,
    x1 = x1,
    x2 = x2,
    x2_head = x2_head,
    in_bars = in_bars,
    out_bars = out_bars,
    product_bars = product_bars,
  );
  PaFigGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(PA_FIG_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 微波通信：页头点对点链路台
// ---------------------------------------------------------------------------

/// 微波链路台原稿 viewBox 宽高（与设计板 `.s9-mw-link-svg` 一致）。
pub const MW_LINK_VIEW_WIDTH: f64 = 320.0;
/// 原稿 viewBox 高度。
pub const MW_LINK_VIEW_HEIGHT: f64 = 150.0;
/// 显示高度上限：宽容器下高度不变，两端台站与波束横向展开。
pub const MW_LINK_MAX_HEIGHT: f64 = 159.0;

/// 微波链路台（A 台 ⇄ B 台窄波束 + AIM 对准点）的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct MwLinkGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 点对点链路台：A / B 两台镜像锚在两端，窄波束、对准点与网格随宽度展开。
///
/// 宽度未超过原稿比例（约 339px）时保持 320 × 150 原坐标系；更宽时按 159px 高度
/// 上限重算 `viewBox` 宽度，A 台与左端标签留在原处、B 台随右端平移，波束与网格
/// 横向展开；抛物面、桅杆、馈电点与文字保持原尺寸，不标距离、增益、功率或频点。
#[must_use]
pub fn mw_link_geometry(display_width: f64) -> MwLinkGeometry {
  let vw = redraw_view_width(
    display_width,
    MW_LINK_VIEW_WIDTH,
    MW_LINK_VIEW_HEIGHT,
    MW_LINK_MAX_HEIGHT,
  );
  let right = num(vw - 20.0);
  let beam_end = num(vw - 62.0);
  let dx = vw - MW_LINK_VIEW_WIDTH;
  let cx = vw / 2.0;
  let markup = format!(
    concat!(
      r#"<g class="md-mw-link-grid" aria-hidden="true">"#,
      r#"<path d="M20 24H{right}M20 52H{right}M20 80H{right}M20 108H{right}M20 136H{right}"></path>"#,
      r#"</g>"#,
      r#"<path class="md-mw-link-beam" d="M62 58L{beam_end} 70L{beam_end} 90L62 102Z" aria-hidden="true"></path>"#,
      r#"<path class="md-mw-link-axis" d="M62 80H{beam_end}" aria-hidden="true"></path>"#,
      r#"<g class="md-mw-link-station" aria-hidden="true">"#,
      r#"<path class="md-mw-link-dish" d="M62 42C32 56 32 104 62 118"></path>"#,
      r#"<path class="md-mw-link-mast" d="M52 118v16M36 136h32"></path>"#,
      r#"<circle class="md-mw-link-feed" cx="38" cy="80" r="3"></circle>"#,
      r#"<text class="md-mw-link-lab" x="52" y="148" text-anchor="middle">A</text>"#,
      r#"</g>"#,
      r#"<g class="md-mw-link-station" aria-hidden="true">"#,
      r#"<path class="md-mw-link-dish" d="M{bx} 42C{bxc} 56 {bxc} 104 {bx} 118"></path>"#,
      r#"<path class="md-mw-link-mast" d="M{mx} 118v16M{ml} 136h32"></path>"#,
      r#"<circle class="md-mw-link-feed" cx="{fx}" cy="80" r="3"></circle>"#,
      r#"<text class="md-mw-link-lab" x="{tx}" y="148" text-anchor="middle">B</text>"#,
      r#"</g>"#,
      r#"<g class="md-mw-link-aim" aria-hidden="true">"#,
      r#"<circle cx="{cx}" cy="30" r="8"></circle>"#,
      r#"<path d="M{cx} 18v6M{cx} 36v6M{cxl} 30h6M{cxr} 30h6"></path>"#,
      r#"</g>"#,
      r#"<text class="md-mw-link-lab md-mw-link-lab--aim" x="{cx}" y="50" text-anchor="middle">AIM</text>"#,
      r#"<text class="md-mw-link-lab md-mw-link-lab--beam" x="{beam}" y="66" text-anchor="middle">BEAM</text>"#,
    ),
    right = right,
    beam_end = beam_end,
    bx = num(258.0 + dx),
    bxc = num(288.0 + dx),
    mx = num(268.0 + dx),
    ml = num(252.0 + dx),
    fx = num(282.0 + dx),
    tx = num(268.0 + dx),
    cx = num(cx),
    cxl = num(cx - 12.0),
    cxr = num(cx + 6.0),
    beam = num(vw - 90.0),
  );
  MwLinkGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(MW_LINK_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 微波通信：02 抛物面链剖面
// ---------------------------------------------------------------------------

/// 剖面插图原稿 viewBox 宽高（与设计板 `.s9-mw-dish-svg` 一致）。
pub const MW_DISH_VIEW_WIDTH: f64 = 420.0;
/// 原稿 viewBox 高度。
pub const MW_DISH_VIEW_HEIGHT: f64 = 300.0;
/// 显示高度上限：剖面屏铺满整宽时高度不变，波导、网格与波束向右展开。
pub const MW_DISH_MAX_HEIGHT: f64 = 300.0;

/// 链路剖面（抛物面 + 波导 + 馈源 + 窄波束 + 对准十字）的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, Clone, PartialEq)]
pub struct MwDishGeometry {
  pub view_box: String,
  pub markup: String,
}

/// 链路剖面：抛物面锚左，波导、网格与窄波束向右展开，对准十字随右端平移。
///
/// 宽度未超过原稿（420px）时保持 420 × 300 原坐标系；更宽时按 300px 高度上限
/// 重算 `viewBox` 宽度 —— 抛物面弧、法兰、馈源、标注字号与描边保持原尺寸，
/// 波导双线加长、肋线按 24 间距续排，网格与波束横向展开，对准十字与 AIM 标签
/// 锚在右端；只画关系，不标口径、增益、功率、距离或频点读数。
#[must_use]
pub fn mw_dish_geometry(display_width: f64) -> MwDishGeometry {
  let vw = redraw_view_width(
    display_width,
    MW_DISH_VIEW_WIDTH,
    MW_DISH_VIEW_HEIGHT,
    MW_DISH_MAX_HEIGHT,
  );
  let right = num(vw - 30.0);
  let aim_x = vw - 60.0;
  let feed_x = vw - 222.0;
  let grid_h = [40.0, 90.0, 140.0, 190.0, 240.0]
    .iter()
    .map(|y| format!("M30 {y}H{right}"))
    .collect::<String>();
  let mut grid_v = String::new();
  let mut step = 1.0;
  loop {
    let x = 60.0 * step;
    if x > vw - 50.0 {
      break;
    }
    grid_v.push_str(&format!("M{} 20V280", num(x)));
    step += 1.0;
  }
  let mut ribs = String::new();
  let mut step = 0.0;
  loop {
    let x = 50.0 + 24.0 * step;
    if x > feed_x - 4.0 {
      break;
    }
    ribs.push_str(&format!("M{} 138v24", num(x)));
    step += 1.0;
  }
  let markup = format!(
    concat!(
      r#"<g class="md-mw-dish-grid" aria-hidden="true">"#,
      r#"<path d="{grid_h}"></path>"#,
      r#"<path d="{grid_v}"></path>"#,
      r#"</g>"#,
      r#"<path class="md-mw-dish-beam" d="M168 70L{right} 128V172L168 230Z" aria-hidden="true"></path>"#,
      r#"<path class="md-mw-dish-axis" d="M168 150H{right}" aria-hidden="true"></path>"#,
      r#"<g class="md-mw-dish-waveguide" aria-hidden="true">"#,
      r#"<path d="M32 138H{wg_end}M32 162H{wg_end}"></path>"#,
      r#"<path d="{ribs}"></path>"#,
      r#"</g>"#,
      r#"<path class="md-mw-dish-surface" d="M168 62C72 100 72 200 168 238" aria-hidden="true"></path>"#,
      r#"<circle class="md-mw-dish-flange" cx="168" cy="150" r="7" aria-hidden="true"></circle>"#,
      r#"<rect class="md-mw-dish-feed" x="{feed_x}" y="138" width="18" height="24" rx="2" aria-hidden="true"></rect>"#,
      r#"<circle class="md-mw-dish-aim" cx="{aim_x}" cy="150" r="12" aria-hidden="true"></circle>"#,
      r#"<path class="md-mw-dish-aim-cross" d="M{aim_x} 130v8M{aim_x} 162v8M{aim_l} 150h8M{aim_r} 150h8" aria-hidden="true"></path>"#,
      r#"<text class="md-mw-dish-lab" x="112" y="40" text-anchor="middle">DISH</text>"#,
      r#"<text class="md-mw-dish-lab" x="64" y="202" text-anchor="middle">WAVEGUIDE</text>"#,
      r#"<text class="md-mw-dish-lab" x="{aim_x}" y="202" text-anchor="middle">AIM</text>"#,
      r#"<text class="md-mw-dish-lab md-mw-dish-lab--beam" x="{beam_lab}" y="124" text-anchor="middle">NARROW BEAM</text>"#,
    ),
    grid_h = grid_h,
    grid_v = grid_v,
    right = right,
    wg_end = num(feed_x + 8.0),
    ribs = ribs,
    feed_x = num(feed_x),
    aim_x = num(aim_x),
    aim_l = num(aim_x - 20.0),
    aim_r = num(aim_x + 12.0),
    beam_lab = num(vw - 128.0),
  );
  MwDishGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(MW_DISH_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// 车载 / 移动电台：页头整车安装图
// ---------------------------------------------------------------------------

/// 整车安装图原稿 viewBox 宽高（与设计板 `.s9-mob-car` 一致）。
pub const MOB_MAP_VIEW_WIDTH: f64 = 380.0;
/// 原稿 viewBox 高度。
pub const MOB_MAP_VIEW_HEIGHT: f64 = 210.0;
/// 显示高度上限：宽容器下车辆保持原尺寸居中，公路向两侧延长。
pub const MOB_MAP_MAX_HEIGHT: f64 = 201.0;

/// 整车安装图（车侧视 + 电源 / 射频 / 接地三条线 + 点火噪声波形）的重绘几何。
#[derive(Debug, Clone, PartialEq)]
pub struct MobMapGeometry {
  pub view_box: String,
  pub markup: String,
  /// 重绘后的 viewBox 宽度（标记的百分比位置按它换算）。
  pub view_width: f64,
}

/// 整车安装图：车辆整体按原尺寸居中，公路随宽度延长。
///
/// 宽度未超过原稿比例（约 364px）时保持 380 × 210 原坐标系；更宽时按 201px 高度
/// 上限重算 `viewBox` 宽度，车身与线路整体居中平移，公路从 6 延到右端；只画安装
/// 位置与线路走向，不标线径、保险丝安培数、功率、频率或机型。
#[must_use]
pub fn mob_map_geometry(display_width: f64) -> MobMapGeometry {
  let vw = redraw_view_width(
    display_width,
    MOB_MAP_VIEW_WIDTH,
    MOB_MAP_VIEW_HEIGHT,
    MOB_MAP_MAX_HEIGHT,
  );
  let dx = (vw - MOB_MAP_VIEW_WIDTH) / 2.0;
  let road_end = num(vw - 6.0);
  let markup = format!(
    concat!(
      r#"<path class="md-mob-car-road" d="M6 196H{road_end}"></path>"#,
      r#"<g transform="translate({dx} 0)">"#,
      r#"<path class="md-mob-car-body" d="M24 178V142q0-12 14-14l50-8 44-34q8-7 20-7h84q13 0 22 8l46 33 40 8q14 2 14 14v36"></path>"#,
      r#"<path class="md-mob-car-floor" d="M24 178h332"></path>"#,
      r#"<path class="md-mob-car-window" d="M148 88h42v28h-78z"></path>"#,
      r#"<path class="md-mob-car-window" d="M200 88h36l34 28h-70z"></path>"#,
      r#"<circle class="md-mob-car-wheel" cx="94" cy="178" r="17"></circle>"#,
      r#"<circle class="md-mob-car-wheel" cx="288" cy="178" r="17"></circle>"#,
      r#"<path class="md-mob-car-antenna" d="M206 79V34"></path>"#,
      r#"<circle class="md-mob-car-tip" cx="206" cy="31" r="3"></circle>"#,
      r#"<path class="md-mob-car-plane" d="M176 79h60"></path>"#,
      r#"<rect class="md-mob-car-rig" x="218" y="124" width="30" height="15" rx="2"></rect>"#,
      r#"<path class="md-mob-car-feed" d="M218 131h-18v-52h6"></path>"#,
      r#"<circle class="md-mob-car-choke" cx="200" cy="112" r="5"></circle>"#,
      r#"<rect class="md-mob-car-battery" x="48" y="140" width="26" height="18" rx="2"></rect>"#,
      r#"<path class="md-mob-car-fuse" d="M92 149h12"></path>"#,
      r#"<path class="md-mob-car-power" d="M61 158v10h172v-29"></path>"#,
      r#"<path class="md-mob-car-ground" d="M206 79q-18 17-38 33v38"></path>"#,
      r#"<path class="md-mob-car-noise" d="M96 132l4-6 4 6 4-6 4 6"></path>"#,
      r#"<path class="md-mob-car-earth" d="M160 150h16M163 154h10M166 158h4"></path>"#,
      r#"</g>"#,
    ),
    road_end = road_end,
    dx = num(dx),
  );
  MobMapGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(MOB_MAP_VIEW_HEIGHT)),
    markup,
    view_width: vw,
  }
}

/// 标记在重绘后安装图上的百分比位置（`left` / `top`，0–100）。
///
/// 与车辆平移同一公式：`dx = (view_width - 380) / 2`；y 按原稿高度 210 换算。
#[must_use]
pub fn mob_pin_percent(x: f64, y: f64, view_width: f64) -> (f64, f64) {
  let vw = if view_width.is_finite() && view_width >= MOB_MAP_VIEW_WIDTH {
    view_width
  } else {
    MOB_MAP_VIEW_WIDTH
  };
  let dx = (vw - MOB_MAP_VIEW_WIDTH) / 2.0;
  ((x + dx) / vw * 100.0, y / MOB_MAP_VIEW_HEIGHT * 100.0)
}

// ---------------------------------------------------------------------------
// 户外便携操作：页头野外设台图
// ---------------------------------------------------------------------------

/// 野外设台图原稿 viewBox 宽高（与设计板 `.s9-por-scene` 一致）。
pub const POR_MAP_VIEW_WIDTH: f64 = 380.0;
/// 原稿 viewBox 高度。
pub const POR_MAP_VIEW_HEIGHT: f64 = 240.0;
/// 显示高度上限（设计板 `responsive-svg.js` 同值）。
pub const POR_MAP_MAX_HEIGHT: f64 = 229.0;

/// 野外设台图（山脊 / 松树 / 保护区 / 帐篷 / 电台桌 / 垂直天线 / 电池）的重绘几何。
#[derive(Debug, Clone, PartialEq)]
pub struct PorMapGeometry {
  pub view_box: String,
  pub markup: String,
  /// 重绘后的 viewBox 宽度（标记的百分比位置按它换算）。
  pub view_width: f64,
}

/// 野外设台图：山脊与地面按宽度横向展开，帐篷 / 电台 / 桅杆居中保持原尺寸，
/// 松树 / 保护区锚在右侧，太阳随右缘移动。
///
/// 宽度未超过原稿比例时保持 380 × 240 原坐标系；更宽时按 229px 高度上限重算
/// `viewBox` 宽度（山脊与地面横坐标乘 `k = vw / 380`，树组右移 `extra`、营地组
/// 右移 `extra / 2`）。图只画设台场地与查询台位置，不标海拔、积分、频点、机型或
/// 真实坐标。
#[must_use]
pub fn por_map_geometry(display_width: f64) -> PorMapGeometry {
  let vw = redraw_view_width(
    display_width,
    POR_MAP_VIEW_WIDTH,
    POR_MAP_VIEW_HEIGHT,
    POR_MAP_MAX_HEIGHT,
  );
  let k = vw / POR_MAP_VIEW_WIDTH;
  let extra = (vw - POR_MAP_VIEW_WIDTH).max(0.0);
  let center = extra / 2.0;
  let ridge_back = affine_path_x(
    "M2 186l58-70 34 30 46-66 38 54 44-42 34 40 50-38 74 62",
    0.0,
    k,
  );
  let ridge = affine_path_x(
    "M2 196l58-72 34 32 46-68 40 58 42-44 36 42 48-40 74 64",
    0.0,
    k,
  );
  let trail = affine_path_x("M18 224c26-6 38-18 54-30s28-26 40-32 22-6 32-18", 0.0, k);
  let sun_x = num(vw - 68.0);
  let ground_end = num(vw);
  let markup = format!(
    concat!(
      r#"<circle class="md-por-scene-sun" cx="{sun_x}" cy="38" r="18"></circle>"#,
      r#"<path class="md-por-scene-ridge-back" d="{ridge_back}"></path>"#,
      r#"<path class="md-por-scene-ridge" d="{ridge}"></path>"#,
      r#"<path class="md-por-scene-ground" d="M0 196H{ground_end}V236H0z"></path>"#,
      r#"<path class="md-por-scene-trail" d="{trail}"></path>"#,
      r#"<g transform="translate({extra} 0)">"#,
      r#"<path class="md-por-scene-tree" d="M246 164v20M234 176l12-8 12 8M238 168l8-6 8 6"></path>"#,
      r#"<path class="md-por-scene-tree" d="M266 170v18M256 180l10-7 10 7"></path>"#,
      r#"<path class="md-por-scene-tree" d="M286 162v22M273 176l13-8 13 8M277 168l9-6 9 6"></path>"#,
      r#"<path class="md-por-scene-reserve" d="M312 178v22M306 178h12M316 186h10M321 182v18M326 186h10"></path>"#,
      r#"<path class="md-por-scene-flower" d="M330 190v8M330 192l-3-3M330 194l3-3"></path>"#,
      r#"</g>"#,
      r#"<g transform="translate({center} 0)">"#,
      r#"<path class="md-por-scene-tent" d="M144 194l22-30 22 30z"></path>"#,
      r#"<path class="md-por-scene-tent-door" d="M166 194l-7-12 7-8 7 8z"></path>"#,
      r#"<path class="md-por-scene-table" d="M190 202h34M196 202v-8M218 202v-8"></path>"#,
      r#"<rect class="md-por-scene-radio" x="198" y="186" width="20" height="12" rx="2"></rect>"#,
      r#"<path class="md-por-scene-radio-face" d="M202 190h5M211 190h3M202 194h12"></path>"#,
      r#"<path class="md-por-scene-mast" d="M230 190V132"></path>"#,
      r#"<path class="md-por-scene-wire" d="M230 136l-18 10M230 144l18 9M230 152l-14 8"></path>"#,
      r#"<circle class="md-por-scene-tip" cx="230" cy="130" r="3"></circle>"#,
      r#"<path class="md-por-scene-feed" d="M230 186v-20l-6-6"></path>"#,
      r#"<rect class="md-por-scene-battery" x="184" y="196" width="12" height="8" rx="1"></rect>"#,
      r#"<path class="md-por-scene-power" d="M196 200h2"></path>"#,
      r#"</g>"#,
    ),
    sun_x = sun_x,
    ground_end = ground_end,
    ridge_back = ridge_back,
    ridge = ridge,
    trail = trail,
    extra = num(extra),
    center = num(center),
  );
  PorMapGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(POR_MAP_VIEW_HEIGHT)),
    markup,
    view_width: vw,
  }
}

/// 设台图标记在重绘后的百分比位置（`left` / `top`，0–100）。
///
/// 标记 0（A1 山峰）随山脊同比放大（横向百分比不变）；1 / 2（A2 公园 / A3 保护区）
/// 随右侧树组平移 `extra`；3（L 查询台）随营地组平移 `extra / 2`；y 按原稿 240 换算。
#[must_use]
pub fn por_pin_percent(index: usize, view_width: f64) -> (f64, f64) {
  const ANCHORS: [(f64, f64); 4] = [
    (118.6, 117.9),
    (261.4, 161.8),
    (332.8, 161.8),
    (213.8, 181.4),
  ];
  let vw = if view_width.is_finite() && view_width >= POR_MAP_VIEW_WIDTH {
    view_width
  } else {
    POR_MAP_VIEW_WIDTH
  };
  let (x, y) = ANCHORS.get(index).copied().unwrap_or(ANCHORS[0]);
  let extra = vw - POR_MAP_VIEW_WIDTH;
  let mapped_x = match index {
    0 => x * (vw / POR_MAP_VIEW_WIDTH),
    3 => x + extra / 2.0,
    _ => x + extra,
  };
  (mapped_x / vw * 100.0, y / POR_MAP_VIEW_HEIGHT * 100.0)
}

// ---------------------------------------------------------------------------
// 卫星通联操作：页头过境窗 / 倒置镜像条 / 多普勒方向屏
// ---------------------------------------------------------------------------

/// 过境窗原稿 viewBox 宽高（与设计板 `.s9-so-pass-svg` 一致）。
pub const SO_PASS_VIEW_WIDTH: f64 = 320.0;
/// 过境窗原稿 viewBox 高度。
pub const SO_PASS_VIEW_HEIGHT: f64 = 164.0;
/// 过境窗显示高度上限（设计板 `responsive-svg.js` 同值）。
pub const SO_PASS_MAX_HEIGHT: f64 = 176.0;

/// 页头过境窗：AOS → TCA → LOS 弧线与地面站虚线。
///
/// 只画相位与指向关系：卫星从左侧 AOS 升起，经过最高点 TCA，在右侧 LOS 落下；
/// 不标时间、仰角、轨道或频点。窄屏按容器宽度横向展开弧线与网格，卫星 / 地面站
/// 图标与标签保持原尺寸。
#[must_use]
pub fn so_pass_geometry(display_width: f64) -> SvgFitGeometry {
  let vw = redraw_view_width(
    display_width,
    SO_PASS_VIEW_WIDTH,
    SO_PASS_VIEW_HEIGHT,
    SO_PASS_MAX_HEIGHT,
  );
  let k = (vw - 64.0) / 256.0;
  let ax = |x: f64| 32.0 + (x - 32.0) * k;
  let cx = vw / 2.0;
  let right = vw - 16.0;
  let x_l = ax(40.0);
  let sat_dx = cx - 160.0;
  let h_grid = [24.0, 52.0, 80.0, 108.0, 132.0]
    .iter()
    .map(|y| format!("M16 {y}H{}", num(right)))
    .collect::<Vec<_>>()
    .join("");
  let v_grid = [40.0, 88.0, 136.0, 184.0, 232.0, 280.0]
    .iter()
    .map(|x| format!("M{} 16V148", num(ax(*x))))
    .collect::<Vec<_>>()
    .join("");
  let aos_x = num(ax(32.0));
  let los_x = num(vw - 32.0);
  let markup = format!(
    concat!(
      r#"<path class="md-so-pass-grid" d="{h_grid}{v_grid}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-pass-horizon" d="M16 132H{right}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-pass-arc" d="M{aos_x} 132C{c1} 22 {c2} 22 {los_x} 132" aria-hidden="true"></path>"#,
      r#"<path class="md-so-pass-link" d="M{l1} 128L{cx} 44M{cx} 44L{l2} 128" aria-hidden="true"></path>"#,
      r#"<path class="md-so-pass-station" d="M{x_l} 132v-9M{x_l_left} 132h20M{x_l} 123l-7-7M{x_l} 123l7-7" aria-hidden="true"></path>"#,
      r#"<rect class="md-so-pass-sat" x="{sat_main}" y="34" width="12" height="10" rx="1" aria-hidden="true"></rect>"#,
      r#"<rect class="md-so-pass-sat-panel" x="{sat_left}" y="36" width="11" height="6" rx="1" aria-hidden="true"></rect>"#,
      r#"<rect class="md-so-pass-sat-panel" x="{sat_right}" y="36" width="11" height="6" rx="1" aria-hidden="true"></rect>"#,
      r#"<text class="md-so-pass-lab" x="{aos_x}" y="152" text-anchor="start">AOS</text>"#,
      r#"<text class="md-so-pass-lab" x="{los_x}" y="152" text-anchor="end">LOS</text>"#,
      r#"<text class="md-so-pass-lab md-so-pass-lab--mid" x="{cx}" y="66" text-anchor="middle">TCA</text>"#,
      r#"<text class="md-so-pass-lab md-so-pass-lab--sat" x="{cx}" y="28" text-anchor="middle">SAT</text>"#,
    ),
    h_grid = h_grid,
    v_grid = v_grid,
    right = num(right),
    aos_x = aos_x,
    los_x = los_x,
    c1 = num(ax(90.0)),
    c2 = num(ax(230.0)),
    l1 = num(ax(46.0)),
    l2 = num(ax(274.0)),
    cx = num(cx),
    x_l = num(x_l),
    x_l_left = num(x_l - 10.0),
    sat_main = num(154.0 + sat_dx),
    sat_left = num(140.0 + sat_dx),
    sat_right = num(169.0 + sat_dx),
  );
  SvgFitGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SO_PASS_VIEW_HEIGHT)),
    markup,
  }
}

/// 倒置镜像条原稿 viewBox 宽高（与设计板 `.s9-so-mirror-svg` 一致）。
pub const SO_MIRROR_VIEW_WIDTH: f64 = 760.0;
/// 倒置镜像条原稿 viewBox 高度。
pub const SO_MIRROR_VIEW_HEIGHT: f64 = 210.0;

/// 按元素盒子宽高比换算 viewBox 宽度（高度保持原稿高度）；尺寸无效时回落原宽。
fn box_fit_width(
  display_width: f64,
  display_height: f64,
  base_width: f64,
  view_height: f64,
) -> f64 {
  if !display_width.is_finite()
    || !display_height.is_finite()
    || display_width <= 0.0
    || display_height <= 0.0
    || base_width <= 0.0
    || view_height <= 0.0
  {
    return base_width;
  }
  let vw = view_height * display_width / display_height;
  if vw.is_finite() && vw > 0.0 {
    vw
  } else {
    base_width
  }
}

/// 倒置镜像条：上行 USB / 下行 LSB 两条频率轴与交叉映射。
///
/// 两条轴都按 LOW → HIGH 画；交叉虚线经过中间的卫星，表示上行高的一端对应下行低的一端。
/// 按元素实际宽高比横向展开：网格、刻度与交叉线拉宽，卫星图标保持原尺寸居中，
/// 标签字号不变；不标具体频率、卫星编号或调谐读数。
#[must_use]
pub fn so_mirror_geometry(display_width: f64, display_height: f64) -> SvgFitGeometry {
  let vw = box_fit_width(
    display_width,
    display_height,
    SO_MIRROR_VIEW_WIDTH,
    SO_MIRROR_VIEW_HEIGHT,
  );
  let k = vw / SO_MIRROR_VIEW_WIDTH;
  let fx = |x: f64| x * k;
  let left = fx(64.0);
  let right = fx(696.0);
  let cx = vw / 2.0;
  let grid_h = [42.0, 82.0, 122.0, 162.0]
    .iter()
    .map(|y| format!("M{} {y}H{}", num(fx(40.0)), num(fx(720.0))))
    .collect::<Vec<_>>()
    .join("");
  let grid_v = [120.0, 260.0, 400.0, 540.0, 680.0]
    .iter()
    .map(|x| format!("M{} 26V184", num(fx(*x))))
    .collect::<Vec<_>>()
    .join("");
  let ticks_top = [64.0, 222.0, 380.0, 538.0, 696.0]
    .iter()
    .map(|x| format!("M{} 56v6", num(fx(*x))))
    .collect::<Vec<_>>()
    .join("");
  let ticks_bottom = [64.0, 222.0, 380.0, 538.0, 696.0]
    .iter()
    .map(|x| format!("M{} 150v6", num(fx(*x))))
    .collect::<Vec<_>>()
    .join("");
  let tx_axis = format!(
    "M{} 62H{}M{} 56l8 6-8 6",
    num(left),
    num(right),
    num(right - 8.0)
  );
  let rx_axis = format!(
    "M{} 150H{}M{} 144l-8 6 8 6",
    num(right),
    num(left),
    num(left + 8.0)
  );
  let map = format!(
    "M{} 62L{} 92L{} 150M{} 62L{} 118L{} 150",
    num(fx(650.0)),
    num(fx(380.0)),
    num(fx(110.0)),
    num(fx(110.0)),
    num(fx(380.0)),
    num(fx(650.0))
  );
  let markup = format!(
    concat!(
      r#"<path class="md-so-mirror-grid" d="{grid_h}{grid_v}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-mirror-axis md-so-mirror-axis--tx" d="{tx_axis}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-mirror-axis md-so-mirror-axis--rx" d="{rx_axis}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-mirror-ticks" d="{ticks_top}{ticks_bottom}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-mirror-map" d="{map}" aria-hidden="true"></path>"#,
      r#"<rect class="md-so-mirror-sat-main" x="{sat_main}" y="98" width="16" height="14" rx="1" aria-hidden="true"></rect>"#,
      r#"<rect class="md-so-mirror-sat" x="{sat_left}" y="100" width="14" height="10" rx="1" aria-hidden="true"></rect>"#,
      r#"<rect class="md-so-mirror-sat" x="{sat_right}" y="100" width="14" height="10" rx="1" aria-hidden="true"></rect>"#,
      r#"<text class="md-so-mirror-lab md-so-mirror-lab--tx" x="{left}" y="38" text-anchor="start">UPLINK · USB</text>"#,
      r#"<text class="md-so-mirror-lab md-so-mirror-lab--rx" x="{right}" y="190" text-anchor="end">DOWNLINK · LSB</text>"#,
      r#"<text class="md-so-mirror-end" x="{left}" y="48" text-anchor="start">LOW</text>"#,
      r#"<text class="md-so-mirror-end" x="{right}" y="48" text-anchor="end">HIGH</text>"#,
      r#"<text class="md-so-mirror-end" x="{left}" y="178" text-anchor="start">LOW</text>"#,
      r#"<text class="md-so-mirror-end" x="{right}" y="178" text-anchor="end">HIGH</text>"#,
      r#"<text class="md-so-mirror-mid" x="{cx}" y="82" text-anchor="middle">HIGH ↔ LOW</text>"#,
      r#"<text class="md-so-mirror-mid" x="{cx}" y="146" text-anchor="middle">INVERT</text>"#,
    ),
    grid_h = grid_h,
    grid_v = grid_v,
    tx_axis = tx_axis,
    rx_axis = rx_axis,
    ticks_top = ticks_top,
    ticks_bottom = ticks_bottom,
    map = map,
    sat_main = num(cx - 8.0),
    sat_left = num(cx - 26.0),
    sat_right = num(cx + 12.0),
    left = num(left),
    right = num(right),
    cx = num(cx),
  );
  SvgFitGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SO_MIRROR_VIEW_HEIGHT)),
    markup,
  }
}

/// 多普勒方向屏原稿 viewBox 宽高（与设计板 `.s9-so-dop-svg` 一致，去掉图下注记行）。
pub const SO_DOPPLER_VIEW_WIDTH: f64 = 420.0;
/// 多普勒方向屏原稿 viewBox 高度。
pub const SO_DOPPLER_VIEW_HEIGHT: f64 = 228.0;

/// 多普勒方向屏：偏高 → 归零 → 偏低与 AOS / TCA / LOS 三站。
///
/// 曲线只画方向；刻度不表示真实 Hz 值。按元素宽高比横向展开：网格、曲线与导引线拉宽，
/// 站标圆点与箭头保持原尺寸，标签字号不变。
#[must_use]
pub fn so_doppler_geometry(display_width: f64, display_height: f64) -> SvgFitGeometry {
  let vw = box_fit_width(
    display_width,
    display_height,
    SO_DOPPLER_VIEW_WIDTH,
    SO_DOPPLER_VIEW_HEIGHT,
  );
  let k = vw / SO_DOPPLER_VIEW_WIDTH;
  let fx = |x: f64| x * k;
  let x0 = fx(30.0);
  let x1 = fx(400.0);
  let mid = fx(215.0);
  let grid_h = [40.0, 80.0, 120.0, 160.0, 200.0]
    .iter()
    .map(|y| format!("M{} {y}H{}", num(x0), num(x1)))
    .collect::<Vec<_>>()
    .join("");
  let grid_v = [30.0, 92.0, 154.0, 216.0, 278.0, 340.0, 400.0]
    .iter()
    .map(|x| format!("M{} 40V200", num(fx(*x))))
    .collect::<Vec<_>>()
    .join("");
  let zero = format!("M{} 120H{}", num(x0), num(x1));
  let axis = format!("M{} 40V200M{} 200H{}", num(x0), num(x0), num(x1));
  let curve = format!(
    "M{} 56C{} 72 {} 94 {} 112C{} 130 {} 150 {} 178",
    num(fx(30.0)),
    num(fx(92.0)),
    num(fx(130.0)),
    num(fx(180.0)),
    num(fx(230.0)),
    num(fx(292.0)),
    num(fx(400.0))
  );
  let guides = format!(
    "M{} 56V200M{} 120V200M{} 178V200",
    num(x0),
    num(mid),
    num(x1)
  );
  let arrows = format!(
    "M{} 64l-4 10h8zM{} 170l-4-10h8z",
    num(x0 + 10.0),
    num(x1 - 10.0)
  );
  let markup = format!(
    concat!(
      r#"<path class="md-so-dop-grid" d="{grid_h}{grid_v}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-dop-zero" d="{zero}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-dop-axis" d="{axis}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-dop-curve" d="{curve}" aria-hidden="true"></path>"#,
      r#"<circle class="md-so-dop-mark md-so-dop-mark--aos" cx="{x0}" cy="56" r="3.5" aria-hidden="true"></circle>"#,
      r#"<circle class="md-so-dop-mark md-so-dop-mark--tca" cx="{mid}" cy="120" r="3.5" aria-hidden="true"></circle>"#,
      r#"<circle class="md-so-dop-mark md-so-dop-mark--los" cx="{x1}" cy="178" r="3.5" aria-hidden="true"></circle>"#,
      r#"<path class="md-so-dop-guides" d="{guides}" aria-hidden="true"></path>"#,
      r#"<path class="md-so-dop-arrow" d="{arrows}" aria-hidden="true"></path>"#,
      r#"<text class="md-so-dop-lab" x="{x0}" y="34" text-anchor="start">+</text>"#,
      r#"<text class="md-so-dop-lab" x="{mid}" y="110" text-anchor="middle">0</text>"#,
      r#"<text class="md-so-dop-lab" x="{x1}" y="194" text-anchor="end">−</text>"#,
      r#"<text class="md-so-dop-station" x="{x0}" y="222" text-anchor="start">AOS</text>"#,
      r#"<text class="md-so-dop-station" x="{mid}" y="222" text-anchor="middle">TCA</text>"#,
      r#"<text class="md-so-dop-station" x="{x1}" y="222" text-anchor="end">LOS</text>"#,
    ),
    grid_h = grid_h,
    grid_v = grid_v,
    zero = zero,
    axis = axis,
    curve = curve,
    guides = guides,
    arrows = arrows,
    x0 = num(x0),
    mid = num(mid),
    x1 = num(x1),
  );
  SvgFitGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SO_DOPPLER_VIEW_HEIGHT)),
    markup,
  }
}

// ---------------------------------------------------------------------------
// DX 远征：页头远征条与 D1 路线图的航线（虚线航迹 + 小飞机 + 终点圆点）
// ---------------------------------------------------------------------------

/// 远征条航线原始 `viewBox` 宽高（与 `119-dxpedition.css` / 设计板一致）。
pub const DXPED_STRIP_TRACK_VIEW_WIDTH: f64 = 140.0;
pub const DXPED_STRIP_TRACK_VIEW_HEIGHT: f64 = 22.0;

/// D1 路线图航线原始 `viewBox` 宽高。
pub const DXPED_ROUTE_TRACK_VIEW_WIDTH: f64 = 220.0;
pub const DXPED_ROUTE_TRACK_VIEW_HEIGHT: f64 = 28.0;

/// 航线示意的重绘几何（`viewBox` 坐标系）。
#[derive(Debug, PartialEq)]
pub struct DxpedTrackGeometry {
  pub view_box: String,
  /// 两点之间的虚线航迹；两端贴住节点，控制点按宽度等比重排。
  pub path: String,
  /// 小飞机图元的 `transform`：位置随宽度移动，尺寸与比例不变。
  pub plane: String,
  /// 终点圆点的 `cx`（半径与 `cy` 不变）。
  pub end_x: String,
}

/// 航线示意的原始几何参数（坐标都在原始 `viewBox` 坐标系里）。
struct TrackSpec {
  base_width: f64,
  base_height: f64,
  margin: f64,
  y: f64,
  ctrl_y: f64,
  ctrl1: f64,
  ctrl2: f64,
  plane_x: f64,
  plane_y: f64,
  plane_scale: f64,
}

fn dxped_track_geometry(
  display_width: f64,
  display_height: f64,
  spec: &TrackSpec,
) -> DxpedTrackGeometry {
  let vw = box_view_width(
    display_width,
    display_height,
    spec.base_width,
    spec.base_height,
  );
  let span = (spec.base_width - spec.margin * 2.0).max(1.0);
  let k = ((vw - spec.margin * 2.0) / span).max(0.0);
  let x = |base: f64| spec.margin + (base - spec.margin) * k;
  let path = format!(
    "M{} {}C{} {} {} {} {} {}",
    num(spec.margin),
    num(spec.y),
    num(x(spec.ctrl1)),
    num(spec.ctrl_y),
    num(x(spec.ctrl2)),
    num(spec.ctrl_y),
    num(vw - spec.margin),
    num(spec.y)
  );
  // 小飞机原点保持在中线左侧 12（与设计板 `drawDxpLine` 同一口径），只随宽度平移、不缩放。
  let plane_x = vw / 2.0 - (spec.base_width / 2.0 - spec.plane_x);
  let plane = format!(
    "translate({} {}) scale({})",
    num(plane_x),
    num(spec.plane_y),
    num(spec.plane_scale)
  );
  DxpedTrackGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(spec.base_height)),
    path,
    plane,
    end_x: num(vw - spec.margin),
  }
}

/// 远征条航线：原始 `140 × 22`，小飞机 0.8 倍（`translate(58 0)`）。
pub fn dxped_strip_track_geometry(display_width: f64, display_height: f64) -> DxpedTrackGeometry {
  dxped_track_geometry(
    display_width,
    display_height,
    &TrackSpec {
      base_width: DXPED_STRIP_TRACK_VIEW_WIDTH,
      base_height: DXPED_STRIP_TRACK_VIEW_HEIGHT,
      margin: 2.0,
      y: 16.0,
      ctrl_y: 4.0,
      ctrl1: 38.0,
      ctrl2: 102.0,
      plane_x: 58.0,
      plane_y: 0.0,
      plane_scale: 0.8,
    },
  )
}

/// D1 路线图航线：原始 `220 × 28`，小飞机 0.9 倍（`translate(98 1)`）。
pub fn dxped_route_track_geometry(display_width: f64, display_height: f64) -> DxpedTrackGeometry {
  dxped_track_geometry(
    display_width,
    display_height,
    &TrackSpec {
      base_width: DXPED_ROUTE_TRACK_VIEW_WIDTH,
      base_height: DXPED_ROUTE_TRACK_VIEW_HEIGHT,
      margin: 4.0,
      y: 20.0,
      ctrl_y: 4.0,
      ctrl1: 56.0,
      ctrl2: 164.0,
      plane_x: 98.0,
      plane_y: 1.0,
      plane_scale: 0.9,
    },
  )
}

#[cfg(test)]
mod tests {
  use super::*;

  fn approx(a: f64, b: f64) {
    assert!((a - b).abs() < 1e-6, "{a} != {b}");
  }

  #[test]
  fn view_width_keeps_original_until_height_cap() {
    assert_eq!(redraw_view_width(0.0, 280.0, 156.0, 165.0), 280.0);
    approx(redraw_view_width(296.0, 280.0, 156.0, 165.0), 280.0);
    let vw = redraw_view_width(720.0, 280.0, 156.0, 165.0);
    approx(720.0 * 156.0 / vw, 165.0);
    assert!(vw > 280.0);
  }

  #[test]
  fn weather_pass_redraw_keeps_geometry_at_natural_width() {
    let g = weather_pass_geometry(296.0);
    assert_eq!(g.view_box, "0 0 280 156");
    assert_eq!(g.h_grid, "M8 26H272M8 56H272M8 86H272M8 116H272");
    assert_eq!(g.arc, "M10 124Q140 -6 270 124");
    assert_eq!(g.satellite_rect_x, "135");
    assert_eq!(g.tca_x, "140");
    assert_eq!(g.los_x, "270");
    assert_eq!(g.pass_x, "140");

    let wide = weather_pass_geometry(720.0);
    assert!(wide.view_box.starts_with("0 0 "));
    assert_ne!(wide.los_x, g.los_x);
    assert_eq!(wide.tca_x, wide.pass_x);
  }

  #[test]
  fn op_duplex_redraw_expands_the_middle_and_keeps_the_boxes() {
    let g = op_duplex_geometry(320.0);
    assert_eq!(g.view_box, "0 0 320 190");
    assert_eq!(g.right_box_x, "228");
    assert_eq!(g.repeater_x, "270");
    assert_eq!(g.up_arrow, "M96 76H220M212 70l8 6-8 6");
    assert_eq!(g.down_arrow, "M224 108H100M108 102l-8 6 8 6");
    assert_eq!(g.up_label_x, "160");
    assert_eq!(g.down_label_x, "160");
    assert_eq!(g.offset_line, "M214 76V108M209 76h5M209 108h5");
    assert_eq!(g.offset_label_x, "204");
    assert_eq!(g.tone_x, "72");
    assert_eq!(g.tone_width, "176");
    assert_eq!(g.tone_text_x, "160");

    // 宽容器：方框保持 84 × 76 贴住两端，箭头 / 括号 / 居中标签按 viewBox 宽度展开，
    // 显示高度不超过 203px。
    let g = op_duplex_geometry(582.0);
    let vw: f64 = g
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽度")
      .parse()
      .expect("viewBox 宽度应为数字");
    assert!(vw > 320.0);
    assert!(582.0 * 190.0 / vw <= 203.0 + 0.01);
    let right_x: f64 = g.right_box_x.parse().expect("右边框横坐标");
    assert!((right_x - (vw - 92.0)).abs() < 0.02);
    assert!(
      (g.offset_label_x.parse::<f64>().expect("频差标签横坐标") - (right_x - 24.0)).abs() < 0.02
    );
    assert_eq!(g.up_label_x, g.down_label_x);
    assert_eq!(g.tone_text_x, g.up_label_x);
    // 胶囊始终以画幅中线居中，宽 176 装得下西语最长译文。
    let mid: f64 = vw / 2.0;
    assert!((g.tone_x.parse::<f64>().expect("胶囊左缘") - (mid - 88.0)).abs() < 0.02);
    assert_eq!(g.tone_width, "176");
    assert_ne!(g.up_arrow, "M96 76H220M212 70l8 6-8 6");
  }

  #[test]
  fn sstv_redraw_keeps_geometry_at_natural_width() {
    let g = sstv_screen_geometry(296.0);
    assert_eq!(g.view_box, "0 0 240 135");
    assert_eq!(g.frame_width, "224");
    assert_eq!(g.sun_x, "156");
    assert_eq!(g.baseline, "M8 94H232");
    assert_eq!(g.dashed, "M8 123H232");
    assert_eq!(
      g.wave,
      "M8 88 c 20 -10 34 -26 54 -22 s 26 14 44 10 s 30 -16 48 -14 s 22 6 30 8"
    );

    let wide = sstv_screen_geometry(720.0);
    assert_eq!(wide.frame_width, "566.04");
    assert_eq!(wide.sun_x, "381.99");
    assert_ne!(wide.wave, g.wave);
  }

  #[test]
  fn scale_path_and_points_only_rewrite_horizontal_coordinates() {
    assert_eq!(scale_path_x("M0 14h120", 2.0), "M0 14h240");
    assert_eq!(
      scale_path_x("M0 14c5-9 10-9 15 0s10 9 15 0", 2.0),
      "M0 14c10 -9 20 -9 30 0s20 9 30 0"
    );
    assert_eq!(
      scale_path_x("M2 23.5c4.25 0 8.5-2.5 13-7.5", 3.0),
      "M6 23.5c12.75 0 25.5 -2.5 39 -7.5"
    );
    assert_eq!(scale_path_x("M8 40h56M36 6v34", 2.0), "M16 40h112M72 6v34");
    assert_eq!(
      scale_path_x("M0 0A10 10 0 0 1 20 30", 3.0),
      "M0 0A30 10 0 0 1 60 30"
    );
    assert_eq!(scale_points_x("0,18.0 2,18.2", 2.0), "0,18.0 4,18.2");
  }

  #[test]
  fn dsp_monitor_geometry_locks_height_and_scales_x() {
    let base = dsp_monitor_geometry(0.0);
    assert_eq!(base.view_box, "0 0 132 36");
    assert_eq!(base.wave, *MONITOR_WAVE);
    assert_eq!(base.stems.len(), MONITOR_STEMS.len());

    let wide = dsp_monitor_geometry(666.0);
    let vw = 36.0 * 666.0 / 22.0;
    assert_eq!(wide.view_box, format!("0 0 {} 36", num(vw)));
    let k = vw / 132.0;
    assert_eq!(wide.stems[0].0, num(f64::from(MONITOR_STEMS[0].x) * k));
    assert_eq!(wide.stems[0].1, base.stems[0].1);
    assert_ne!(wide.wave, base.wave);
    assert_ne!(wide.step, base.step);
  }

  #[test]
  fn dcm_monitor_geometry_locks_height_and_scales_x() {
    let base = dcm_monitor_geometry(Constellation::Bpsk, 0.0);
    assert_eq!(base.view_box, "0 0 72 48");
    assert_eq!(base.axis, "M8 40h56M36 6v34");
    assert_eq!(
      base.dots,
      vec![
        ("20".to_owned(), "24".to_owned()),
        ("52".to_owned(), "24".to_owned())
      ]
    );

    let wide = dcm_monitor_geometry(Constellation::Qam16, 220.7);
    let vw = 48.0 * 220.7 / 38.0;
    assert_eq!(wide.view_box, format!("0 0 {} 48", num(vw)));
    let k = vw / 72.0;
    assert_eq!(wide.dots.len(), 16);
    assert_eq!(wide.dots[0].0, num(18.0 * k));
    assert_eq!(wide.dots[0].1, "12");
  }

  #[test]
  fn rtty_monitor_geometry_locks_height_and_scales_x() {
    let fsk = rtty_monitor_geometry(0.0, RttyMonitorKind::Fsk);
    assert_eq!(fsk.view_box, "0 0 120 28");
    assert_eq!(fsk.guide, "M0 8h120M0 20h120");
    assert_eq!(fsk.wave, RTTY_FSK_WAVE);
    assert_eq!(fsk.marker, "");

    let bpsk = rtty_monitor_geometry(0.0, RttyMonitorKind::Bpsk);
    assert_eq!(bpsk.guide, "M0 14h120");
    assert_eq!(bpsk.wave, scale_path_x(RTTY_BPSK_WAVE, 1.0));
    assert_eq!(bpsk.marker, "M60 2v24");

    let wide = rtty_monitor_geometry(554.0, RttyMonitorKind::Bpsk);
    let vw = 28.0 * 554.0 / 26.0;
    assert_eq!(wide.view_box, format!("0 0 {} 28", num(vw)));
    assert_eq!(wide.guide, format!("M0 14h{}", num(vw)));
    assert_eq!(wide.marker, format!("M{} 2v24", num(vw / 2.0)));
  }

  #[test]
  fn sdr_iq_geometry_locks_height_and_scales_x() {
    let base = sdr_iq_geometry(0.0);
    assert_eq!(base.view_box, "0 0 132 32");
    assert_eq!(base.axis, "M2 16h128");
    assert_eq!(
      base.i,
      "M2 16c9 -10 17 -10 26 0s17 10 26 0 17 -10 26 0 17 10 26 0 17 -10 26 0"
    );
    assert_eq!(
      base.q,
      "M2 23.5c4.25 0 8.5 -2.5 13 -7.5c9 -10 17 -10 26 0s17 10 26 0 17 -10 26 0 17 10 26 0c4.5 -5 8.75 -7.5 13 -7.5"
    );

    let wide = sdr_iq_geometry(582.4);
    let vw = 32.0 * 582.4 / 26.0;
    assert_eq!(wide.view_box, format!("0 0 {} 32", num(vw)));
    assert_eq!(
      wide.axis,
      format!("M{} 16h{}", num(2.0 * vw / 132.0), num(128.0 * vw / 132.0))
    );
    assert_ne!(wide.i, base.i);
    assert_ne!(wide.q, base.q);
  }

  #[test]
  fn affine_path_x_handles_absolute_relative_and_arcs() {
    assert_eq!(affine_path_x("M8 39h42", 8.0, 2.0), "M24 39h84");
    assert_eq!(
      affine_path_x("M8 34c30 0 44 -2 62 -12", 8.0, 2.0),
      "M24 34c60 0 88 -2 124 -12"
    );
    assert_eq!(
      affine_path_x("M0 0A10 10 0 0 1 20 30", 1.0, 2.0),
      "M1 0A20 10 0 0 1 41 30"
    );
  }

  #[test]
  fn sp_trace_geometry_keeps_moon_and_satellite_glyphs_round() {
    let eme = sp_trace_geometry(SpTraceKind::Eme, 392.0, 112.0);
    assert_eq!(eme.view_box, "0 0 420 120");
    assert_eq!(eme.guide_24, "M0 24h420");
    assert_eq!(eme.guide_52, "M0 52h420");
    assert_eq!(eme.guide_80, "M0 80h420");
    assert_eq!(eme.ground, "M0 108h420");
    assert_eq!(eme.station, "M26 108v-7 M394 108v-7");
    assert_eq!(
      eme.line,
      "M26 108C90 102 154 34 210 26 266 34 330 102 394 108"
    );
    assert_eq!(eme.body, "M211 15a7 7 0 1 0 5 11.8 5.4 5.4 0 1 1-5-11.8Z");
    assert_eq!(eme.dots.len(), 1);
    assert_eq!(eme.dots[0].cx, "210");
    assert_eq!(eme.dots[0].cy, "26");
    assert_eq!(eme.dots[0].r, "1.5");

    let wide = sp_trace_geometry(SpTraceKind::Eme, 744.8, 112.0);
    let vw = 120.0 * 744.8 / 112.0;
    assert_eq!(wide.view_box, format!("0 0 {} 120", num(vw)));
    assert_eq!(
      wide.station,
      format!("M26 108v-7 M{} 108v-7", num(vw - 26.0))
    );
    // 月牙的弧半径保持 7 / 5.4，不随宽度压成椭圆；只平移锚点。
    assert!(
      wide
        .body
        .ends_with("15a7 7 0 1 0 5 11.8 5.4 5.4 0 1 1-5-11.8Z")
    );
    assert_eq!(wide.dots[0].cx, num(vw / 2.0));

    let sat = sp_trace_geometry(SpTraceKind::Satellite, 0.0, 0.0);
    assert_eq!(sat.view_box, "0 0 420 120");
    assert_eq!(sat.body_rect_x, "202");
    assert_eq!(sat.antenna, "M202 36h-13 M218 36h13 M210 28V18 M210 44v5");
    assert_eq!(sat.dots[0].cy, "36");

    let tropo = sp_trace_geometry(SpTraceKind::TropoScatter, 0.0, 0.0);
    assert_eq!(tropo.dots.len(), 9);
    let duct = sp_trace_geometry(SpTraceKind::Duct, 0.0, 0.0);
    assert_eq!(duct.bound, "M70 74h310 M70 96h310");
  }

  #[test]
  fn sp_trace_geometry_covers_meteor_scatter_and_aurora() {
    let ms = sp_trace_geometry(SpTraceKind::MeteorScatter, 0.0, 0.0);
    assert_eq!(ms.view_box, "0 0 420 120");
    assert_eq!(ms.line, "M26 108C92 100 152 66 210 54");
    assert_eq!(ms.line_b, "M210 54C268 66 328 100 394 108");
    assert_eq!(ms.streak, "M178 44l36 13");
    assert_eq!(ms.dots.len(), 4);
    assert_eq!(ms.dots[0].cx, "210");

    let aurora = sp_trace_geometry(SpTraceKind::Aurora, 0.0, 0.0);
    assert_eq!(
      aurora.line,
      "M26 108C96 100 184 66 300 50 336 58 364 82 394 108"
    );
    assert_eq!(
      aurora.aurora,
      "M280 36c7 13 3 24 9 36 M300 30c8 15 3 29 10 42 M320 38c7 13 3 24 9 36 M340 46c6 11 2 20 8 30"
    );
    assert_eq!(aurora.dots.len(), 1);
    assert_eq!(aurora.dots[0].cx, "300");

    // 盒宽高比更窄时路径仍留在新的 viewBox 内，不产生负坐标或 NaN。
    let narrow = sp_trace_geometry(SpTraceKind::Aurora, 120.0, 120.0);
    assert_eq!(narrow.view_box, "0 0 120 120");
    assert!(!narrow.line.contains("NaN"));
    assert!(!narrow.line.contains("inf"));
  }

  #[test]
  fn dsp_filter_geometry_keeps_peak_shape_centered() {
    let base = dsp_filter_geometry(FilterGlyph::Linear, 0.0, 0.0);
    assert_eq!(base.view_box, "0 0 120 44");
    assert_eq!(base.axis, "M8 38h104M8 38V6");
    assert_eq!(base.line, "M8 34L112 8");

    let matched = dsp_filter_geometry(FilterGlyph::Matched, 300.0, 54.0);
    let vw = 44.0 * 300.0 / 54.0;
    assert_eq!(matched.view_box, format!("0 0 {} 44", num(vw)));
    assert_eq!(
      matched.peak,
      format!("M{} 36l14-24 14 24", num(vw / 2.0 - 14.0))
    );
    assert!(matched.noise.starts_with("M8 32l"));

    let aa = dsp_filter_geometry(FilterGlyph::Antialias, 300.0, 54.0);
    assert!(aa.axis.ends_with(&format!("h{}", num(vw - 16.0))));
    assert!(aa.mask.starts_with("M8 13h"));
    assert!(
      aa.mask
        .ends_with(&format!("h{}", num(34.0 * (vw - 16.0) / 108.0)))
    );
  }

  #[test]
  fn dsp_stage_geometry_anchors_glyphs_and_extends_waves() {
    let amp = dsp_stage_geometry(0, 0.0, 0.0);
    assert_eq!(amp.view_box, "0 0 132 44");
    assert_eq!(amp.arrow, "M66 30V14m-4 4l4-4 4 4");
    assert!(amp.weak.starts_with("4,"));
    assert!(amp.strong.starts_with("76,"));

    let base = dsp_stage_geometry(1, 0.0, 0.0);
    assert_eq!(base.view_box, "0 0 132 44");
    assert_eq!(base.axis, "M6 38h120");
    let xs: Vec<&str> = base.bands.iter().map(|b| b.x.as_str()).collect();
    assert_eq!(xs, ["18", "34", "76", "92"]);
    assert_eq!(base.arrow, "M49.5 26h18m-4-4l4 4-4 4");

    let wide = dsp_stage_geometry(1, 520.0, 40.0);
    let vw = 44.0 * 520.0 / 40.0;
    assert_eq!(wide.view_box, format!("0 0 {} 44", num(vw)));
    assert_eq!(wide.bands[2].x, num(vw - 56.0));
    assert_eq!(wide.bands[3].x, num(vw - 40.0));
    assert_eq!(wide.bands[0].w, "9");

    let ghost = dsp_stage_geometry(2, 0.0, 0.0);
    assert_eq!(ghost.stems.len(), 12);
    assert_eq!(ghost.stems[0].x, "8");
    assert_eq!(ghost.stems[11].x, "118");
    let ghost_wide = dsp_stage_geometry(2, 520.0, 40.0);
    assert_eq!(ghost_wide.stems.len(), 12);
    assert!(ghost_wide.stems[11].x.starts_with("5"));

    let decimate = dsp_stage_geometry(3, 0.0, 0.0);
    assert_eq!(decimate.stems.len(), 14);
    assert!(decimate.stems.iter().any(|s| s.keep));
    assert_eq!(decimate.mask, "M64 8v32M74 12v24");

    let demod = dsp_stage_geometry(4, 0.0, 0.0);
    assert_eq!(demod.axis, "M6 38h120");
    assert_eq!(demod.mask, "M6 30h34c8 0 10 2 13 7s6 5 12 5h61");
    assert_eq!(demod.bits, "M70 30v-8h8v8h8v-8h8v8h8");

    let out = dsp_stage_geometry(5, 0.0, 0.0);
    assert_eq!(out.arrow, "M116 22h10m-4-4l4 4-4 4");
    assert!(out.strong.starts_with("0,24"));
  }

  #[test]
  fn dsp_stage_geometry_tolerates_boxes_narrower_than_design_ratio() {
    // 20×40 的窄盒：vw = 44 * 20 / 40 = 22，所有固定偏移量都不能出现负坐标 / 负长度。
    let stage1 = dsp_stage_geometry(1, 20.0, 40.0);
    assert_eq!(stage1.view_box, "0 0 22 44");
    assert_eq!(stage1.axis, "M6 38h10");
    let xs: Vec<f64> = stage1
      .bands
      .iter()
      .map(|band| band.x.parse::<f64>().expect("band x 应为数字"))
      .collect();
    assert!(xs.iter().all(|x| *x >= 0.0), "band x 不应为负：{xs:?}");

    let stage2 = dsp_stage_geometry(2, 20.0, 40.0);
    assert!(
      stage2
        .stems
        .iter()
        .all(|stem| stem.x.starts_with('8') || stem.x.parse::<f64>().is_ok_and(|x| x >= 0.0))
    );

    let stage4 = dsp_stage_geometry(4, 20.0, 40.0);
    assert_eq!(stage4.axis, "M6 38h10");
    assert_eq!(stage4.mask, "M6 30h34c8 0 10 2 13 7s6 5 12 5h0");
    assert!(stage4.bits.starts_with("M6 "));

    let stage5 = dsp_stage_geometry(5, 20.0, 40.0);
    assert_eq!(stage5.strong, "0,24");
    assert_eq!(stage5.arrow, "M6 22h10m-4-4l4 4-4 4");
  }

  #[test]
  fn scale_num_attr_handles_lists_and_invalid_bases() {
    assert_eq!(scale_num_attr("8", 2.0), "16");
    assert_eq!(scale_num_attr("8, 12 16", 2.0), "16 24 32");
    assert_eq!(scale_num_attr("auto", 2.0), "auto");
    assert_eq!(scale_num_attr("", 2.0), "");

    let bad = fit_svg_geometry(0.0, 44.0, 300.0, 54.0, "<path d=\"M0 0\"></path>");
    assert_eq!(bad.markup, "<path d=\"M0 0\"></path>");
    assert_eq!(bad.view_box, "0 0 1 44");
    let bad_height = fit_svg_geometry(120.0, f64::NAN, 300.0, 54.0, "<path></path>");
    assert_eq!(bad_height.markup, "<path></path>");
    assert!(!bad_height.view_box.contains("NaN"));
  }

  #[test]
  fn fm_glyph_geometry_keeps_bars_and_reflows_curves() {
    let bars = fm_glyph_geometry(FmGlyphKind::Improve, 0.0, 0.0);
    assert_eq!(bars.view_box, "0 0 132 46");
    assert_eq!(bars.axis, "M10 40h112");
    let xs: Vec<&str> = bars.bars.iter().map(|b| b.x.as_str()).collect();
    assert_eq!(xs, ["22", "56", "90"]);
    assert_eq!(bars.bars[1].h, "18");

    let wide = fm_glyph_geometry(FmGlyphKind::Improve, 600.0, 112.0);
    let vw = 46.0 * 600.0 / 112.0;
    assert_eq!(wide.view_box, format!("0 0 {} 46", num(vw)));
    assert_eq!(wide.bars[0].x, "22");
    assert_eq!(wide.bars[2].x, num(vw - 42.0));

    let capture = fm_glyph_geometry(FmGlyphKind::Capture, 0.0, 0.0);
    assert!(
      capture
        .strong
        .starts_with("M6 23c5 -13 10 -13 15 0s10 13 15 0")
    );
    assert!(capture.weak.contains("-5"));

    let threshold = fm_glyph_geometry(FmGlyphKind::Threshold, 0.0, 0.0);
    assert_eq!(threshold.dash, "M54 8v32");
    assert_eq!(threshold.axis, "M8 40h116M8 40V6");

    let emphasis = fm_glyph_geometry(FmGlyphKind::Emphasis, 0.0, 0.0);
    assert_eq!(emphasis.axis, "M8 23h116");
    assert!(emphasis.pre.starts_with("M8 34c26 0 44 -2 60 -8"));
    assert!(emphasis.de.starts_with("M8 12c26 0 44 2 60 8"));
  }

  #[test]
  fn packet_and_stat_geometry_scale_with_box_aspect() {
    let bell = packet_bell_geometry(0.0, 0.0);
    assert_eq!(bell.view_box, "0 0 300 18");
    assert_eq!(bell.mark, scale_path_x(PACKET_BELL_MARK, 1.0));
    assert_eq!(bell.space, scale_path_x(PACKET_BELL_SPACE, 1.0));
    let bell_wide = packet_bell_geometry(520.0, 18.0);
    assert_eq!(bell_wide.view_box, "0 0 520 18");
    assert_ne!(bell_wide.mark, bell.mark);

    let direct = packet_direct_geometry(0.0, 0.0);
    assert_eq!(direct.view_box, "0 0 300 34");
    assert_eq!(direct.wave, PACKET_DIRECT_WAVE);
    let direct_wide = packet_direct_geometry(400.0, 32.0);
    let vw = 34.0 * 400.0 / 32.0;
    assert_eq!(direct_wide.view_box, format!("0 0 {} 34", num(vw)));
    assert!(
      direct_wide
        .wave
        .starts_with(&format!("M0 28h{}", num(18.0 * vw / 300.0)))
    );

    let spark = stat_spark_geometry(0.0, 0.0);
    assert_eq!(spark.view_box, "0 0 120 18");
    assert_eq!(
      spark.path,
      "M0 14L12 11L24 13L36 7L48 10L60 5L72 9L84 4L96 8L108 3L120 5"
    );
    let spark_wide = stat_spark_geometry(320.0, 18.0);
    assert_eq!(spark_wide.view_box, "0 0 320 18");
    assert!(spark_wide.path.ends_with("L320 5"));
  }

  #[test]
  fn fit_svg_geometry_scales_horizontal_coordinates_and_keeps_shape_sizes() {
    let markup = r#"<g class="box"><rect x="10" y="5" width="20" height="8" rx="2"></rect><circle class="dot" cx="15" cy="9" r="3"></circle><line class="l" x1="10" y1="9" x2="30" y2="9"></line><path class="p" d="M8 40h56v-12M10 8a4 4 0 1 0 0 8"></path><polyline class="pl" points="0,16.0 2,15.9"></polyline><text x="8" y="12">I</text></g>"#;
    let base = fit_svg_geometry(100.0, 30.0, 0.0, 0.0, markup);
    assert_eq!(base.view_box, "0 0 100 30");
    assert_eq!(base.markup, markup);

    let geo = fit_svg_geometry(100.0, 30.0, 650.0, 26.0, markup);
    let vw = 30.0 * 650.0 / 26.0;
    let k = vw / 100.0;
    assert_eq!(geo.view_box, format!("0 0 {} 30", num(vw)));
    assert!(geo.markup.contains(&format!(
      r#"x="{}" y="5" width="{}" height="8" rx="2""#,
      num(10.0 * k),
      num(20.0 * k)
    )));
    assert!(
      geo
        .markup
        .contains(&format!(r#"cx="{}" cy="9" r="3""#, num(15.0 * k)))
    );
    assert!(geo.markup.contains(&format!(
      r#"x1="{}" y1="9" x2="{}" y2="9""#,
      num(10.0 * k),
      num(30.0 * k)
    )));
    // 曲线 / 直线控制点按 x 缩放；圆弧半径保持 4（不压成椭圆）。
    assert!(geo.markup.contains(&format!(
      "M{} 40h{}v-12M{} 8a4 4 0 1 0 0 8",
      num(8.0 * k),
      num(56.0 * k),
      num(10.0 * k)
    )));
    assert!(
      geo
        .markup
        .contains(&format!("0,16.0 {},15.9", num(2.0 * k)))
    );
    assert!(
      geo
        .markup
        .contains(&format!(r#"x="{}" y="12">I</text>"#, num(8.0 * k)))
    );
  }

  #[test]
  fn muf_curve_uses_24_intervals_and_closes_at_next_midnight() {
    let mut map = crate::voacap::heatmap("OM89", "IO91", 10, 100.0).unwrap();
    // 首尾不同，才能检出把 23 点的值误延长到次日零点。
    map.muf_hourly[23] = 30.0;
    map.luf_hourly[23] = 6.0;
    map.muf_hourly[0] = 12.0;
    map.luf_hourly[0] = 2.0;
    for (w, h, vw) in [
      (0.0, 0.0, 1000.0),
      (272.5, 132.0, 272.5),
      (640.0, 96.0, 880.0),
    ] {
      let geo = muf_curve_geometry(&map, w, h);
      assert_eq!(geo.view_box, format!("0 0 {vw} 132"));
      assert_eq!(geo.marker(12), format!("M{:.1} 18V114", vw / 2.0));
      assert_eq!(geo.marker(24), geo.marker(23));
      for path in [&geo.muf, &geo.luf] {
        let points: Vec<_> = path
          .strip_prefix("M ")
          .unwrap()
          .split(" L ")
          .map(|p| p.split_once(' ').unwrap())
          .collect();
        assert_eq!(points.len(), 25);
        assert_eq!(points[0].1, points[24].1);
        assert_ne!(points[23].1, points[24].1);
        for (hour, (x, y)) in points.into_iter().enumerate() {
          let expected = 20.0 + (vw - 40.0) * hour as f64 / 24.0;
          assert_eq!(x, format!("{expected:.1}"));
          assert!((18.0..=114.0).contains(&y.parse::<f64>().unwrap()));
          if hour < 24 {
            assert_eq!(geo.marker(hour), format!("M{x} 18V114"));
          }
        }
      }
    }
  }

  #[test]
  fn muf_gate_maps_owf_as_a_frequency_not_a_fraction_of_the_window() {
    for (width, vw) in [(300.0, 340.0), (900.0, 937.5)] {
      let geo = muf_gate_geometry(width);
      for (kind, mhz) in [("luf", 11.4), ("owf", 22.78), ("muf", 26.8)] {
        let x = 24.0 + (mhz - 1.8) / (28.4 - 1.8) * (vw - 48.0);
        let line = format!(r#"data-kind="{kind}" d="M{x:.1} 44v58""#);
        assert!(geo.markup.contains(&line), "{line}");
        if kind == "owf" {
          let dot = format!(r#"class="md-muf-gate-owf" cx="{x:.1}""#);
          assert!(geo.markup.contains(&dot), "{dot}");
        }
      }
    }
  }

  #[test]
  fn muf_gate_geometry_keeps_width_and_caps_height() {
    let narrow = muf_gate_geometry(300.0);
    assert_eq!(narrow.view_box, "0 0 340 150");
    let desktop = muf_gate_geometry(340.0);
    assert_eq!(desktop.view_box, "0 0 354.17 150");
    assert_eq!(muf_gate_geometry(200.0).view_box, "0 0 340 150");
    let wide = muf_gate_geometry(900.0);
    assert_eq!(wide.view_box, "0 0 937.5 150");
    let invalid = muf_gate_geometry(0.0);
    assert_eq!(invalid.view_box, "0 0 340 150");
  }

  #[test]
  fn muf_gate_markup_has_bands_dots_and_three_gates() {
    let geo = muf_gate_geometry(340.0);
    let m = &geo.markup;
    assert_eq!(m.matches(r#"class="md-muf-gate-band""#).count(), 3);
    assert_eq!(m.matches(r#"class="md-muf-gate-dot"#).count(), 10);
    assert_eq!(m.matches(r#"md-muf-gate-dot--low"#).count(), 4);
    assert_eq!(m.matches(r#"class="md-muf-gate-line""#).count(), 3);
    assert!(m.contains(r#"data-kind="luf""#));
    assert!(m.contains(r#"data-kind="owf""#));
    assert!(m.contains(r#"data-kind="muf""#));
    assert!(m.contains(">LUF</text>"));
    assert!(m.contains(">OWF</text>"));
    assert!(m.contains(">MUF</text>"));
    assert!(m.contains(">1.8</text>"));
    assert!(m.contains(">28.4 MHz</text>"));
    // 横向展开后，右端刻度贴到新的右边沿。
    let wide = muf_gate_geometry(900.0);
    assert!(
      wide
        .markup
        .contains(r#"x="913.5" y="120" text-anchor="end">28.4 MHz</text>"#)
    );
    assert!(wide.markup.contains("M24 100h889.5"));
    assert_ne!(wide.markup, geo.markup);
  }

  #[test]
  fn wp_globe_geometry_keeps_base_layout_and_reflows_wide_boxes() {
    let base = wp_globe_geometry(340.0);
    assert_eq!(base.view_box, "0 0 340 150");
    assert!(
      base
        .markup
        .contains(r#"d="M8 22h324M8 48h324M8 74h324M8 100h324M8 126h324""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-wp-globe-ball" cx="196" cy="76" r="51""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-wp-globe-tx" cx="50" cy="105" r="3.4""#)
    );
    assert!(
      base
        .markup
        .contains(r#"x="272" y="22" width="56" height="26""#)
    );
    assert!(
      base
        .markup
        .contains(r#"x="300" y="61" text-anchor="middle">WSPRnet</text>"#)
    );

    let wide = wp_globe_geometry(900.0);
    assert_eq!(wide.view_box, "0 0 900 150");
    assert!(
      wide
        .markup
        .contains(r#"d="M8 22h884M8 48h884M8 74h884M8 100h884M8 126h884""#)
    );
    // 球面与 TX 保持原尺寸；球心移到两端锚点中间，WSPRnet 报告牌贴右缘。
    assert!(wide.markup.contains(r#"cx="476" cy="76" r="51""#));
    assert!(
      wide
        .markup
        .contains(r#"class="md-wp-globe-tx" cx="50" cy="105" r="3.4""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="832" y="22" width="56" height="26""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="860" y="61" text-anchor="middle">WSPRnet</text>"#)
    );
    assert!(wide.markup.contains(r#"d="M50 109L439 38""#));
    assert!(wide.markup.contains(r#"d="M516 65L836 40""#));
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn wp_globe_geometry_tolerates_narrow_and_invalid_widths() {
    for width in [0.0, -12.0, f64::NAN, 200.0, 322.0] {
      assert_eq!(wp_globe_geometry(width).view_box, "0 0 340 150");
    }
  }

  #[test]
  fn aa_aperture_geometry_keeps_base_layout_until_height_caps() {
    for width in [0.0, -10.0, f64::NAN, 280.0, 380.0, 398.0] {
      let g = aa_aperture_geometry(width);
      assert_eq!(g.view_box, "0 0 380 250");
    }
    let base = aa_aperture_geometry(398.0);
    assert!(
      base
        .markup
        .contains(r#"class="md-aa-frame" x="14" y="20" width="300" height="190" rx="6""#)
    );
    assert_eq!(base.markup.matches(r#"class="md-aa-el""#).count(), 24);
    assert_eq!(base.markup.matches(r#"class="md-aa-ps""#).count(), 6);
    assert!(base.markup.contains(r#"d="M18 204H300""#));
    assert!(
      base
        .markup
        .contains(r#"d="M176 128C232 108 292 74 352 36""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-aa-beam-head" d="M352 36"#)
    );
    assert!(base.markup.contains("Δφ · PHASE GRADIENT"));
  }

  #[test]
  fn aa_aperture_geometry_spreads_columns_and_caps_height_when_wide() {
    let wide = aa_aperture_geometry(900.0);
    // 250 × 900 / 262 = 858.78：显示高度封顶在 262px，宽画幅拉开列距。
    assert_eq!(wide.view_box, "0 0 858.78 250");
    let shown_height = 900.0 * 250.0 / 858.78;
    assert!(shown_height <= AA_APERTURE_MAX_HEIGHT + 1e-2);
    assert_eq!(wide.markup.matches(r#"class="md-aa-el""#).count(), 24);
    assert_eq!(wide.markup.matches(r#"class="md-aa-ps""#).count(), 6);
    assert!(
      wide
        .markup
        .contains(r#"class="md-aa-frame" x="14" y="20" width="778.78" height="190""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"class="md-aa-beam-head" d="M830.78 36"#)
    );
    assert_ne!(wide.markup, aa_aperture_geometry(398.0).markup);
  }

  #[test]
  fn pol_wavefront_geometry_keeps_base_layout_at_natural_width() {
    for width in [0.0, -10.0, f64::NAN, 280.0, 320.0] {
      assert_eq!(pol_wavefront_geometry(width).view_box, "0 0 320 180");
    }
    let base = pol_wavefront_geometry(320.0);
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-axis" d="M78 90h164M160 14v152""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-ring" cx="160" cy="90" r="64""#)
    );
    assert!(base.markup.contains(
      r#"class="md-pol-s-ellipse" cx="160" cy="90" rx="57" ry="22" transform="rotate(-22 160 90)""#
    ));
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-circle" cx="160" cy="90" r="40""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-spin" d="M190 62l7-2-1 7""#)
    );
    assert!(base.markup.contains(r#"class="md-pol-s-h" d="M92 90h136""#));
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-hhead" d="M92 90l8-4M92 90l8 4M228 90l-8-4M228 90l-8 4""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-v" d="M160 26v128""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-vhead" d="M160 26l-4 8M160 26l4 8M160 154l-4-8M160 154l4-8""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-dot" cx="160" cy="90" r="2.4""#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-label" x="236" y="94">H</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-pol-s-label" x="168" y="20">V</text>"#)
    );
  }

  #[test]
  fn pol_wavefront_geometry_widens_axes_and_keeps_shapes_round() {
    let wide = pol_wavefront_geometry(900.0);
    // 显示高度封顶 180px：viewBox 宽随显示宽 900，中心移到 450，圆 / 椭圆尺寸不变。
    assert_eq!(wide.view_box, "0 0 900 180");
    let shown_height = 900.0 * 180.0 / 900.0;
    assert!(shown_height <= POL_WAVEFRONT_MAX_HEIGHT + 1e-2);
    assert!(
      wide
        .markup
        .contains(r#"class="md-pol-s-axis" d="M24 90h852M450 14v152""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"class="md-pol-s-ring" cx="450" cy="90" r="64""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"rx="57" ry="22" transform="rotate(-22 450 90)""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"class="md-pol-s-h" d="M382 90h136""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"class="md-pol-s-label" x="526" y="94">H</text>"#)
    );
    assert_ne!(wide.markup, pol_wavefront_geometry(320.0).markup);
  }

  #[test]
  fn fl_gauge_geometry_keeps_base_layout_at_natural_width() {
    for width in [0.0, -10.0, f64::NAN, 280.0, 320.0] {
      assert_eq!(
        fl_gauge_geometry(width, "反射功率", false).view_box,
        "0 0 320 150"
      );
    }
    let base = fl_gauge_geometry(320.0, "反射功率", false);
    assert!(base.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-green" x1="28" y1="86" x2="179" y2="86"></line>"#
    ));
    assert!(base.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-gold" x1="179" y1="86" x2="255" y2="86"></line>"#
    ));
    assert!(base.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-red" x1="255" y1="86" x2="300" y2="86"></line>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<line class="md-fl-g-tick" x1="119" y1="78" x2="119" y2="94"></line>"#)
    );
    assert!(base.markup.contains(
      r#"<circle class="md-fl-g-dot" data-tone="green" cx="28" cy="86" r="4"></circle>"#
    ));
    assert!(base.markup.contains(
      r#"<circle class="md-fl-g-dot" data-tone="accent" cx="255" cy="86" r="4"></circle>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-fl-g-open" d="M289 82l7 4-7 4"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-fl-g-v" x="300" y="62" text-anchor="end">&gt;3</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-fl-g-p" x="300" y="114" text-anchor="end">&gt;25%</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-fl-g-axis-label" x="28" y="32" text-anchor="start">VSWR</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"class="md-fl-g-axis-label" x="300" y="32" text-anchor="end">反射功率</text>"#)
    );
  }

  #[test]
  fn fl_gauge_geometry_stretches_zones_and_keeps_marks_round() {
    let wide = fl_gauge_geometry(900.0, "Reflected power", false);
    assert_eq!(wide.view_box, "0 0 900 150");
    let shown_height = 900.0 * 150.0 / 900.0;
    assert!(shown_height <= FL_GAUGE_MAX_HEIGHT + 1e-2);
    // 左端固定 28、右端固定 vw−20；中段按 (vw−48)/272 线性拉开。
    assert!(wide.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-green" x1="28" y1="86" x2="500.99" y2="86"></line>"#
    ));
    assert!(wide.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-gold" x1="500.99" y1="86" x2="739.04" y2="86"></line>"#
    ));
    assert!(wide.markup.contains(
      r#"<line class="md-fl-g-zone md-fl-g-red" x1="739.04" y1="86" x2="880" y2="86"></line>"#
    ));
    assert!(wide.markup.contains(
      r#"<circle class="md-fl-g-dot" data-tone="green" cx="313.04" cy="86" r="4"></circle>"#
    ));
    // 开口箭头保持 7×8，只跟随红段右端平移（箭尖距右端 4）。
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-fl-g-open" d="M869 82l7 4-7 4"></path>"#)
    );
    assert!(wide.markup.contains(
      r#"class="md-fl-g-axis-label" x="880" y="32" text-anchor="end">Reflected power</text>"#
    ));
    assert_ne!(
      wide.markup,
      fl_gauge_geometry(320.0, "Reflected power", false).markup
    );
    assert_eq!(fl_gauge_geometry(322.0, "x", false).view_box, "0 0 322 150");
    assert!(
      fl_gauge_geometry(360.0, "A & B <ok>", false)
        .markup
        .contains("A &amp; B &lt;ok&gt;")
    );
  }

  #[test]
  fn bn_figure_geometry_keeps_base_layout_at_natural_width() {
    for width in [0.0, -10.0, f64::NAN, 280.0, 320.0] {
      assert_eq!(bn_figure_geometry(width).view_box, "0 0 320 150");
    }
    let base = bn_figure_geometry(320.0);
    assert!(base.markup.contains(
      r#"<text class="md-bn-fg-label" x="20" y="36" text-anchor="start">COAX · 50 Ω</text>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<line class="md-bn-fg-line" x1="20" y1="56" x2="118" y2="56"></line>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<line class="md-bn-fg-shield" x1="20" y1="94" x2="118" y2="94"></line>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-bn-fg-ground" d="M52 94v6 M44 100h16 M47 104h10 M50 108h4"></path>"#
    ));
    assert!(base.markup.contains(
      r#"<path class="md-bn-fg-coil" d="M146 56a10 9.5 0 0 0 0 19a10 9.5 0 0 0 0 19"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<line class="md-bn-fg-core" x1="154" y1="42" x2="154" y2="108"></line>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-bn-fg-coil" d="M154 56a10 9.5 0 0 1 0 19a10 9.5 0 0 1 0 19"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-bn-fg-load" d="M262 56l30-8 M262 94l30 8"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-bn-fg-ratio" x="150" y="32" text-anchor="middle">N1 : N2</text>"#
    ));
    assert!(base.markup.contains(
      r#"<text class="md-bn-fg-label" x="300" y="130" text-anchor="end">BALANCED</text>"#
    ));
  }

  #[test]
  fn bn_figure_geometry_stretches_leads_and_keeps_core_centered() {
    let wide = bn_figure_geometry(900.0);
    assert_eq!(wide.view_box, "0 0 900 150");
    let shown_height = 900.0 * BN_FIGURE_VIEW_HEIGHT / 900.0;
    assert!(shown_height <= BN_FIGURE_MAX_HEIGHT + 1e-2);
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-bn-fg-line" x1="20" y1="56" x2="408" y2="56"></line>"#)
    );
    assert!(wide.markup.contains(
      r#"<path class="md-bn-fg-coil" d="M436 56a10 9.5 0 0 0 0 19a10 9.5 0 0 0 0 19"></path>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-bn-fg-core" x1="444" y1="42" x2="444" y2="108"></line>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-bn-fg-load" d="M842 56l30-8 M842 94l30 8"></path>"#)
    );
    assert!(wide.markup.contains(
      r#"<text class="md-bn-fg-ratio" x="440" y="32" text-anchor="middle">N1 : N2</text>"#
    ));
    assert!(wide.markup.contains(
      r#"<text class="md-bn-fg-label" x="880" y="130" text-anchor="end">BALANCED</text>"#
    ));
    assert_ne!(wide.markup, bn_figure_geometry(320.0).markup);
    assert_eq!(bn_figure_geometry(322.0).view_box, "0 0 322 150");
  }

  #[test]
  fn fl_gauge_geometry_localizes_vswr_labels_with_decimal_comma() {
    let es = fl_gauge_geometry(320.0, "Potencia reflejada", true);
    assert_eq!(es.view_box, "0 0 320 150");
    for label in ["1,0", "1,5", "2,0", "3,0"] {
      assert!(
        es.markup.contains(&format!(">{label}</text>")),
        "西语档位缺少 {label}：{}",
        es.markup
      );
    }
    assert!(es.markup.contains(r#""end">&gt;3</text>"#));
    assert!(es.markup.contains(r#">0%</text>"#));
    assert!(es.markup.contains(r#">25%</text>"#));
    assert!(!es.markup.contains(">1.0<"));
    assert!(!es.markup.contains(">2.0<"));
    let zh = fl_gauge_geometry(320.0, "反射功率", false);
    assert!(zh.markup.contains(r#">1.0</text>"#));
  }

  #[test]
  fn atp_trap_geometry_keeps_base_layout_and_stretches_curve() {
    let base = atp_trap_geometry(320.0);
    assert_eq!(base.view_box, "0 0 320 150");
    assert!(
      base
        .markup
        .contains(r#"<line class="md-atp-trap-axis" x1="28" y1="124" x2="296" y2="124"></line>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<line class="md-atp-trap-f0" x1="160" y1="22" x2="160" y2="124"></line>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-atp-trap-curve" d="M28 116 C 80 112, 120 30, 160 28 C 200 26, 240 112, 292 116"></path>"#
    ));
    assert!(base.markup.contains(
      r#"<text class="md-atp-trap-label" x="160" y="16" text-anchor="middle">f0 · HIGH Z</text>"#
    ));
    assert!(base.markup.contains(
      r#"<text class="md-atp-trap-label" x="292" y="138" text-anchor="end">HIGH · CAPACITIVE</text>"#
    ));

    let wide = atp_trap_geometry(640.0);
    assert_eq!(wide.view_box, "0 0 640 150");
    // 宽幅下高度封顶 150：显示高度 = 640 × 150 ÷ vw 不超过上限
    let shown_height = 640.0 * ATP_TRAP_VIEW_HEIGHT / 640.0;
    assert!(shown_height <= ATP_TRAP_MAX_HEIGHT + 1e-2);
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-atp-trap-axis" x1="28" y1="124" x2="616" y2="124"></line>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-atp-trap-f0" x1="320" y1="22" x2="320" y2="124"></line>"#)
    );
    assert!(wide.markup.contains(
      r#"<text class="md-atp-trap-label" x="612" y="138" text-anchor="end">HIGH · CAPACITIVE</text>"#
    ));
    assert_ne!(wide.markup, base.markup);
    // 窄于原稿时保持原 viewBox（显示高度随比例缩小）
    assert_eq!(atp_trap_geometry(240.0).view_box, "0 0 320 150");
    assert_eq!(atp_trap_geometry(240.0).markup, base.markup);
  }

  #[test]
  fn atp_wedge_geometry_draws_twelve_elements_and_stretches_with_width() {
    let base = atp_wedge_geometry(460.0);
    assert_eq!(base.view_box, "0 0 460 270");
    assert_eq!(
      base
        .markup
        .matches(r#"<line class="md-atp-wedge-el"#)
        .count(),
      12
    );
    assert_eq!(base.markup.matches("md-atp-wedge-el-active").count(), 3);
    assert!(
      base
        .markup
        .contains(r#"<line class="md-atp-wedge-boom" x1="32" y1="120" x2="436" y2="120"></line>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-atp-wedge-feed" cx="42" cy="120" r="3"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text class="md-atp-wedge-label" x="42" y="8">FEED</text>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-atp-wedge-label" x="422" y="58" text-anchor="end">SHORTEST</text>"#
    ));
    assert!(base.markup.contains("ACTIVE ZONE</text>"));
    assert!(
      base
        .markup
        .contains(r#"<text class="md-atp-wedge-label" x="192" y="258">BEAM</text>"#)
    );

    let wide = atp_wedge_geometry(720.0);
    assert_eq!(wide.view_box, "0 0 720 270");
    assert_eq!(
      wide
        .markup
        .matches(r#"<line class="md-atp-wedge-el"#)
        .count(),
      12
    );
    let shown_height = 720.0 * ATP_WEDGE_VIEW_HEIGHT / 720.0;
    assert!(shown_height <= ATP_WEDGE_MAX_HEIGHT + 1e-2);
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-atp-wedge-boom" x1="32" y1="120" x2="696" y2="120"></line>"#)
    );
    assert!(wide.markup.contains(
      r#"<text class="md-atp-wedge-label" x="682" y="58" text-anchor="end">SHORTEST</text>"#
    ));
    assert_ne!(wide.markup, base.markup);
    // 竖向几何不随宽度拉伸：首根振子（最长）的线段坐标在宽屏保持原稿值
    let first_start = base
      .markup
      .find(r#"<line class="md-atp-wedge-el""#)
      .unwrap();
    let first_end = base.markup[first_start..].find("</line>").unwrap() + first_start + 7;
    assert!(wide.markup.contains(&base.markup[first_start..first_end]));
    // 窄于原稿仍按原 viewBox
    assert_eq!(atp_wedge_geometry(300.0).view_box, "0 0 460 270");
  }

  #[test]
  fn ai_figure_geometry_keeps_base_layout_at_natural_width() {
    let base = ai_figure_geometry(320.0);
    assert_eq!(base.view_box, "0 24 320 172");
    assert!(!base.markup.contains("transform="));
    assert!(base.markup.contains(r#"<path d="M8 168H312"></path>"#));
    assert_eq!(base.markup.matches(" 174l-5 7").count(), 25);
    // 格构塔首根横档与斜撑按原稿坐标绘制。
    assert!(
      base
        .markup
        .contains(r#"<path d="M228.0 168H252.0"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M228.0 168L252.5 154" opacity=".55"></path>"#)
    );
    // 四个位置圆标与三个支撑标注。
    assert!(base.markup.contains(
      r#"<g class="md-ai-svg-key" data-tone="accent"><circle cx="96" cy="90" r="9"></circle><text x="96" y="93.4" text-anchor="middle">H</text></g>"#
    ));
    assert!(base.markup.contains(
      r#"<g class="md-ai-svg-key" data-tone="blue"><circle cx="108" cy="142" r="9"></circle><text x="108" y="145.4" text-anchor="middle">G</text></g>"#
    ));
    assert!(base.markup.contains(
      r#"<g class="md-ai-svg-key" data-tone="green"><circle cx="294" cy="132" r="9"></circle><text x="294" y="135.4" text-anchor="middle">F</text></g>"#
    ));
    assert!(base.markup.contains(
      r#"<g class="md-ai-svg-key" data-tone="gold"><circle cx="44" cy="44" r="9"></circle><text x="44" y="47.4" text-anchor="middle">S</text></g>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path d="M250 150L274 158"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text class="md-ai-svg-tag" x="156" y="190" text-anchor="middle">S2</text>"#)
    );
    // 窄于原稿与非法宽度保持原几何。
    assert_eq!(ai_figure_geometry(200.0), base);
    assert_eq!(ai_figure_geometry(0.0), base);
    assert_eq!(ai_figure_geometry(f64::NAN), base);
  }

  #[test]
  fn ai_figure_geometry_spreads_supports_and_caps_height_when_wide() {
    let base = ai_figure_geometry(320.0);
    let wide = ai_figure_geometry(620.0);
    let vw = redraw_view_width(620.0, 320.0, 172.0, 174.0);
    assert_eq!(wide.view_box, format!("0 24 {} 172", num(vw)));
    approx(620.0 * 172.0 / vw, 174.0);
    let extra = vw - 320.0;
    // 三种支撑与小屋按比例拉开间距，图形保持原尺寸（组内坐标不变，只加 translate）。
    assert!(wide.markup.contains(&format!(
      r#"<g class="md-ai-svg-s1" aria-hidden="true" transform="translate({} 0)">"#,
      num(extra * 0.18)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<g class="md-ai-svg-s2" aria-hidden="true" transform="translate({} 0)">"#,
      num(extra * 0.45)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<g class="md-ai-svg-s3" aria-hidden="true" transform="translate({} 0)">"#,
      num(extra * 0.72)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<g class="md-ai-svg-shack" aria-hidden="true" transform="translate({} 0)">"#,
      num(extra)
    )));
    assert!(wide.markup.contains(r#"<path d="M66 168V108"></path>"#));
    assert!(
      wide
        .markup
        .contains(r#"<path d="M274 168V152l16-9 16 9v16"></path>"#)
    );
    // 地面线与排线、馈线入口与 S1–S3 标注随宽度重排。
    assert!(wide.markup.contains(&format!("M8 168H{}", num(vw - 8.0))));
    assert!(wide.markup.matches(" 174l-5 7").count() > 25);
    assert!(wide.markup.contains(&format!(
      r#"<path d="M{} 150L274 158"></path>"#,
      num(250.0 + extra * 0.72 - extra)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text class="md-ai-svg-tag" x="{}" y="190" text-anchor="middle">S1</text>"#,
      num(66.0 + extra * 0.18)
    )));
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn af_figure_geometry_keeps_base_layout_at_natural_width() {
    // 360px 页头右栏里的 SVG 约 342px 宽，渲染高度 267.2px 未超过 268 上限，保持原稿几何。
    let base = af_figure_geometry(342.0);
    assert_eq!(base.view_box, "0 0 320 250");
    assert!(!base.markup.contains("transform="));
    assert!(
      base
        .markup
        .contains(r#"<path d="M16 32H304V218H16z" stroke-dasharray="5 4"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<g class="md-af-svg-key" data-tone="accent"><circle cx="30" cy="48" r="8.5"></circle><text x="30" y="51.2" text-anchor="middle">A1</text></g>"#
    ));
    assert!(base.markup.contains(
      r#"<g class="md-af-svg-key" data-tone="green"><circle cx="137" cy="142" r="8.5"></circle><text x="137" y="145.2" text-anchor="middle">A3</text></g>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path d="M104 158H170" stroke-dasharray="4 3"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M228 158v54l-54 14H86" stroke-dasharray="5 3"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-af-svg-mark" x="137" y="174" text-anchor="middle">SPACING</text>"#
    ));
    // 窄于原稿与非法宽度保持原几何。
    assert_eq!(af_figure_geometry(320.0), base);
    assert_eq!(af_figure_geometry(200.0), base);
    assert_eq!(af_figure_geometry(0.0), base);
    assert_eq!(af_figure_geometry(f64::NAN), base);
  }

  #[test]
  fn af_figure_geometry_expands_site_and_feedline_when_wide() {
    let base = af_figure_geometry(342.0);
    let wide = af_figure_geometry(900.0);
    let vw = redraw_view_width(900.0, 320.0, 250.0, 268.0);
    assert_eq!(wide.view_box, format!("0 0 {} 250", num(vw)));
    approx(900.0 * 250.0 / vw, 268.0);
    let extra = vw - 320.0;
    // 场地边界与间距箭头横向展开；塔 / 天线 / 电力线 / 锚点按 extra 平移，组内坐标不变。
    assert!(wide.markup.contains(&format!(
      r#"<path d="M16 32H{}V218H16z" stroke-dasharray="5 4"></path>"#,
      num(vw - 16.0)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<g class="md-af-svg-tower" aria-hidden="true" transform="translate({} 0)">"#,
      num(extra)
    )));
    assert!(
      wide
        .markup
        .contains(r#"<path d="M216 212L222 78M240 212L234 78"></path>"#)
    );
    let x2 = 170.0 + extra;
    let mid = (104.0 + x2) / 2.0;
    assert!(wide.markup.contains(&format!(
      r#"<path d="M104 158H{}" stroke-dasharray="4 3"></path>"#,
      num(x2)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<circle cx="{}" cy="142" r="8.5"></circle>"#,
      num(mid)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<path d="M{} 158v54l-54 14H86" stroke-dasharray="5 3"></path>"#,
      num(228.0 + extra)
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text class="md-af-svg-mark" x="{}" y="96" text-anchor="start">HIGH</text>"#,
      num(274.0 + extra)
    )));
    assert_ne!(wide.markup, base.markup);
  }

  fn at_labels() -> AtScopeLabels<'static> {
    AtScopeLabels {
      frequency: "频率",
      target: "目标频率",
      resonance: "谐振点",
      low: "偏低 · 偏长",
      high: "偏高 · 偏短",
    }
  }

  #[test]
  fn at_scope_geometry_keeps_base_layout_at_natural_width() {
    // 360px 页头右栏里的 SVG 是 342px 宽，渲染高度 228px 正好等于上限，保持原稿几何。
    let base = at_scope_geometry(342.0, &at_labels());
    assert_eq!(base.view_box, "0 0 360 240");
    assert!(!base.markup.contains("transform="));
    assert!(
      base.markup.contains(
        r#"<path class="md-at-sweep-axis" d="M28 40V204H332" aria-hidden="true"></path>"#
      )
    );
    assert!(
      base
        .markup
        .contains(r#"<rect class="md-at-sweep-band" x="152" y="40" width="56" height="164" aria-hidden="true"></rect>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-at-sweep-curve" d="M32 66C86 74 128 136 180 192C232 136 274 74 328 66" aria-hidden="true"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<circle class="md-at-sweep-dot" cx="180" cy="192" r="3.4" aria-hidden="true"></circle>"#
    ));
    assert!(base.markup.contains(
      r#"<path class="md-at-sweep-arrow" d="M96 214H40M48 210l-8 4 8 4" aria-hidden="true"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<text class="md-at-sweep-axis-label" x="28" y="30">SWR</text>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-at-sweep-axis-label" x="332" y="200" text-anchor="end">频率</text>"#
    ));
    assert!(base.markup.contains(
      r#"<text class="md-at-sweep-target-label" x="180" y="38" text-anchor="middle">目标频率</text>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<text class="md-at-sweep-dot-label" x="194" y="188">谐振点</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text class="md-at-sweep-dir" x="28" y="232">偏低 · 偏长</text>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-at-sweep-dir" x="332" y="232" text-anchor="end">偏高 · 偏短</text>"#
    ));
    // 窄于原稿与非法宽度保持原几何。
    assert_eq!(at_scope_geometry(300.0, &at_labels()), base);
    assert_eq!(at_scope_geometry(0.0, &at_labels()), base);
    assert_eq!(at_scope_geometry(f64::NAN, &at_labels()), base);
  }

  #[test]
  fn at_scope_geometry_stretches_plot_when_wide_and_escapes_labels() {
    let base = at_scope_geometry(342.0, &at_labels());
    let wide = at_scope_geometry(720.0, &at_labels());
    let vw = redraw_view_width(720.0, 360.0, 240.0, 228.0);
    assert_eq!(wide.view_box, format!("0 0 {} 240", num(vw)));
    approx(720.0 * 240.0 / vw, 228.0);
    let b = (vw - 56.0) / 304.0;
    let a = vw / 2.0 - 180.0 * b;
    let x = |value: f64| a + b * value;
    // 坐标轴右端贴右边界，目标频率仍在画幅中线；曲线控制点按同一仿射展开。
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-at-sweep-axis" d="M28 40V204H{}" aria-hidden="true"></path>"#,
      num(x(332.0))
    )));
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-at-sweep-target" d="M{} 46V204" aria-hidden="true"></path>"#,
      num(x(180.0))
    )));
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-at-sweep-curve" d="M{} 66C{} 74 {} 136 {} 192C{} 136 {} 74 {} 66" aria-hidden="true"></path>"#,
      num(x(32.0)),
      num(x(86.0)),
      num(x(128.0)),
      num(x(180.0)),
      num(x(232.0)),
      num(x(274.0)),
      num(x(328.0)),
    )));
    assert!(wide.markup.contains(&format!(
      r#"<rect class="md-at-sweep-band" x="{}" y="40" width="{}" height="164" aria-hidden="true"></rect>"#,
      num(x(152.0)),
      num(b * 56.0)
    )));
    // 圆点保持原半径，只移横坐标。
    assert!(wide.markup.contains(&format!(
      r#"<circle class="md-at-sweep-dot" cx="{}" cy="192" r="3.4" aria-hidden="true"></circle>"#,
      num(x(180.0))
    )));
    // 方向箭头 dx 随 b 缩放，左端方向文字仍贴左边界。
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-at-sweep-arrow" d="M{} 214H{}M{} 210l{} 4 {} 4" aria-hidden="true"></path>"#,
      num(x(96.0)),
      num(x(40.0)),
      num(x(48.0)),
      num(-8.0 * b),
      num(8.0 * b),
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text class="md-at-sweep-dir" x="{}" y="232">偏低 · 偏长</text>"#,
      num(x(28.0))
    )));
    assert_ne!(wide.markup, base.markup);

    let escaped = at_scope_geometry(
      342.0,
      &AtScopeLabels {
        frequency: "A & B",
        target: "<x>",
        resonance: "R & D",
        low: "low & long",
        high: "high > short",
      },
    );
    assert!(escaped.markup.contains(">A &amp; B</text>"));
    assert!(escaped.markup.contains(">&lt;x&gt;</text>"));
    assert!(escaped.markup.contains(">R &amp; D</text>"));
    assert!(escaped.markup.contains(">low &amp; long</text>"));
    assert!(escaped.markup.contains(">high &gt; short</text>"));
  }

  #[test]
  fn nvis_disc_geometry_keeps_rings_and_shifts_when_wide() {
    // 窄于 160px 高度上限对应的宽度（272.7px）时保持原稿坐标系，等比缩小而不拉伸。
    let base = nvis_disc_geometry(200.0);
    assert_eq!(base.view_box, "0 0 300 176");
    assert!(!base.markup.contains("transform="));
    assert!(base.markup.contains(
      r#"<circle class="md-nvis-ring md-nvis-ring--outer" cx="150" cy="88" r="72"></circle>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-nvis-beam" d="M150 82V18"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-nvis-disc-tick" d="M150 10v6M78 88h-6M222 88h6M150 166v-6"></path>"#
    ));
    assert_eq!(nvis_disc_geometry(0.0), base);
    assert_eq!(nvis_disc_geometry(f64::NAN), base);

    // 300px 宽起触发 160px 高度上限：viewBox 展到 330，整盘平移 15 居中。
    let capped = nvis_disc_geometry(300.0);
    assert_eq!(capped.view_box, "0 0 330 176");
    assert!(
      capped
        .markup
        .starts_with(r#"<g transform="translate(15 0)">"#)
    );

    // 宽到 600px：viewBox 宽 660，整盘平移 180 居中。
    let wide = nvis_disc_geometry(600.0);
    assert_eq!(wide.view_box, "0 0 660 176");
    assert!(
      wide
        .markup
        .starts_with(r#"<g transform="translate(180 0)">"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-nvis-ring" cx="150" cy="88" r="48"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-nvis-beam-head" d="M145 18l5-9 5 9z"></path>"#)
    );
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn cn_cross_geometry_keeps_base_layout_at_natural_width() {
    let base = cn_cross_geometry(200.0);
    assert_eq!(base.view_box, "0 0 340 150");
    assert!(base.markup.contains(
      r#"<rect class="md-cn-xs-jacket" x="10" y="46" width="196" height="58" rx="7"></rect>"#
    ));
    assert!(base.markup.contains(
      r#"<rect class="md-cn-xs-pin" x="18" y="71" width="286" height="8" rx="4"></rect>"#
    ));
    assert!(base.markup.contains(
      r#"<rect class="md-cn-xs-shell" x="198" y="38" width="104" height="74" rx="8"></rect>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<line class="md-cn-xs-face" x1="302" y1="30" x2="302" y2="120"></line>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-cn-xs-crimp" cx="198" cy="84" r="4"></circle>"#)
    );
    assert_eq!(base.markup.matches("md-cn-xs-braid").count(), 2);
    assert_eq!(cn_cross_geometry(0.0), base);
    assert_eq!(cn_cross_geometry(f64::NAN), base);
    assert_eq!(cn_cross_geometry(340.0).view_box, "0 0 340 150");
  }

  #[test]
  fn cn_cross_geometry_extends_cable_and_shifts_the_connector_when_wide() {
    let base = cn_cross_geometry(340.0);
    let wide = cn_cross_geometry(600.0);
    assert_eq!(wide.view_box, "0 0 600 150");
    // 线缆沿轴向拉长（+260），高度不变。
    assert!(wide.markup.contains(
      r#"<rect class="md-cn-xs-jacket" x="10" y="46" width="456" height="58" rx="7"></rect>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"<rect class="md-cn-xs-diel" x="18" y="64" width="460" height="22"></rect>"#)
    );
    assert!(wide.markup.contains(
      r#"<rect class="md-cn-xs-pin" x="18" y="71" width="546" height="8" rx="4"></rect>"#
    ));
    // 接头外壳 / 螺母 / 防水端面整体右移，宽度不变；压接点半径保持 4。
    assert!(wide.markup.contains(
      r#"<rect class="md-cn-xs-shell" x="458" y="38" width="104" height="74" rx="8"></rect>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"<rect class="md-cn-xs-nut" x="474" y="38" width="18" height="74"></rect>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<line class="md-cn-xs-face" x1="562" y1="30" x2="562" y2="120"></line>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-cn-xs-crimp" cx="458" cy="84" r="4"></circle>"#)
    );
    assert_eq!(wide.markup.matches("md-cn-xs-braid").count(), 2);
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn anz_mini_geometry_keeps_base_layout_at_natural_width() {
    let base = anz_mini_geometry(220.0);
    assert_eq!(base.view_box, "0 0 220 200");
    assert!(
      base
        .markup
        .contains(r#"<circle cx="110" cy="100" r="82"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<line x1="14" y1="100" x2="206" y2="100"></line>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle cx="151" cy="100" r="41"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M192 100A82 82 0 0 1 110 18"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle cx="110" cy="100" r="27"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-anz-chart-leader" d="M44 38L58 52"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<g transform="translate(38 30)"><circle r="8"></circle>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-anz-chart-center" x="110" y="128" text-anchor="middle">50 Ω · 1:1</text>"#
    ));
    assert_eq!(base.markup.matches("md-anz-mark-text").count(), 4);
    assert_eq!(base.markup, anz_mini_geometry(200.0).markup);
    assert_eq!(anz_mini_geometry(0.0), base);
    assert_eq!(anz_mini_geometry(f64::NAN), base);
  }

  #[test]
  fn anz_mini_geometry_centres_the_chart_and_extends_the_axis_when_wide() {
    let base = anz_mini_geometry(220.0);
    let wide = anz_mini_geometry(600.0);
    assert_eq!(wide.view_box, "0 0 600 200");
    // 圆心居中（110 → 300），圆半径 / 标记 / 文字尺寸不变，只延长水平实轴。
    assert!(
      wide
        .markup
        .contains(r#"<circle cx="300" cy="100" r="82"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<line x1="14" y1="100" x2="586" y2="100"></line>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle cx="341" cy="100" r="41"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<path d="M382 100A82 82 0 0 1 300 18"></path>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<g transform="translate(228 30)"><circle r="8"></circle>"#)
    );
    assert!(wide.markup.contains(
      r#"<text class="md-anz-chart-center" x="300" y="128" text-anchor="middle">50 Ω · 1:1</text>"#
    ));
    assert!(wide.markup.contains(r#"x="300" y="10""#));
    assert!(wide.markup.contains(r#"x="300" y="196""#));
    assert!(wide.markup.contains(r#"x="14" y="94">Γ</text>"#));
    assert_eq!(wide.markup.matches(r#"r="82""#).count(), 1);
    assert_eq!(wide.markup.matches(r#"r="41""#).count(), 2);
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn vna_bench_redraw_keeps_natural_geometry() {
    let base = vna_bench_geometry(320.0);
    assert_eq!(base.view_box, "0 0 320 156");
    assert!(
      base
        .markup
        .contains(r#"<rect x="254" y="54" width="58" height="44" rx="4"></rect>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<rect x="128" y="42" width="64" height="68" rx="4"></rect>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-vna-bench-in" d="M66 82H120" aria-hidden="true"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-vna-bench-in-head" d="M114 77l8 5-8 5z" aria-hidden="true"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-vna-bench-s11" d="M120 66H76" aria-hidden="true"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-vna-bench-s21" d="M192 76H248" aria-hidden="true"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<text class="md-vna-bench-lab md-vna-bench-lab--s11" x="98" y="56" text-anchor="middle">S11</text>"#
    ));
    assert!(base.markup.contains(
      r#"<text class="md-vna-bench-lab md-vna-bench-lab--s21" x="220" y="64" text-anchor="middle">S21</text>"#
    ));
    assert_eq!(base, vna_bench_geometry(300.0));
    assert_eq!(base, vna_bench_geometry(0.0));
    assert_eq!(base, vna_bench_geometry(f64::NAN));
    // 338.46px 显示宽以内仍是原 320 宽坐标系（高度随宽度自然增长，不超过 165）。
    assert_eq!(vna_bench_geometry(338.0).view_box, "0 0 320 156");
  }

  #[test]
  fn vna_bench_redraw_stretches_paths_when_wide() {
    let wide = vna_bench_geometry(720.0);
    approx(720.0 * 156.0 / 680.7272727272727, 165.0);
    assert_eq!(wide.view_box, "0 0 680.73 156");
    // P1 锚左不变，P2 锚右（vw − 66），DUT 居中（vw / 2 − 32）。
    assert!(
      wide
        .markup
        .contains(r#"<rect x="614.73" y="54" width="58" height="44" rx="4"></rect>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<rect x="308.36" y="42" width="64" height="68" rx="4"></rect>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-vna-bench-in" d="M66 82H300.36" aria-hidden="true"></path>"#)
    );
    assert!(wide.markup.contains(
      r#"<path class="md-vna-bench-s21" d="M372.36 76H608.73" aria-hidden="true"></path>"#
    ));
    // 箭头与文字尺寸不随宽度缩放：箭头仍是 8 × 5 的三角形。
    assert!(wide.markup.matches("l8 5-8 5z").count() == 2);
    assert!(wide.markup.matches("l-8 5 8 5z").count() == 1);
    assert_eq!(wide.markup.matches(">P1</text>").count(), 1);
    assert_eq!(wide.markup.matches(">DUT</text>").count(), 1);
    assert_ne!(wide.markup, vna_bench_geometry(320.0).markup);
  }

  #[test]
  fn vna_screen_keeps_natural_geometry_until_height_cap() {
    let markup = r#"<path class="md-vna-screen-grid" d="M44 24H420"></path><circle class="md-vna-screen-min-ring" cx="230" cy="196" r="7"></circle><text class="md-vna-screen-lab md-vna-screen-lab--s11" x="56" y="80">S11</text>"#;
    let base = vna_screen_geometry(440.0, markup);
    assert_eq!(base.view_box, "0 0 440 250");
    assert_eq!(base.markup, markup);
    assert_eq!(vna_screen_geometry(0.0, markup), base);
    assert_eq!(vna_screen_geometry(f64::NAN, markup), base);
    // 528px 以内自然等比缩放（高度 ≤ 300px），仍保持原 440 宽坐标系。
    assert_eq!(vna_screen_geometry(528.0, markup).view_box, "0 0 440 250");
    assert_eq!(vna_screen_geometry(300.0, markup), base);
  }

  #[test]
  fn vna_screen_redraw_keeps_height_cap_when_wide() {
    let markup = r#"<path class="md-vna-screen-grid" d="M44 24H420"></path><circle class="md-vna-screen-min-ring" cx="230" cy="196" r="7"></circle><text class="md-vna-screen-lab md-vna-screen-lab--s11" x="56" y="80">S11</text>"#;
    let wide = vna_screen_geometry(800.0, markup);
    assert_eq!(wide.view_box, "0 0 666.67 250");
    // 800px 宽时显示高度 300px：x 整体放大 666.67 / 440，字体 / 圆半径保持原单位。
    assert!(wide.markup.contains(r#"d="M66.67 24H636.36""#));
    assert!(wide.markup.contains(r#"cx="348.48" cy="196" r="7""#));
    assert!(wide.markup.contains(r#"x="84.85" y="80">S11</text>"#));
    assert_eq!(wide.markup.matches(r#"r="7""#).count(), 1);
    let wider = vna_screen_geometry(920.0, markup);
    assert_eq!(wider.view_box, "0 0 766.67 250");
    assert!((920.0 * 250.0 / 766.67 - VNA_SCREEN_MAX_HEIGHT).abs() < 0.01);
    assert_ne!(wider.markup, wide.markup);
  }

  /// 实验台的默认读数标签（与产品 app 侧 `dec()` 同口径：zh / en 用点号）。
  fn mlab_labels() -> MlabBenchLabels<'static> {
    MlabBenchLabels {
      meter: "3.0",
      loss: "0.5",
    }
  }

  #[test]
  fn mlab_bench_keeps_natural_geometry_until_height_cap() {
    let base = mlab_bench_geometry(350.0, &mlab_labels());
    assert_eq!(base.view_box, "0 0 360 188");
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mlab-bench-fwd" d="M66 64H78M146 64H290"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mlab-bench-ref" d="M290 88H146M78 88H66"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text x="196" y="56" text-anchor="middle">FWD</text>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M160 72c6 -12 12 12 18 0s12 12 18 0 12 12 18 0"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text x="184" y="124" text-anchor="middle">L 0.5 dB</text>"#)
    );
    assert!(base.markup.contains(
      r#"<path d="M322 116V58M322 74L302 60M322 74l20-14M322 92l-16 10M322 92l16 10"></path>"#
    ));
    // 358.08px 显示宽以内仍是原 360 宽坐标系（高度随宽度自然增长，不超过 187）。
    assert_eq!(base, mlab_bench_geometry(358.0, &mlab_labels()));
    assert_eq!(base, mlab_bench_geometry(300.0, &mlab_labels()));
    assert_eq!(base, mlab_bench_geometry(0.0, &mlab_labels()));
    assert_eq!(base, mlab_bench_geometry(f64::NAN, &mlab_labels()));
    // 360px 显示宽的自然高度 188 已超过 187 上限：viewBox 略展宽到 361.93。
    assert_eq!(
      mlab_bench_geometry(360.0, &mlab_labels()).view_box,
      "0 0 361.93 188"
    );
  }

  /// 实验台的两处读数由调用方传入（西语逗号小数），几何锚点不随文字长度移动。
  #[test]
  fn mlab_bench_takes_localized_readings_from_labels() {
    let dot = mlab_bench_geometry(350.0, &mlab_labels());
    assert!(
      dot
        .markup
        .contains(r#"<text x="112" y="116" text-anchor="middle">SWR 3.0</text>"#)
    );
    let comma = mlab_bench_geometry(
      350.0,
      &MlabBenchLabels {
        meter: "3,0",
        loss: "0,5",
      },
    );
    assert!(
      comma
        .markup
        .contains(r#"<text x="112" y="116" text-anchor="middle">SWR 3,0</text>"#)
    );
    assert!(
      comma
        .markup
        .contains(r#"<text x="184" y="124" text-anchor="middle">L 0,5 dB</text>"#)
    );
    assert_eq!(comma.view_box, dot.view_box);
    assert_ne!(comma.markup, dot.markup);
  }

  #[test]
  fn mlab_bench_redraw_stretches_feedline_when_wide() {
    let wide = mlab_bench_geometry(720.0, &mlab_labels());
    assert_eq!(wide.view_box, "0 0 723.85 188");
    let vw = 188.0 * 720.0 / 187.0;
    let k = (vw - 146.0) / 214.0;
    let feed_x = num(146.0 + 144.0 * k);
    let lab_x = num(146.0 + 50.0 * k);
    let coil_x = num(146.0 + 38.0 * k);
    let ant_x = num(146.0 + (322.0 - 146.0) * k);
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-mlab-bench-fwd" d="M66 64H78M146 64H{feed_x}"></path>"#
    )));
    assert!(wide.markup.contains(&format!(
      r#"<path class="md-mlab-bench-fwd-head" d="M{feed_x} 64l-9 5v-10z"></path>"#
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text x="{lab_x}" y="56" text-anchor="middle">FWD</text>"#
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text x="{coil_x}" y="124" text-anchor="middle">L 0.5 dB</text>"#
    )));
    assert!(wide.markup.contains(&format!(
      r#"<text x="{ant_x}" y="136" text-anchor="middle">ANT</text>"#
    )));
    // 线圈按 x 展开：起点随锚点右移，相对 dx 同乘 k。
    let coil_x0 = num(146.0 + (160.0 - 146.0) * k);
    assert!(wide.markup.contains(&format!("M{coil_x0} 72c")));
    // 箭头与天线杆保持原尺寸，不随宽度缩放。
    assert!(wide.markup.contains("M74 83l-9 5 9 5z"));
    assert!(wide.markup.contains("l20-14"));
    assert!(wide.markup.matches(">TX</text>").count() == 1);
    let height = 188.0 * 720.0 / 723.85;
    assert!(height <= MLAB_BENCH_MAX_HEIGHT + 0.01, "{height}");
    assert_ne!(
      wide.markup,
      mlab_bench_geometry(350.0, &mlab_labels()).markup
    );
  }

  #[test]
  fn pa_comp_geometry_keeps_natural_layout_and_stretches_when_wide() {
    // 窄于 200px 时保持原稿坐标系，等比缩小而不拉伸。
    let base = pa_comp_geometry(160.0);
    assert_eq!(base.view_box, "0 0 200 92");
    assert!(
      base
        .markup
        .contains(r#"<path class="md-amp-comp-axis" d="M12 82H190M12 10V82"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<path class="md-amp-comp-ideal" d="M12 74L190 22" stroke-dasharray="4 4"></path>"#
    ));
    assert!(base.markup.contains(
      r#"<path class="md-amp-comp-actual" d="M12 74L110 45C140 38 165 35 190 38"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-amp-comp-dot" cx="190" cy="38" r="2.8"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-amp-comp-gap" d="M186 24V37"></path>"#)
    );
    assert_eq!(pa_comp_geometry(0.0), base);
    assert_eq!(pa_comp_geometry(f64::NAN), base);
    assert_eq!(pa_comp_geometry(200.0).view_box, "0 0 200 92");

    // 宽到 400px：高度封顶 92，viewBox 宽 400，右端与 1 dB 差标记按比例右移。
    let wide = pa_comp_geometry(400.0);
    assert_eq!(wide.view_box, "0 0 400 92");
    assert!(wide.markup.contains(r#"d="M12 82H390M12 10V82""#));
    assert!(wide.markup.contains(r#"d="M12 74L390 22""#));
    assert!(wide.markup.contains(r#"cx="390" cy="38""#));
    let k = (390.0 - 12.0) / 178.0;
    let gap_x = num(12.0 + (186.0 - 12.0) * k);
    assert!(wide.markup.contains(&format!(r#"d="M{gap_x} 24V37""#)));
    assert!(wide.markup.contains(r#"r="2.8""#));
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn pa_imd_geometry_keeps_bar_sizes_and_spreads_them_when_wide() {
    let base = pa_imd_geometry(200.0);
    assert_eq!(base.view_box, "0 0 200 92");
    assert!(
      base
        .markup
        .contains(r#"<rect x="22" y="38" width="6" height="40" rx="1"></rect>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<rect x="90" y="64" width="5" height="14" rx="1"></rect>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-amp-imd-axis" d="M12 78H190"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-amp-imd-arrow" d="M52 58H74" stroke-linecap="round"></path>"#)
    );
    assert_eq!(pa_imd_geometry(0.0), base);
    assert_eq!(pa_imd_geometry(f64::NAN), base);

    let wide = pa_imd_geometry(400.0);
    assert_eq!(wide.view_box, "0 0 400 92");
    let k = (390.0 - 12.0) / 178.0;
    let first_x = num(12.0 + (25.0 - 12.0) * k - 3.0);
    assert!(wide.markup.contains(&format!(
      r#"<rect x="{first_x}" y="38" width="6" height="40" rx="1"></rect>"#
    )));
    // 七根柱（2 + 2 + 3）柱宽与高度都不随宽度缩放。
    assert_eq!(wide.markup.matches("<rect ").count(), 7);
    assert_eq!(wide.markup.matches(r#"width="6""#).count(), 4);
    assert_eq!(wide.markup.matches(r#"width="5""#).count(), 3);
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn mw_link_geometry_keeps_natural_layout_and_spreads_when_wide() {
    // 窄于原稿比例：保持 320 × 150 原坐标系，两台抛物面等比例缩小。
    let base = mw_link_geometry(300.0);
    assert_eq!(base.view_box, "0 0 320 150");
    assert!(base.markup.contains(
      r#"<path class="md-mw-link-beam" d="M62 58L258 70L258 90L62 102Z" aria-hidden="true"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mw-link-axis" d="M62 80H258" aria-hidden="true"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mw-link-dish" d="M258 42C288 56 288 104 258 118"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mw-link-mast" d="M268 118v16M252 136h32"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-mw-link-feed" cx="282" cy="80" r="3"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle cx="160" cy="30" r="8"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M160 18v6M160 36v6M148 30h6M166 30h6"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"x="230" y="66" text-anchor="middle">BEAM</text>"#)
    );
    assert_eq!(base.markup.matches("md-mw-link-station").count(), 2);
    assert_eq!(mw_link_geometry(0.0), base);
    assert_eq!(mw_link_geometry(f64::NAN), base);
    assert_eq!(mw_link_geometry(320.0).view_box, "0 0 320 150");

    // 宽到 600px：高度封顶 159，viewBox 宽 566.04，B 台随右端平移、波束与网格展开。
    let wide = mw_link_geometry(600.0);
    assert_eq!(wide.view_box, "0 0 566.04 150");
    assert!(wide.markup.contains(r#"d="M20 24H546.04M20 52H546.04"#));
    assert!(wide.markup.contains(
      r#"<path class="md-mw-link-beam" d="M62 58L504.04 70L504.04 90L62 102Z" aria-hidden="true"></path>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-mw-link-axis" d="M62 80H504.04" aria-hidden="true"></path>"#)
    );
    assert!(wide.markup.contains(
      r#"<path class="md-mw-link-dish" d="M504.04 42C534.04 56 534.04 104 504.04 118"></path>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-mw-link-mast" d="M514.04 118v16M498.04 136h32"></path>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-mw-link-feed" cx="528.04" cy="80" r="3"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle cx="283.02" cy="30" r="8"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"d="M283.02 18v6M283.02 36v6M271.02 30h6M289.02 30h6""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="476.04" y="66" text-anchor="middle">BEAM</text>"#)
    );
    // 正形图元与字号保持原尺寸。
    assert_eq!(wide.markup.matches(r#"r="3""#).count(), 2);
    assert_eq!(wide.markup.matches(r#"r="8""#).count(), 1);
    assert_ne!(wide.markup, base.markup);

    // 高度封顶：显示宽度继续增大时渲染高度不超过 159px。
    let wider = mw_link_geometry(900.0);
    let vw: f64 = wider
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽")
      .parse()
      .expect("viewBox 宽是数字");
    let height = 900.0 * MW_LINK_VIEW_HEIGHT / vw;
    assert!(height <= MW_LINK_MAX_HEIGHT + 0.01, "{height}");
  }

  #[test]
  fn mw_dish_geometry_keeps_natural_layout_and_extends_when_wide() {
    // 原稿 420 × 300：网格、肋线与标签与设计板逐字一致。
    let base = mw_dish_geometry(300.0);
    assert_eq!(base.view_box, "0 0 420 300");
    assert!(
      base
        .markup
        .contains(r#"<path d="M30 40H390M30 90H390M30 140H390M30 190H390M30 240H390"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<path d="M60 20V280M120 20V280M180 20V280M240 20V280M300 20V280M360 20V280"></path>"#
    ));
    assert!(base.markup.contains(r#"d="M168 70L390 128V172L168 230Z""#));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mw-dish-axis" d="M168 150H390""#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path d="M32 138H206M32 162H206"></path>"#)
    );
    assert!(base.markup.contains(
      r#"<path d="M50 138v24M74 138v24M98 138v24M122 138v24M146 138v24M170 138v24M194 138v24"></path>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"class="md-mw-dish-feed" x="198" y="138" width="18" height="24" rx="2""#)
    );
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-mw-dish-aim" cx="360" cy="150" r="12""#)
    );
    assert!(
      base
        .markup
        .contains(r#"d="M360 130v8M360 162v8M340 150h8M372 150h8""#)
    );
    assert!(
      base
        .markup
        .contains(r#"x="292" y="124" text-anchor="middle">NARROW BEAM</text>"#)
    );
    assert_eq!(mw_dish_geometry(0.0), base);
    assert_eq!(mw_dish_geometry(f64::NAN), base);
    assert_eq!(mw_dish_geometry(420.0), base);

    // 宽到 800px：高度封顶 300，viewBox 宽 800；波导、网格与波束横向展开，对准十字锚右。
    let wide = mw_dish_geometry(800.0);
    assert_eq!(wide.view_box, "0 0 800 300");
    assert!(
      wide
        .markup
        .contains(r#"<path d="M30 40H770M30 90H770M30 140H770M30 190H770M30 240H770"></path>"#)
    );
    assert!(wide.markup.contains(
      r#"<path d="M60 20V280M120 20V280M180 20V280M240 20V280M300 20V280M360 20V280M420 20V280M480 20V280M540 20V280M600 20V280M660 20V280M720 20V280"></path>"#
    ));
    assert!(wide.markup.contains(r#"d="M168 70L770 128V172L168 230Z""#));
    assert!(
      wide
        .markup
        .contains(r#"<path d="M32 138H586M32 162H586"></path>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"class="md-mw-dish-feed" x="578" y="138" width="18" height="24" rx="2""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-mw-dish-aim" cx="740" cy="150" r="12""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"d="M740 130v8M740 162v8M720 150h8M752 150h8""#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="672" y="124" text-anchor="middle">NARROW BEAM</text>"#)
    );
    // 抛物面弧与 DISH / WAVEGUIDE 标注保持原坐标与字号，肋线间距 24 续排。
    assert!(wide.markup.contains(r#"d="M168 62C72 100 72 200 168 238""#));
    assert!(
      wide
        .markup
        .contains(r#"x="112" y="40" text-anchor="middle">DISH</text>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="64" y="202" text-anchor="middle">WAVEGUIDE</text>"#)
    );
    assert_eq!(wide.markup.matches("138v24").count(), 22);
    assert!(wide.markup.contains("M554 138v24"));
    assert!(!wide.markup.contains("M578 138v24"));
    // 高度封顶：显示宽度继续增大时渲染高度不超过 300px。
    let wider = mw_dish_geometry(1200.0);
    let vw: f64 = wider
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽")
      .parse()
      .expect("viewBox 宽是数字");
    let height = 1200.0 * MW_DISH_VIEW_HEIGHT / vw;
    assert!((height - 300.0).abs() < 0.01, "{height}");
    assert_ne!(wide.markup, base.markup);
  }

  #[test]
  fn mob_map_geometry_centres_the_car_and_extends_the_road_when_wide() {
    // 窄于原稿比例：保持 380 × 210 原坐标系，车辆不平移。
    let base = mob_map_geometry(360.0);
    assert_eq!(base.view_box, "0 0 380 210");
    assert_eq!(base.view_width, 380.0);
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mob-car-road" d="M6 196H374"></path>"#)
    );
    assert!(base.markup.contains(r#"<g transform="translate(0 0)">"#));
    assert!(base.markup.contains(
      r#"<rect class="md-mob-car-battery" x="48" y="140" width="26" height="18" rx="2"></rect>"#
    ));
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mob-car-antenna" d="M206 79V34"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mob-car-ground" d="M206 79q-18 17-38 33v38"></path>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-mob-car-noise" d="M96 132l4-6 4 6 4-6 4 6"></path>"#)
    );
    assert_eq!(base.markup.matches("md-mob-car-window").count(), 2);
    assert_eq!(base.markup.matches("md-mob-car-wheel").count(), 2);
    assert_eq!(mob_map_geometry(0.0), base);
    assert_eq!(mob_map_geometry(f64::NAN), base);
    assert_eq!(mob_map_geometry(363.0).view_box, "0 0 380 210");

    // 宽到 800px：高度封顶 201，viewBox 宽 835.82，车辆居中平移 227.91，公路延到右端。
    let wide = mob_map_geometry(800.0);
    assert_eq!(wide.view_box, "0 0 835.82 210");
    assert!((wide.view_width - 835.82).abs() < 0.01);
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-mob-car-road" d="M6 196H829.82"></path>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<g transform="translate(227.91 0)">"#)
    );
    // 正形图元保持原尺寸：车轮半径、天线、电瓶矩形原样留在平移组内。
    assert!(wide.markup.contains(r#"cx="94" cy="178" r="17""#));
    assert!(wide.markup.contains(
      r#"<rect class="md-mob-car-battery" x="48" y="140" width="26" height="18" rx="2"></rect>"#
    ));
    assert_ne!(wide.markup, base.markup);

    // 高度封顶：显示宽度继续增大时渲染高度不超过 201px。
    let wider = mob_map_geometry(1200.0);
    let vw: f64 = wider
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽")
      .parse()
      .expect("viewBox 宽是数字");
    let height = 1200.0 * MOB_MAP_VIEW_HEIGHT / vw;
    assert!((height - MOB_MAP_MAX_HEIGHT).abs() < 0.01, "{height}");
  }

  #[test]
  fn mob_pin_percent_follows_the_centred_translate() {
    let (x, y) = mob_pin_percent(52.3, 128.4, 380.0);
    approx(x, 52.3 / 380.0 * 100.0);
    approx(y, 128.4 / 210.0 * 100.0);
    // 视图宽度无效时回落到原稿 380 宽。
    assert_eq!(mob_pin_percent(52.3, 128.4, 0.0), (x, y));
    assert_eq!(mob_pin_percent(52.3, 128.4, f64::NAN), (x, y));

    // 宽到 835.82：车辆平移 227.91，标记随车右移，纵向位置不变。
    let width = 835.82_f64;
    let (wide_x, wide_y) = mob_pin_percent(52.3, 128.4, width);
    let dx = (width - MOB_MAP_VIEW_WIDTH) / 2.0;
    approx(wide_x, (52.3 + dx) / width * 100.0);
    approx(wide_y, y);
    assert!(wide_x > x);
    // 继续拉宽时标记向画面中央靠拢（比例趋近 50%）。
    let (wider_x, _) = mob_pin_percent(52.3, 128.4, 2000.0);
    assert!(wider_x > wide_x && wider_x < 50.0);
  }

  #[test]
  fn por_map_geometry_spreads_the_landscape_and_caps_the_height() {
    // 窄于原稿比例：保持 380 × 240 原坐标系，树组与营地组不平移。
    let base = por_map_geometry(360.0);
    assert_eq!(base.view_box, "0 0 380 240");
    assert_eq!(base.view_width, 380.0);
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-por-scene-sun" cx="312" cy="38" r="18"></circle>"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<path class="md-por-scene-ground" d="M0 196H380V236H0z"></path>"#)
    );
    assert!(base.markup.contains(r#"<g transform="translate(0 0)">"#));
    assert_eq!(base.markup.matches("md-por-scene-tree").count(), 3);
    assert!(base.markup.contains(r#"cx="230" cy="130" r="3""#));
    assert!(base.markup.contains(
      r#"<rect class="md-por-scene-battery" x="184" y="196" width="12" height="8" rx="1"></rect>"#
    ));
    assert_eq!(por_map_geometry(0.0), base);
    assert_eq!(por_map_geometry(f64::NAN), base);

    // 宽到 800px：高度封顶 229，viewBox 宽 838.43，树组右移 458.43、营地右移 229.21。
    let wide = por_map_geometry(800.0);
    assert_eq!(wide.view_box, "0 0 838.43 240");
    assert!((wide.view_width - 838.43).abs() < 0.01);
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-por-scene-sun" cx="770.43" cy="38" r="18"></circle>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<g transform="translate(458.43 0)">"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<g transform="translate(229.21 0)">"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"<path class="md-por-scene-ground" d="M0 196H838.43V236H0z"></path>"#)
    );
    // 正形图元保持原尺寸：松树、电台、电池留在各自平移组内，圆半径不变。
    assert!(
      wide
        .markup
        .contains(r#"<circle class="md-por-scene-tip" cx="230" cy="130" r="3"></circle>"#)
    );
    assert!(wide.markup.contains(
      r#"<rect class="md-por-scene-radio" x="198" y="186" width="20" height="12" rx="2"></rect>"#
    ));
    assert_ne!(wide.markup, base.markup);

    // 山脊横坐标按 k 放大（宽屏展开），纵向坐标不动。
    assert!(base.markup.contains("l58 -70"));
    let kmark = wide.view_width / POR_MAP_VIEW_WIDTH;
    assert!(wide.markup.contains(&format!("l{} -70", num(58.0 * kmark))));

    // 高度封顶：显示宽度继续增大时渲染高度不超过 229px。
    let wider = por_map_geometry(1200.0);
    let vw: f64 = wider
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽")
      .parse()
      .expect("viewBox 宽是数字");
    let height = 1200.0 * POR_MAP_VIEW_HEIGHT / vw;
    assert!((height - POR_MAP_MAX_HEIGHT).abs() < 0.01, "{height}");
  }

  #[test]
  fn por_pin_percent_follows_the_landscape_anchor() {
    let (x1, y1) = por_pin_percent(0, 380.0);
    approx(x1, 118.6 / 380.0 * 100.0);
    approx(y1, 117.9 / 240.0 * 100.0);
    assert_eq!(por_pin_percent(0, 0.0), (x1, y1));
    assert_eq!(por_pin_percent(0, f64::NAN), (x1, y1));

    // A1 的山峰随山脊同比展开，横向百分比不变。
    let (wide_a1, _) = por_pin_percent(0, 838.43);
    approx(wide_a1, x1);

    // A2 / A3 随树组右移 extra；L 随营地组右移 extra / 2。
    let (base_a2, base_a2_y) = por_pin_percent(1, 380.0);
    let (wide_a2, wide_a2_y) = por_pin_percent(1, 838.43);
    approx(wide_a2, (261.4 + 458.43) / 838.43 * 100.0);
    approx(wide_a2_y, base_a2_y);
    assert!(wide_a2 > base_a2);

    let (wide_l, _) = por_pin_percent(3, 838.43);
    approx(wide_l, (213.8 + 458.43 / 2.0) / 838.43 * 100.0);

    // A3 在最右侧，随树组平移后仍贴近右缘。
    let (wide_a3, _) = por_pin_percent(2, 838.43);
    approx(wide_a3, (332.8 + 458.43) / 838.43 * 100.0);
    assert!(wide_a3 > 90.0);
  }

  #[test]
  fn so_pass_geometry_keeps_the_arc_and_caps_the_height() {
    let base = so_pass_geometry(342.0);
    assert_eq!(base.view_box, "0 0 320 164");
    assert!(
      base
        .markup
        .contains(r#"<path class="md-so-pass-arc" d="M32 132C90 22 230 22 288 132""#)
    );
    assert!(
      base
        .markup
        .contains(r#"M40 132v-9M30 132h20M40 123l-7-7M40 123l7-7"#)
    );
    assert!(
      base
        .markup
        .contains(r#"<rect class="md-so-pass-sat" x="154" y="34" width="12" height="10" rx="1""#)
    );
    assert!(
      base
        .markup
        .contains(r#"<text class="md-so-pass-lab" x="32" y="152" text-anchor="start">AOS</text>"#)
    );
    assert_eq!(so_pass_geometry(0.0), base);
    assert_eq!(so_pass_geometry(f64::NAN), base);

    // 宽到 700px：高度封顶 176，viewBox 宽 652.27，弧线两端与网格横向展开。
    let wide = so_pass_geometry(700.0);
    assert_eq!(wide.view_box, "0 0 652.27 164");
    let vw: f64 = wide
      .view_box
      .split_whitespace()
      .nth(2)
      .expect("viewBox 宽")
      .parse()
      .expect("viewBox 宽是数字");
    let height = 700.0 * SO_PASS_VIEW_HEIGHT / vw;
    assert!((height - SO_PASS_MAX_HEIGHT).abs() < 0.01, "{height}");
    assert!(wide.markup.contains(r#"H636.27"#));
    assert!(wide.markup.contains(r#"text-anchor="end">LOS</text>"#));
  }

  #[test]
  fn so_mirror_geometry_scales_horizontally_and_keeps_the_satellite() {
    let base = so_mirror_geometry(SO_MIRROR_VIEW_WIDTH, SO_MIRROR_VIEW_HEIGHT);
    assert_eq!(base.view_box, "0 0 760 210");
    assert!(base.markup.contains(
      r#"d="M40 42H720M40 82H720M40 122H720M40 162H720M120 26V184M260 26V184M400 26V184M540 26V184M680 26V184""#
    ));
    assert!(base.markup.contains(r#"d="M64 62H696M688 56l8 6-8 6""#));
    assert!(base.markup.contains(r#"d="M696 150H64M72 144l-8 6 8 6""#));
    assert!(
      base
        .markup
        .contains(r#"d="M650 62L380 92L110 150M110 62L380 118L650 150""#)
    );
    assert!(base.markup.contains(
      r#"<rect class="md-so-mirror-sat-main" x="372" y="98" width="16" height="14" rx="1""#
    ));
    assert!(
      base.markup.contains(
        r#"<rect class="md-so-mirror-sat" x="354" y="100" width="14" height="10" rx="1""#
      )
    );
    assert_eq!(
      so_mirror_geometry(0.0, 210.0),
      so_mirror_geometry(760.0, 0.0)
    );
    assert_eq!(
      so_mirror_geometry(f64::NAN, 210.0),
      so_mirror_geometry(SO_MIRROR_VIEW_WIDTH, SO_MIRROR_VIEW_HEIGHT)
    );

    // 宽到 1100 × 210：viewBox 宽 1100，交叉线横向展开，卫星居中且尺寸不变。
    let wide = so_mirror_geometry(1100.0, 210.0);
    assert_eq!(wide.view_box, "0 0 1100 210");
    assert!(wide.markup.contains(r#"d="M57.89 42H1042.11"#));
    assert!(wide.markup.contains(
      r#"<rect class="md-so-mirror-sat-main" x="542" y="98" width="16" height="14" rx="1""#
    ));
    assert!(
      wide.markup.contains(
        r#"<rect class="md-so-mirror-sat" x="524" y="100" width="14" height="10" rx="1""#
      )
    );
    assert!(wide.markup.contains(
      r#"<text class="md-so-mirror-mid" x="550" y="82" text-anchor="middle">HIGH ↔ LOW</text>"#
    ));
    assert!(
      wide
        .markup
        .contains(r#"x="92.63" y="38" text-anchor="start">UPLINK · USB</text>"#)
    );
    assert!(
      wide
        .markup
        .contains(r#"x="1007.37" y="190" text-anchor="end">DOWNLINK · LSB</text>"#)
    );

    // 窄屏（300 × 150）：viewBox 宽按盒子比例缩到 420，卫星保持 16 × 14。
    let narrow = so_mirror_geometry(300.0, 150.0);
    assert_eq!(narrow.view_box, "0 0 420 210");
    assert!(narrow.markup.contains(
      r#"<rect class="md-so-mirror-sat-main" x="202" y="98" width="16" height="14" rx="1""#
    ));
    assert_ne!(narrow.markup, base.markup);
  }

  #[test]
  fn so_doppler_geometry_redraws_the_curve_and_keeps_round_marks() {
    let base = so_doppler_geometry(SO_DOPPLER_VIEW_WIDTH, SO_DOPPLER_VIEW_HEIGHT);
    assert_eq!(base.view_box, "0 0 420 228");
    assert!(base.markup.contains(
      r#"<path class="md-so-dop-curve" d="M30 56C92 72 130 94 180 112C230 130 292 150 400 178""#
    ));
    assert!(
      base
        .markup
        .contains(r#"<circle class="md-so-dop-mark md-so-dop-mark--aos" cx="30" cy="56" r="3.5""#)
    );
    assert!(
      base.markup.contains(
        r#"<circle class="md-so-dop-mark md-so-dop-mark--tca" cx="215" cy="120" r="3.5""#
      )
    );
    assert!(
      base.markup.contains(
        r#"<circle class="md-so-dop-mark md-so-dop-mark--los" cx="400" cy="178" r="3.5""#
      )
    );
    assert!(base.markup.contains(
      r#"<text class="md-so-dop-station" x="30" y="222" text-anchor="start">AOS</text>"#
    ));
    assert!(!base.markup.contains("偏高"));
    assert_eq!(
      so_doppler_geometry(f64::NAN, 228.0),
      so_doppler_geometry(SO_DOPPLER_VIEW_WIDTH, SO_DOPPLER_VIEW_HEIGHT)
    );
    assert_eq!(
      so_doppler_geometry(420.0, 0.0),
      so_doppler_geometry(SO_DOPPLER_VIEW_WIDTH, SO_DOPPLER_VIEW_HEIGHT)
    );

    // 宽到 900 × 228：viewBox 宽 900，曲线与三站按比例展开，圆半径与箭头不变。
    let wide = so_doppler_geometry(900.0, 228.0);
    assert_eq!(wide.view_box, "0 0 900 228");
    assert!(wide.markup.contains(r#"cx="64.29" cy="56" r="3.5""#));
    assert!(wide.markup.contains(r#"cx="460.71" cy="120" r="3.5""#));
    assert!(wide.markup.contains(r#"cx="857.14" cy="178" r="3.5""#));
    assert!(
      wide
        .markup
        .contains(r#"d="M64.29 56C197.14 72 278.57 94 385.71 112"#)
    );
    assert!(wide.markup.contains(r#"text-anchor="middle">TCA</text>"#));
    assert!(
      wide
        .markup
        .contains(r#"x="857.14" y="222" text-anchor="end">LOS</text>"#)
    );

    // 盒子宽高比不同（300 × 200）：viewBox 宽按 228 × 300 / 200 = 342 换算。
    let boxed = so_doppler_geometry(300.0, 200.0);
    assert_eq!(boxed.view_box, "0 0 342 228");
  }

  #[test]
  fn dxped_tracks_stretch_the_path_and_keep_the_plane() {
    let strip =
      dxped_strip_track_geometry(DXPED_STRIP_TRACK_VIEW_WIDTH, DXPED_STRIP_TRACK_VIEW_HEIGHT);
    assert_eq!(strip.view_box, "0 0 140 22");
    assert_eq!(strip.path, "M2 16C38 4 102 4 138 16");
    assert_eq!(strip.plane, "translate(58 0) scale(0.8)");
    assert_eq!(strip.end_x, "138");
    // 零宽 / 非数时退回原始几何，不产出 NaN。
    assert_eq!(dxped_strip_track_geometry(0.0, 22.0), strip);
    assert_eq!(
      dxped_strip_track_geometry(f64::NAN, DXPED_STRIP_TRACK_VIEW_HEIGHT),
      strip
    );

    // 宽到 300 × 22：航迹两端贴边、控制点按比例展开，小飞机随中线移动但尺寸不变。
    let wide = dxped_strip_track_geometry(300.0, 22.0);
    assert_eq!(wide.view_box, "0 0 300 22");
    assert_eq!(wide.path, "M2 16C80.35 4 219.65 4 298 16");
    assert_eq!(wide.plane, "translate(138 0) scale(0.8)");
    assert_eq!(wide.end_x, "298");

    let route =
      dxped_route_track_geometry(DXPED_ROUTE_TRACK_VIEW_WIDTH, DXPED_ROUTE_TRACK_VIEW_HEIGHT);
    assert_eq!(route.view_box, "0 0 220 28");
    assert_eq!(route.path, "M4 20C56 4 164 4 216 20");
    assert_eq!(route.plane, "translate(98 1) scale(0.9)");
    assert_eq!(route.end_x, "216");
    assert_eq!(dxped_route_track_geometry(220.0, 0.0), route);

    // 窄到 150 × 28：viewBox 宽随盒子比例缩到 150，圆点与飞机仍按各自尺寸。
    let narrow = dxped_route_track_geometry(150.0, 28.0);
    assert_eq!(narrow.view_box, "0 0 150 28");
    assert_eq!(narrow.plane, "translate(63 1) scale(0.9)");
    assert_eq!(narrow.end_x, "146");
  }
}
