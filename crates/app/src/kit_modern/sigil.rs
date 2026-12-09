//! 频谱纹章（设计板 `.s9-bestiary-sig`）：10 列 × 6 行的点阵屏，形状来自
//! `ham_web_core::rig_panel::qrm_levels`（每个一级分类一种真实干扰现象）。
//!
//! 与像素风 `components::radio::QrmSignature` 同源同数据，但**不共享 DOM**：那边画
//! SVG 点阵柱（像素屏），这里是仪器屏里的点阵格，配色走 `--md-*`。
//! 同一专题永远是同一张纹章，用户能靠形状认出专题；`strength`（0–1）只削掉高层格子，
//! 最底一行底噪常亮 —— 干扰「清掉」后屏幕上留一条平线，而不是整块变黑。
//!
//! 列表里全部是静帧（一屏几十张，不让它们同时动）：`strength` 是**构造时的静态值**，
//! 每格的点亮状态在建 DOM 时算一次、直接写进属性，不为 60 个格子各挂一个响应式闭包
//! （一页 24 行就是 1440 个订阅，首帧的长任务）。强度要随时间变的场景另写动态版本，
//! 不要把这个组件改回信号。纯装饰（`aria-hidden`），
//! 专题、强度、到期状态都由旁边的文字承担。复用场景：干扰图鉴的档案行、
//! 战斗舞台的对手屏、任何要「一眼认出这是哪类干扰」的地方。

use ham_web_core::rig_panel::{QrmKind, qrm_levels};
use leptos::prelude::*;

/// 纹章的列数（设计板固定 10 列）。
const COLS: usize = 10;
/// 纹章的行数（设计板固定 6 行，含最底一行底噪）。
const ROWS: u8 = 6;

/// 一列里第 `row` 行是否点亮：强度压低时只削高出底噪的部分。
fn lit_rows(level: u8, strength: f64) -> u8 {
  let s = strength.clamp(0.0, 1.0);
  1 + (f64::from(level.saturating_sub(1)) * s).round() as u8
}

/// 频谱纹章。
#[component]
pub fn ModernSpectrumSigil(
  /// 干扰形态（`qrm_kind(top_key)`）。
  kind: QrmKind,
  /// 剩余强度 0–1（= 还差几次连对 ÷ 目标次数）。静态值，见模块说明。
  #[prop(default = 1.0)]
  strength: f64,
  /// 边长（px）。不传时由 CSS 给 64px，页面可再按断点覆盖；
  /// 空态的大屏（96px）这类一次性尺寸从调用点传。
  #[prop(optional)]
  size: Option<u16>,
) -> impl IntoView {
  let levels = qrm_levels(kind, COLS, ROWS, 0);
  view! {
    <span
      class="md-sigil"
      style=size
        .map(|s| format!("--sig-size: {s}px"))
        .unwrap_or_default()
      aria-hidden="true"
    >
      {levels
        .into_iter()
        .map(|level| {
          view! {
            <span class="md-sigil-col">
              {(0..ROWS)
                .map(|i| {
                  let row = i + 1;
                  let on = row <= lit_rows(level, strength);
                  view! { <i class="md-sigil-cell" data-level=on.then(|| row.to_string())></i> }
                })
                .collect_view()}
            </span>
          }
        })
        .collect_view()}
    </span>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn bottom_noise_stays_lit_at_zero_strength() {
    for level in 1..=ROWS {
      assert_eq!(lit_rows(level, 0.0), 1);
    }
    // 满强度时整列点亮到该列的高度。
    assert_eq!(lit_rows(6, 1.0), 6);
    // 半强度只削掉一半的高层格。
    assert_eq!(lit_rows(6, 0.5), 4);
  }
}
