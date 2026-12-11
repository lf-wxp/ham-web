//! 一个域块：整行可点的域头 + 等高的知识点热力格网。
//!
//! 域头回答「这个域占全部错题多少」，格子回答「哪个知识点最该练」；
//! 两者都是现有跳转（`/practice?topic=` / `/practice?sub=`），不嵌套按钮。

use ham_web_core::mistake_atlas::AtlasDomain;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tf_around, tp};
use crate::kit_modern::{MIcon, ModernHeatCell, ModernIcon};
use crate::ui::{BarMeter, BarSize, TextValue};

/// 一个域块。
#[component]
pub(super) fn AtlasDomainBlock(index: usize, data: AtlasDomain) -> impl IntoView {
  let section_id = format!("atlas-domain-{index}");
  let heading_id = section_id.clone();
  let idx = format!("{index:02}");
  let domain_name = data.name;
  let domain_count = data.mistakes;
  let domain_wrong = data.total_wrong;
  let share = data.share;
  view! {
    <section class="md-atlas-domain" aria-labelledby=section_id>
      <a class="md-atlas-domain-link" href=format!("/practice?topic={}", data.top)>
        <span class="md-atlas-domain-idx" aria-hidden="true">{idx}</span>
        <span class="sr-only">
          {move || tf("exam.atlas-domain-index", &[&index.to_string()])}
        </span>
        " "
        <h2 class="md-atlas-domain-name" id=heading_id>{move || t(domain_name)}</h2>
        " "
        <span class="md-atlas-domain-meta">
          {move || tp("common.questions", domain_count, &[&domain_count.to_string()])}
          <span aria-hidden="true">" · "</span>
          {move || {
            tp(
              "common.wrong-answers-in-total",
              domain_wrong,
              &[&domain_wrong.to_string()],
            )
          }}
        </span>
        " "
        <span class="md-atlas-share">
          <span class="md-atlas-share-label">
            {move || {
              let (before, after) = tf_around("exam.atlas-share");
              view! { {before}<b>{share}</b>{after} }
            }}
          </span>
          <BarMeter
            value=f64::from(share)
            color="var(--md-danger)"
            size=BarSize::Sm
            class="md-atlas-share-track"
          />
        </span>
        " "
        <span class="md-atlas-domain-action">
          {move || t("exam.train-this-domain")}
          <ModernIcon kind=MIcon::ArrowRight class=Signal::derive(|| "md-atlas-arrow".to_owned()) />
        </span>
      </a>
      <div class="md-atlas-grid">
        {data
          .cells
          .into_iter()
          .map(|cell| {
            // 名称与正确率都要在 `move ||` 里重算：知识词典异步到达、语言随时可切，
            // 在外层算好的字符串会停在挂载那一刻。
            let name = Signal::derive(move || kt_tracked(cell.name));
            let accuracy = Signal::derive(move || {
              cell
                .accuracy
                .map(|r| tf("common.accuracy", &[&r.to_string()]))
                .unwrap_or_else(|| t("exam.atlas-no-accuracy"))
            });
            let count_label = Signal::derive(move || {
              tp(
                "exam.atlas-mistake-count",
                cell.mistakes,
                &[&cell.mistakes.to_string()],
              )
            });
            let aria = Signal::derive(move || {
              tf("exam.atlas-cell-sr", &[&cell.level.to_string()])
            });
            view! {
              <ModernHeatCell
                href=format!("/practice?sub={}", cell.code)
                level=cell.level
                name=TextValue::from(name)
                title=TextValue::from(name)
                count=cell.mistakes.to_string()
                count_label=TextValue::from(count_label)
                code=format!("P {}", cell.code)
                meta=TextValue::from(accuracy)
                sr_prefix=TextValue::i18n("exam.atlas-topic-prefix")
                sr_suffix=TextValue::from(aria)
              />
            }
          })
          .collect_view()}
      </div>
    </section>
  }
}
