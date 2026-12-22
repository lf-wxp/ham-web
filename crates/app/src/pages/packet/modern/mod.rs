//! Packet Radio（现代风）：按设计板 `pg_packet` 落成 S9「分组装配台」（PACKET BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `9 概念 · 3 应用 · 4 要点` /
//! 副标题 / 范围说明 + 330px 帧预览）→ 协议栈（Packet / AX.25 两卡 + AX.25 帧 7 格帧带）→
//! 台站链（KISS / TNC / Digipeater 三卡 + 接口箭头）→ 速率台（07 导语 + 300 / 1200 / 9600
//! 三档 + Bell 202 / G3RUH 两张调制卡）→ 应用载荷（APRS / Packet BBS / Winlink 三卡）→
//! 操作纪律（硬件 / 接入 / 传播 / 频率四行）。
//!
//! 数据口径：9 条概念、3 条应用、4 条要点全部来自 `ham_web_core::packet`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。协议栈分组、帧字段带、台站链、
//! 速率档位、AFSK / 直接 FSK 示意、应用形态与操作域只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板
//! 与页头签名徽标不进产品页。

mod bell_scope;
mod bit_frame;
mod discipline_panel;
mod frame_band;
mod frame_card;
mod frame_preview;
mod g3ruh_scope;
mod head;
mod modem_card;
mod page;
mod payload_card;
mod payload_glyph;
mod payloads_panel;
mod proto_card;
mod proto_glyph;
mod protocol_panel;
mod rate_ladder;
mod rate_lead;
mod rate_panel;
mod station_card;
mod station_panel;
mod tip_row;

use ham_web_core::packet::{
  PACKET_APPS, PACKET_FRAME, PACKET_MODEMS, PACKET_PROTOCOL, PACKET_STATIONS, PACKET_TIP_META,
  PACKET_TIPS, PKT_BELL_MARK_HZ, PKT_BELL_SPACE_HZ,
};

use crate::data::kt_tracked;
use crate::i18n::{pair, t, tf, tp};

pub(crate) use page::ModernPacketPage;

/// core 派生标签的当前语言文本：Bell 202 的 mark / space 在 core 里是不含中文的
/// 英文技术词，知识库词典（只收中文源句）翻译不到，改走界面词条并拼上频率常量
/// （西语随正文写作 `marca de … Hz` / `espacio de … Hz`）。
fn tag_text(tag: &'static str) -> String {
  if tag == PACKET_MODEMS[0].tags[0] {
    let hz = PKT_BELL_MARK_HZ.to_string();
    return tf("knowledge.pkt-mark-hz", &[&hz]);
  }
  if tag == PACKET_MODEMS[0].tags[1] {
    let hz = PKT_BELL_SPACE_HZ.to_string();
    return tf("knowledge.pkt-space-hz", &[&hz]);
  }
  kt_tracked(tag)
}

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || tag_text(text)
}

/// 概念条数的复数文案（`9 概念`）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 应用条数的复数文案（`3 应用`）。
pub(super) fn app_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.pkt-app-count", count, &[&n])
}

/// 要点条数的紧凑复数文案（`4 要点`；复用操作证权限页的「{} 要点」）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// 条目数的复数文案（面板头口径用，`4 条`）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 协议栈面板头口径：`3 概念 · Packet → AX.25 → 帧`（2 卡 + 帧卡由常量长度派生）。
pub(super) fn protocol_meta_text() -> String {
  let concepts = PACKET_PROTOCOL.len() + 1;
  pair(
    &concept_count_text(concepts),
    &t("knowledge.pkt-protocol-chain"),
  )
}

/// 台站链面板头口径：`3 概念 · 主机 → TNC → 空中`。
pub(super) fn station_meta_text() -> String {
  pair(
    &concept_count_text(PACKET_STATIONS.len()),
    &t("knowledge.pkt-station-chain"),
  )
}

/// 速率台面板头口径：`3 概念 · 300 / 1200 / 9600 baud`（导语 + 2 张调制卡）。
pub(super) fn rate_meta_text() -> String {
  let concepts = 1 + PACKET_MODEMS.len();
  pair(
    &concept_count_text(concepts),
    &t("knowledge.pkt-rate-range"),
  )
}

/// 应用载荷面板头口径：`3 应用`。
pub(super) fn apps_meta_text() -> String {
  app_count_text(PACKET_APPS.len())
}

/// 操作纪律面板头口径：`4 条 · 硬件 / 接入 / 传播 / 频率`。
pub(super) fn tips_meta_text() -> String {
  let domains = PACKET_TIP_META
    .iter()
    .map(|meta| kt_tracked(meta.domain))
    .collect::<Vec<_>>()
    .join(" / ");
  pair(&item_count_text(PACKET_TIPS.len()), &domains)
}

/// 帧字段条数（`7 FIELD`）。
pub(super) fn field_count_text() -> String {
  let n = PACKET_FRAME.fields.len().to_string();
  tf("knowledge.pkt-frame-field-count", &[&n])
}

/// 页头帧预览标题行右侧口径（`AX.25 · 7 FIELD`）。
pub(super) fn preview_meta_text() -> String {
  let n = PACKET_FRAME.fields.len().to_string();
  tf("knowledge.pkt-preview-meta", &[&n])
}

/// 帧带 / 帧预览的读屏名：完整读出 7 个字段的顺序与字段名。
pub(super) fn tape_aria_text() -> String {
  let sep = t("knowledge.qcode-alias-sep");
  let fields = PACKET_FRAME
    .fields
    .iter()
    .map(|field| kt_tracked(field.aria))
    .collect::<Vec<_>>()
    .join(&sep);
  tf("knowledge.pkt-tape-aria", &[&fields])
}

/// 台站链读屏名：`台站链：KISS 串行封装、TNC 终端节点控制器、数字中继。`
pub(super) fn chain_aria_text() -> String {
  t("knowledge.pkt-chain-aria")
}

#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_RATE_LADDER};

  #[test]
  fn panel_counts_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(PACKET_CONCEPTS.len()), "9 概念");
    assert_eq!(app_count_text(PACKET_APPS.len()), "3 应用");
    assert_eq!(tip_count_text(PACKET_TIPS.len()), "4 要点");
    assert_eq!(protocol_meta_text(), "3 概念 · Packet → AX.25 → 帧");
    assert_eq!(station_meta_text(), "3 概念 · 主机 → TNC → 空中");
    assert_eq!(rate_meta_text(), "3 概念 · 300 / 1200 / 9600 baud");
    assert_eq!(apps_meta_text(), "3 应用");
    assert_eq!(tips_meta_text(), "4 条 · 硬件 / 接入 / 传播 / 频率");
    assert_eq!(field_count_text(), "7 FIELD");
    assert_eq!(preview_meta_text(), "AX.25 · 7 FIELD");
  }

  #[test]
  fn bell_tone_tags_use_frequency_constants_and_ui_copy() {
    assert_eq!(
      tag_text(PACKET_MODEMS[0].tags[0]),
      format!("mark {} Hz", PKT_BELL_MARK_HZ)
    );
    assert_eq!(
      tag_text(PACKET_MODEMS[0].tags[1]),
      format!("space {} Hz", PKT_BELL_SPACE_HZ)
    );
  }

  #[test]
  fn scope_explains_limits_without_repeating_counts_or_shell_copy() {
    let scope = t("knowledge.pkt-scope");
    assert!(scope.contains("协议、台站与速率"));
    assert!(!scope.contains("{}"));
    assert!(!scope.contains(|c: char| c.is_ascii_digit()));
    assert!(scope.contains("不展开报文编码"));
    assert!(!scope.contains("页尾"));
    assert!(!scope.contains("路由外壳"));
  }

  #[test]
  fn aria_texts_cover_every_frame_field_and_station() {
    let tape = tape_aria_text();
    assert!(tape.starts_with("AX.25 帧字段顺序："));
    for field in &PACKET_FRAME.fields {
      assert!(
        tape.contains(field.aria),
        "帧带读屏名缺少字段 {}",
        field.aria
      );
    }
    let chain = chain_aria_text();
    assert_eq!(
      chain,
      "台站链：KISS 串行封装、TNC 终端节点控制器、数字中继。"
    );
    assert_eq!(PACKET_RATE_LADDER.len(), 3);
    assert_eq!(PACKET_MODEMS.len(), 2);
    assert_eq!(PACKET_TIP_META.len(), PACKET_TIPS.len());
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    for key in [
      "knowledge.pkt-protocol-foot",
      "knowledge.pkt-chain-foot",
      "knowledge.pkt-rate-foot",
      "knowledge.pkt-apps-foot",
      "knowledge.pkt-tips-foot",
      "knowledge.pkt-frame-foot",
      "knowledge.pkt-preview-note",
      "knowledge.pkt-ladder-note",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in ["原文", "逐字", "照录", "core", "派生", "顺序不变"] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
