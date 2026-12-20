//! 软件定义无线电 SDR 速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_sdr` 落成 S9「接收台」
//! （`modern/`：页头频谱 / 瀑布监看与 I/Q 正交环 → 5 站概念链 → 软件台
//! 接收 4 + 数字模式 1 → 在线收听 4 行与 SEE ALSO）；像素风保留旧版
//! 三组概念网格（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR}`
//! 及其派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 软件定义无线电 SDR 页。
#[component]
pub fn SdrPage() -> impl IntoView {
  set_title("shell.software-defined-radio-title");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有自带页头的现代风需要自行订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernSdrPage /> }.into_any();
  }
  view! { <pixel::PixelSdrPage /> }.into_any()
}
