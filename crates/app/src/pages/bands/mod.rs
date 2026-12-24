//! 频谱波段划分表：各波段的波长/频率范围，以及业余业务、卫星业余业务频段划分与脚注。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_bands` 落成 S9「频谱总账」
//! （`modern/`：页头十进位谱 → 01 划分正册 7 带 40 条 + 24 条脚注随首次引用 →
//! 02 空带 7 带 → 03 脚注索引 → 04 频率 ↔ 波段换算）；像素风保留旧版
//! 「4 项统计 + 桌面合并单元格表 / 手机卡片 + 脚注附录 + 换算小测」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::bands::{BANDS, FOOTNOTES, BAND_QUIZ_POOL}` 及派生元数据：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod band_card;
mod band_quiz;
mod modern;
mod notes_view;
mod pixel;
mod range_view;
mod table_rows;
mod usage_badge;

use ham_web_core::bands::Usage;
use leptos::prelude::*;

use crate::util::set_title;

use notes_view::notes_view;
use range_view::range_view;
use table_rows::table_rows;

const SAT_ICON: &str = "h-3.5 w-3.5 shrink-0 text-gold-text";

/// 用途徽章的配色。
///
/// 「唯一主要」与「主要」在语义 token 里同属信息档（`xp`），只靠底色时两者在同一张表里
/// 长得一模一样 —— 层级（唯一 / 之一）反而丢了。所以四档都带同宽描边：唯一主要用实描边，
/// 主要用透明描边（等同无框），层级落在这个第二通道上，布局也不因为有没有边框而抖动。
fn usage_class(u: Usage) -> &'static str {
  match u {
    Usage::Exclusive => "border border-transparent bg-win/10 text-win-text",
    Usage::SolePrimary => "border border-xp bg-xp/10 text-xp-text",
    Usage::Primary => "border border-transparent bg-xp/10 text-xp-text",
    Usage::Secondary => "border border-transparent bg-muted text-muted-foreground",
  }
}

fn footnote_id(code: &str) -> String {
  format!("fn-{}", code.replace('.', "-"))
}

/// 频谱波段划分表页。
#[component]
pub fn BandsPage() -> impl IntoView {
  set_title("shell.band-chart-title");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernBandsPage /> }.into_any();
  }
  view! { <pixel::PixelBandsPage /> }.into_any()
}
