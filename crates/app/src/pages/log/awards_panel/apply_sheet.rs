//! DXCC 申请记录表：每个实体一条代表通联，可导出 CSV 作核对清单。
//!
//! 这是**像素风**的折叠外壳：标题行是整宽的纯文本按钮。表格正文见
//! [`super::apply_body::DxccApplyBody`]，现代风的奖状面板直接在脚注行里画触发器。

use ham_web_core::award_apply::ApplyRow;
use leptos::prelude::*;

use crate::i18n::tp;
use crate::ui::{Button, Size, Variant};

use super::apply_body::DxccApplyBody;

#[component]
pub(crate) fn DxccApplySheet(
  /// 申请表的行（`LogStore::derived` 上的会话级缓存）。
  sheet: Memo<Vec<ApplyRow>>,
  /// 展开态由上层持有：这个组件挂在日志页的响应式闭包里，日志一变就会整体重建，
  /// 展开态若放在组件内部，用户每记一条通联都会被收起。
  open: RwSignal<bool>,
) -> impl IntoView {
  view! {
    <div class="border-t" data-slot="dxcc-apply">
      <Button
        variant=Variant::Text
        size=Size::Sm
        class="w-full justify-start px-4 py-3 text-sm"
        aria_expanded=Signal::derive(move || open.get())
        aria_controls="dxcc-apply-body"
        on_click=Callback::new(move |_| open.update(|v| *v = !*v))
      >
        {move || sheet.with_untracked(|rows| tp("log.apply-sheet", rows.len(), &[&rows.len().to_string()]))}
      </Button>
      <DxccApplyBody sheet=sheet open=open class="space-y-3 px-4 pb-4" />
    </div>
  }
}
