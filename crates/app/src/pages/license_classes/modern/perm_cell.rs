//! 权限矩阵的一个单元格：类别码 + 圆点（勾 / 减）+ 读屏文案。
//! 允许 / 不可用同时有形状（实心圆 + check / 虚线圆 + minus）、颜色与文字三条通道。

use leptos::prelude::*;

use super::perm_aria_label;
use crate::i18n::tf;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn PermCell(code: &'static str, allowed: bool) -> impl IntoView {
  let on = if allowed { "1" } else { "0" };
  let icon = if allowed { MIcon::Check } else { MIcon::Minus };
  let aria = move || {
    let class_name = tf("learning.class", &[code]);
    perm_aria_label(&class_name, allowed)
  };

  view! {
    <div class="md-lc-perm" role="cell" data-class=code data-on=on>
      <span class="md-lc-perm-label md-mono" aria-hidden="true">{code}</span>
      <span class="md-lc-dot" aria-hidden="true">
        <ModernIcon kind=icon class="md-lc-dot-ico" />
      </span>
      <span class="sr-only">{aria}</span>
    </div>
  }
}
