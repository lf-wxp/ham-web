//! RST 信号报告：可懂度（R）、信号强度（S，含试听）、音调（T）与常用报告示例。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_rst` 落成「通道索引 → 报告结构 → R 横条 /
//! S·T 双列 → 判读练习」（`modern/`）；像素风保留原卡片与听辨 / 测验版式（`pixel/`）。
//! 数据口径两套共用 `ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES}`
//! 与试听 / 抽题纯函数：编译期常量，不写 URL / 存档 / 网络。

mod audio;
mod modern;
mod pixel;

use ham_web_core::rst;
use leptos::prelude::*;

use crate::util::{random, set_title};

fn draw_question() -> Option<rst::RstQuestion> {
  rst::next_question(&mut random)
}

fn draw_signal() -> usize {
  rst::next_signal(&mut random)
}

/// RST 信号报告页。
#[component]
pub fn RstPage() -> impl IntoView {
  set_title("shell.rst-report");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRstPage /> }.into_any();
  }
  view! { <pixel::PixelRstPage /> }.into_any()
}
