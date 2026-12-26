//! 像素风天线架设页：保留旧版页头 + 支撑方式表格 + 架设要点列表。

use ham_web_core::antenna_installation::{INSTALL_TIPS, SUPPORT_TYPES};
use leptos::prelude::*;

use crate::components::common::{BulletSection, KnowledgePage, TableSection};
use crate::i18n::t;

/// 像素风天线架设页。
#[component]
pub fn PixelAntennaInstallationPage() -> impl IntoView {
  view! {
    <KnowledgePage
      title=move || t("shell.antenna-installation")
      subtitle=move || t("knowledge.height-guys-masts-towers")
    >
      <TableSection
        title="支撑方式"
        headers=&["方式", "规模", "用途"]
        rows=SUPPORT_TYPES
        class="min-w-[560px]"
      />
      <BulletSection title="架设要点" items=INSTALL_TIPS />
    </KnowledgePage>
  }
}
