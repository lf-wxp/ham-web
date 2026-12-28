//! 测量仪表：万用表、驻波表、功率计、天线分析仪等用途速查，
//! 以及驻波 / 反射系数换算与**读数误差的定量模型**（交互演示的数学放在核心，可以单测）。

/// (仪表, 测量对象, 用途)
pub const METERS: &[(&str, &str, &str)] = &[
  (
    "万用表",
    "电压 / 电流 / 电阻 / 通断",
    "最基础仪表，检修与调试必备，可测交直流电压、电阻、电流。",
  ),
  (
    "驻波表（SWR 表）",
    "驻波比 / 正向与反向功率",
    "串接在电台与天线之间，检测天线系统匹配情况。",
  ),
  (
    "功率计",
    "发射功率",
    "测量发射机实际输出功率，常与驻波表合一。",
  ),
  (
    "天线分析仪",
    "阻抗 / 驻波 / 谐振频率",
    "扫频测量天线谐振点与阻抗，调天线利器。",
  ),
  (
    "场强仪",
    "电场强度",
    "测量某处信号场强，用于评估辐射与天线方向图。",
  ),
  ("频率计", "频率", "精确测量信号频率，校准发射机。"),
  (
    "示波器",
    "波形 / 幅度 / 周期",
    "观察信号波形，分析放大、调制与失真。",
  ),
  (
    "假负载",
    "吸收功率",
    "替代天线的纯阻性负载，调机不发信号时使用，避免干扰。",
  ),
  ("频谱分析仪", "频谱", "观察信号的频谱分布，分析杂散与谐波。"),
];

/// 仪表三族（按「测量对象」列归，组内照 [`METERS`] 行序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MeterFamily {
  /// 分组 key（`electric` / `power` / `wave`）。
  pub key: &'static str,
  /// 台面分区字母（A / B / C）。
  pub letter: &'static str,
  /// 分区色相（`blue` / `gold` / `green`）。
  pub tone: &'static str,
  pub name: &'static str,
  /// 英文微标（设计板固定的分区副名，不随语言翻译）。
  pub en: &'static str,
}

/// 三族的顺序：电与场 → 功率与匹配 → 波形与频谱。
pub const METER_FAMILIES: [MeterFamily; 3] = [
  MeterFamily {
    key: "electric",
    letter: "A",
    tone: "blue",
    name: "电与场",
    en: "ELECTRIC & FIELD",
  },
  MeterFamily {
    key: "power",
    letter: "B",
    tone: "gold",
    name: "功率与匹配",
    en: "POWER & MATCH",
  },
  MeterFamily {
    key: "wave",
    letter: "C",
    tone: "green",
    name: "波形与频谱",
    en: "WAVE & SPECTRUM",
  },
];

/// 一台仪表的呈现元数据（与 [`METERS`] 源顺序一一对应）。
///
/// `kind` 决定表面示意与仪表台小字形（`dmm` / `swr` / `power` / `analyzer` /
/// `field` / `counter` / `scope` / `load` / `spectrum`），只是形态键；`tone` 只分区；
/// `en` 是卡片右上角的英文微标，`face_en` 是表面示意左上角的小标，都是固定的仪器微标签。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MeterMeta {
  pub kind: &'static str,
  pub family: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub face_en: &'static str,
}

/// 9 台仪表的呈现元数据（组内 / 卡序照 [`METERS`] 行序）。
pub const METER_META: [MeterMeta; 9] = [
  MeterMeta {
    kind: "dmm",
    family: "electric",
    tone: "blue",
    en: "DMM",
    face_en: "DMM",
  },
  MeterMeta {
    kind: "swr",
    family: "power",
    tone: "gold",
    en: "SWR METER",
    face_en: "SWR",
  },
  MeterMeta {
    kind: "power",
    family: "power",
    tone: "accent",
    en: "POWER METER",
    face_en: "PWR",
  },
  MeterMeta {
    kind: "analyzer",
    family: "power",
    tone: "green",
    en: "ANTENNA ANALYZER",
    face_en: "ANT",
  },
  MeterMeta {
    kind: "field",
    family: "electric",
    tone: "violet",
    en: "FIELD METER",
    face_en: "FIELD",
  },
  MeterMeta {
    kind: "counter",
    family: "wave",
    tone: "blue",
    en: "FREQUENCY COUNTER",
    face_en: "CNT",
  },
  MeterMeta {
    kind: "scope",
    family: "wave",
    tone: "green",
    en: "OSCILLOSCOPE",
    face_en: "SCOPE",
  },
  MeterMeta {
    kind: "load",
    family: "power",
    tone: "violet",
    en: "DUMMY LOAD",
    face_en: "LOAD",
  },
  MeterMeta {
    kind: "spectrum",
    family: "wave",
    tone: "violet",
    en: "SPECTRUM ANALYZER",
    face_en: "SPEC",
  },
];

/// 驻波比 → 反射系数（幅度）。
///
/// SWR 1:1 → 0；无穷大 → 1。所有「读数误差」模型都从这里出发：
/// 表头实际读的是**反射系数**，驻波只是它的一种表示。
#[must_use]
pub fn rho_of_swr(swr: f64) -> f64 {
  if swr <= 1.0 {
    return 0.0;
  }
  (swr - 1.0) / (swr + 1.0)
}

/// 反射系数（幅度，< 1）→ 驻波比。
#[must_use]
pub fn swr_of_rho(rho: f64) -> f64 {
  let rho = rho.clamp(0.0, 0.999_999);
  (1.0 + rho) / (1.0 - rho)
}

/// 回波损耗（dB，正值越大匹配越好）。
#[must_use]
pub fn return_loss_db(swr: f64) -> f64 {
  let rho = rho_of_swr(swr);
  if rho <= 0.0 {
    return 60.0; // 完美匹配时回波损耗趋于无穷，这里给个展示用上限。
  }
  -20.0 * rho.log10()
}

/// 馈线掩盖：台站端表头读到的驻波。
///
/// 反射波在馈线里走了两趟，被衰减了 `2 × 单程损耗` 分贝：
/// 台站端看到的反射系数 = 天线端反射系数 × 10^(-L/10)（L 为**单程**损耗，dB）。
/// 因此**表头读数永远不高于天线端的真实驻波**，馈线越差掩盖越多 ——
/// 「表头 1.5」不等于「天线 1.5」。
#[must_use]
pub fn swr_at_meter(swr_antenna: f64, line_loss_db: f64) -> f64 {
  let rho = rho_of_swr(swr_antenna) * 10f64.powf(-line_loss_db / 10.0);
  swr_of_rho(rho)
}

/// 由台站端表头读数反推天线端真实驻波（[`swr_at_meter`] 的逆运算）。
///
/// 反射波在馈线里被衰减了 `2 × 单程损耗` 分贝，所以**真实反射 = 表头反射 × 10^(L/10)**：
/// 表头读到的 3:1，在天线端可能是 3.6（馈线好）到 20+（馈线差）—— 演示页画的就是这条。
#[must_use]
pub fn swr_at_antenna(meter_swr: f64, line_loss_db: f64) -> f64 {
  let rho = rho_of_swr(meter_swr) * 10f64.powf(line_loss_db / 10.0);
  swr_of_rho(rho)
}

/// 方向性 D（dB）的驻波表，读数的可信区间 `(下限, 上限)`。
///
/// 方向性耦合器测反射时，正向功率会以 `10^(-D/20)` 的比例漏进来：
/// 读到的反射系数 = 真实值 ± 漏泄项。真实反射小于漏泄项时，读数被顶高到下限之上 ——
/// 也就是说**低于方向性下限的驻波读不出来**（普通驻波表约 20 dB → 漏泄 0.1 → 完美匹配也读 1.22:1，约 1.2:1 以下不可信）。
#[must_use]
pub fn swr_reading_bounds(swr_true: f64, directivity_db: f64) -> (f64, f64) {
  let rho = rho_of_swr(swr_true);
  let leak = 10f64.powf(-directivity_db / 20.0);
  let lo = (rho - leak).max(0.0);
  let hi = rho + leak;
  (swr_of_rho(lo), swr_of_rho(hi))
}

/// 驻波与功率读数的常见陷阱：`(标题, 说明)`。
pub const SWR_PITFALLS: &[(&str, &str)] = &[
  (
    "驻波 1:1 ≠ 好天线",
    "假负载的驻波也是 1:1，但它几乎不辐射：驻波衡量的是**匹配**，不是效率与方向性。",
  ),
  (
    "长馈线让表头读数「更好看」",
    "馈线损耗同时衰减反射波，台站端读到的驻波比天线端真实值低；馈线越差，掩盖越多。",
  ),
  (
    "方向性不足，小驻波读不出",
    "普通驻波表方向性约 20 dB，约 1.2:1 以下的读数落在方向性下限里，不可信。",
  ),
  (
    "SSB 的功率读数随话音跳",
    "表针显示的是平均功率；SSB 的平均功率只有峰值包络（PEP）的几分之一，且随话音内容起伏。",
  ),
  (
    "天线分析仪怕本地强信号",
    "广播等强场信号进入仪表会叠加到测量信号上，使读数跳动；远离强发射台，必要时用仪表的抗干扰模式。",
  ),
];

/// SOLT 校准的四个步骤：`(校准件, 作用)`。
///
/// SOLT = Short / Open / Load / Thru。前三个反射校准件一起定出**三项误差**
/// （方向性、源匹配、反射跟踪）：负载直接给出方向性，短路 + 开路解出另两项；
/// 直通件修正**传输跟踪**（与负载匹配）。
pub const SOLT_STEPS: &[(&str, &str)] = &[
  (
    "短路 Short",
    "标准短路件：定标反射系数 -1 的参考点，与开路件一起解出源匹配与反射跟踪误差。",
  ),
  (
    "开路 Open",
    "标准开路件：定标 +1 的参考点，配合短路件解出源匹配与反射跟踪误差。",
  ),
  (
    "负载 Load",
    "标准匹配负载：定标 0 反射的参考点，直接测出方向性误差（泄漏进反射通道的那部分正向信号）。",
  ),
  (
    "直通 Thru",
    "两个端口直连：修正传输跟踪与负载匹配，是 S21 增益 / 插损读数的基准。",
  ),
];

/// SOLT 四步的呈现派生：字母 / 连接件字形键 / 英文微标 / 说明里的读法键。
///
/// 与 [`SOLT_STEPS`] 同序（S → O → L → T）；`key` 是说明句里的原词，不改写原文；
/// 字形只作记忆锚点，不补标准件型号。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SoltStepMeta {
  pub letter: &'static str,
  pub glyph: &'static str,
  pub en: &'static str,
  pub key: &'static str,
}

/// 测量实验室 02 校准台的四件套呈现元数据（顺序同 [`SOLT_STEPS`]）。
pub const SOLT_STEP_META: &[SoltStepMeta] = &[
  SoltStepMeta {
    letter: "S",
    glyph: "short",
    en: "SHORT",
    key: "定标反射系数 -1 的参考点",
  },
  SoltStepMeta {
    letter: "O",
    glyph: "open",
    en: "OPEN",
    key: "定标 +1 的参考点",
  },
  SoltStepMeta {
    letter: "L",
    glyph: "load",
    en: "LOAD",
    key: "定标 0 反射的参考点",
  },
  SoltStepMeta {
    letter: "T",
    glyph: "thru",
    en: "THRU",
    key: "S21 增益 / 插损读数的基准",
  },
];

/// 读数陷阱的领域词与分区色相；颜色只分区，不表示严重程度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SwrPitfallMeta {
  pub tag: &'static str,
  pub tone: &'static str,
}

/// 测量实验室 03 陷阱手册的分类元数据（顺序同 [`SWR_PITFALLS`]）。
pub const SWR_PITFALL_META: &[SwrPitfallMeta] = &[
  SwrPitfallMeta {
    tag: "匹配",
    tone: "violet",
  },
  SwrPitfallMeta {
    tag: "馈线",
    tone: "blue",
  },
  SwrPitfallMeta {
    tag: "方向性",
    tone: "red",
  },
  SwrPitfallMeta {
    tag: "功率",
    tone: "gold",
  },
  SwrPitfallMeta {
    tag: "场强",
    tone: "accent",
  },
];

/// 测量实验室的两段本地交互：损耗滑块与 SOLT 步进。
pub const MEASUREMENT_LAB_DEMOS: usize = 2;
/// 演示 A 的固定表头读数（驻波比）：表头读到 3.0 : 1。
pub const MEASUREMENT_LAB_METER_SWR: f64 = 3.0;
/// 演示 A 的馈线单程损耗范围、步进与默认值（dB）。
pub const MEASUREMENT_LAB_LOSS_MIN_DB: f64 = 0.2;
pub const MEASUREMENT_LAB_LOSS_MAX_DB: f64 = 3.0;
pub const MEASUREMENT_LAB_LOSS_STEP_DB: f64 = 0.1;
pub const MEASUREMENT_LAB_LOSS_DEFAULT_DB: f64 = 0.5;
/// 三档损耗刻度注记（同一表头在三个损耗位上的反推值）。
pub const MEASUREMENT_LAB_LOSS_NOTCHES_DB: [f64; 3] = [0.5, 1.0, 2.0];
/// 损耗尺上的四枚固定刻度（dB）：两端是范围边界，中间两枚与三档注记里的 1.0 / 2.0 对齐。
pub const MEASUREMENT_LAB_LOSS_MARKS_DB: [f64; 4] = [0.2, 1.0, 2.0, 3.0];
/// 掩盖曲线纵轴截断：天线端真实驻波 12:1。
pub const MEASUREMENT_LAB_CHART_CLAMP_SWR: f64 = 12.0;
/// 掩盖曲线横轴上限（表头读数）：表头读数 1–6。
pub const MEASUREMENT_LAB_CHART_MAX_METER_SWR: f64 = 6.0;
/// 掩盖曲线纵轴刻度（天线端真实驻波，终点即截断值 12:1）。
pub const MEASUREMENT_LAB_CHART_Y_GRID_SWR: [f64; 5] = [1.0, 3.0, 6.0, 9.0, 12.0];
/// 掩盖曲线横轴刻度（表头读数，起点 1、终点 6）。
pub const MEASUREMENT_LAB_CHART_X_GRID_SWR: [f64; 6] = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0];
/// 方向性下限：普通驻波表约 20 dB，约 1.2:1 以下的读数不可信；比例尺 1.0–3.0。
pub const MEASUREMENT_LAB_DIRECTIVITY_DB: f64 = 20.0;
pub const MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR: f64 = 1.2;
pub const MEASUREMENT_LAB_FLOOR_SCALE_SWR: [f64; 4] = [1.0, 1.2, 1.5, 3.0];

/// 表头读到固定 3:1 时，损耗 `loss_db` 下的天线端真实驻波。
///
/// 与 [`swr_at_antenna`] 同式，只把演示 A 的表头读数固定下来，供页头实验台、
/// 读数句与三档刻度注记共用。
#[must_use]
pub fn measurement_lab_true_swr(loss_db: f64) -> f64 {
  swr_at_antenna(MEASUREMENT_LAB_METER_SWR, loss_db)
}

/// 18 段文字 = 4 步 × 2 + 5 条 × 2（SOLT 标题 / 说明与陷阱标题 / 说明）。
#[must_use]
pub fn measurement_lab_segment_count() -> usize {
  SOLT_STEPS.len() * 2 + SWR_PITFALLS.len() * 2
}

/// 驻波值在方向性比例尺（[`MEASUREMENT_LAB_FLOOR_SCALE_SWR`] 的首尾之间）上的百分比位置（0–100）。
///
/// 方向性下限尺的刻度与不可信区宽度都由它换算，越界值夹紧到 0–100。
#[must_use]
pub fn measurement_lab_floor_tick_pct(value: f64) -> f64 {
  let min = MEASUREMENT_LAB_FLOOR_SCALE_SWR[0];
  let max = MEASUREMENT_LAB_FLOOR_SCALE_SWR[3];
  let span = max - min;
  if span <= 0.0 {
    0.0
  } else {
    ((value - min) / span * 100.0).clamp(0.0, 100.0)
  }
}

/// 按分组 key 取三族下标。
#[must_use]
pub fn meter_family_index(key: &str) -> Option<usize> {
  METER_FAMILIES.iter().position(|family| family.key == key)
}

/// 族内的仪表下标（保持 [`METERS`] 行序）。
#[must_use]
pub fn meter_family_indices(key: &str) -> Vec<usize> {
  METER_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.family == key)
    .map(|(index, _)| index)
    .collect()
}

/// 族内台数。
#[must_use]
pub fn meter_family_count(key: &str) -> usize {
  METER_META.iter().filter(|meta| meta.family == key).count()
}

/// 仪表名去掉括注后的短名（`驻波表（SWR 表）` → `驻波表`）；没有括注的原样返回。
#[must_use]
pub fn meter_short_name(name: &str) -> &str {
  match name.find(['（', '(']) {
    Some(index) => name[..index].trim_end(),
    None => name,
  }
}

/// 一台仪表的「测量对象」按 ` / ` 拆分（逐字保留原词）。
#[must_use]
pub fn meter_targets(index: usize) -> Vec<&'static str> {
  METERS
    .get(index)
    .map(|(_, target, _)| target.split(" / ").collect())
    .unwrap_or_default()
}

/// 17 项「量 → 表」的一项。
///
/// `text` 是原文里的量词；`unit` 是 [`METERS`] 行下标；`target` 是该行「测量对象」
/// 拆分后的第几项（与 [`meter_targets`] 同序）；`family` 是所属族 key。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MeterQuantity {
  pub text: &'static str,
  pub unit: usize,
  pub target: usize,
  pub family: &'static str,
}

/// 17 项「量 → 表」：按三族排，族内照 [`METERS`] 行序、行内照「测量对象」顺序。
#[must_use]
pub fn meter_quantities() -> Vec<MeterQuantity> {
  let mut out = Vec::new();
  for family in METER_FAMILIES {
    for (unit, meta) in METER_META.iter().enumerate() {
      if meta.family != family.key {
        continue;
      }
      for (target, text) in meter_targets(unit).into_iter().enumerate() {
        out.push(MeterQuantity {
          text,
          unit,
          target,
          family: family.key,
        });
      }
    }
  }
  out
}

/// 族内的「测量对象」词（族内照 [`METERS`] 行序，跨行按原文顺序）。
#[must_use]
pub fn meter_family_quantities(key: &str) -> Vec<MeterQuantity> {
  meter_quantities()
    .into_iter()
    .filter(|quantity| quantity.family == key)
    .collect()
}

/// 正文段数：9 台 × 3 字段 = 27。
#[must_use]
pub fn meter_segment_count() -> usize {
  METERS.len() * 3
}

#[cfg(test)]
mod tests {
  use super::*;

  fn close(a: f64, b: f64) -> bool {
    (a - b).abs() < 1e-3
  }

  #[test]
  fn meters_data_populated() {
    assert!(METERS.len() >= 7);
    for (name, target, usage) in METERS {
      assert!(!name.is_empty());
      assert!(!target.is_empty());
      assert!(!usage.is_empty());
    }
  }

  #[test]
  fn conversions_round_trip_and_match_known_values() {
    // 2:1 → 反射 1/3，回波损耗 9.54 dB。
    let rho = rho_of_swr(2.0);
    assert!(close(rho, 1.0 / 3.0), "{rho}");
    assert!(close(swr_of_rho(rho), 2.0));
    assert!(close(return_loss_db(2.0), 9.542));
    // 1:1 → 反射 0；3:1 → 反射 0.5。
    assert_eq!(rho_of_swr(1.0), 0.0);
    assert!(close(rho_of_swr(3.0), 0.5));
    // 反射 → 驻波：0.5 → 3:1。
    assert!(close(swr_of_rho(0.5), 3.0));
  }

  #[test]
  fn feedline_loss_masks_the_true_swr() {
    // 天线端 3:1（反射 0.5），1 dB 单程损耗：反射 ×10^(-0.1) ≈ 0.397 → 驻波约 2.32。
    let at_meter = swr_at_meter(3.0, 1.0);
    assert!(close(at_meter, 2.318), "{at_meter}");
    // 表头读数永远不高于真实值，且损耗越大掩盖越多。
    for loss in [0.2, 0.5, 1.0, 2.0, 3.0] {
      let masked = swr_at_meter(5.0, loss);
      assert!(masked <= 5.0, "损耗 {loss} dB 时读数 {masked} 高于真实值");
      assert!(masked < swr_at_meter(5.0, loss - 0.1));
    }
    // 完美匹配不受馈线影响。
    assert!(close(swr_at_meter(1.0, 3.0), 1.0));
  }

  #[test]
  fn meter_and_antenna_are_inverses() {
    // 表头读数 ≤ 真实值；两个函数互为逆运算（往返）。
    assert!(
      close(swr_at_antenna(3.0, 0.5), 3.556),
      "表头 3:1、0.5 dB 损耗 → 天线端 3.56"
    );
    assert!(close(swr_at_antenna(3.0, 1.0), 4.398));
    for loss in [0.2, 0.5, 1.0, 2.0, 3.0] {
      for meter in [1.2, 2.0, 3.0, 5.0] {
        let true_swr = swr_at_antenna(meter, loss);
        assert!(true_swr >= meter, "表头 {meter} 不该高于天线端 {true_swr}");
        // 反推出的反射超过 1（表头读数在数学上对应一个「比全反射还大」的天线端）时，
        // 真实情况是驻波趋于无穷 —— 此时往返会被截断，跳过（见 `swr_of_rho` 的 clamp）。
        if rho_of_swr(meter) * 10f64.powf(loss / 10.0) < 1.0 {
          assert!(close(swr_at_meter(true_swr, loss), meter), "往返应一致");
        }
      }
    }
  }

  #[test]
  fn directivity_sets_a_reading_floor() {
    // 20 dB 方向性 → 漏泄 0.1。真实 1.5:1（反射 0.2）→ 读数落在 0.1..0.3 → 驻波 1.22..1.86。
    let (lo, hi) = swr_reading_bounds(1.5, 20.0);
    assert!(close(lo, 1.222), "{lo}");
    assert!(close(hi, 1.857), "{hi}");
    // 真实驻波低于方向性下限时，下限顶到 1:1（读不出）。
    let (lo, _) = swr_reading_bounds(1.05, 20.0);
    assert!(close(lo, 1.0), "{lo}");
    // 真实值落在区间内；方向性越好区间越窄。
    // 注意：驻波是反射系数的非线性函数，反射误差 ±0.01（40 dB 方向性）在高驻波处被放大 ——
    // 3:1（反射 0.5）时读数区间约 2.92..3.08，这正是「高驻波的读数误差更大」的由来。
    let (lo, hi) = swr_reading_bounds(3.0, 40.0);
    assert!(lo <= 3.0 && 3.0 <= hi);
    assert!(close(lo, 2.9216), "{lo}");
    assert!(close(hi, 3.0816), "{hi}");
  }

  #[test]
  fn pitfalls_and_solt_steps_are_populated() {
    assert_eq!(SWR_PITFALLS.len(), 5);
    assert_eq!(SOLT_STEPS.len(), 4);
    for (title, text) in SWR_PITFALLS.iter().chain(SOLT_STEPS.iter()) {
      assert!(!title.is_empty() && !text.is_empty());
    }
    // 顺序即演示顺序：S-O-L-T。
    let initials: Vec<&str> = SOLT_STEPS.iter().map(|(t, _)| *t).collect();
    for (title, word) in initials.iter().zip(["Short", "Open", "Load", "Thru"]) {
      assert!(title.contains(word), "{title} 与 SOLT 顺序不符");
    }
  }

  #[test]
  fn measurement_lab_meta_follows_the_source_tables() {
    assert_eq!(SOLT_STEP_META.len(), SOLT_STEPS.len());
    let letters: Vec<&str> = SOLT_STEP_META.iter().map(|meta| meta.letter).collect();
    assert_eq!(letters, ["S", "O", "L", "T"]);
    let glyphs: Vec<&str> = SOLT_STEP_META.iter().map(|meta| meta.glyph).collect();
    assert_eq!(glyphs, ["short", "open", "load", "thru"]);
    let en: Vec<&str> = SOLT_STEP_META.iter().map(|meta| meta.en).collect();
    assert_eq!(en, ["SHORT", "OPEN", "LOAD", "THRU"]);
    for (meta, (_, desc)) in SOLT_STEP_META.iter().zip(SOLT_STEPS) {
      assert!(!meta.key.is_empty(), "读法键不能为空");
      assert!(desc.contains(meta.key), "{:?} 不是原文里的词", meta.key);
    }
    assert_eq!(SWR_PITFALL_META.len(), SWR_PITFALLS.len());
    let tags: Vec<&str> = SWR_PITFALL_META.iter().map(|meta| meta.tag).collect();
    assert_eq!(tags, ["匹配", "馈线", "方向性", "功率", "场强"]);
    let tones: Vec<&str> = SWR_PITFALL_META.iter().map(|meta| meta.tone).collect();
    assert_eq!(tones, ["violet", "blue", "red", "gold", "accent"]);
  }

  #[test]
  fn measurement_lab_counts_and_readings_derive_from_constants() {
    assert_eq!(MEASUREMENT_LAB_DEMOS, 2);
    assert_eq!(measurement_lab_segment_count(), 18);
    const {
      assert!(MEASUREMENT_LAB_LOSS_MIN_DB < MEASUREMENT_LAB_LOSS_DEFAULT_DB);
      assert!(MEASUREMENT_LAB_LOSS_DEFAULT_DB < MEASUREMENT_LAB_LOSS_MAX_DB);
    }
    assert!(close(MEASUREMENT_LAB_LOSS_STEP_DB, 0.1));
    assert!(close(
      measurement_lab_true_swr(MEASUREMENT_LAB_LOSS_DEFAULT_DB),
      3.556
    ));
    // 三档注记：0.5 → 3.6、1.0 → 4.4、2.0 → 8.6；上限 3.0 dB → 843.3。
    let notches: Vec<f64> = MEASUREMENT_LAB_LOSS_NOTCHES_DB
      .iter()
      .map(|&loss| measurement_lab_true_swr(loss))
      .collect();
    assert!(close(notches[0], 3.556), "{notches:?}");
    assert!(close(notches[1], 4.398), "{notches:?}");
    assert!(close(notches[2], 8.636), "{notches:?}");
    assert!(close(
      measurement_lab_true_swr(MEASUREMENT_LAB_LOSS_MAX_DB),
      843.294
    ));
    // 方向性下限：比例尺单调、含不可信区起点 1.2，且 20 dB 漏泄对应 1.22:1。
    let scale = MEASUREMENT_LAB_FLOOR_SCALE_SWR;
    assert!(scale.windows(2).all(|w| w[0] < w[1]), "{scale:?}");
    assert!(scale.contains(&MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR));
    let (lo, _) = swr_reading_bounds(1.05, MEASUREMENT_LAB_DIRECTIVITY_DB);
    assert!(close(lo, 1.0), "{lo}");
  }

  /// 掩盖曲线与损耗尺的刻度都由常量派生：刻度两端钉住范围边界，改动常量时测试先红。
  #[test]
  fn measurement_lab_scale_marks_follow_the_range_constants() {
    let marks = MEASUREMENT_LAB_LOSS_MARKS_DB;
    assert_eq!(marks[0], MEASUREMENT_LAB_LOSS_MIN_DB);
    assert_eq!(marks[3], MEASUREMENT_LAB_LOSS_MAX_DB);
    assert_eq!(marks[1], MEASUREMENT_LAB_LOSS_NOTCHES_DB[1]);
    assert_eq!(marks[2], MEASUREMENT_LAB_LOSS_NOTCHES_DB[2]);
    assert!(marks.windows(2).all(|w| w[0] < w[1]), "{marks:?}");

    let x = MEASUREMENT_LAB_CHART_X_GRID_SWR;
    assert_eq!(x[0], 1.0);
    assert_eq!(
      *x.last().expect("x 刻度非空"),
      MEASUREMENT_LAB_CHART_MAX_METER_SWR
    );
    assert!(x.windows(2).all(|w| close(w[1] - w[0], 1.0)), "{x:?}");

    let y = MEASUREMENT_LAB_CHART_Y_GRID_SWR;
    assert_eq!(y[0], 1.0);
    assert_eq!(
      *y.last().expect("y 刻度非空"),
      MEASUREMENT_LAB_CHART_CLAMP_SWR
    );
    assert!(y.windows(2).all(|w| w[0] < w[1]), "{y:?}");

    // 方向性尺百分比：1.0 → 0%、1.2 → 10%、1.5 → 25%、3.0 → 100%；越界夹紧。
    for (value, pct) in [(1.0, 0.0), (1.2, 10.0), (1.5, 25.0), (3.0, 100.0)] {
      assert!(close(measurement_lab_floor_tick_pct(value), pct), "{value}");
    }
    assert!(close(measurement_lab_floor_tick_pct(0.5), 0.0));
    assert!(close(measurement_lab_floor_tick_pct(4.0), 100.0));
  }

  /// 三族与 9 台仪表的元数据必须与 [`METERS`] 同序：分组 2 / 4 / 3、组内照 core 行序。
  #[test]
  fn meter_meta_and_families_follow_the_source_order() {
    assert_eq!(METER_META.len(), METERS.len());
    let keys: Vec<&str> = METER_FAMILIES.iter().map(|f| f.key).collect();
    assert_eq!(keys, ["electric", "power", "wave"]);
    let letters: Vec<&str> = METER_FAMILIES.iter().map(|f| f.letter).collect();
    assert_eq!(letters, ["A", "B", "C"]);
    let tones: Vec<&str> = METER_FAMILIES.iter().map(|f| f.tone).collect();
    assert_eq!(tones, ["blue", "gold", "green"]);
    let names: Vec<&str> = METER_FAMILIES.iter().map(|f| f.name).collect();
    assert_eq!(names, ["电与场", "功率与匹配", "波形与频谱"]);
    for family in METER_FAMILIES {
      assert!(!family.en.is_empty());
    }
    assert_eq!(meter_family_count("electric"), 2);
    assert_eq!(meter_family_count("power"), 4);
    assert_eq!(meter_family_count("wave"), 3);
    assert_eq!(meter_family_indices("electric"), vec![0, 4]);
    assert_eq!(meter_family_indices("power"), vec![1, 2, 3, 7]);
    assert_eq!(meter_family_indices("wave"), vec![5, 6, 8]);
    assert_eq!(meter_family_index("power"), Some(1));
    assert_eq!(meter_family_index("missing"), None);

    let mut kinds = std::collections::BTreeSet::new();
    for meta in METER_META {
      assert!(
        meter_family_index(meta.family).is_some(),
        "未知分组：{}",
        meta.family
      );
      assert!(
        matches!(meta.tone, "blue" | "gold" | "accent" | "green" | "violet"),
        "未知色相：{}",
        meta.tone
      );
      assert!(kinds.insert(meta.kind), "重复形态键：{}", meta.kind);
      assert!(!meta.en.is_empty() && !meta.face_en.is_empty());
    }
    assert_eq!(kinds.len(), METERS.len(), "九张表面各不相同");
    assert_eq!(meter_segment_count(), 27);
  }

  /// 17 项「量 → 表」= 9 行「测量对象」按 ` / ` 拆分，按三族排（A 5 / B 7 / C 5），
  /// 每项逐字命中原词、组内照 core 行序。
  #[test]
  fn meter_quantities_split_the_targets_in_family_order() {
    let mut total = 0;
    for index in 0..METERS.len() {
      total += meter_targets(index).len();
    }
    assert_eq!(total, 17);
    let quantities = meter_quantities();
    assert_eq!(quantities.len(), 17);
    let unique: std::collections::BTreeSet<&str> = quantities.iter().map(|q| q.text).collect();
    assert_eq!(unique.len(), 17, "17 项应互不重复");

    for quantity in &quantities {
      let (_, target, _) = METERS[quantity.unit];
      assert_eq!(
        meter_targets(quantity.unit)[quantity.target],
        quantity.text,
        "量词与拆分序不符"
      );
      assert!(target.contains(quantity.text), "量词应是原句片段");
      assert_eq!(METER_META[quantity.unit].family, quantity.family);
    }
    // 族内照 core 行序：A 万用表 4 项 + 场强仪 1 项；B 驻波表 2 + 功率计 1 + 天线分析仪 3 + 假负载 1；
    // C 频率计 1 + 示波器 3 + 频谱分析仪 1。
    let electric = meter_family_quantities("electric");
    let power = meter_family_quantities("power");
    let wave = meter_family_quantities("wave");
    assert_eq!(electric.len(), 5);
    assert_eq!(power.len(), 7);
    assert_eq!(wave.len(), 5);
    let electric_units: Vec<usize> = electric.iter().map(|q| q.unit).collect();
    assert_eq!(electric_units, [0, 0, 0, 0, 4]);
    let power_units: Vec<usize> = power.iter().map(|q| q.unit).collect();
    assert_eq!(power_units, [1, 1, 2, 3, 3, 3, 7]);
    let wave_units: Vec<usize> = wave.iter().map(|q| q.unit).collect();
    assert_eq!(wave_units, [5, 6, 6, 6, 8]);
    // 驻波比（驻波表）与驻波（天线分析仪）按原文分列，不合并。
    let power_texts: Vec<&str> = power.iter().map(|q| q.text).collect();
    assert!(power_texts.contains(&"驻波比") && power_texts.contains(&"驻波"));
    // 未知下标安全返回空。
    assert!(meter_targets(99).is_empty());
  }

  /// 短名只去掉括注：9 台里只有「驻波表（SWR 表）」带括注；其它语言译文没有括注时原样返回。
  #[test]
  fn meter_short_name_strips_the_parenthetical() {
    assert_eq!(meter_short_name("驻波表（SWR 表）"), "驻波表");
    assert_eq!(meter_short_name("万用表"), "万用表");
    assert_eq!(meter_short_name("SWR meter"), "SWR meter");
    assert_eq!(meter_short_name("SWR (standing wave ratio) meter"), "SWR");
    let stripped: Vec<&str> = METERS
      .iter()
      .map(|&(name, _, _)| name)
      .filter(|name| meter_short_name(name) != *name)
      .collect();
    assert_eq!(stripped, ["驻波表（SWR 表）"]);
  }
}
