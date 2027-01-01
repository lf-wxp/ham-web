//! 现代风 EmComm 页面根：页头（值班台卡）→ 01 组织与概念 →（首帧后）02 现场节点与报文
//! →（首帧后）03 应急频率 →（首帧后）04 值班五律。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::field_panel::EmcommFieldPanel;
use super::freq_panel::EmcommFreqPanel;
use super::head::EmcommHead;
use super::orgs_panel::EmcommOrgsPanel;
use super::rules_panel::EmcommRulesPanel;
use crate::components::common::Deferred;

/// 02 现场节点与报文占位高度（rem）：低于三语 × 多档实测下限（桌面中文 531px）。
const FIELD_PLACEHOLDER: &str = "31.5rem";
/// 03 应急频率占位高度（rem）：低于三语 × 多档实测下限（474px）。
const FREQ_PLACEHOLDER: &str = "28rem";
/// 04 值班五律占位高度（rem）：低于三语 × 多档实测下限（464px）。
const RULES_PLACEHOLDER: &str = "27.5rem";

#[component]
pub(crate) fn ModernEmcommPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ew-page">
        <EmcommHead />
        <EmcommOrgsPanel />
        <Deferred min_height=FIELD_PLACEHOLDER>
          <EmcommFieldPanel />
        </Deferred>
        <Deferred min_height=FREQ_PLACEHOLDER>
          <EmcommFreqPanel />
        </Deferred>
        <Deferred min_height=RULES_PLACEHOLDER>
          <EmcommRulesPanel />
        </Deferred>
      </div>
    </div>
  }
}
