//! 分享周报：说明卡片包含什么，再给下载 / 复制 / 系统分享三个次要按钮。
//!
//! 卡片画面仍由现有 canvas 生成（白底、蓝色顶条、4 项读数 + 薄弱分类），
//! 本面板只改触发入口与说明；本地生成、不上传数据。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::{Button, Size, TextValue, Variant};

use super::WeeklyShare;

/// 分享周报面板。
#[component]
pub(super) fn WeeklySharePanel(actions: WeeklyShare) -> impl IntoView {
  view! {
    <ModernPanel
      title=TextValue::i18n("learning.weekly-share-title")
      meta=TextValue::i18n("learning.weekly-share-meta")
    >
      <div class="md-weekly-share">
        <p class="md-weekly-share-note">{move || t("learning.weekly-card-contents")}</p>
        <div class="md-weekly-share-actions">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| actions.download.run(()))
          >
            {move || t("learning.download-card")}
          </Button>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| actions.copy.run(()))
          >
            {move || t("learning.copy-image")}
          </Button>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| actions.system.run(()))
          >
            {move || t("learning.system-share")}
          </Button>
        </div>
        <p class="md-weekly-share-note">{move || t("learning.weekly-share-note")}</p>
      </div>
    </ModernPanel>
  }
}
