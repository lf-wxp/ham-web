//! 国际信标网络（NCDXF/IARU）速查：18 台信标、5 波段轮询、10 秒时隙与 4 级递减功率。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_beacons` 落成 S9「信标轮转台」
//! （`modern/`：页头轮询结构 → 01 当前时隙与 18 刻度轮转盘 → 02 轮询表 → 03 波段与频率 →
//! 04 信号格式功率阶梯 → 05 怎么看 → 06 精度说明）；像素风保留旧版
//! 「页头 + 当前时隙卡 + 18 台列表 + 5 个频率 + 信号格式 + 怎么看 + 脚注」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::beacons` 的编译期常量与呈现派生（轮转盘几何、时隙进度、
//! UTC 时钟、功率条宽度）；不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 国际信标网络页。
#[component]
pub fn BeaconsPage() -> impl IntoView {
  set_title("knowledge.international-beacon-network");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图自己挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernBeaconsPage /> }.into_any();
  }
  view! { <pixel::PixelBeaconsPage /> }.into_any()
}
