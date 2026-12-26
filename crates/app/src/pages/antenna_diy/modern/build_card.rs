//! 一张工单：B1–B4 工单号 + 名称 / λ 标签 / 一词标签 → 材料 / 尺寸估算 / 说明 →
//! 求解器模型（模板 id + 求解器侧名称）与「在求解器中打开」链接。
//!
//! 名称 / 材料 / 尺寸 / 说明逐字取自 `DIY_ANTENNAS`（经 `kt_tracked` 挂词典），
//! 模板名与求解器侧一致；链接点击时写一次模板 id 再跳 `/nec`（现行交接行为）。

use ham_web_core::antenna_diy::{DIY_ANTENNAS, DIY_BUILDS};
use leptos::prelude::*;

use super::labels::model_name_text;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::util::stash_nec_template;

#[component]
pub(super) fn AdBuildCard(index: usize) -> impl IntoView {
  let (name, material, size, desc, template) = DIY_ANTENNAS[index];
  let meta = &DIY_BUILDS[index];
  let name_id = format!("md-ad-{}-name", meta.key);
  let labelled_by = name_id.clone();

  view! {
    <article
      class="md-ad-card"
      id=format!("md-ad-{}", meta.key)
      data-tone=meta.tone
      data-build=meta.no
      aria-labelledby=labelled_by
    >
      <header class="md-ad-card-head">
        <span class="md-ad-no md-mono">{meta.no}</span>
        <div class="md-ad-card-id">
          <div class="md-ad-name-row">
            <h3 class="md-ad-name" id=name_id>{move || kt_tracked(name)}</h3>
            <span class="md-ad-lambda md-mono">{meta.lambda}</span>
          </div>
          <span class="md-ad-tag">{move || kt_tracked(meta.tag)}</span>
        </div>
      </header>
      <dl class="md-ad-fields">
        <div class="md-ad-field">
          <dt>{move || t("knowledge.materials")}</dt>
          <dd>{move || kt_tracked(material)}</dd>
        </div>
        <div class="md-ad-field md-ad-field--size">
          <dt>{move || t("knowledge.dimension-estimates")}</dt>
          <dd class="md-mono">{move || kt_tracked(size)}</dd>
        </div>
        <div class="md-ad-field">
          <dt>{move || t("radio.notes")}</dt>
          <dd>{move || kt_tracked(desc)}</dd>
        </div>
      </dl>
      <footer class="md-ad-card-foot">
        <span class="md-ad-model">
          <span class="md-ad-model-tag">
            {move || t("tools.nec-model-column")}
            " · "
            <span class="md-mono">{template}</span>
          </span>
          <b class="md-ad-card-model-name">{move || model_name_text(template)}</b>
        </span>
        <a
          class="md-ad-open"
          href="/nec"
          aria-label=move || tf("knowledge.ad-open-aria", &[&model_name_text(template)])
          on:click=move |_| stash_nec_template(template)
        >
          {move || t("tools.nec-open-in-solver")}
          " "
          <span aria-hidden="true">"→"</span>
        </a>
      </footer>
    </article>
  }
}
