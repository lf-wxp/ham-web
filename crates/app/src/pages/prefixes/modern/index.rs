//! 大洲索引：6 项锚点 + 右侧「分区测验」入口；桌面吸顶、窄屏横滑。
//!
//! 索引只跳锚点，不筛选、不改集合、不写 URL；跳转反馈（焦点 / 2s 高亮）由页面壳处理。

use ham_web_core::prefixes::PREFIX_GROUPS;
use leptos::prelude::*;

use super::{DRILL_ID, PrefixJump, jump_label, region_id, region_no};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn PrefixIndex(on_jump: Callback<PrefixJump>) -> impl IntoView {
  view! {
    <StickyPanel class="md-pfx-index">
      <span class="md-pfx-index-label md-mono">
        {move || t("exam.prefixes-index-label")}
      </span>
      <nav class="md-pfx-index-list" aria-label=move || t("exam.prefixes-index-nav")>
        {PREFIX_GROUPS
          .iter()
          .enumerate()
          .map(|(index, group)| {
            let id = region_id(index);
            let href = format!("#{id}");
            let no = region_no(index);
            let region = group.region;
            let count = group.prefixes.len();
            view! {
              <a
                class="md-pfx-index-row"
                href=href
                aria-controls=id
                aria-label=move || jump_label(region, count)
                on:click=move |ev| {
                  if !is_plain_click(&ev) {
                    return;
                  }
                  ev.prevent_default();
                  on_jump.run(PrefixJump::Region(index));
                }
              >
                <span class="md-pfx-index-num md-mono" aria-hidden="true">{no}</span>
                <span class="md-pfx-index-name">{move || kt_tracked(region)}</span>
                <span class="md-pfx-index-count md-mono" aria-hidden="true">{count}</span>
              </a>
            }
          })
          .collect_view()}
      </nav>
      <a
        class="md-pfx-index-jump"
        href=format!("#{DRILL_ID}")
        on:click=move |ev| {
          if !is_plain_click(&ev) {
            return;
          }
          ev.prevent_default();
          on_jump.run(PrefixJump::Drill);
        }
      >
        {move || t("radio.zone-quiz")}
        <ModernIcon kind=MIcon::ChevronDown />
      </a>
    </StickyPanel>
  }
}
