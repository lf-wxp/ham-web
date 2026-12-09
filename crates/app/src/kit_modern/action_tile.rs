//! 行动磁贴：编号 + 标题 + 一行说明 + 箭头，整块是一个链接。
//!
//! 首页「快速入口」的五格用它（设计稿的 `s9-bento-cell`）：不等大网格里，
//! 第一格带橙描边、第二格占两列。颜色与跨度由调用方通过 `accent` / `wide` 决定，
//! 磁贴本身不判断「第几个」。编号只是版式记号（对读屏隐藏），链接的名字由标题与说明组成；
//! 箭头是站内跳转，不是外链。
//!
//! 工具页的 C2 工作台入口复用同一块磁贴，只把编号换成「C2 / 工作台」这类类别标签
//! （`kicker`）；默认仍是首页的 `01 / QUICK`。

use leptos::prelude::*;

use crate::cn::cn;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

/// 一块行动磁贴。`index` 从 0 起，显示成 `01 / QUICK`。
#[component]
pub fn ModernActionTile(
  index: usize,
  #[prop(into)] title: Signal<String>,
  #[prop(into)] note: Signal<String>,
  #[prop(into)] href: Signal<String>,
  /// 左上角的类别标签；不传时按首页口径显示 `01 / QUICK`。
  #[prop(optional, into)]
  kicker: Option<Signal<String>>,
  #[prop(optional)] accent: bool,
  #[prop(optional)] wide: bool,
  /// 需要拦截跳转时传（首页的题库可用性守卫）。
  #[prop(optional, into)]
  on_click: Option<Callback<web_sys::MouseEvent>>,
) -> impl IntoView {
  let class = cn(&[
    "md-quick-cell",
    if accent { "md-quick-accent" } else { "" },
    if wide { "md-quick-wide" } else { "" },
  ]);

  view! {
    <a
      class=class
      href=move || href.get()
      on:click=move |e| {
        if let Some(cb) = on_click {
          cb.run(e);
        }
      }
    >
      <span class="md-label" aria-hidden="true">
        {move || match kicker {
          Some(kicker) => kicker.get(),
          None => format!("{:02} / {}", index + 1, t("home.quick-code")),
        }}
      </span>
      <span class="md-quick-title">{move || title.get()}</span>
      <span class="md-quick-note">{move || note.get()}</span>
      <span class="md-quick-go" aria-hidden="true">
        <ModernIcon kind=MIcon::ArrowRight />
      </span>
    </a>
  }
}
