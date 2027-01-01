//! 测向链路的输出轴：虚线 + 绿色状态点 +「交汇点」+ 两枚条件标签。
//!
//! 它不是第 5 条概念，只把 01 的信号链接到 03 的交汇定位；两枚标签只是扫读提示。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::Badge;

#[component]
pub(super) fn ChainOut() -> impl IntoView {
  view! {
    <div class="md-ardf-out">
      <span class="md-ardf-out-line" aria-hidden="true"></span>
      <span class="md-ardf-out-dot" aria-hidden="true"></span>
      <b>{move || t("knowledge.ardf-out-fix")}</b>
      <span class="md-ardf-out-note">
        <Badge>{move || t("knowledge.ardf-out-rule")}</Badge>
        <Badge>{move || t("knowledge.ardf-out-go")}</Badge>
      </span>
    </div>
  }
}
