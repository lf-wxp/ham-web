//! 现代风 EME 页：页头（地月地链路仪）→ 01 计划器 → 02 仰角剖面与时刻表 →
//! 03 可用窗口 → 04 概念 → 05 设备要求 → 06 操作要点。
//!
//! 页头与 01 计划器在首屏即可用（含输入与此刻读数），同步挂载；02–06 在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位高度取三语实测下限（见
//! `docs/engineering/performance.md` §2）。计划器的输入信号与计算结果在页级创建，
//! 供 01–03 共享。

use leptos::prelude::*;

use super::super::PlannerState;
use super::concepts_panel::ConceptsPanel;
use super::head::EmeHead;
use super::horizon_panel::HorizonPanel;
use super::ops_panel::OpsPanel;
use super::planner_panel::PlannerPanel;
use super::requirements_panel::RequirementsPanel;
use super::windows_panel::WindowsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernEmePage() -> impl IntoView {
  let state = PlannerState::new();
  // 短表不能沿用十行样本的占位；无台站时两个面板都只剩一行提示。
  let horizon_height = Signal::derive(move || {
    match state.plan.read().as_ref().map_or(0, |p| p.rows.len()) {
      0 => "5rem",
      1..=9 => "16rem",
      _ => "42rem",
    }
    .to_owned()
  });
  let windows_height = Signal::derive(move || {
    match state.plan.read().as_ref() {
      None => "5rem",
      Some(p) if p.mine.is_empty() => "10rem",
      Some(_) => "14rem",
    }
    .to_owned()
  });

  view! {
    <div class="md-root">
      <div class="md-page md-eme-page">
        <EmeHead />
        <PlannerPanel state=state />
        <Deferred min_height=horizon_height>
          <HorizonPanel state=state />
        </Deferred>
        <Deferred min_height=windows_height>
          <WindowsPanel state=state />
        </Deferred>
        <Deferred min_height="30rem">
          <ConceptsPanel />
        </Deferred>
        <Deferred min_height="18rem">
          <RequirementsPanel />
        </Deferred>
        <Deferred min_height="11rem">
          <OpsPanel />
        </Deferred>
      </div>
    </div>
  }
}
