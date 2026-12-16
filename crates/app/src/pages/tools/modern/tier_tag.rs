//! 档位徽标（A 橙 / B 蓝 / C1 金 / C2 绿；字母与颜色双通道）。

use leptos::prelude::*;

use super::super::tools_page::ToolTier;
use crate::i18n::t;

#[component]
pub(super) fn TierTag(
  tier: ToolTier,
  /// 是否在档位码后带短标签（工位头用 `A · 单值 / 双值`；目录与全图只显示档位码）。
  #[prop(optional)]
  detail: bool,
) -> impl IntoView {
  view! {
    <span class="md-tools-tier" data-tier=tier.code()>
      <b class="md-tools-tier-code">{tier.code()}</b>
      {detail
        .then(|| {
          view! {
            <span class="md-tools-tier-text">
              {move || format!(" · {}", t(tier.short_label_key()))}
            </span>
          }
        })}
    </span>
  }
}
