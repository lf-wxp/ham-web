//! 电子 QSL（`/eqsl`）：确认渠道、LoTW 上传闭环与 Station Location 读数。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_eqsl` 落成 S9「确认链路台」
//! （CONFIRMATION DESK，`modern/`：页头四枚计数标签 → 四格读数 → 01 服务分诊 →
//! 02 六拍链路 → 03 Station 填单 → 04 边界账本）；像素风保留旧版
//! 「服务表 + 流程 + Station Location 表 + 两张要点卡」（`pixel/`）。
//! 两套共用 `ham_web_core::eqsl::{EQSL_SERVICES, LOTW_UPLOAD_STEPS, LOTW_UPLOAD_NOTES,
//! EQSL_NOTES, lotw_station_fields}` 与呈现元数据；现代风自带页头（不经
//! `KnowledgePage`），知识库词典在现代分支挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use ham_web_core::eqsl::LotwStationFields;
use leptos::prelude::*;
use wasm_bindgen::JsValue;
use wasm_bindgen_futures::JsFuture;

use crate::data::kt_tracked;
use crate::i18n::t;
use crate::util::set_title;

/// TQSL Station Location 五项的复制文本（呼号 → DXCC 实体 → CQ → ITU → 网格）。
///
/// 顺序照 TQSL 对话框，现代风与像素风共用这一份格式，免得两套皮肤各写一遍后悄悄漂移；
/// `grid_key` 允许两套皮肤沿用各自的「网格」词条（现代风对齐设计板的「网格」，像素风保留旧标签）。
/// 实体名走 `kt_tracked`，切语言后复制出的文本与界面一致。
pub(super) fn station_copy_text(fields: &LotwStationFields, grid_key: &str) -> String {
  let entity = match (fields.dxcc_name, fields.dxcc) {
    (Some(name), Some(code)) => format!("{} ({code})", kt_tracked(name)),
    _ => String::new(),
  };
  format!(
    "{}: {}\n{}: {}\n{}: {}\n{}: {}\n{}: {}\n",
    t("log.station-callsign"),
    fields.callsign,
    t("log.dxcc-entities"),
    entity,
    t("contest.cq-zone"),
    fields.cq_zone.map(|z| z.to_string()).unwrap_or_default(),
    t("log.tqsl-itu-zone"),
    fields.itu_zone.map(|z| z.to_string()).unwrap_or_default(),
    t(grid_key),
    fields.gridsquare,
  )
}

/// 写入剪贴板并把失败原因交给调用方。
///
/// `util::copy_text` 失败时静默吞掉，页面却会接着弹「已复制」并切成完成态；本页的复制按钮
/// 有完成态，只有真的写成功才能切，失败走 `learning.copy-failed` Toast。
pub(super) async fn copy_to_clipboard(text: &str) -> Result<(), JsValue> {
  let promise = crate::util::window()
    .navigator()
    .clipboard()
    .write_text(text);
  JsFuture::from(promise).await.map(|_| ())
}

/// 电子 QSL 页。
#[component]
pub fn EqslPage() -> impl IntoView {
  set_title("shell.eqsl");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernEqslPage /> }.into_any();
  }
  view! { <pixel::PixelEqslPage /> }.into_any()
}
