//! 干扰图鉴：每道错题是一只干扰，连续答对 `target_streak` 次才算消除。
//!
//! 本文件只做风格派发：现代风走 [`modern::ModernBestiaryPage`]（S9 设计板的
//! 「读数 + 专题筛选 → 档案行」），像素风走 [`pixel_page::PixelBestiaryPage`]
//! （两列怪物卡）。两边读同一份 [`BestiaryState`]，数据、排序与分批口径只有一处。

use leptos::prelude::*;

use crate::util::set_title;

use super::bestiary_state::BestiaryState;
use super::modern::ModernBestiaryPage;
use super::pixel_page::PixelBestiaryPage;

/// 怪物图鉴。
#[component]
pub fn BestiaryPage() -> impl IntoView {
  set_title("rpg.bestiary");
  // 专题名是 `crates/core` 的中文原文（「无线电法规与管理」），英文 / 西语界面要靠
  // 知识库译文词典翻译；不挂这一句，直接打开本页时专题名会停在中文。
  crate::data::use_knowledge_i18n();
  let state = BestiaryState::load();
  if crate::kit::is_modern_at_mount() {
    return view! { <ModernBestiaryPage state=state /> }.into_any();
  }
  view! { <PixelBestiaryPage state=state /> }.into_any()
}
