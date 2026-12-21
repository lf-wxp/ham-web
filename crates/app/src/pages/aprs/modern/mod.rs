//! APRS（现代风）：按设计板 `pg_aprs` 落成 S9「台站报告链」（STATION CHAIN）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `5 概念 · 5 区域 / 4 频率 · 4 用途` /
//! 副标题 / 范围说明 + 318px 台站链 5 节点）→ 报告链（APRS 导语 + 定位 / 信标 / 数字中继 /
//! IGate 四张链路卡与连接箭头）→ 频率台（144.3–145.2 MHz 频率尺 + 4 张频点卡，144.640 中国 +
//! 日本共用）→ 用法台（4 张带形态图标的用法卡）。
//!
//! 数据口径：5 条概念、5 条频率、4 条用途全部来自 `ham_web_core::aprs`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。报告链顺序、角色词、交接读数、
//! 同频分组、区域名、频率尺位置、用法形态与页头台站链只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板
//! 与页头签名徽标不进产品页。

mod chain_node;
mod chain_panel;
mod freq_card;
mod freq_dial;
mod freq_panel;
mod head;
mod lead;
mod page;
mod station_chain;
mod use_card;
mod use_glyph;
mod uses_panel;

use ham_web_core::aprs::{
  APR_FREQ_GROUPS, APR_STATION_CHAIN, APRS_CONCEPTS, APRS_FREQS, APRS_USES, freq_value,
  region_count,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernAprsPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 报告链面板头口径：`5 概念`（概念条数由常量长度派生）。
pub(super) fn chain_meta_text() -> String {
  let count = APRS_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

fn region_count_text(count: usize) -> String {
  tp("knowledge.apr-region-count", count, &[&count.to_string()])
}

/// 频率台面板头口径：`5 区域 / 4 频率`（区域总数与频点数由分组派生）。
pub(super) fn freq_meta_text() -> String {
  let left = region_count_text(region_count());
  let freqs = APR_FREQ_GROUPS.len();
  let right = tp("knowledge.rt-freq-count", freqs, &[&freqs.to_string()]);
  tf("common.ratio", &[&left, &right])
}

/// 用法台面板头口径：`4 用途`（由常量长度派生）。
pub(super) fn uses_meta_text() -> String {
  let count = APRS_USES.len();
  tp("knowledge.dm-usage-count", count, &[&count.to_string()])
}

/// 页头台站链的读屏名：`APRS 台站链：定位、信标、数字中继、IGate、全球跟踪`。
pub(super) fn station_chain_aria_text() -> String {
  let names = APR_STATION_CHAIN.map(|node| kt_tracked(node.name));
  tf(
    "knowledge.apr-station-chain-aria",
    &names.each_ref().map(String::as_str),
  )
}

/// 频率尺的读屏名：完整读出 4 个频点、5 个区域与日本 9600 bps 补充。
pub(super) fn dial_aria_text() -> String {
  let group_sep = t("knowledge.apr-dial-sep");
  let region_sep = t("knowledge.qcode-alias-sep");
  let mut groups = String::new();
  let mut regions = String::new();
  for group in &APR_FREQ_GROUPS {
    if !groups.is_empty() {
      groups.push_str(&group_sep);
    }
    regions.clear();
    for region in group.regions {
      if !regions.is_empty() {
        regions.push_str(&region_sep);
      }
      let name = kt_tracked(region.name);
      match region.tag {
        Some(tag) => regions.push_str(&tf("knowledge.apr-dial-aria-region", &[&name, tag])),
        None => regions.push_str(&name),
      }
    }
    let mhz = freq_value(APRS_FREQS[group.source].0);
    groups.push_str(&tf("knowledge.apr-dial-aria-group", &[mhz, &regions]));
  }
  tf("knowledge.apr-dial-aria", &[&groups])
}

#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::aprs::{APR_CHAIN, APR_DIAL_TICKS, APR_LEAD, APR_USE_META};

  #[test]
  fn panel_counts_derive_from_the_core_tables() {
    assert_eq!(chain_meta_text(), "5 概念");
    assert_eq!(freq_meta_text(), "5 区域 / 4 频率");
    assert_eq!(uses_meta_text(), "4 用途");
  }

  #[test]
  fn scope_explains_limits_without_repeating_counts_or_shell_copy() {
    let scope = t("knowledge.apr-scope");
    assert!(scope.contains("系统概念、常用频率与主要用途"));
    assert!(!scope.contains("{}"));
    assert!(!scope.contains(|c: char| c.is_ascii_digit()));
    assert!(scope.contains("不展开报文编码"));
    assert!(!scope.contains("页尾"));
    assert!(!scope.contains("路由外壳"));
  }

  #[test]
  fn aria_texts_cover_every_station_and_dial_point() {
    assert_eq!(
      station_chain_aria_text(),
      "APRS 台站链：定位、信标、数字中继、IGate、全球跟踪"
    );
    let dial = dial_aria_text();
    assert!(dial.starts_with("频率尺："));
    for group in &APR_FREQ_GROUPS {
      assert!(
        dial.contains(freq_value(APRS_FREQS[group.source].0)),
        "频率尺读屏名缺少频点 {}",
        freq_value(APRS_FREQS[group.source].0)
      );
      for region in group.regions {
        assert!(
          dial.contains(region.name),
          "频率尺读屏名缺少区域 {}",
          region.name
        );
        if let Some(tag) = region.tag {
          assert!(dial.contains(tag), "频率尺读屏名缺少标注 {tag}");
        }
      }
    }
    assert!(dial.contains("只示意位置"));
    assert_eq!(APR_LEAD.concept, 0);
    assert_eq!(APR_CHAIN.len() + 1, APRS_CONCEPTS.len());
    assert_eq!(APR_USE_META.len(), APRS_USES.len());
    assert_eq!(APR_DIAL_TICKS.len(), 10);
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let chain = t("knowledge.apr-chain-foot");
    assert!(chain.contains("箭头"));
    assert!(!chain.contains("原文"));
    assert!(!chain.contains("逐字"));
    assert!(!chain.contains("core"));

    let dial = t("knowledge.apr-dial-foot");
    assert!(dial.contains("144.640 MHz"));
    assert!(dial.contains("只示意位置"));
    assert!(!dial.contains("派生"));
    assert!(!dial.contains("core"));

    let uses = t("knowledge.apr-uses-foot");
    assert!(uses.contains("不是 APRS 报文格式"));
    assert!(!uses.contains("逐字"));
    assert!(!uses.contains("顺序不变"));

    let station = t("knowledge.apr-station-chain-note");
    assert!(station.contains("不是每个分组都必经全部节点"));
    assert!(!station.contains("原文"));
  }
}
