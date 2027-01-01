//! 电子 QSL 与日志确认：LoTW、eQSL、QRZ、Club Log 等现代确认方式。

use crate::dxcc;
use crate::logbook::StationInfo;

/// 主要服务。
pub const EQSL_SERVICES: &[(&str, &str, &str)] = &[
  (
    "LoTW",
    "ARRL 维护，数字签名日志",
    "DXCC 等奖状的主要确认方式，需 TQSL 证书签名上传。",
  ),
  ("eQSL", "电子 QSL 卡片", "电子卡片交换，与纸质 QSL 类似。"),
  (
    "QRZ Logbook",
    "QRZ.com 日志",
    "在线日志与 QSL 管理，社区广泛使用。",
  ),
  (
    "Club Log",
    "日志分析平台",
    "传播分析、稀有台需求匹配与 OQRS 卡片请求。",
  ),
];

/// 一家确认服务的呈现元数据（与 [`EQSL_SERVICES`] 源顺序一一对应）。
///
/// `key` 是稳定定位键；`no` 与 `tag` 只作版面标签 —— 角色短标签是从说明里摘出的身份词，
/// 不新增服务、不改说明；`lead` 标出本页链路讲的那一家（首行洗底），不表示排名。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EqslServiceMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub tag: &'static str,
  pub lead: bool,
}

/// 4 家确认服务的编号、角色短标签与首行标记（顺序同 [`EQSL_SERVICES`]）。
pub const EQSL_SERVICE_META: [EqslServiceMeta; 4] = [
  EqslServiceMeta {
    key: "lotw",
    no: "01",
    tag: "奖状主通道",
    lead: true,
  },
  EqslServiceMeta {
    key: "eqsl",
    no: "02",
    tag: "卡片交换",
    lead: false,
  },
  EqslServiceMeta {
    key: "qrz",
    no: "03",
    tag: "在线日志",
    lead: false,
  },
  EqslServiceMeta {
    key: "clublog",
    no: "04",
    tag: "分析与 OQRS",
    lead: false,
  },
];

/// 说明要点。
pub const EQSL_NOTES: &[&str] = &[
  "电子确认通常比纸质 QSL 更快捷，是现代奖状申请的主流方式。",
  "LoTW 需要 TQSL 证书并签名上传，可复用通联日志导出的 ADIF 文件。",
  "纸质 QSL 仍有纪念意义，可通过 OQRS 或直邮 + 回邮券交换。",
];

/// LoTW 签名上传的完整流程（`(步骤, 说明)`）。
///
/// 从「申请证书」一路写到「把确认回写进日志」，因为这套流程最容易断在中间：
/// 证书没到位、Station Location 填错、时间差几分钟导致对不上，都是常见卡点。
pub const LOTW_UPLOAD_STEPS: &[(&str, &str)] = &[
  (
    "申请呼号证书",
    "在 ARRL 的 LoTW 网站用呼号登录、申请 Callsign Certificate，收到 .tq6 邮件后导入 TQSL。证书有有效期，换呼号或到期都要重新申请。",
  ),
  (
    "在 TQSL 里建立 Station Location",
    "填写呼号、DXCC 实体、CQ / ITU 分区与网格。这里填错不会报错，但会让 QSO 在 LoTW 判为「不匹配」—— 报给 LoTW 的分区以它为准。",
  ),
  (
    "从本站导出 ADIF",
    "通联日志页点「导出 ADIF」，得到整库的 .adi 文件。LoTW 按「呼号 + 日期 + 时间 + 波段 + 模式」匹配，所以本地时间差几分钟也会对不上，导出前值得核对一遍。",
  ),
  (
    "用 TQSL 签名",
    "在 TQSL 里选 Sign and upload（或 Sign a log file）→ 选中刚导出的 .adi 与对应的 Station Location，生成签名后的 .tq8 文件。签名在你自己电脑上完成，私钥不出本机。",
  ),
  (
    "上传 .tq8",
    "TQSL 可以直接上传；也可以到 LoTW 网站的 Upload File 手动传 .tq8。上传成功后 LoTW 端记录的是「已上传」，真正的确认要等双方日志都在 LoTW 上。",
  ),
  (
    "把状态回写进日志",
    "上传成功后回到本站，点「标记已上传 LoTW」把这一批标成已上传。等 LoTW 处理完（通常几分钟到一天），在 LoTW 网站下载确认报告（ADIF），回到通联日志页点「同步 QSL」：先看差异、逐条裁决，再应用。",
  ),
];

/// 一步 LoTW 上传流程的呈现元数据（与 [`LOTW_UPLOAD_STEPS`] 源顺序一一对应）。
///
/// `lane` 是把原文里已经出现的操作方（ARRL / TQSL / 本站 / LoTW）显性化的标签，
/// 不是新流程；`no` 只表示阅读顺序。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LotwStepMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub lane: &'static str,
}

/// 6 步 LoTW 上传流程的编号与操作方标签（顺序同 [`LOTW_UPLOAD_STEPS`]）。
pub const LOTW_STEP_META: [LotwStepMeta; 6] = [
  LotwStepMeta {
    key: "cert",
    no: "01",
    lane: "ARRL · TQSL",
  },
  LotwStepMeta {
    key: "station",
    no: "02",
    lane: "TQSL",
  },
  LotwStepMeta {
    key: "export",
    no: "03",
    lane: "本站 · 导出",
  },
  LotwStepMeta {
    key: "sign",
    no: "04",
    lane: "TQSL · 本机",
  },
  LotwStepMeta {
    key: "upload",
    no: "05",
    lane: "TQSL · LoTW",
  },
  LotwStepMeta {
    key: "writeback",
    no: "06",
    lane: "本站 · 回写",
  },
];

/// TQSL 的 Station Location 要填的字段值。
///
/// **这几项必须与导出 ADIF 里的 `MY_*` 一致**，否则 LoTW 会把 QSO 判成「不匹配」；
/// 而 TQSL 的对话框里没有任何交叉校验，填错了要等上传之后才发现。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LotwStationFields {
  /// 本台呼号（`STATION_CALLSIGN` / TQSL 的 Callsign）。
  pub callsign: String,
  /// 本台网格（`MY_GRIDSQUARE`）。
  pub gridsquare: String,
  /// DXCC 实体编号（`MY_DXCC` / TQSL 的 DXCC entity）。
  pub dxcc: Option<u16>,
  /// 实体中文名（界面展示用）。
  pub dxcc_name: Option<&'static str>,
  /// CQ 分区（`MY_CQ_ZONE`）。
  pub cq_zone: Option<u8>,
  /// ITU 分区（`MY_ITU_ZONE`）。
  pub itu_zone: Option<u8>,
}

impl LotwStationFields {
  /// 关键字段是否齐全：呼号（推 DXCC 与分区的前提）与网格（LoTW 判匹配时会用）都要有，
  /// 且呼号前缀能查出实体。
  #[must_use]
  pub fn is_complete(&self) -> bool {
    !self.callsign.trim().is_empty() && !self.gridsquare.trim().is_empty() && self.dxcc.is_some()
  }
}

/// 按本台信息算出 TQSL Station Location 的字段值。
///
/// **为什么要算**：这四个值就是 LoTW 匹配 QSO 时看的 `MY_*`，与 TQSL 里填的不一致时，
/// 上传不会报错、只会在 LoTW 端被标成「不匹配」。数据来源只有两处 —— 本台信息
/// （呼号 / 网格）与 [`crate::dxcc`]（实体编号与主分区，cty 数据的唯一事实来源），
/// 不另立一份分区表。
#[must_use]
pub fn lotw_station_fields(info: &StationInfo) -> LotwStationFields {
  let callsign = info.callsign.trim().to_ascii_uppercase();
  let entity = dxcc::lookup(&callsign);
  LotwStationFields {
    callsign,
    gridsquare: info.gridsquare.trim().to_ascii_uppercase(),
    dxcc: entity.map(|e| e.dxcc),
    dxcc_name: entity.map(|e| e.name),
    cq_zone: entity.map(|e| e.cq),
    itu_zone: entity.map(|e| e.itu),
  }
}

/// Station Location 一项字段的呈现元数据（照 TQSL 对话框的字段顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LotwFieldMeta {
  pub key: &'static str,
  /// 值从哪来：`本台信息` / `按呼号前缀推断` / `按实体推断`。
  pub source: &'static str,
}

/// 5 项 Station Location 字段的定位键与值来源（呼号 → DXCC → CQ → ITU → 网格）。
pub const LOTW_FIELD_META: [LotwFieldMeta; 5] = [
  LotwFieldMeta {
    key: "callsign",
    source: "本台信息",
  },
  LotwFieldMeta {
    key: "dxcc",
    source: "按呼号前缀推断",
  },
  LotwFieldMeta {
    key: "cq",
    source: "按实体推断",
  },
  LotwFieldMeta {
    key: "itu",
    source: "按实体推断",
  },
  LotwFieldMeta {
    key: "grid",
    source: "本台信息",
  },
];

/// LoTW 的边界与常见坑。
pub const LOTW_UPLOAD_NOTES: &[&str] = &[
  "本站不做代签：证书与私钥只存在你自己的电脑上，签名与上传都由 TQSL 完成。本站只负责导出待签名的 ADIF，以及把你手动回写的状态（已上传 / 已确认）合并进日志。",
  "「已上传」与「已确认」是两件事：上传只表示 LoTW 收到了你的日志，确认要等对方也上传、且两边关键字段一致。",
  "对不上的 QSO 会出现在「同步 QSL」的「本地缺失」里：多半是时间差了几分钟、波段或模式的写法不同，或者本地那条呼号抄错了。",
  "证书有有效期，到期后上传会被拒；换呼号（例如从 B 类升到 C 类）要为新呼号单独申请证书并新建 Station Location。",
  "QSL 卡片与 LoTW 是两条独立的确认渠道：同一批通联可以既寄纸卡又走 LoTW，日志里的两位标志位互不影响。",
];

/// 确认服务家数：4。
#[must_use]
pub fn eqsl_service_count() -> usize {
  EQSL_SERVICES.len()
}

/// LoTW 上传流程步数：6。
#[must_use]
pub fn lotw_step_count() -> usize {
  LOTW_UPLOAD_STEPS.len()
}

/// Station Location 字段数：5。
#[must_use]
pub fn lotw_field_count() -> usize {
  LOTW_FIELD_META.len()
}

/// LoTW 边界条数：5。
#[must_use]
pub fn lotw_note_count() -> usize {
  LOTW_UPLOAD_NOTES.len()
}

/// 说明要点条数：3。
#[must_use]
pub fn eqsl_note_count() -> usize {
  EQSL_NOTES.len()
}

/// 边界与说明总条数：5 + 3 = 8。
#[must_use]
pub fn eqsl_note_total() -> usize {
  lotw_note_count() + eqsl_note_count()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn eqsl_data_populated() {
    assert!(EQSL_SERVICES.len() >= 3);
    assert!(!EQSL_NOTES.is_empty());
  }

  #[test]
  fn lotw_guide_covers_the_whole_loop() {
    // 步骤是「从申请证书一路到回写确认」的闭环，缺一环用户就断在中间。
    assert!(LOTW_UPLOAD_STEPS.len() >= 5, "步骤太少，多半漏了环节");
    let all: String = LOTW_UPLOAD_STEPS
      .iter()
      .map(|(step, desc)| format!("{step}{desc}"))
      .collect();
    for keyword in [
      "证书",             // 第一环：证书
      "Station Location", // 第二环：站址（分区填错是对不上的主因）
      "导出 ADIF",        // 第三环：从本站拿待签名的日志
      "TQSL",             // 第四环：签名工具
      ".tq8",             // 第五环：签名产物
      "同步 QSL",         // 第六环：把确认回写进来
    ] {
      assert!(all.contains(keyword), "流程里少了「{keyword}」这一环");
    }
  }

  #[test]
  fn lotw_steps_are_well_formed() {
    for (step, desc) in LOTW_UPLOAD_STEPS {
      assert!(!step.trim().is_empty(), "步骤名不能为空");
      assert!(
        desc.trim().len() >= 10,
        "「{step}」的说明太短，起不到指引作用"
      );
    }
    // 步骤名唯一（中文反向索引按原文找 key，重名会撞车）。
    let mut names: Vec<&str> = LOTW_UPLOAD_STEPS.iter().map(|(s, _)| *s).collect();
    names.sort_unstable();
    let before = names.len();
    names.dedup();
    assert_eq!(names.len(), before, "步骤名重复");
  }

  fn station(callsign: &str, grid: &str) -> StationInfo {
    StationInfo {
      callsign: callsign.into(),
      gridsquare: grid.into(),
      ..Default::default()
    }
  }

  #[test]
  fn station_location_fields_come_from_the_dxcc_table() {
    let f = lotw_station_fields(&station(" bg4xxx ", " om89ew "));
    assert_eq!(f.callsign, "BG4XXX", "呼号规整成大写");
    assert_eq!(f.gridsquare, "OM89EW");
    assert_eq!(f.dxcc, Some(318), "中国 = 318");
    assert_eq!(f.dxcc_name, Some("中国"));
    assert_eq!(f.cq_zone, Some(24));
    assert_eq!(f.itu_zone, Some(44));
    assert!(f.is_complete());
  }

  #[test]
  fn an_unknown_prefix_leaves_the_entity_blank() {
    // 查不出实体就不猜：宁可让界面显示「填不出，先去补台站信息」，
    // 也不要给一个可能让对方判「不匹配」的分区。
    let f = lotw_station_fields(&station("QQ1QQQ", "OM89EW"));
    assert_eq!(f.callsign, "QQ1QQQ");
    assert_eq!(f.dxcc, None);
    assert_eq!(f.dxcc_name, None);
    assert_eq!(f.cq_zone, None);
    assert_eq!(f.itu_zone, None);
    assert!(!f.is_complete(), "查不出实体就不算齐全");
  }

  #[test]
  fn an_empty_station_yields_an_empty_table() {
    let f = lotw_station_fields(&StationInfo::default());
    assert!(f.callsign.is_empty() && f.gridsquare.is_empty());
    assert!(f.dxcc.is_none());
    assert!(!f.is_complete());
    // 有呼号但没网格：分区能算，网格这一栏空着 —— 仍然不算齐全（LoTW 判匹配要看网格）。
    let f = lotw_station_fields(&station("BG4XXX", ""));
    assert_eq!(f.dxcc, Some(318));
    assert!(!f.is_complete());
  }

  #[test]
  fn the_fields_match_what_the_exporter_writes() {
    // 这张表存在的唯一理由：与导出的 `MY_*` 一致。把这条契约钉成断言 ——
    // 哪天导出改了写法而这里没跟上，这条会红。
    let info = station("BG4XXX", "OM89EW");
    let fields = lotw_station_fields(&info);
    let book = crate::station::StationBook::from_info(&info);
    let entry = crate::logbook::LogEntry {
      callsign: "JA1AAA".into(),
      date: "2026-10-08".into(),
      time: "12:00".into(),
      freq: "14.074".into(),
      mode: "FT8".into(),
      ..Default::default()
    };
    let adif = crate::logbook::export_adif(&[entry], &book);
    assert!(adif.contains("<STATION_CALLSIGN:6>BG4XXX"), "{adif}");
    assert!(adif.contains("<MY_GRIDSQUARE:6>OM89EW"), "{adif}");
    assert_eq!(fields.callsign, "BG4XXX");
    assert_eq!(fields.gridsquare, "OM89EW");
  }

  #[test]
  fn lotw_notes_state_the_no_proxy_signing_boundary() {
    // 这条边界是本模块存在的理由之一：不代签、不碰私钥、只合并状态。
    assert!(
      LOTW_UPLOAD_NOTES
        .iter()
        .any(|n| n.contains("私钥") && n.contains("代签")),
      "必须明说「不代签、不碰私钥」"
    );
    assert!(
      LOTW_UPLOAD_NOTES
        .iter()
        .any(|n| n.contains("已上传") && n.contains("已确认")),
      "必须区分「已上传」与「已确认」"
    );
    for note in LOTW_UPLOAD_NOTES {
      assert!(!note.trim().is_empty());
    }
  }

  #[test]
  fn service_meta_covers_every_service() {
    use std::collections::HashSet;

    assert_eq!(EQSL_SERVICE_META.len(), EQSL_SERVICES.len());
    let keys: HashSet<&str> = EQSL_SERVICE_META.iter().map(|meta| meta.key).collect();
    assert_eq!(keys.len(), EQSL_SERVICE_META.len(), "定位键必须唯一");
    let leads: Vec<bool> = EQSL_SERVICE_META.iter().map(|meta| meta.lead).collect();
    assert_eq!(leads, [true, false, false, false], "只有 LoTW 一行洗底");
    for (meta, &(name, kind, body)) in EQSL_SERVICE_META.iter().zip(EQSL_SERVICES) {
      assert_eq!(meta.no.len(), 2);
      assert!(!meta.tag.is_empty() && !name.is_empty());
      assert!(!kind.is_empty() && !body.is_empty());
      // 角色短标签是从说明里摘出的身份词，不新增服务、不改说明。
      let first = meta.tag.chars().next().unwrap_or('\0');
      assert!(
        body.contains(first),
        "短标签「{}」不在说明里：{body}",
        meta.tag
      );
    }
  }

  #[test]
  fn step_meta_lines_up_with_the_six_steps() {
    use std::collections::HashSet;

    assert_eq!(LOTW_STEP_META.len(), LOTW_UPLOAD_STEPS.len());
    let keys: HashSet<&str> = LOTW_STEP_META.iter().map(|meta| meta.key).collect();
    assert_eq!(keys.len(), LOTW_STEP_META.len(), "定位键必须唯一");
    for (index, (meta, &(title, body))) in LOTW_STEP_META.iter().zip(LOTW_UPLOAD_STEPS).enumerate()
    {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.lane.is_empty() && !title.is_empty() && !body.is_empty());
    }
    // 归属标签只把原文里出现的操作方显性化，不是新流程。
    let lanes: Vec<&str> = LOTW_STEP_META.iter().map(|meta| meta.lane).collect();
    assert_eq!(lanes[0], "ARRL · TQSL");
    assert_eq!(lanes[5], "本站 · 回写");
  }

  #[test]
  fn field_meta_follows_the_tqsl_dialog_order() {
    let keys: Vec<&str> = LOTW_FIELD_META.iter().map(|meta| meta.key).collect();
    assert_eq!(keys, ["callsign", "dxcc", "cq", "itu", "grid"]);
    let sources: Vec<&str> = LOTW_FIELD_META.iter().map(|meta| meta.source).collect();
    assert_eq!(
      sources,
      [
        "本台信息",
        "按呼号前缀推断",
        "按实体推断",
        "按实体推断",
        "本台信息"
      ]
    );
  }

  #[test]
  fn counts_are_derived_from_the_source_tables() {
    assert_eq!(eqsl_service_count(), 4);
    assert_eq!(lotw_step_count(), 6);
    assert_eq!(lotw_field_count(), 5);
    assert_eq!(lotw_note_count(), 5);
    assert_eq!(eqsl_note_count(), 3);
    assert_eq!(eqsl_note_total(), 8);
    assert_eq!(
      eqsl_service_count() + lotw_step_count() + eqsl_note_total(),
      18
    );
  }
}
