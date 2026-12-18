//! 一张体系档案：码位 + 国家 · 体系名 + 机构 + 收录徽标 + 官方来源链接 + 收录说明。
//! 站内来源（中国 → `/radio-law`）普通跳转；外链新窗打开并带外链图标。

use ham_web_core::exam_comparison::System;
use leptos::prelude::*;

use super::SystemMeta;
use super::state_badge::StateBadge;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn Dossier(system: &'static System, meta: &'static SystemMeta) -> impl IntoView {
  let code = meta.code;
  let state = if meta.home { "home" } else { "reference" };
  let href = system.source.1;
  let link = if href.starts_with('/') {
    view! {
      <a href=href class="md-link md-ec-link">
        {move || kt_tracked(system.source.0)}
      </a>
    }
    .into_any()
  } else {
    view! {
      <a href=href target="_blank" rel="noopener noreferrer" class="md-link md-ec-link">
        {move || kt_tracked(system.source.0)}
        <ModernIcon kind=MIcon::ExternalLink class="md-ec-link-ico" />
      </a>
    }
    .into_any()
  };

  view! {
    <article class="md-ec-dossier" data-code=code data-state=state>
      <div class="md-ec-dossier-head">
        <span class="md-ec-dossier-code md-mono">{code}</span>
        <div>
          <h3>
            {move || format!("{} · {}", kt_tracked(system.country), kt_tracked(system.title))}
          </h3>
          <p class="md-ec-authority">{move || kt_tracked(system.authority)}</p>
        </div>
        <StateBadge home=meta.home />
      </div>
      <div class="md-ec-dossier-source">
        <span class="md-label">{move || t("knowledge.official-source")}</span>
        {link}
      </div>
      <p class="md-ec-coverage">
        <span class="md-label">
          {move || t("knowledge.exam-comparison-coverage-label")}
        </span>
        {move || kt_tracked(system.coverage)}
      </p>
    </article>
  }
}
