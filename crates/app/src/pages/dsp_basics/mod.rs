//! 数字信号处理基础速查：采样、量化、FFT、滤波与 SDR 接收链。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_dsp` 落成 S9「采样台」
//! （`modern/`：页头采样监看与 `fs > 2 · fmax` 闸 → 四个站 10 概念 →
//! 5 条公式读数台与位数阶梯 → 5 个窗的主瓣宽 × 最高旁瓣双轴与取舍轴 →
//! 2 通用 + 2 专用滤波器卡 → 6 站典型 SDR 接收链与交叉引用 → 5 条编号要点）；
//! 像素风保留旧版 10 概念 + 3 张表 + 6 步链路 + 5 条要点（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::dsp_basics::{DSP_CONCEPTS, DSP_FORMULAS,
//! WINDOW_TABLE, FILTER_TYPES, DSP_STEPS, DSP_TIPS}`：静态编译期常量，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 数字信号处理基础页。
#[component]
pub fn DspBasicsPage() -> impl IntoView {
  set_title("knowledge.dsp-fundamentals");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDspPage /> }.into_any();
  }
  view! { <pixel::PixelDspBasicsPage /> }.into_any()
}
