//! 在线收听的一行：序号 + 名称与原文说明 + 站点 / 覆盖 / 方式三列字段。
//!
//! 三列字段来自 `SDR_WEB_META[index]`（只重排原文用词，缺项保持空串 → 渲染 —）；
//! 序号 `aria-hidden`，名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::sdr::{SDR_WEB_META, WEB_SDR};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::web_field::WebField;
use crate::data::kt_tracked;

#[component]
pub(super) fn WebRow(index: usize) -> impl IntoView {
  let (name, desc) = WEB_SDR[index];
  let meta = &SDR_WEB_META[index];
  let no = format_ordinal(index);
  let label_id = format!("md-sdr-web-{}", index + 1);

  view! {
    <article
      class="md-sdr-web-row"
      data-web=(index + 1).to_string()
      aria-labelledby=label_id.clone()
    >
      <span class="md-sdr-web-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-sdr-web-id">
        <h3 class="md-sdr-web-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h3>
        <p class="md-sdr-web-text">{move || kt_tracked(desc)}</p>
      </div>
      <div class="md-sdr-web-fields">
        <WebField label_key="knowledge.sdr-web-org" value=meta.org />
        <WebField label_key="knowledge.sdr-web-coverage" value=meta.coverage />
        <WebField label_key="common.method" value=meta.access />
      </div>
    </article>
  }
}
