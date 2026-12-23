//! 流星散射速查：利用流星余迹反射完成 VHF 短时通联。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_meteor_scatter` 落成 S9「余迹剖面台」
//! （`modern/`：页头余迹剖面 + 15 s burst → 01 四概念卡 → 02 12 月年历 + 6 行台账 →
//! 03 操作要点 → 04 活动日历出口）；像素风保留旧版「核心概念 + 三列表格 + 要点 +
//! 活动日历卡」（`pixel.rs`）。数据口径两套共用 `ham_web_core::meteor_scatter` 的
//! 编译期常量与呈现派生元数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use ham_web_core::meteor_showers::WINDOW_DAYS;
use leptos::prelude::*;

use crate::i18n::tf;
use crate::util::set_title;

// 两套皮肤的入口与活动日历共用同一个峰值窗口。
fn timetable_text() -> String {
  tf(
    "knowledge.the-shower-timetable-on",
    &[&WINDOW_DAYS.to_string()],
  )
}

/// 流星散射页。
#[component]
pub fn MeteorScatterPage() -> impl IntoView {
  set_title("knowledge.meteor-scatter");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图走 KnowledgePage 外壳，由外壳挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernMeteorScatterPage /> }.into_any();
  }
  view! { <pixel::PixelMeteorScatterPage /> }.into_any()
}
