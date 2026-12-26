//! 一条原理注记的读图区：按 `PRACTICAL_NOTES` 的读图类型分派链路 / 小环 / 接收 / 阻抗条。

use ham_web_core::practical_antennas::PRACTICAL_NOTES;
use leptos::prelude::*;

use super::bars::PtBars;
use super::chain::PtChain;
use super::chips::PtChips;
use super::labels::NOTE_CHIPS;
use super::loop_figure::PtLoopFigure;
use super::receive_figure::PtReceiveFigure;

#[component]
pub(super) fn PtNoteKey(index: usize) -> impl IntoView {
  let Some(note) = PRACTICAL_NOTES.get(index) else {
    return ().into_any();
  };
  let chips = NOTE_CHIPS[index];
  match note.kind {
    "chain" => view! {
      <PtChain />
      <PtChips keys=chips />
    }
    .into_any(),
    "loop" => view! {
      <PtLoopFigure />
      <PtChips keys=chips />
    }
    .into_any(),
    "receive" => view! {
      <PtReceiveFigure />
      <PtChips keys=chips />
    }
    .into_any(),
    "bars" => view! {
      <PtBars />
      <PtChips keys=chips />
    }
    .into_any(),
    _ => ().into_any(),
  }
}
