//! 任务检查行（`md-task-row`）：完成方框 + 标题 / 说明 + 右侧跳转按钮。
//!
//! 通用组件：任何「一条待办：可勾选完成态、带一句详情、右侧一个入口链接」的清单都用它
//! （备考日历的今日任务、后续首页 / 进度页的现代风计划任务等）。完成态除颜色外还有
//! 打勾、删除线与读屏的「已完成」文字，颜色只是辅助。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{ButtonLink, Size, TextValue, Variant};

use super::{MIcon, ModernIcon};

/// 一条任务：`done` 为真时打勾、标题删除线、隐藏动作按钮。
#[component]
pub fn ModernTaskRow(
  done: bool,
  #[prop(into)] title: TextValue,
  #[prop(into)] detail: TextValue,
  #[prop(into)] href: TextValue,
  #[prop(into)] action: TextValue,
) -> impl IntoView {
  view! {
    <li class="md-task-row" data-done=done.then_some("1")>
      <span class="md-task-check" aria-hidden="true">
        {done
          .then(|| view! { <ModernIcon kind=MIcon::Check class="md-task-check-ico" /> })}
      </span>
      <span class="md-task-main">
        <span class="md-task-title">
          {move || title.get()}
          {done
            .then(|| {
              view! { <span class="sr-only">{move || t("common.done")}</span> }
            })}
        </span>
        <span class="md-task-detail">{move || detail.get()}</span>
      </span>
      {(!done)
        .then(|| {
          view! {
            <ButtonLink href=href variant=Variant::Outline size=Size::Sm>
              {move || action.get()}
            </ButtonLink>
          }
        })}
    </li>
  }
}
