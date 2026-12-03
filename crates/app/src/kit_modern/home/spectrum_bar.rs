//! 知识频谱里的一根柱：一个一级分类，高度是该类正确率折成的 S 表格数。
//!
//! 与像素首页的 `pages/home/spectrum_bar.rs` 是两份视图、同一套口径：
//! `Main` 分类、`s_units`、`s_reading` 都来自 core；这里只换成现代风的细柱 + 等宽标签。

use ham_web_core::Bank;
use ham_web_core::rig_panel::{S_SEGMENTS, s_reading};
use leptos::prelude::*;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::pages::bank_href;

/// 一个分类至少作答这么多次才给读数（与像素首页同一门槛）。
pub(super) const MIN_ANSWERED: u32 = 5;

#[component]
pub(super) fn SpectrumBar(
  /// 第几根（0 起），用于取英文 / 西语的三字母代码。
  index: usize,
  /// 一级分类 key（专项练习的 `topic` 参数）。
  topic: &'static str,
  /// 一级分类的中文全名（经知识库译文显示）。
  name: &'static str,
  /// 点亮的格数；`None` = 作答太少，没有读数。
  units: Option<u8>,
  bank: Bank,
  /// 首页选中的题库版本：与首屏 CTA、快速入口同一份选择，点柱子不会悄悄换版本。
  version: Option<String>,
  /// 题库不可用时的拦截器（由 `ModernHome` 提供）：专项练习依赖题库，和首屏 CTA 同一套守卫。
  on_navigate: Callback<web_sys::MouseEvent>,
  /// 最弱的一类：设计稿里那根带橙描边的柱，提示「下一步练这里」。
  focus: bool,
) -> impl IntoView {
  let href = format!(
    "{}&topic={}",
    bank_href("/practice", version.as_deref(), bank),
    String::from(js_sys::encode_uri_component(topic))
  );
  // 8% 是「没有读数」的柱高：仍占位置，但不假装有信号。
  let height = units.map_or(8.0, |u| {
    8.0 + f64::from(u.min(S_SEGMENTS)) / f64::from(S_SEGMENTS) * 88.0
  });

  view! {
    <li>
      <a
        class="md-ks-bar-wrap"
        href=href
        on:click=move |e| on_navigate.run(e)
        data-focus=focus.then_some("1")
        data-empty=units.is_none().then_some("1")
      >
        <span class="md-ks-bar" style=format!("height: {height:.1}%")></span>
        <span class="md-ks-label" aria-hidden="true">
          {move || spectrum_code(index)}
        </span>
        <span class="sr-only">
          {move || {
            let reading = units.map_or_else(
              || tf("home.spectrum-few", &[&MIN_ANSWERED.to_string()]),
              s_reading,
            );
            format!("{} · {reading}", core_text_tracked(name))
          }}
        </span>
      </a>
    </li>
  }
}

/// 英文 / 西语柱底的三字母代码（按 `TOP_CATEGORIES` 的顺序）。
fn spectrum_code(index: usize) -> String {
  match index {
    0 => t("home.spectrum-code-1"),
    1 => t("home.spectrum-code-2"),
    2 => t("home.spectrum-code-3"),
    3 => t("home.spectrum-code-4"),
    4 => t("home.spectrum-code-5"),
    5 => t("home.spectrum-code-6"),
    6 => t("home.spectrum-code-7"),
    7 => t("home.spectrum-code-8"),
    8 => t("home.spectrum-code-9"),
    _ => t("home.spectrum-code-10"),
  }
}
