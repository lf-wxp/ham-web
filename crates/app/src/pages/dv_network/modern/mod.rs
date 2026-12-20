//! 数字语音组网（现代风）：按设计板 `pg_dv_network` 落成 S9「组网台」（NETWORK BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 300px 两族分列卡）→ 数字语音网络（4 跳链路 + 2×2 网络卡）→ DMR 机理
//! （60 ms 两时隙帧条 + 3 条机理 + 三级 Tier 竖梯）→ 数字族接入要点 4 条 →
//! 模拟中继联网（4 跳链路 + 3 张网关卡与身份 chips）→ 模拟族联网接入要点 5 条。
//!
//! 数据口径：4 个网络、6 条 DMR 机理、4 条数字要点、3 个模拟网关与 5 条模拟要点全部来自
//! `ham_web_core::dv_network`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 两族链路、载荷行、入口标签、厂商徽标分类、帧条与色码形状、Tier 标签、身份 chips 与
//! 要点标签只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。页面无输入 /
//! 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板
//! 专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。

mod chain;
mod dmr_panel;
mod families_card;
mod frame_bar;
mod gw_card;
mod gw_panel;
mod head;
mod mech_row;
mod mech_viz;
mod net_card;
mod nets_panel;
mod page;
mod panel_foot;
mod tier_row;
mod tips_panel;

use ham_web_core::dv_network::{
  ANALOG_LINK_TIPS, ANALOG_LINKS, DMR_BASICS, DMR_MECHANICS_COUNT, DV_NETWORK_TIPS, DV_NETWORKS,
};

use crate::i18n::{t, tp};

pub(crate) use page::ModernDvNetworkPage;

/// 一个数字网络的展示派生信息（节点键、厂商徽标色调与入口标签词条）。
pub(super) struct NetMeta {
  pub key: &'static str,
  pub vendor_tone: &'static str,
  pub access_key: &'static str,
}

/// 与 `DV_NETWORKS` 同序：D-STAR → DMR → System Fusion → FreeDMR。
pub(super) const NET_META: [NetMeta; DV_NETWORKS.len()] = [
  NetMeta {
    key: "dstar",
    vendor_tone: "neutral",
    access_key: "tools.nec-design-reflector",
  },
  NetMeta {
    key: "dmr",
    vendor_tone: "blue",
    access_key: "knowledge.dvn-access-slot-talkgroup",
  },
  NetMeta {
    key: "fusion",
    vendor_tone: "neutral",
    access_key: "knowledge.dvn-access-room-node",
  },
  NetMeta {
    key: "freedmr",
    vendor_tone: "green",
    access_key: "knowledge.dvn-access-bridge",
  },
];

/// DMR 机理行的形状：两时隙块 / 16 格色码 / TG 与单呼 chips。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum MechViz {
  Slots,
  ColorCode,
  Talkgroup,
}

impl MechViz {
  /// 显示顺序：时隙 → 色码 → 通话组（与 `dmr_mechanics()` 同序）。
  pub(super) const ALL: [Self; DMR_MECHANICS_COUNT] =
    [Self::Slots, Self::ColorCode, Self::Talkgroup];

  /// 与设计板 `data-viz` 一致的小写标识。
  pub(super) const fn as_str(self) -> &'static str {
    match self {
      Self::Slots => "slots",
      Self::ColorCode => "cc",
      Self::Talkgroup => "tg",
    }
  }
}

/// 与 `dmr_mechanics()` 同序的三条机理形状。
pub(super) const MECHANIC_VIZ: [MechViz; DMR_MECHANICS_COUNT] = MechViz::ALL;

/// 一个 Tier 分级的展示派生信息（节点键、呈现标签词条与「最常用」标记）。
pub(super) struct TierMeta {
  pub key: &'static str,
  pub tag_key: &'static str,
  /// 只标正文写的「最常用」（Tier II），不表示本页推荐。
  pub hot: bool,
}

/// 与 `dmr_tiers()` 同序：Tier I → Tier II → Tier III。
pub(super) const TIER_META: [TierMeta; DMR_BASICS.len() - DMR_MECHANICS_COUNT] = [
  TierMeta {
    key: "t1",
    tag_key: "knowledge.dvn-tier-tag-t1",
    hot: false,
  },
  TierMeta {
    key: "t2",
    tag_key: "knowledge.dvn-tier-tag-t2",
    hot: true,
  },
  TierMeta {
    key: "t3",
    tag_key: "knowledge.dvn-tier-tag-t3",
    hot: false,
  },
];

/// 一个模拟语音网关的展示派生信息（节点键、类型徽标色调与身份 chips）。
pub(super) struct GatewayMeta {
  pub key: &'static str,
  pub kind_tone: &'static str,
  pub node_label_key: &'static str,
  pub node_keys: &'static [&'static str],
}

/// 与 `ANALOG_LINKS` 同序：EchoLink → IRLP → AllStar Link。
pub(super) const GATEWAY_META: [GatewayMeta; ANALOG_LINKS.len()] = [
  GatewayMeta {
    key: "echolink",
    kind_tone: "blue",
    node_label_key: "knowledge.dvn-gw-echo-nodes-label",
    node_keys: &[
      "knowledge.dvn-gw-node-echo-l",
      "knowledge.dvn-gw-node-echo-r",
      "knowledge.dvn-gw-node-echo-e",
    ],
  },
  GatewayMeta {
    key: "irlp",
    kind_tone: "blue",
    node_label_key: "knowledge.dvn-gw-irlp-nodes-label",
    node_keys: &["knowledge.dvn-gw-node-dtmf", "knowledge.dvn-gw-node-number"],
  },
  GatewayMeta {
    key: "allstar",
    kind_tone: "green",
    node_label_key: "knowledge.dvn-gw-allstar-nodes-label",
    node_keys: &[
      "knowledge.dvn-gw-node-asterisk",
      "knowledge.dvn-gw-node-interconnect",
    ],
  },
];

/// 两族各自的接入要点标签词条（呈现分组，不是筛选项或按钮）。
pub(super) const DIGITAL_TIP_TAG_KEYS: [&str; DV_NETWORK_TIPS.len()] = [
  "knowledge.specs",
  "knowledge.dvn-tip-tag-module",
  "knowledge.dvn-tip-tag-room",
  "knowledge.dvn-tip-tag-etiquette",
];

pub(super) const ANALOG_TIP_TAG_KEYS: [&str; ANALOG_LINK_TIPS.len()] = [
  "knowledge.dvn-tip-tag-freq",
  "knowledge.dvn-tip-tag-verify",
  "knowledge.dvn-tip-tag-command",
  "home.prop-quality",
  "knowledge.dvn-tip-tag-crossborder",
];

/// 链路的一跳：名称词条与进入这一跳的连接标签（第一跳为空串）。
pub(super) struct ChainHop {
  pub name_key: &'static str,
  pub link: &'static str,
}

/// 一族 4 跳链路：同一形状「电台 → 中继 → 网关 / 节点 → 网络」，差异写在载荷行。
pub(super) struct ChainMeta {
  pub tone: &'static str,
  pub payload_key: &'static str,
  pub hops: [ChainHop; 4],
}

/// 数字语音族的 4 跳链路：射频进、IP 出。
///
/// 第 3、4 跳用并列词（网关 / 节点、反射器 / 网络）：D-STAR 走网关与反射器、
/// WIRES-X 走房间与节点、DMR / FreeDMR 走网络骨干，不把反射器当成所有数字网络的入口。
pub(super) const DIGITAL_CHAIN: ChainMeta = ChainMeta {
  tone: "blue",
  payload_key: "knowledge.dvn-digital-payload",
  hops: [
    ChainHop {
      name_key: "knowledge.dvn-hop-radio",
      link: "",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-repeater",
      link: "RF",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-gateway-node",
      link: "IP",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-reflector-network",
      link: "IP",
    },
  ],
};

/// 模拟语音族的 4 跳链路：与数字族同形，最后一跳是互联网（VoIP）。
pub(super) const ANALOG_CHAIN: ChainMeta = ChainMeta {
  tone: "accent",
  payload_key: "knowledge.dvn-analog-payload",
  hops: [
    ChainHop {
      name_key: "knowledge.dvn-hop-radio",
      link: "",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-repeater-or-radio",
      link: "RF",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-gateway",
      link: "IP",
    },
    ChainHop {
      name_key: "knowledge.dvn-hop-internet",
      link: "VoIP",
    },
  ],
};

/// 带数量的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Network,
  Mechanism,
  Gateway,
  Tip,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  let n = count.to_string();
  match kind {
    CountKind::Network => tp("knowledge.dvn-net-count", count, &[&n]),
    CountKind::Mechanism => tp("knowledge.dvn-mech-count", count, &[&n]),
    CountKind::Gateway => tp("knowledge.dvn-gateway-count", count, &[&n]),
    CountKind::Tip => tp("knowledge.cw-tip-count", count, &[&n]),
  }
}

/// 独立词块让窄屏只在计数之间换行。
pub(super) const SUMMARY: [(CountKind, usize); 4] = [
  (CountKind::Network, DV_NETWORKS.len()),
  (CountKind::Mechanism, DMR_BASICS.len()),
  (CountKind::Gateway, ANALOG_LINKS.len()),
  (
    CountKind::Tip,
    DV_NETWORK_TIPS.len() + ANALOG_LINK_TIPS.len(),
  ),
];

/// 数字语音网络面板头口径：`4 网络 · 声码器 + 通话组`。
pub(super) fn nets_meta_text() -> String {
  format!(
    "{} · {}",
    count_text(CountKind::Network, DV_NETWORKS.len()),
    t("knowledge.dvn-digital-payload")
  )
}

/// DMR 机理面板头口径：`6 概念 · 一帧两时隙 → 三级 Tier`。
pub(super) fn dmr_meta_text() -> String {
  let count = DMR_BASICS.len();
  format!(
    "{} · {}",
    tp("knowledge.mdm-concept-count", count, &[&count.to_string()]),
    t("knowledge.dvn-dmr-meta-tail")
  )
}

/// 模拟中继联网面板头口径：`3 网关 · 不涉及声码器与通话组`。
pub(super) fn gw_meta_text() -> String {
  format!(
    "{} · {}",
    count_text(CountKind::Gateway, ANALOG_LINKS.len()),
    t("knowledge.dvn-gw-meta-tail")
  )
}

/// 要点面板头口径：`数字族 · 4 条` / `模拟族 · 5 条`。
pub(super) fn tips_meta_text(group_key: &'static str, count: usize) -> String {
  format!(
    "{} · {}",
    t(group_key),
    tp("exam.formula-item-count", count, &[&count.to_string()])
  )
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(
      SUMMARY.map(|(kind, count)| count_text(kind, count)),
      ["4 网络", "6 机理", "3 网关", "9 条要点"]
    );
    assert_eq!(nets_meta_text(), "4 网络 · 声码器 + 通话组");
    assert_eq!(dmr_meta_text(), "6 概念 · 一帧两时隙 → 三级 Tier");
    assert_eq!(gw_meta_text(), "3 网关 · 不涉及声码器与通话组");
    assert_eq!(
      tips_meta_text("knowledge.dvn-family-digital-group", DV_NETWORK_TIPS.len()),
      "数字族 · 4 条"
    );
    assert_eq!(
      tips_meta_text("knowledge.dvn-family-analog-group", ANALOG_LINK_TIPS.len()),
      "模拟族 · 5 条"
    );
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(NET_META.len(), DV_NETWORKS.len());
    assert_eq!(
      NET_META.each_ref().map(|meta| meta.vendor_tone),
      ["neutral", "blue", "neutral", "green"]
    );
    assert_eq!(MECHANIC_VIZ.len(), DMR_MECHANICS_COUNT);
    assert_eq!(
      MECHANIC_VIZ.each_ref().map(|viz| viz.as_str()),
      ["slots", "cc", "tg"]
    );
    assert_eq!(TIER_META.len(), DMR_BASICS.len() - DMR_MECHANICS_COUNT);
    assert_eq!(
      TIER_META.each_ref().map(|meta| meta.hot),
      [false, true, false]
    );
    assert_eq!(GATEWAY_META.len(), ANALOG_LINKS.len());
    assert_eq!(
      GATEWAY_META.each_ref().map(|meta| meta.kind_tone),
      ["blue", "blue", "green"]
    );
    assert_eq!(GATEWAY_META[0].node_keys.len(), 3);
    assert_eq!(GATEWAY_META[1].node_keys.len(), 2);
    assert_eq!(GATEWAY_META[2].node_keys.len(), 2);
    assert_eq!(DIGITAL_CHAIN.hops.len(), 4);
    assert_eq!(ANALOG_CHAIN.hops.len(), 4);
    assert_eq!(DIGITAL_CHAIN.hops[0].link, "");
    assert_eq!(ANALOG_CHAIN.hops[3].link, "VoIP");

    let keys = NET_META
      .iter()
      .map(|meta| meta.access_key)
      .chain(TIER_META.iter().map(|meta| meta.tag_key))
      .chain(DIGITAL_TIP_TAG_KEYS)
      .chain(ANALOG_TIP_TAG_KEYS)
      .chain(GATEWAY_META.iter().flat_map(|meta| {
        std::iter::once(meta.node_label_key).chain(meta.node_keys.iter().copied())
      }))
      .chain(DIGITAL_CHAIN.hops.iter().map(|hop| hop.name_key))
      .chain(ANALOG_CHAIN.hops.iter().map(|hop| hop.name_key))
      .chain([
        DIGITAL_CHAIN.payload_key,
        ANALOG_CHAIN.payload_key,
        "knowledge.dvn-family-analog-voice",
        "knowledge.dvn-family-digital-group",
        "knowledge.dvn-family-analog-group",
      ]);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    // 模拟族页头说明传输方式，链路说明载荷，两者不能互换。
    assert_eq!(t("knowledge.dvn-digital-payload"), "声码器 + 通话组");
    assert_eq!(t("knowledge.dvn-family-analog-note"), "VoIP · 无通话组");
    assert_eq!(t(ANALOG_CHAIN.payload_key), "模拟语音 · 无通话组");
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let nets = t("knowledge.dvn-nets-foot");
    assert!(nets.contains("不表示频段或具体设备"));
    assert!(!nets.contains("逐字照录"));
    assert!(!nets.contains("core"));
    let dmr = t("knowledge.dvn-dmr-foot");
    assert!(dmr.contains("不代表某台中继的配置"));
    assert!(dmr.contains("不代表推荐"));
    assert!(!dmr.contains("照录"));
    assert!(!dmr.contains("core"));
    let gw = t("knowledge.dvn-gw-foot");
    assert!(gw.contains("不涉及声码器与通话组"));
    assert!(!gw.contains("照录"));
    assert!(gw.contains("不表示在线状态"));
    let tips = t("knowledge.dvn-tips-foot");
    assert!(tips.contains("分组"));
    for foot in [dmr, gw, tips] {
      assert!(!foot.contains("说明里") && !foot.contains("勾选") && !foot.contains("单测"));
    }
    let scope = t("knowledge.dvn-scope");
    assert!(!scope.contains("页尾"));
  }
}
