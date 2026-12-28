//! 测量仪表（`/meters`）：九台常用仪表的「仪表 / 测量对象 / 用途」速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_meters` 落成 S9「仪表台」（`modern/`：
//! 三族九槽仪表台 + 三步读法 → 4 项读数 → 01 台面（A 电与场 2 / B 功率与匹配 4 /
//! C 波形与频谱 3，九张表面示意卡）→ 02 选表盘（17 项「量 → 表」））；像素风保留
//! 旧版「常用仪表」9 行三列表（`pixel.rs`）。两套共用 `ham_web_core::meters::METERS`
//! 与 `METER_FAMILIES` / `METER_META` 等派生；现代风页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 测量仪表页。
#[component]
pub fn MetersPage() -> impl IntoView {
  set_title("shell.test-instruments");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernMetersPage /> }.into_any();
  }
  view! { <pixel::PixelMetersPage /> }.into_any()
}
