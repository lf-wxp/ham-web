//! 页头六格响应矩阵的一格：序号 / 迷你曲线 / 短名 / 英文缩写。
//!
//! 矩阵不是控件：没有 hover、键盘焦点或选中态；序号与曲线是装饰（`aria-hidden`），
//! 语义由短名与缩写两行可见文本承担。

use leptos::prelude::*;

use super::curve::FltCurve;
use super::labels::short_key;
use crate::i18n::t;

#[component]
pub(super) fn FltMatrixCell(
  no: String,
  kind: &'static str,
  tone: &'static str,
  short_en: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-flt-mx" data-tone=tone role="listitem">
      <span class="md-flt-mx-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-flt-mx-fig">
        <FltCurve kind=kind mini=true />
      </div>
      <b>{move || t(short_key(kind))}</b>
      <span class="md-flt-mx-en md-mono">{short_en}</span>
    </div>
  }
}
