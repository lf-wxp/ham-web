//! 考试速查（现代风）：按设计板 `docs/design/modern/s9/src/pages/reference.js` 落地。
//!
//! 版式：页头 → 分组胶囊 → 七块面板的瀑布流 → 底部通栏的「依据与核对」。
//! 分组胶囊是一次就地筛选：选一个主题只留对应面板，不选＝全部
//! （「依据与核对」只在全部里出现，它不在胶囊里）。
//!
//! **为什么是瀑布流而不是三组 7fr/5fr 双栏**：每组的左右两块高度差很大（分区 ≈700 /
//! RST ≈700、电平 ≈950 / 发射类别 ≈1150、短句 ≈400 / 前缀 ≈330），`align-items: start`
//! 会让短的那一栏底部空出 200–400px。瀑布流按列高自动流动，列底不留空。
//!
//! **这里不用 `Deferred`**：瀑布流的列高由整组面板决定，逐块延迟挂载会先按占位高度算一遍
//! 列高、真内容到达后再重排（整页跳一下），占位反倒成了「假高度」。本页数据全是
//! `crates/core` 的编译期常量，九张表是静态 DOM，没有要让出首帧的重活；地图自带加载态。

use leptos::prelude::*;

use super::areas_panel::AreasPanel;
use super::emission_panel::EmissionPanel;
use super::levels_panel::LevelsPanel;
use super::licence_panel::LicencePanel;
use super::phrases_panel::PhrasesPanel;
use super::prefixes_panel::PrefixesPanel;
use super::rst_panel::RstPanel;
use super::sources_panel::SourcesPanel;
use super::tab::RefTab;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, Chip, ChipGroup};

/// 考试速查页（现代风）。
#[component]
pub(super) fn ModernReferencePage() -> impl IntoView {
  // `None` = 全部；胶囊的空串值回落到它。
  let tab = RwSignal::new(None::<RefTab>);
  // 地图与矩阵共用同一个选区：`None` 表示「不分分区，全部同色」。
  let selected = RwSignal::new(None::<String>);
  // 点已选中的分区（或「全部」传空串）→ 取消选择。
  let toggle_area = Callback::new(move |area: String| {
    selected.update(|cur| {
      *cur = if area.is_empty() || cur.as_deref() == Some(area.as_str()) {
        None
      } else {
        Some(area.clone())
      };
    });
  });
  // 每块面板各一个 `Memo<bool>`：闭包直接读 `tab` 的话，切换任何胶囊都会让七个闭包全部重跑，
  // 「仍应显示」的面板也被整块重建（地图要重新挂载、重新走一遍加载态）。`Memo` 只在布尔值
  // 真变了才通知，没变的面板节点原样保留。
  let shows = move |kind: RefTab| Memo::new(move |_| tab.with(|cur| cur.is_none_or(|c| c == kind)));
  let show_licence = shows(RefTab::Licence);
  let show_areas = shows(RefTab::Areas);
  let show_rst = shows(RefTab::Rst);
  let show_phrases = shows(RefTab::Phrases);
  let show_prefixes = shows(RefTab::Prefixes);
  let show_levels = shows(RefTab::Levels);
  let show_emission = shows(RefTab::Emission);
  let show_sources = Memo::new(move |_| tab.with(Option::is_none));

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          title=Signal::derive(move || t("shell.exam-reference-title"))
          subtitle=Signal::derive(move || t("exam.reference-lede"))
          badge=ViewFn::from(|| {
            view! { <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge> }
          })
        />

        <div class="flex flex-col gap-3.5">
          <ChipGroup
            value=Signal::derive(move || {
              tab.get().map(RefTab::param).unwrap_or_default().to_owned()
            })
            on_change=Callback::new(move |v: String| tab.set(RefTab::from_param(&v)))
            aria_label=Signal::derive(move || t("exam.reference-tabs"))
          >
            <Chip value=String::new()>{move || t("exam.all")}</Chip>
            {RefTab::ALL
              .iter()
              .map(|kind| {
                let kind = *kind;
                view! { <Chip value=kind.param()>{move || t(kind.label())}</Chip> }
              })
              .collect_view()}
          </ChipGroup>

          // 面板顺序决定瀑布流的落脚：CSS 多列只能「顺序切分」，不能把后面的块回填到短列
          // （那是 JS 瀑布流）。两组内部顺序不变，只把「通联短句 / 前缀」提到「电平 / 发射
          // 类别」之前 —— 组的先后互换后，两列底部差 900px 下约 80、1200px 下约 20。
          <div class="md-masonry" data-single=move || tab.get().is_some().to_string()>
            {move || show_licence.get().then(|| view! { <LicencePanel /> })}
            {move || {
              show_areas
                .get()
                .then(|| view! { <AreasPanel selected=selected on_select=toggle_area /> })
            }}
            {move || show_rst.get().then(|| view! { <RstPanel /> })}
            {move || show_phrases.get().then(|| view! { <PhrasesPanel /> })}
            {move || show_prefixes.get().then(|| view! { <PrefixesPanel /> })}
            {move || show_levels.get().then(|| view! { <LevelsPanel /> })}
            {move || show_emission.get().then(|| view! { <EmissionPanel /> })}
          </div>

          // 「依据与核对」不进分栏，做页面底部的通栏：它是附录性质的来源清单，
          // 通栏的宽表比挤进半栏更好读；两列的末尾也因此在 7 块里就能对齐。
          {move || show_sources.get().then(|| view! { <SourcesPanel /> })}
        </div>
      </div>
    </div>
  }
}
