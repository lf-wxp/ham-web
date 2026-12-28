//! 测量实验室（`/measurement-lab`）：驻波读数误差的交互演示 + SOLT 校准分步演示 + 读数陷阱速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_measurement_lab` 落成 S9「误差实验台」
//! （`modern/`：页头实验台 TX → 驻波表 → 馈线 → 天线 + 三步读法 → 4 项读数 →
//! 01 馈线台（损耗尺 + 掩盖曲线 + 方向性下限尺）→ 02 校准台（S-O-L-T 轨道 +
//! 标准件卡 + 分步说明）→ 03 陷阱手册 5 行）；像素风保留旧版「馈线掩盖 + SOLT
//! 分步 + 读数陷阱」三张卡（`pixel.rs`）。两套共用 `ham_web_core::meters::{SOLT_STEPS,
//! SWR_PITFALLS, swr_at_antenna}` 与 `page_head_svg::mlab_bench_geometry`；现代风页头
//! 不经过 `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 测量实验室页。
#[component]
pub fn MeasurementLabPage() -> impl IntoView {
  set_title("measurement.lab-title");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernMeasurementLabPage /> }.into_any();
  }
  view! { <pixel::PixelMeasurementLabPage /> }.into_any()
}
