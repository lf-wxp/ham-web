//! NEC 求解页面：把散落的输入攒成一份求解输入，交给核心求解，再把结果组装起来。
//!
//! 页面本身只负责**状态与联动**：预设与参数重建几何、输入防抖后才求解、表格增删、
//! 导入导出与方案库交接。每一块界面都是独立组件（见 [`super`] 的模块文档），
//! 全部计算在 `ham_web_core::nec` 里完成（浏览器本地，离线可用）。

use ham_web_core::nec::{
  Feed, Ground, Load, NecInput, NecResult, TransmissionLine, Wire, parse_nec, solve_with_lines,
  to_nec_with_lines,
};
use ham_web_core::nec_templates::nec_template;
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::components::common::{Deferred, PageContainer, PageHeader};
use crate::i18n::{t, tf};
use crate::util::{cancel_debounce, debounce, set_title, sleep, take_nec_template};

use super::canvas::WireCanvas;
use super::design::DesignSection;
use super::design_archive::DesignArchiveSection;
use super::direction_table::DirectionTable;
use super::ground_material::GroundMaterialSection;
use super::import_export::ImportExportSection;
use super::lines::parsed as parsed_lines;
use super::lines::{LineRow, LinesSection};
use super::load_table::LoadTable;
use super::num_field::NumField;
use super::nvis::NvisSection;
use super::pattern_3d::Pattern3d;
use super::preset_chip::chip;
use super::result_section::ResultSection;
use super::sweep::SweepSection;
use super::wire_table::WireTable;
use super::{
  EPS_R_RANGE, FREQ_MHZ_RANGE, HEIGHT_M_RANGE, LoadRow, MAIN_SIZE_M_RANGE, MATERIALS, NOTE,
  PRESETS, Preset, RADIUS_MM_RANGE, SIGMA_RANGE, SPACING_M_RANGE, WireRow, in_range,
};
use crate::ui::ChipGroup;

/// 最近一次求解：（输入，传输线，结果）。
type LastSolve = (NecInput, Vec<TransmissionLine>, Option<NecResult>);

/// 求解的机器状态（状态条与结果区的唯一事实来源）。
///
/// `Stale` 不单独存储：它由「当前输入 ≠ 已提交输入」在 [`NecWorkbench::phase`] 里现算，
/// 这样用户改回原值时状态自动回到 `Solved`，不会卡在「待更新」。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum SolvePhase {
  /// 已有解，且输入没有变化。
  Solved,
  /// 输入已改，250ms 防抖窗口内还没重算；保留上一份结果。
  Stale,
  /// 后台正在求解；保留上一份结果。
  Solving,
  /// 当前输入解不出来。
  Unsolved,
}

/// 页面状态与预置好的动作，交给现代风工作台（`modern/`）。
///
/// 全部是 `Copy` 的句柄（信号 / 记忆值 / 回调），所以现代风的每个面板可以各拿一份，
/// 不需要 `provide_context`，也不会出现「兄弟组件互相覆盖 context」的坑。
/// 像素风不走这里：它的视图仍由本文件下方那套组件组成。
#[derive(Clone, Copy)]
pub(super) struct NecWorkbench {
  pub preset: RwSignal<Preset>,
  pub freq_mhz: RwSignal<String>,
  pub len_m: RwSignal<String>,
  pub height_m: RwSignal<String>,
  pub spacing_m: RwSignal<String>,
  pub radius_mm: RwSignal<String>,
  pub wires: RwSignal<Vec<WireRow>>,
  pub loads: RwSignal<Vec<LoadRow>>,
  pub lines: RwSignal<Vec<LineRow>>,
  pub core_lines: Signal<Vec<TransmissionLine>>,
  pub ground_kind: RwSignal<usize>,
  pub eps_r: RwSignal<String>,
  pub sigma_ground: RwSignal<String>,
  pub material: RwSignal<usize>,
  pub feed: RwSignal<(usize, f64)>,
  pub notice: RwSignal<String>,
  pub nec_text: RwSignal<String>,
  pub active_input: Memo<Option<NecInput>>,
  pub settled_input: RwSignal<Option<NecInput>>,
  /// 防抖后的传输线：扫频必须与求解用同一份，否则改一格馈线就会重扫整段频带。
  pub settled_lines: RwSignal<Vec<TransmissionLine>>,
  pub result: Memo<Option<NecResult>>,
  pub phase: Memo<SolvePhase>,
  pub freq_hz: Signal<f64>,
  pub radius_m: Signal<f64>,
  pub row_factory: Callback<Wire, WireRow>,
  pub new_id: Callback<(), usize>,
  pub on_preset: Callback<Preset>,
  pub on_rebuild: Callback<()>,
  pub add_wire: Callback<()>,
  pub remove_wire: Callback<usize>,
  pub add_load: Callback<()>,
  pub remove_load: Callback<usize>,
  pub do_import: Callback<()>,
  pub do_export: Callback<()>,
  pub load_design: Callback<(NecInput, Vec<TransmissionLine>, String)>,
}

thread_local! {
  static LAST_SOLVE: std::cell::RefCell<Option<LastSolve>> = const { std::cell::RefCell::new(None) };
}

/// 带会话缓存的求解：输入与上次相同就直接返回上次的结果。
///
/// 默认天线（14.1 MHz 偶极子）每次进这一页都一样，此前每进一次都要重跑一遍矩量法
/// （手机上一两百毫秒）；切走再切回、改了又改回来也一样直接命中。
fn cached_solve(input: &NecInput, lines: &[TransmissionLine]) -> Option<Option<NecResult>> {
  LAST_SOLVE.with_borrow(|c| {
    c.as_ref()
      .filter(|(i, l, _)| i == input && l.as_slice() == lines)
      .map(|(_, _, r)| r.clone())
  })
}

fn solve_cached(input: &NecInput, lines: &[TransmissionLine]) -> Option<NecResult> {
  if let Some(hit) = cached_solve(input, lines) {
    return hit;
  }
  let result = solve_with_lines(input, lines);
  LAST_SOLVE.with_borrow_mut(|c| *c = Some((input.clone(), lines.to_vec(), result.clone())));
  result
}

#[component]
pub fn NecPage() -> impl IntoView {
  set_title("tools.nec-antenna-solver");
  let preset = RwSignal::new(Preset::Dipole);
  let freq_mhz = RwSignal::new(String::from("14.1"));
  let len_m = RwSignal::new(String::from("10.1"));
  let height_m = RwSignal::new(String::from("10"));
  let spacing_m = RwSignal::new(String::from("3.1"));
  let radius_mm = RwSignal::new(String::from("2"));

  // ── 可编辑几何 ────────────────────────────────────────────────
  // `StoredValue<usize>` 是 Copy，闭包按值捕获即可成为 `'static`，可以被多处复用。
  let next_id = StoredValue::new(100usize);
  let id_gen = move || {
    let v = next_id.get_value();
    next_id.set_value(v + 1);
    v
  };
  // `move` 让闭包**拥有** id_gen（它是 Copy），这样才能被其他 `'static` 回调复用。
  let initial = move |rows: &[Wire]| -> Vec<WireRow> {
    rows
      .iter()
      .map(|w| WireRow::from_wire(id_gen(), w))
      .collect()
  };
  let preset_wires = {
    let (w, _, _) = Preset::Dipole.build(10.1, 10.0, 3.1, 0.002);
    initial(&w)
  };
  let wires = RwSignal::new(preset_wires);
  let loads = RwSignal::new(Vec::<LoadRow>::new());
  let ground_kind = RwSignal::new(1usize);
  let eps_r = RwSignal::new(String::from("13"));
  let sigma_ground = RwSignal::new(String::from("0.005"));
  let material = RwSignal::new(1usize);

  // 馈电点 `(导线号, 相对位置)`：预设给默认值，`.nec` 导入时按 EX 卡片覆盖。
  let feed = RwSignal::new((0usize, 0.5f64));
  let notice = RwSignal::new(String::new());
  let nec_text = RwSignal::new(String::new());
  // 传输线（TL）表格：行状态用字符串，派生出核心类型交给求解器。
  let lines = RwSignal::new(Vec::<LineRow>::new());
  let core_lines = Signal::derive(move || parsed_lines(&lines.get()));
  // 由核心 `Wire` 造一行导线：借用统一的 id 生成器，保证 `<For>` 键稳定。
  let row_factory = Callback::new(move |w: Wire| WireRow::from_wire(id_gen(), &w));

  let freq_hz = move || {
    freq_mhz
      .get()
      .trim()
      .parse::<f64>()
      .unwrap_or(14.1)
      .clamp(0.1, 6000.0)
      * 1e6
  };
  let len = move || len_m.get().trim().parse::<f64>().unwrap_or(10.1).max(0.01);
  let height = move || height_m.get().trim().parse::<f64>().unwrap_or(0.0).max(0.0);
  let spacing = move || {
    spacing_m
      .get()
      .trim()
      .parse::<f64>()
      .unwrap_or(3.1)
      .max(0.01)
  };
  let radius = move || {
    radius_mm
      .get()
      .trim()
      .parse::<f64>()
      .unwrap_or(2.0)
      .max(0.05)
      / 1000.0
  };
  let ground = move || match ground_kind.get() {
    1 => Ground::Perfect,
    2 => Ground::lossy(
      eps_r.get().trim().parse::<f64>().unwrap_or(13.0),
      sigma_ground.get().trim().parse::<f64>().unwrap_or(0.005),
    ),
    _ => Ground::Free,
  };
  // 材质直接决定电导率：`None` 就是理想导体（无损耗）。
  // 这里**不能**再回退到自定义输入框 —— 之前那样写会让「理想导体」悄悄按铜算。
  // 材质表与「地面与材质」卡片共用同一份（下标必须一一对应）。
  let sigma_wire = move || MATERIALS.get(material.get()).and_then(|(_, s)| *s);

  // 按当前预设重建导线表。**只有**「点预设」或「改预设参数」会调用它 ——
  // 不用 `Effect` 盯参数：那样每次参数变化都会把 `.nec` 导入进来的几何冲掉。
  let rebuild = move || {
    let value = preset.get_untracked();
    let (built, _, grounded) = value.build(len(), height(), spacing(), radius());
    wires.set(initial(&built));
    feed.set(value.feed());
    // 预设自带「是否需要地面」；用户若已选有耗地面（2）就保留，不擅自改回理想导体。
    if ground_kind.get_untracked() != 2 {
      ground_kind.set(if grounded { 1 } else { 0 });
    }
  };
  let apply_preset = move |value: Preset| {
    preset.set(value);
    notice.set(String::new());
    rebuild();
  };

  let active_input = Memo::new(move |_| {
    let ws: Option<Vec<Wire>> = wires.get().iter().map(WireRow::to_wire).collect();
    let ws = ws?;
    if ws.is_empty() {
      return None;
    }
    let (wire, at) = feed.get();
    let wire = wire.min(ws.len().saturating_sub(1));
    let ls: Option<Vec<Load>> = loads.get().iter().map(LoadRow::to_load).collect();
    let ls = ls?;
    // 数值参数先按「控件范围」校验：非法时宁可不出结果，也不拿默认值冒充用户输入
    // （频率 14.1 / 主尺寸 10.1 / 半径 2 mm 这些回退值只服务于解析，不服务于求解）。
    let geometry_valid = if preset.get().needs_spacing() {
      in_range(&spacing_m.get(), SPACING_M_RANGE)
    } else {
      in_range(&height_m.get(), HEIGHT_M_RANGE)
    };
    let ground_valid = ground_kind.get() != 2
      || (in_range(&eps_r.get(), EPS_R_RANGE) && in_range(&sigma_ground.get(), SIGMA_RANGE));
    let params_valid = in_range(&freq_mhz.get(), FREQ_MHZ_RANGE)
      && in_range(&len_m.get(), MAIN_SIZE_M_RANGE)
      && in_range(&radius_mm.get(), RADIUS_MM_RANGE)
      && geometry_valid
      && ground_valid;
    if !params_valid {
      return None;
    }
    Some(NecInput {
      wires: ws,
      feeds: vec![Feed {
        wire,
        at,
        volts: 1.0,
      }],
      loads: ls,
      freq_hz: freq_hz(),
      ground: ground(),
      conductivity: sigma_wire(),
    })
  });
  // ── 求解（输入防抖 + 让出一帧） ───────────────────────────────
  // 矩量法求解要重装阻抗矩阵并扫整个方向图，是页面上最贵的一步；几何/频率输入框每敲
  // 一个字符都会让 `active_input` 变化，逐键求解会卡住主线程。这里把输入镜像到
  // `settled_input`，只在停止输入 250 ms 后求解一次。
  //
  // 求解放进 `spawn_local`，先在状态条上把「求解中」画出来、让出一帧再算 ——
  // 这只是让状态先可见，**求解本身仍在主线程同步执行**（没有 Worker），算的那几十毫秒
  // 页面照样卡住。代数用递增的世代号：慢的那次算完发现已经过期就丢弃，
  // 不把旧输入的结果写回界面。命中会话缓存（`LAST_SOLVE`）时不走异步，直接同步写入，
  // 回到本页不会闪一帧空结果。
  let settled_input = RwSignal::new(active_input.get_untracked());
  let settled_lines = RwSignal::new(core_lines.get_untracked());
  let initial_input = active_input.get_untracked();
  let initial_lines = core_lines.get_untracked();
  let initial_cached = initial_input
    .as_ref()
    .map_or(Some(None), |i| cached_solve(i, &initial_lines));
  let solve_phase = RwSignal::new(match &initial_cached {
    Some(Some(_)) => SolvePhase::Solved,
    Some(None) => SolvePhase::Unsolved,
    None => SolvePhase::Solving,
  });
  let raw_result = RwSignal::new(initial_cached.clone().flatten());
  let solve_gen = StoredValue::new(0u64);

  let spawn_solve = move |input: Option<NecInput>, lines: Vec<TransmissionLine>| {
    // 页面已离开时 `StoredValue` 已释放：整个函数都是「尝试」，不能 panic。
    let Some(prev) = solve_gen.try_get_value() else {
      return;
    };
    let generation = prev.wrapping_add(1);
    let _ = solve_gen.try_set_value(generation);
    let Some(input) = input else {
      let _ = raw_result.try_set(None);
      let _ = solve_phase.try_set(SolvePhase::Unsolved);
      return;
    };
    if let Some(hit) = cached_solve(&input, &lines) {
      let phase = if hit.is_some() {
        SolvePhase::Solved
      } else {
        SolvePhase::Unsolved
      };
      let _ = raw_result.try_set(hit);
      let _ = solve_phase.try_set(phase);
      return;
    }
    let _ = solve_phase.try_set(SolvePhase::Solving);
    spawn_local(async move {
      // 让出一帧：状态条先画出「求解中」再开始占主线程。
      sleep(0).await;
      let solved = solve_cached(&input, &lines);
      // 页面已离开或这次求解已被更新的输入取代：丢弃。
      if solve_gen.try_get_value() != Some(generation) {
        return;
      }
      let phase = if solved.is_some() {
        SolvePhase::Solved
      } else {
        SolvePhase::Unsolved
      };
      // `try_set` 返回 `Some(原值)` 表示信号已释放（页面已离开）；`None` 才是写入成功。
      if raw_result.try_set(solved).is_some() {
        return;
      }
      let _ = solve_phase.try_set(phase);
    });
  };
  // 首屏没命中缓存：状态先显示「求解中」，第一帧画完之后再真正开始算。
  if initial_cached.is_none() {
    crate::after_paint::after_next_paint(move || spawn_solve(initial_input, initial_lines));
  }

  Effect::new(move |_| {
    let input = active_input.get();
    let lines = core_lines.get();
    if input == settled_input.get_untracked() && lines == settled_lines.get_untracked() {
      return;
    }
    debounce("nec-solve", 250, move || {
      let input = active_input.get_untracked();
      let lines = core_lines.get_untracked();
      let _ = settled_input.try_set(input.clone());
      let _ = settled_lines.try_set(lines.clone());
      spawn_solve(input, lines);
    });
  });
  // 定时器回调会在离开页面后触发，那时信号已释放 —— 必须撤销。
  on_cleanup(|| cancel_debounce("nec-solve"));

  // 结果按输入在会话内缓存（`solve_cached`）。`Memo` 是惰性的：读它的结果区都包在
  // `Deferred` 里（见下方视图），所以首次求解发生在新页面第一帧画出来之后，不挡换页。
  let result = Memo::new(move |_| raw_result.get());
  // 状态条 / 结果区读的「机器状态」：求解中优先；其次输入与已提交值不一致即为待更新。
  let phase = Memo::new(move |_| {
    let current = solve_phase.get();
    if current == SolvePhase::Solving {
      return SolvePhase::Solving;
    }
    if active_input.get() != settled_input.get() || core_lines.get() != settled_lines.get() {
      return SolvePhase::Stale;
    }
    current
  });

  // ── 导入 / 导出 ───────────────────────────────────────────────
  // 把一份求解输入铺进各张表：`.nec` 导入、方案库交接与设计存档三条入口共用，
  // 保证口径完全一致。`exact` 决定格子里写几位：`.nec` 的位置是按段号吸附出来的
  // （`0.30952380952…`），写短一点好读；存档要的是「存什么回来就是什么」，不舍入。
  let apply_input = move |input: &NecInput, exact: bool| {
    let fmt = move |v: f64, digits: usize| {
      if exact {
        super::exact(v)
      } else {
        format!("{v:.digits$}")
      }
    };
    wires.set(if exact {
      input
        .wires
        .iter()
        .map(|w| WireRow::from_wire_exact(id_gen(), w))
        .collect()
    } else {
      initial(&input.wires)
    });
    loads.set(
      input
        .loads
        .iter()
        .map(|l| LoadRow {
          id: id_gen(),
          wire: (l.wire + 1).to_string(),
          at: fmt(l.at, 4),
          r_ohm: fmt(l.r_ohm, 3),
          l_uh: fmt(l.l_uh, 3),
          c_pf: fmt(l.c_pf, 3),
        })
        .collect(),
    );
    ground_kind.set(match input.ground {
      Ground::Free => 0,
      Ground::Perfect => 1,
      Ground::Lossy { .. } => 2,
    });
    if let Ground::Lossy { eps_r: e, sigma } = input.ground {
      eps_r.set(fmt(e, 3));
      sigma_ground.set(fmt(sigma, 5));
    }
    freq_mhz.set(fmt(input.freq_hz / 1e6, 4));
    // 馈电点必须一起搬过来。`feed` 是独立信号，只有 `rebuild()`（点预设 / 改参数）才会写它；
    // 漏掉这一句的话，导入端馈（`efhw-40m`）或馈电不在 0 号导线上的模板（`yagi3-2m`）之后，
    // 仍按旧的 `(0, 0.5)` 馈电 —— 阻抗、驻波比、增益全是错的，界面上还看不出来。
    let first = input.feeds.first().map_or((0, 0.5), |x| (x.wire, x.at));
    feed.set(first);
    preset.set(match first {
      (0, at) if at > 0.45 && at < 0.55 => Preset::Dipole,
      _ => Preset::Vertical,
    });
  };
  // 核心的传输线 → 表格行（导线序号在表格里从 1 起）。导入 `.nec` 与载回存档共用。
  let set_lines = move |src: &[TransmissionLine]| {
    lines.set(
      src
        .iter()
        .map(|l| LineRow {
          id: id_gen(),
          wire_a: (l.wire_a + 1).to_string(),
          at_a: super::exact(l.at_a),
          wire_b: (l.wire_b + 1).to_string(),
          at_b: super::exact(l.at_b),
          z0: super::exact(l.z0),
          length_m: super::exact(l.length_m),
          vf: super::exact(l.velocity_factor),
        })
        .collect(),
    );
  };
  let apply_nec = move |text: &str| -> bool {
    match parse_nec(text) {
      Some(f) => {
        apply_input(&f.input, false);
        // `TL` 卡导入后进传输线表；文件里没有 `TL` 时清空表格 —— 留着上一个模型的线，
        // 算的就不是文件里的模型了。
        set_lines(&f.lines);
        notice.set(if f.ignored.is_empty() {
          t("tools.nec-imported")
        } else {
          tf("tools.nec-ignored-cards", &[&f.ignored.join(", ")])
        });
        true
      }
      None => {
        notice.set(t("tools.nec-parse-failed"));
        false
      }
    }
  };
  let do_import = Callback::new(move |()| {
    apply_nec(&nec_text.get());
  });

  // 方案库交接：从 `/antenna-diy`、`/practical-antennas` 点「在求解器中打开」时，
  // 那边把模板 id 写进 localStorage 再跳过来；这里挂载时取走并清除。
  // 只认 id，正文与名字都从 `nec_templates` 取 —— 单一来源，改名不会对不上。
  if let Some(id) = take_nec_template() {
    match nec_template(&id) {
      Some(found) => {
        if apply_nec(found.text) {
          notice.set(tf("tools.nec-template-loaded", &[found.name]));
        }
      }
      None => notice.set(t("tools.nec-template-invalid")),
    }
  }
  // 设计存档载回：除了几何与地面，还要把 `.nec` 不承载的两样一起恢复 —— 导线材质与传输线。
  let load_design = Callback::new(
    move |(input, saved_lines, name): (NecInput, Vec<TransmissionLine>, String)| {
      apply_input(&input, true);
      // 材质表只有四档，存档里的电导率必然来自其中之一；对不上（手改过的存档）按铜处理。
      let found = MATERIALS.iter().position(|(_, s)| *s == input.conductivity);
      material.set(found.unwrap_or(1));
      set_lines(&saved_lines);
      let loaded = tf("tools.nec-archive-loaded", &[&name]);
      // 悄悄换成铜会让结果与存档当时看到的对不上，要明说。
      notice.set(if found.is_some() {
        loaded
      } else {
        format!("{loaded} {}", t("tools.nec-archive-material-fallback"))
      });
    },
  );
  let do_export = Callback::new(move |()| match active_input.get() {
    Some(input) => {
      nec_text.set(to_nec_with_lines(&input, &core_lines.get()));
      notice.set(t("tools.nec-exported"));
    }
    None => notice.set(t("tools.nec-parse-failed")),
  });

  // ── 表格操作 ─────────────────────────────────────────────────
  // 新增导线：复制最后一根并沿「垂直于它自身」的方向平移 1 m。
  // 直接复制端点会得到零长度导线（求解直接失败），用户还要手工改三格才能用。
  let add_wire = Callback::new(move |()| {
    let row = match wires.get().last().and_then(WireRow::to_wire) {
      Some(w) => {
        let dx = w.b[0] - w.a[0];
        let dy = w.b[1] - w.a[1];
        let dz = w.b[2] - w.a[2];
        let n = (dx * dx + dy * dy + dz * dz).sqrt().max(1e-9);
        // 与导线夹角最大的坐标轴方向作为平移方向。
        let offset = if (dy / n).abs() < 0.9 {
          [0.0, 1.0, 0.0]
        } else {
          [1.0, 0.0, 0.0]
        };
        let shift = |p: [f64; 3]| [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]];
        let moved = Wire::new(shift(w.a), shift(w.b), w.radius, w.segments);
        WireRow::from_wire(id_gen(), &moved)
      }
      None => WireRow::from_wire(
        id_gen(),
        &Wire::new([-5.0, 0.0, 0.0], [5.0, 0.0, 0.0], 0.002, 20),
      ),
    };
    wires.update(|w| w.push(row));
  });
  let remove_wire = Callback::new(move |id: usize| wires.update(|w| w.retain(|r| r.id != id)));
  let add_load = Callback::new(move |()| {
    loads.update(|l| {
      l.push(LoadRow {
        id: id_gen(),
        wire: "1".into(),
        at: "0.500".into(),
        r_ohm: "0".into(),
        l_uh: "10".into(),
        c_pf: "0".into(),
      });
    });
  });
  let remove_load = Callback::new(move |id: usize| loads.update(|l| l.retain(|r| r.id != id)));

  // 现代风：整页按 S9 设计板重排（页头 → 吸顶求解条 → A/B/C 三栏 → 分析 → 存档）。
  // 状态与回调全部交给 `modern/`，两套皮肤共用同一份求解、存储与导入导出逻辑。
  let workbench = NecWorkbench {
    preset,
    freq_mhz,
    len_m,
    height_m,
    spacing_m,
    radius_mm,
    wires,
    loads,
    lines,
    core_lines,
    ground_kind,
    eps_r,
    sigma_ground,
    material,
    feed,
    notice,
    nec_text,
    active_input,
    settled_input,
    settled_lines,
    result,
    phase,
    freq_hz: Signal::derive(freq_hz),
    radius_m: Signal::derive(radius),
    row_factory,
    new_id: Callback::new(move |()| id_gen()),
    on_preset: Callback::new(move |p: Preset| apply_preset(p)),
    on_rebuild: Callback::new(move |()| rebuild()),
    add_wire,
    remove_wire,
    add_load,
    remove_load,
    do_import,
    do_export,
    load_design,
  };
  if crate::kit::is_modern_at_mount() {
    return view! { <super::modern::ModernNecPage wb=workbench /> }.into_any();
  }

  view! {
    // 页头走 `PageHeader`：标题字体（`pxl-title`）、吸顶、主色左轨只有一份来源；
    // 长说明仍留在正文里（塞进副标题会把吸顶栏撑成三行）。
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=Signal::derive(move || t("tools.nec-antenna-solver"))
        subtitle=Signal::derive(String::new)
      />
      <PageContainer class="space-y-4">
      <p class=NOTE>
        {move || t("tools.nec-solves-wire-antennas")}
      </p>

      <ChipGroup
        value=Signal::derive(move || preset.get().key().to_owned())
        on_change=Callback::new(move |v: String| {
          if let Some(p) = PRESETS.into_iter().find(|p| p.key() == v) {
            apply_preset(p);
          }
        })
      >
        {PRESETS.iter().map(|&p| chip(p)).collect_view()}
      </ChipGroup>

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <NumField label=Signal::derive(move || t("log.frequency-mhz"))
          value=freq_mhz step=0.1 min=FREQ_MHZ_RANGE.0 max=FREQ_MHZ_RANGE.1 />
        <NumField label=Signal::derive(move || t("tools.nec-main-dimension"))
          value=len_m step=0.1 min=MAIN_SIZE_M_RANGE.0 max=MAIN_SIZE_M_RANGE.1
          on_input=Some(Callback::new(move |_: String| rebuild())) />
        {move || {
          if preset.get().needs_spacing() {
            view! {
              <NumField label=Signal::derive(move || t("tools.nec-element-spacing"))
                value=spacing_m step=0.1 min=SPACING_M_RANGE.0 max=SPACING_M_RANGE.1
          on_input=Some(Callback::new(move |_: String| rebuild())) />
            }
            .into_any()
          } else {
            view! {
              <NumField label=Signal::derive(move || t("tools.nec-height"))
                value=height_m step=0.5 min=HEIGHT_M_RANGE.0 max=HEIGHT_M_RANGE.1
          on_input=Some(Callback::new(move |_: String| rebuild())) />
            }
            .into_any()
          }
        }}
        <NumField label=Signal::derive(move || t("tools.nec-wire-radius"))
          value=radius_mm step=0.1 min=RADIUS_MM_RANGE.0 max=RADIUS_MM_RANGE.1
          on_input=Some(Callback::new(move |_: String| rebuild())) />
      </div>
      <p class=NOTE>{move || t("tools.nec-preset-note")}</p>

      <DesignSection
        freq_mhz=freq_mhz
        wires=wires
        feed=feed
        row_factory=row_factory
        radius_m=Signal::derive(radius)
        ground_kind=ground_kind
      />

      <WireCanvas wires=wires new_id=Callback::new(move |_| id_gen()) feed=feed />

      <WireTable wires=wires on_add=add_wire on_remove=remove_wire />

      <LoadTable loads=loads on_add=add_load on_remove=remove_load />

      <GroundMaterialSection
        ground_kind=ground_kind
        eps_r=eps_r
        sigma_ground=sigma_ground
        material=material
      />

      <ImportExportSection nec_text=nec_text on_import=do_import on_export=do_export />

      <DesignArchiveSection current=active_input lines=core_lines on_load=load_design />

      {move || {
        let msg = notice.get();
        if msg.is_empty() {
          ().into_any()
        } else {
          view! { <p class=NOTE>{msg}</p> }.into_any()
        }
      }}

      // 结果区、三维方向图、扫频、NVIS、方向表都读求解结果：矩量法一次求解（装阻抗矩阵 + 扫 2664 个方向）
      // 是这一页最贵的一步，首帧之后再挂，换页时先把输入区画出来。
      //
      // 六块各包一层 `Deferred`，而不是共用一个：同一个 `Deferred` 里的内容在**同一个任务**里挂完，
      // 求解结果有缓存的再次进入也要 100 ms 以上（4 倍降速）；每块自己排一次 `after_next_paint`，
      // 就落在各自的任务里，主线程在块与块之间能喘口气、响应点按。
      // 第一块（结果区）最先读到 `result`，首次求解的代价落在它那一个任务里。
      <Deferred>
        <ResultSection
          result=result
          freq_hz=Signal::derive(freq_hz)
          len_m=Signal::derive(len)
          ground_kind=ground_kind
          phase=phase
        />
      </Deferred>

      <Deferred>
        <Pattern3d result=result />
      </Deferred>

      // 扫频同样订阅「稳定后的输入」：否则每敲一个字符都会重跑一次整段频带的求解。
      <Deferred>
        <SweepSection input=settled_input lines=core_lines />
      </Deferred>

      <Deferred>
        <LinesSection lines=lines new_id=Callback::new(move |_| id_gen()) />
      </Deferred>

      <Deferred>
        <NvisSection result=result />
      </Deferred>

      <Deferred>
        <DirectionTable result=result />
      </Deferred>
      </PageContainer>
    </div>
  }.into_any()
}
