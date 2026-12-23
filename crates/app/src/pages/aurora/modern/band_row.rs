//! 02 波段台的一行：编码 / 波段名 / 频率 / 说明 / 角色旗标。
//!
//! 波段、频率与说明取自 `AURORA_BANDS[index]`（逐字）；编码、角色与语义色取自
//! `AU_BAND_META[index]`。角色只摘说明里的词，不构成推荐排序。

use ham_web_core::aurora::{AU_BAND_META, AURORA_BANDS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn AuBandRow(index: usize) -> impl IntoView {
  let (band, freq, note) = AURORA_BANDS[index];
  let meta = AU_BAND_META[index];

  view! {
    <li class="md-au-band" data-tone=meta.tone.as_str()>
      <div class="md-au-band-id">
        <span class="md-au-band-no md-mono">{meta.no}</span>
        <span class="md-au-band-name md-mono">{band}</span>
        <span class="md-au-band-freq md-mono">{translated(freq)}</span>
      </div>
      <p>{translated(note)}</p>
      <span class="md-au-band-role">{translated(meta.role)}</span>
    </li>
  }
}
