//! 数字信号处理基础（像素风）：保留旧版概念 / 三张表 / 链路 / 要点六块卡片。
//!
//! 现代风按设计板 `pg_dsp` 落成 S9「采样台」（`modern/`），两套视图共用
//! `ham_web_core::dsp_basics` 的静态常量。

use ham_web_core::dsp_basics::{
  DSP_CONCEPTS, DSP_FORMULAS, DSP_STEPS, DSP_TIPS, FILTER_TYPES, WINDOW_TABLE,
};
use leptos::prelude::*;

use crate::components::common::{
  BulletSection, ConceptsSection, KnowledgePage, StepsSection, TableSection,
};
use crate::i18n::t;

#[component]
pub(super) fn PixelDspBasicsPage() -> impl IntoView {
  view! {
    <KnowledgePage title=move || t("knowledge.dsp-fundamentals") subtitle=move || t("knowledge.sampling-quantization-fft-filtering")>
      <ConceptsSection title="核心概念" items=DSP_CONCEPTS />
      <TableSection
        title="采样与量化"
        headers=&["名称", "公式 / 取值", "说明"]
        rows=DSP_FORMULAS
        class="min-w-[720px]"
      />
      <TableSection
        title="常用窗函数"
        headers=&["窗", "主瓣宽", "旁瓣 / 适用"]
        rows=WINDOW_TABLE
        class="min-w-[720px]"
      />
      <TableSection
        title="滤波器类型"
        headers=&["类型", "特点", "说明"]
        rows=FILTER_TYPES
        class="min-w-[720px]"
      />
      <StepsSection title="典型 SDR 接收链" items=DSP_STEPS />
      <BulletSection title="要点" items=DSP_TIPS />
    </KnowledgePage>
  }
}
