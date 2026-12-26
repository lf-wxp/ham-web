//! SDR 硬件与 GNU Radio（现代风）：按设计板 `pg_gnuradio` 落成 S9「接收链工作台」
//! （RECEIVE-CHAIN BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 6 机型 · 5 概念 · 4 步 /
//! 副标题 / 范围说明 + 318px 接线板三档计数与四个无名方块）→ 01 选型架（3 条类型栏：
//! 接收 3 / 收发 2 / 收发一体 1，6 条端口行带名称 / 定位标签 / 覆盖 / 说明）→
//! 02 流图台（左侧 4 节点示例画布 + 右侧 5 个概念积木）→ 03 上手链（竖向 4 站）。
//!
//! 数据口径：6 条硬件、5 条概念、4 条要点全部来自 `ham_web_core::gnuradio`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。类型分栏、覆盖 / 定位标签、
//! 概念角色与英文缩写、示例流图节点、上手阶段只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板
//! 与页头签名徽标不进产品页。

mod block_card;
mod flow_panel;
mod head;
mod lane;
mod page;
mod patch_bay;
mod rack_panel;
mod rig_row;
mod tips_panel;

use ham_web_core::gnuradio::{
  GNU_FLOW_NODES, GNU_RADIO_CONCEPTS, GNU_RADIO_TIPS, GnuLane, SDR_HARDWARE,
};

use crate::data::kt_tracked;
use crate::i18n::{tf, tp};
use crate::kit_modern::knowledge_parts;

pub(crate) use page::ModernGnuradioPage;

/// 页头计数的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Rig,
  Concept,
  Step,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  match kind {
    CountKind::Rig => tp("knowledge.gnu-rig-count", count, &[&count.to_string()]),
    CountKind::Concept => knowledge_parts::concept_count_text(count),
    CountKind::Step => tp("knowledge.dcm-step-count", count, &[&count.to_string()]),
  }
}

/// 独立词块让窄屏只在计数之间换行：`6 机型 · 5 概念 · 4 步`。
pub(super) const SUMMARY: [(CountKind, usize); 3] = [
  (CountKind::Rig, SDR_HARDWARE.len()),
  (CountKind::Concept, GNU_RADIO_CONCEPTS.len()),
  (CountKind::Step, GNU_RADIO_TIPS.len()),
];

/// 范围说明：概念数与要点数由常量长度派生。
pub(super) fn scope_text() -> String {
  let concepts = GNU_RADIO_CONCEPTS.len().to_string();
  let tips = GNU_RADIO_TIPS.len().to_string();
  tf("knowledge.gnu-scope", &[&concepts, &tips])
}

/// 选型架面板头口径：`6 机型 · 接收 3 · 收发 2 · 收发一体 1`。
pub(super) fn rack_meta_text() -> String {
  let total = SDR_HARDWARE.len();
  let total_text = total.to_string();
  let receive = GnuLane::Receive.count().to_string();
  let transceive = GnuLane::Transceive.count().to_string();
  let all_in_one = GnuLane::AllInOne.count().to_string();
  tp(
    "knowledge.gnu-rack-meta",
    total,
    &[&total_text, &receive, &transceive, &all_in_one],
  )
}

/// 流图台面板头口径：`5 概念 · 从画布到产物`。
pub(super) fn flow_meta_text() -> String {
  let count = GNU_RADIO_CONCEPTS.len();
  tp("knowledge.gnu-flow-meta", count, &[&count.to_string()])
}

/// 上手链面板头口径：`4 步 · 从 GRC 到接口`。
pub(super) fn tips_meta_text() -> String {
  let count = GNU_RADIO_TIPS.len();
  tp("knowledge.gnu-tips-meta", count, &[&count.to_string()])
}

/// 示例画布右上口径：`4 BLOCKS`（节点数由常量长度派生）。
pub(super) fn canvas_blocks_text() -> String {
  tf(
    "knowledge.gnu-canvas-blocks",
    &[&GNU_FLOW_NODES.len().to_string()],
  )
}

/// 示例画布的读屏名（节点名按当前语言拼出）。
pub(super) fn canvas_aria_text() -> String {
  let names: Vec<String> = GNU_FLOW_NODES
    .iter()
    .map(|node| kt_tracked(node.name))
    .collect();
  let args: Vec<&str> = names.iter().map(String::as_str).collect();
  tf("knowledge.gnu-canvas-aria", &args)
}

/// 类型栏的读屏名：`接收 3 款`（类型名经知识库词典翻译）。
pub(super) fn lane_aria_text(lane: GnuLane) -> String {
  let name = kt_tracked(lane.kind());
  let count = lane.count();
  tp(
    "knowledge.gnu-lane-aria",
    count,
    &[&name, &count.to_string()],
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::gnuradio::{GNU_CONCEPT_META, GNU_HARDWARE_META, GNU_TIP_META};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(
      SUMMARY.map(|(kind, count)| count_text(kind, count)),
      ["6 机型", "5 概念", "4 步"]
    );
    assert_eq!(rack_meta_text(), "6 机型 · 接收 3 · 收发 2 · 收发一体 1");
    assert_eq!(flow_meta_text(), "5 概念 · 从画布到产物");
    assert_eq!(tips_meta_text(), "4 步 · 从 GRC 到接口");
    assert_eq!(canvas_blocks_text(), "4 BLOCKS");
    let scope = scope_text();
    assert!(scope.contains("5 个概念"));
    assert!(scope.contains("4 条要点"));
    assert!(!scope.contains("页尾"));
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(GNU_HARDWARE_META.len(), SDR_HARDWARE.len());
    assert_eq!(GNU_CONCEPT_META.len(), GNU_RADIO_CONCEPTS.len());
    assert_eq!(GNU_TIP_META.len(), GNU_RADIO_TIPS.len());
    assert_eq!(GNU_FLOW_NODES.len(), 4);
    assert_eq!(canvas_aria_text(), "示例流图：信号源、低通、解调、音频输出");
    for lane in GnuLane::ALL {
      let aria = lane_aria_text(lane);
      assert!(!aria.is_empty(), "{} 栏缺少读屏名", lane.as_str());
    }
    assert_eq!(lane_aria_text(GnuLane::Receive), "接收 3 款");
    assert_eq!(lane_aria_text(GnuLane::Transceive), "收发 2 款");
    assert_eq!(lane_aria_text(GnuLane::AllInOne), "收发一体 1 款");
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let canvas = t("knowledge.gnu-canvas-note");
    assert!(canvas.contains("不是 GRC 截图"));
    assert!(!canvas.contains("原文"));
    assert!(!canvas.contains("照录"));
    let tips = t("knowledge.gnu-tips-foot");
    assert!(tips.contains("不记录完成进度"));
    assert!(!tips.contains("core"));
    assert!(!tips.contains("逐字照录"));
    let patch = t("knowledge.gnu-patch-note");
    assert!(patch.contains("示意"));
    assert!(!patch.contains("业务读数"));
  }
}
