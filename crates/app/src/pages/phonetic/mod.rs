//! 字母解释法（ITU 语音字母表）：用固定单词代表字母，避免话音通联中听错。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_phonetic` 落成「用法条、A–M / N–Z 连续拼读册
//! 与听辨台」（`modern/`）；像素风保留原卡片与听辨面板（`pixel/`）。
//! 数据口径两套共用 `ham_web_core::phonetic::{PHONETIC, next_question, syllable_hint}`：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 字母解释法页。
#[component]
pub fn PhoneticPage() -> impl IntoView {
  set_title("shell.phonetic-alphabet");
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPhoneticPage /> }.into_any();
  }
  view! { <pixel::PixelPhoneticPage /> }.into_any()
}
