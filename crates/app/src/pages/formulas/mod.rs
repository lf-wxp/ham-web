//! 公式速查：高频必背公式；有对应计算器的点击跳转到 `/tools` 代入计算，没有的只展示。
//!
//! 两套皮肤各一份视图：现代风按设计板 `indexref` 落成「7 章吸顶章节条 + 连续公式台」
//! （`modern/`）；像素风保留原卡片版式（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::formulas::FORMULA_GROUPS` 与
//! `ham_web_core::unit_conversions::UNIT_CONVERSION_GROUPS`：静态编译期数据，
//! 没有请求、没有存储、没有搜索 / 筛选 / 收藏。

mod modern;
mod pixel;

use leptos::prelude::*;

/// 首帧挂载的分组数（两套皮肤共用：手机一屏大约放得下这么多），其余每帧补一组。
const FIRST_GROUPS: usize = 2;

/// 分批挂载进度：首帧建 [`FIRST_GROUPS`] 组，之后每帧补一组，到 `total` 为止。
///
/// 在组件体内调用；页面卸载后 `try_update` 返回 `None`，逐帧循环随之结束。
fn grow_built(total: usize) -> RwSignal<usize> {
  let first = FIRST_GROUPS.min(total);
  let built = RwSignal::new(first);
  if first < total {
    crate::after_paint::each_frame(move || {
      built
        .try_update(|n| {
          *n += 1;
          *n < total
        })
        .unwrap_or(false)
    });
  }
  built
}

/// 公式速查页。
#[component]
pub fn FormulasPage() -> impl IntoView {
  crate::util::set_title("exam.formula-reference");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernFormulas /> }.into_any();
  }
  view! { <pixel::PixelFormulas /> }.into_any()
}
