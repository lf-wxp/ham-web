//! 02 编号查询面板：导语 / 输入提示 / 查询台 / 结果区 / 数据来源 / 字段表 / 脚注。
//!
//! 查询台保持旧页的全部行为：SOTA / POTA 双模式、trim 后至少 3 字符、自动转大写、
//! 请求公开接口、对照本地日志统计激活次数；一次只显示一张结果卡，失败与命中互斥属
//! 同一条结果区。字段表说明两种接口返回的 7 / 6 个字段与页面显示位置。

use leptos::prelude::*;

use super::labels::{lookup_foot_text, lookup_meta_text};
use super::lookup_console::PortableLookupConsole;
use super::lookup_fields::PortableLookupFields;
use super::lookup_result::PortableLookupResult;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::pages::portable::lookup::PortableLookupState;
use crate::ui::TextValue;

#[component]
pub(super) fn PortableLookupPanel() -> impl IntoView {
  let state = PortableLookupState::new();

  view! {
    <ModernPanel
      class="md-por-lookup-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-por-lookup-title"
      aria_labelledby="md-por-lookup-title"
      id="md-por-lookup"
      title=TextValue::i18n("knowledge.por-lookup-title")
      meta=TextValue::from(Signal::derive(lookup_meta_text))
    >
      <p class="md-por-intro-p">{move || t("knowledge.por-lookup-intro")}</p>
      <p class="md-por-console-brief">{move || t("radio.enter-a-sota-summit")}</p>
      <PortableLookupConsole state=state />
      <PortableLookupResult state=state />
      <p class="md-por-source">{move || t("radio.data-from-sota-pota")}</p>
      <PortableLookupFields />
      <ModernPanelFoot>{move || lookup_foot_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
