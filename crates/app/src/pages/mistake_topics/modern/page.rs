//! 易错知识点（现代风）：按设计板 `pg_mistake_topics` 落成归因图谱。
//!
//! 页头 → 总览读数 → 热度图例 → 域图谱（域头 + 知识点热力格网）；
//! 无归因错题时整块换成空态面板（不画 0 读数、不画空图谱）。

use ham_web_core::mistake_atlas::MistakeAtlas;
use leptos::prelude::*;

use crate::components::common::{Deferred, EmptyState};
use crate::i18n::{t, tf_around};
use crate::kit_modern::{MIcon, ModernHeatLegend, ModernPanel};
use crate::ui::TextValue;

use super::domain::AtlasDomainBlock;
use super::head::AtlasHead;
use super::summary::AtlasSummary;

/// 现代风易错知识点页。
#[component]
pub fn ModernMistakeTopics(atlas: MistakeAtlas) -> impl IntoView {
  // 知识点名来自 crates/core 的中文常量：挂知识词典拉取，英文 / 西语界面不会停在中文。
  crate::data::use_knowledge_i18n();
  // 页面没有「筛选 / 详情 / 写操作」：总览是聚合的求和与最大值，域块就是详情。
  if atlas.domains.is_empty() {
    return view! {
      <div class="md-root">
        <div class="md-page">
          <AtlasHead />
          <div class="md-atlas">
            <EmptyState
              kicker=TextValue::i18n("exam.atlas-empty-tag")
              modern_icon=MIcon::Bookmark
              title=Signal::derive(move || t("learning.no-mistakes-yet"))
              description=Signal::derive(move || t("learning.after-answering-in-practice"))
              // 口径注不是 CTA：空态本身不可点，出口仍是页头的「全部错题」。
              actions=ViewFn::from(move || {
                view! { <p class="md-atlas-empty-note">{move || t("exam.atlas-empty-note")}</p> }
              })
            />
          </div>
        </div>
      </div>
    }
    .into_any();
  }

  let global_max = atlas.global_max;
  let hottest = atlas.hottest;
  let total_mistakes = atlas.total_mistakes;
  let total_wrong = atlas.total_wrong;
  let domain_count = atlas.domain_count;
  let topic_count = atlas.topic_count;
  // 只有第一个域（错题最多）一定在首屏：其余域每块一个格网，推到首帧之后再挂，
  // 点进页面时先出总览与最热的域。域块是图谱面板里的最后一块，占位不传 `min_height`。
  let mut domains = atlas.domains.into_iter();
  let first = domains.next();
  let rest: Vec<_> = domains.collect();
  view! {
    <div class="md-root">
      <div class="md-page">
        <AtlasHead />
        <div class="md-atlas">
          <ModernPanel
            title=TextValue::i18n("exam.atlas-panel")
            meta=TextValue::i18n("exam.atlas-order")
            flush=true
          >
            <AtlasSummary
              total_mistakes=total_mistakes
              total_wrong=total_wrong
              domain_count=domain_count
              topic_count=topic_count
              hottest=hottest
            />
            <ModernHeatLegend
              label=TextValue::i18n("exam.atlas-heat")
              // 「少 / 多」是热力图例的刻度两端，复用学习模块已有的词条：
              // 再新增一条同义中文会让反向索引命中两个 key（`i18n::catalog` 单测守着）。
              low=TextValue::i18n("learning.less")
              high=TextValue::i18n("learning.more")
              // 分母写在图例里；`tf_around` 在闭包里拆出数字，切语言后「（4 题）」跟着重算，
              // 数字单独等宽加重（设计板 `<b class="s9-mono">`）。
              rule=ViewFn::from(move || {
                let (before, after) = tf_around("exam.atlas-heat-rule");
                view! { {before}<b>{global_max}</b>{after} }
              })
              note=TextValue::i18n("exam.atlas-interaction-note")
            />
            <div class="md-atlas-domains">
              {first.map(|domain| view! { <AtlasDomainBlock index=1 data=domain /> })}
              {(!rest.is_empty())
                .then(|| {
                  view! {
                    <Deferred>
                      // `Deferred` 的 children 是 `ChildrenFn`：闭包要能重复调用，
                      // 域块只能克隆一份进去（每次重挂都从同一份数据重建）。
                      {rest
                        .clone()
                        .into_iter()
                        .enumerate()
                        .map(|(i, domain)| {
                          view! { <AtlasDomainBlock index=i + 2 data=domain /> }
                        })
                        .collect_view()}
                    </Deferred>
                  }
                })}
            </div>
          </ModernPanel>
        </div>
      </div>
    </div>
  }
  .into_any()
}
