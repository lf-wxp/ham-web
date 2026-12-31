//! `ham-web-tools`：构建与题库维护命令行工具。
//!
//! 常用入口见 `Makefile.toml`（`cargo make <task>`），也可直接运行：
//!
//! ```text
//! cargo run -p ham-web-tools -- <SUBCOMMAND> --help
//! ```

mod cn_map;
mod csv;
mod data_sync;
mod dataset;
mod dxcc;
mod dxcc_map;
mod e2e_coverage;
mod explanations;
mod fsutil;
mod geojson;
mod i18n;
mod icons;
mod knowledge_i18n;
mod line_rules;
mod pixel;
mod postbuild;
mod provenance;
mod psk31_gen;
mod readme_check;
mod size_check;
mod spectrum_gen;
mod structure_check;
mod ui_check;

use std::path::PathBuf;

use anyhow::{Result, bail};
use clap::{Parser, Subcommand};

const DEFAULT_REMOTE: &str =
  "https://raw.githubusercontent.com/xiedada05/crac-amateur-radio-exam-questions-2025-csv/main";

#[derive(Debug, Parser)]
#[command(
  name = "ham-web-tools",
  version,
  about = "业余无线电考试模拟：构建与题库维护工具"
)]
struct Cli {
  /// 项目根目录（默认自动向上查找 Makefile.toml）
  #[arg(long, global = true, env = "HAM_WEB_ROOT")]
  root: Option<PathBuf>,

  #[command(subcommand)]
  command: Command,
}

#[derive(Debug, Subcommand)]
enum Command {
  /// 只供 cargo-make 在本次构建内复用 Cargo 选出的工具，不假设 target 布局。
  #[command(hide = true)]
  PrintExecutable,
  /// 从 CSV 数据源构建题库 JSON 与题目图片（public/questions）
  Dataset {
    /// 本地数据集目录（优先于远程）
    #[arg(long, env = "DATASET_DIR")]
    dataset_dir: Option<PathBuf>,
    /// 远程数据集基础地址
    #[arg(long, env = "DATASET_REMOTE", default_value = DEFAULT_REMOTE)]
    remote: String,
  },
  /// 把 explanations.json 中的解析重新应用到已构建的题库 JSON（无需联网）
  ApplyExplanations,
  /// 按题目 ID 批量合并解析到 explanations.json
  AddExplanations {
    /// 形如 {"A-1": "解析…", "B-5": "解析…"} 的 JSON 文件
    batch: PathBuf,
  },
  /// 用术语表 data/glossary/ 中 inject=true 的词条为解析注入通俗解释（幂等）
  EnhanceExplanations,
  /// 清理解析中重复或错位的术语括注（同一条里只保留首次出现，并删除注进更长词语内部的释义）
  DedupeExplanations,
  /// 把已提交题库按排版规则归一化，并迁移解析表 key（不重新下载 CSV）
  NormalizeQuestions {
    /// 迁移明细输出路径
    #[arg(long)]
    report: Option<PathBuf>,
  },
  /// 对齐同一道题多指纹变体的解析文本（只保留最详细的一条）
  SyncExplanations {
    /// 合并明细（保留/丢弃的文本）输出路径
    #[arg(long)]
    report: Option<PathBuf>,
  },
  /// 校验 data/glossary/（分类、参见、重复、括号等）并输出统计
  CheckGlossary,
  /// 校验解析表：答案一致性、重复/错位注入、裸释义、同题多版本分叉
  CheckExplanations,
  /// 界面规范守卫：已失效的圆角类、原生表单控件、类名工厂残留等（docs/ui/pixel.md §11）
  CheckUi,
  /// 结构与架构守卫：一文件一组件、手写吸顶偏移、散落 alert()、core 碰浏览器 API、crate 反向依赖、panic 宏（docs/engineering/code-quality.md）
  CheckStructure,
  /// e2e 覆盖对账：coverage-targets.json 的每条核心旅程必须能在 spec 里命中
  CheckE2e,
  /// README 对账：Worker 数量、build-*-worker 任务清单、路由数、docs 链接与章节引用
  CheckReadme,
  /// 数据产物来源戳的离线一致性（产物有无戳、依赖摘要是否还对得上）
  CheckDataSync,
  /// 给已存在的产物补写来源戳（内容不动；用于引入戳之前生成的旧产物）
  StampData,
  /// 数据新鲜度：比对上游（需联网；连不上只报告，不判失败）
  CheckDataFreshness {
    /// 只检查指定数据源（dxcc / dxcc-map / cn-map / dataset），默认全部
    #[arg(long, value_delimiter = ',')]
    only: Vec<String>,
    /// 上游连不上时也判失败（CI 定时任务用；本地默认放行）
    #[arg(long)]
    strict: bool,
  },
  /// 时效性数据的核对日期是否过期（离线；人工转录的法规 / 器材 / 磁环 / 成本档位）
  CheckDataStaleness {
    /// 允许的最大月龄，超过即判失败
    #[arg(long, default_value_t = 6)]
    max_months: i64,
    /// 只对「到期」告警、不失败（日期读不出来 / 在未来仍然失败）；给每个 PR 都跑的 `check` 用
    #[arg(long)]
    warn_only: bool,
  },
  /// 校验 data/i18n/ 的 en / es 词典（重复 key、占位符数量、死条目）并统计按域覆盖率
  CheckI18n {
    /// 导出「源码里有但词典里没有」的文案模板（{zh, text}）
    #[arg(long)]
    missing: Option<PathBuf>,
    /// 列出数据驱动的调用点（`t(变量)` / `tf(label, …)`）：取值来自数据表，静态扫描看不到
    #[arg(long)]
    dynamic_calls: bool,
    /// 导出复数候选（{key, zh, text:{one,other}, calls, uses_tp}），填好可直接 add-i18n
    #[arg(long)]
    plural_candidates: Option<PathBuf>,
    /// 配合 --missing / --plural-candidates 使用的语言（en / es）
    #[arg(long, default_value = "en")]
    lang: String,
  },
  /// 生成运行时语言包 public/data/i18n/{lang}.json（前端启动时按语言拉取）
  I18nPack,
  /// 合并已填写的界面文案模板回 data/i18n/{lang}/{domain}.json（按调用点自动定位域）
  AddI18n {
    /// 已填写的模板文件（{zh, text}）
    batch: PathBuf,
    /// 目标语言（en / es）
    #[arg(long, default_value = "en")]
    lang: String,
  },
  /// 列出 crates/core 中含中文的模块（按字符数从大到小），供决定先翻哪个
  KnowledgeI18nInventory,
  /// 导出某模块的待译模板（{zh, text}，text 留空表示未翻）
  KnowledgeI18nMissing {
    /// core 模块名，如 `wspr`
    #[arg(long)]
    module: String,
    /// 目标语言（en / es）
    #[arg(long, default_value = "en")]
    lang: String,
    /// 模板输出路径
    #[arg(long, default_value = "tmp/knowledge-i18n.json")]
    output: PathBuf,
  },
  /// 合并已填写的模板回 data/knowledge-i18n/
  KnowledgeI18nAdd {
    /// core 模块名
    #[arg(long)]
    module: String,
    /// 目标语言（en / es）
    #[arg(long, default_value = "en")]
    lang: String,
    /// 已填写的模板文件
    batch: PathBuf,
  },
  /// 校验知识库译文：中文原文作 key，源码改过句子后译文就命中不到（静默回退中文）
  KnowledgeI18nCheck,
  /// 查看某模块某语言的翻译覆盖率
  KnowledgeI18nCoverage {
    /// core 模块名
    #[arg(long)]
    module: String,
    /// 目标语言（en / es）；省略时两种语言都看
    #[arg(long)]
    lang: Option<String>,
  },
  /// 统计缺失解析的题目，并导出待填写模板
  MissingExplanations {
    /// 仅统计某个题库（A/B/C）；不指定时额外包含 full 题库
    #[arg(long)]
    bank: Option<ham_web_core::Bank>,
    /// 导出 {"id": ""} 模板，填写后可直接用 add-explanations 合并
    #[arg(long)]
    output: Option<PathBuf>,
    /// 导出题目上下文（题干/选项/答案）供人工或 AI 撰写解析
    #[arg(long)]
    context: Option<PathBuf>,
    /// 导出数量上限
    #[arg(long)]
    limit: Option<usize>,
  },
  /// 由 cty.csv 生成内置 DXCC 前缀表（crates/core/data/dxcc.txt）
  Dxcc {
    /// 本地 cty.csv（默认从 country-files.com 下载）
    #[arg(long)]
    input: Option<PathBuf>,
    /// 下载地址
    #[arg(long, default_value = dxcc::DEFAULT_URL)]
    url: String,
  },
  /// 由 Natural Earth 国界 GeoJSON 生成 DXCC 实体边界（public/dxcc-entities.bin）
  DxccMap {
    /// 本地 GeoJSON（默认从 Natural Earth 下载）
    #[arg(long)]
    input: Option<PathBuf>,
    /// 下载地址
    #[arg(long, default_value = dxcc_map::DEFAULT_URL)]
    url: String,
  },
  /// 由 Natural Earth 州省 GeoJSON 生成中国省级边界（public/cn-provinces.bin）
  CnMap {
    /// 本地 GeoJSON（默认从 Natural Earth 下载）
    #[arg(long)]
    input: Option<PathBuf>,
    /// 下载地址
    #[arg(long, default_value = cn_map::DEFAULT_URL)]
    url: String,
  },
  /// 生成像素图标与精灵的数据文件（icons/pixel/{icon_paths,sprite_data}.rs）
  PixelSprites {
    /// pixelarticons 的 svg 目录；不给则只重新生成精灵（sprite_data.rs），图标原样不动
    #[arg(long, env = "PIXELARTICONS_DIR")]
    pixelarticons: Option<PathBuf>,
  },
  /// 按仓库语料把像素字体子集化成 woff2 分片（public/fonts/pixel-*.woff2 + style/pixel/fonts-pixel.css）
  PixelFonts {
    /// 放原始 TTF 的目录（见 public/fonts/LICENSES 的下载地址）
    #[arg(long, env = "FONT_SRC")]
    src: PathBuf,
  },
  /// 由配色方案表生成 style/pixel/schemes.css 并审计对比度（--check 只校验）
  PixelSchemes {
    /// 只校验：schemes.css 要与方案表一致、对比度要达标；否则退出码为 1
    #[arg(long)]
    check: bool,
  },
  /// 一次性校验全部像素风生成物：调色板文字色阶 + 配色方案（只读，适合挂进 check / CI）
  PixelCheck,
  /// 校正像素调色板里的文字色阶，使其在所有表面上满足 WCAG AA（--check 只审计）
  PixelPalette {
    /// 只审计、不写文件；有不达标项时退出码为 1
    #[arg(long)]
    check: bool,
  },
  /// 由 public/ 下的图标设计源生成全平台站点图标（PWA / Apple Touch / Windows 图块 / badge / 主题图标）与 favicon.ico
  Icons,
  /// 生成合成 PSK31 测试样本 WAV（用于手动测试 /psk-decode）
  GenPsk31 {
    /// 输出 WAV 路径
    #[arg(long, default_value = "tmp/psk31-sample.wav")]
    output: PathBuf,
    /// 要编码的文本
    #[arg(long, default_value = "CQ CQ CQ DE BG4XXX BG4XXX K")]
    text: String,
    /// 采样率（Hz）
    #[arg(long, default_value = "8000")]
    rate: u32,
    /// 载波频率（Hz）
    #[arg(long, default_value = "1000")]
    center: f32,
    /// 载波频偏（Hz，模拟真实接收）
    #[arg(long, default_value = "0")]
    offset: f32,
    /// 噪声标准差（0 表示无噪声）
    #[arg(long, default_value = "0.1")]
    noise: f32,
  },
  /// 生成合成频谱测试样本 WAV（用于手动测试 /sdr-waterfall）
  GenSpectrum {
    /// 输出 WAV 路径
    #[arg(long, default_value = "tmp/spectrum-sample.wav")]
    output: PathBuf,
    /// 采样率（Hz）
    #[arg(long, default_value = "8000")]
    rate: u32,
    /// 时长（秒）
    #[arg(long, default_value = "2.0")]
    seconds: f32,
    /// 音调列表，逗号分隔的「频率:幅度」，如 700:0.8,1500:0.5
    #[arg(long, default_value = "700:0.8,1500:0.5,3000:0.3")]
    tones: String,
    /// 噪声幅度（0 表示无噪声）
    #[arg(long, default_value = "0.05")]
    noise: f32,
  },
  /// 读取 WAV 并做频谱分析，打印峰值频率（验证测试样本）
  AnalyzeSpectrum {
    /// 输入 WAV 路径
    #[arg(long, default_value = "tmp/spectrum-sample.wav")]
    input: PathBuf,
    /// 打印峰值数量
    #[arg(long, default_value = "5")]
    peaks: usize,
  },
  /// Trunk 构建后处理：生成 Service Worker、sitemap.xml，并替换站点地址
  Postbuild {
    /// 构建产物目录
    #[arg(long, default_value = "dist")]
    dist: PathBuf,
    /// 站点地址（用于 Open Graph 与 sitemap）
    #[arg(long, env = "SITE_URL", default_value = "https://ham.onlyxp.me")]
    site_url: String,
  },
  /// 性能预算：按 perf-budget.json 校验 release 产物的 br 压缩后体积
  SizeCheck {
    /// 构建产物目录
    #[arg(long, default_value = "dist")]
    dist: PathBuf,
  },
}

fn main() -> Result<()> {
  let cli = Cli::parse();
  let root = fsutil::project_root(cli.root)?;
  let paths = fsutil::Paths::new(&root);

  match cli.command {
    Command::PrintExecutable => {
      println!("{}", std::env::current_exe()?.display());
      Ok(())
    }
    Command::Dataset {
      dataset_dir,
      remote,
    } => dataset::build(&paths, dataset_dir.as_deref(), &remote),
    Command::ApplyExplanations => explanations::apply(&paths),
    Command::AddExplanations { batch } => explanations::add(&paths, &batch),
    Command::EnhanceExplanations => explanations::enhance(&paths),
    Command::DedupeExplanations => explanations::dedupe(&paths),
    Command::SyncExplanations { report } => explanations::sync(&paths, report.as_deref()),
    Command::NormalizeQuestions { report } => {
      dataset::normalize_committed(&paths, report.as_deref())
    }
    Command::CheckGlossary => explanations::check_glossary(&paths),
    Command::CheckExplanations => explanations::check(&paths),
    Command::CheckUi => ui_check::check(&root),
    Command::CheckStructure => structure_check::check(&root),
    Command::CheckDataSync => data_sync::run(&root),
    Command::StampData => data_sync::backfill(&root),
    Command::CheckDataFreshness { only, strict } => data_sync::freshness(&root, &only, strict),
    Command::CheckDataStaleness {
      max_months,
      warn_only,
    } => data_sync::staleness(max_months, warn_only),
    Command::CheckE2e => {
      e2e_coverage::check(&root)?;
      Ok(())
    }
    // 放在 e2e 对账旁边：都是「文档 ↔ 代码」的机械一致性，改动 README 后跑同一条命令即可。
    Command::CheckReadme => readme_check::check(&root),
    Command::CheckI18n {
      missing,
      dynamic_calls,
      plural_candidates,
      lang,
    } => {
      // `--lang` 在任何模式下都先校验：`check-i18n --lang fr` 曾经被静默忽略（照样跑全量），
      // 而 `add-i18n --lang fr` 会直接报错 —— 同一个参数两种行为最容易让人写错语言。
      i18n::check_lang(&lang)?;
      if dynamic_calls {
        let v = i18n::dynamic_calls(&root)?;
        println!(
          "数据驱动的调用点 {} 处（`t(变量)`：取值来自 `crates/core` 数据表或页面中文常量表，\
           静态扫描看不到；译文覆盖由「界面中文都有译文」守）：",
          v.len()
        );
        for x in &v {
          println!("      {x}");
        }
        return Ok(());
      }
      if let Some(out) = plural_candidates {
        let n = i18n::export_plural_candidates(&root, &lang, &out)?;
        println!(
          "已导出 {n} 条复数候选 → {}（填好 one 后用 add-i18n 合并）",
          out.display()
        );
        let tp = i18n::reconcile_plural(&root, &lang)?;
        if !tp.missing_variants.is_empty() {
          println!(
            "  其中 {} 条已用 tp() 调用（count 已确认，优先补变体）",
            tp.missing_variants.len()
          );
        }
        return Ok(());
      }
      if let Some(out) = missing {
        let items = i18n::missing(&root, &lang)?;
        if let Some(dir) = out.parent() {
          std::fs::create_dir_all(dir)?;
        }
        // 带上中文原文作参考；`add-i18n` 只读 key 与 text，`zh` 字段仅给人看。
        let zh = i18n::zh_map(&root)?;
        let payload: Vec<serde_json::Value> = items
          .iter()
          .map(|k| {
            serde_json::json!({ "key": k, "zh": zh.get(k).cloned().unwrap_or_default(), "text": "" })
          })
          .collect();
        crate::fsutil::write_json(&out, &payload)?;
        println!("已导出 {} 条待译界面文案 → {}", items.len(), out.display());
        return Ok(());
      }
      if !i18n::run(&root)? {
        bail!("界面文案词典校验未通过");
      }
      Ok(())
    }
    Command::I18nPack => {
      let n = i18n::write_pack(&root)?;
      println!("已生成运行时语言包（en + es 共 {n} 条）");
      Ok(())
    }
    Command::AddI18n { batch, lang } => {
      let n = i18n::add(&root, &lang, &batch)?;
      println!("已合并 {n} 条界面文案（{lang}）");
      // 词典一变，语言包必须跟着刷新，否则改了译文线上不变。
      let packed = i18n::write_pack(&root)?;
      println!("已刷新运行时语言包（en + es 共 {packed} 条）");
      Ok(())
    }
    Command::KnowledgeI18nInventory => {
      let items = knowledge_i18n::inventory(&root)?;
      let total: usize = items.iter().map(|(_, n)| n).sum();
      println!(
        "crates/core 含中文模块 {} 个，合计 {} 字符\n",
        items.len(),
        total
      );
      for (m, n) in items.iter().take(20) {
        println!("  {n:>6}  {m}");
      }
      if items.len() > 20 {
        println!("  … 另有 {} 个模块", items.len() - 20);
      }
      Ok(())
    }
    Command::KnowledgeI18nMissing {
      module,
      lang,
      output,
    } => {
      let (p, n) = knowledge_i18n::export(&root, &module, &lang, &output)?;
      println!("已导出 {n} 条待译条目 → {}", p.display());
      Ok(())
    }
    Command::KnowledgeI18nAdd {
      module,
      lang,
      batch,
    } => {
      let n = knowledge_i18n::add(&root, &module, &lang, &batch)?;
      println!("已合并 {n} 条译文（{module}/{lang}）");
      Ok(())
    }
    Command::KnowledgeI18nCheck => {
      // `concat!` 拼出来的中文整句在词典里没有 key（导出只看得到片段），英文 / 西语界面会静默停在中文。
      let concats = knowledge_i18n::concat_violations(&root)?;
      if !concats.is_empty() {
        println!(
          "✗ `concat!` 里拼了中文 {} 处（译文以整句为 key，片段永远命中不到；改写成单个字面量）：",
          concats.len()
        );
        for c in &concats {
          println!("      {c}");
        }
        bail!("知识库译文校验未通过");
      }
      let drift = knowledge_i18n::drift(&root)?;
      if !drift.is_empty() {
        println!(
          "✗ 知识库译文 key 漂移 {} 条（源码改过，译文命中不到 → 页面上仍是中文）：",
          drift.len()
        );
        for d in &drift {
          println!("      {d}");
        }
        bail!("知识库译文校验未通过");
      }
      // 同一句中文在不同模块文件里译法不一致：flat 语言包只能留一个，postbuild 会 fail。
      // 这里提前拦住，并且一次列全（postbuild 只报第一条，修一条才知道下一条）。
      let conflicts = knowledge_i18n::conflicts(&root)?;
      if !conflicts.is_empty() {
        println!(
          "\n✗ 知识库译文跨模块取值不一致 {} 条（同一个中文 key 只能有一个译文）：",
          conflicts.len()
        );
        for c in &conflicts {
          println!("      {c}");
        }
        bail!("知识库译文校验未通过");
      }
      println!("✓ 知识库译文无 key 漂移 / 无跨模块取值冲突（en / es）");
      Ok(())
    }
    Command::KnowledgeI18nCoverage { module, lang } => {
      let langs: Vec<String> = match lang {
        Some(l) => vec![l],
        None => knowledge_i18n::LANGS
          .iter()
          .map(|s| (*s).to_owned())
          .collect(),
      };
      for l in langs {
        let (done, total) = knowledge_i18n::coverage(&root, &module, &l)?;
        let pct = if total == 0 {
          100.0
        } else {
          done as f64 * 100.0 / total as f64
        };
        println!("{module}/{l}: {done} / {total}（{pct:.1}%）");
      }
      Ok(())
    }
    Command::MissingExplanations {
      bank,
      output,
      context,
      limit,
    } => explanations::missing(&paths, bank, output.as_deref(), context.as_deref(), limit),
    Command::Dxcc { input, url } => dxcc::generate(&root, input.as_deref(), &url),
    Command::DxccMap { input, url } => dxcc_map::generate(&root, input.as_deref(), &url),
    Command::CnMap { input, url } => cn_map::generate(&root, input.as_deref(), &url),
    Command::Icons => icons::generate(&paths),
    Command::PixelSprites { pixelarticons } => {
      pixel::sprites::generate(&root, pixelarticons.as_deref())
    }
    Command::PixelFonts { src } => pixel::fonts::generate(&root, &src),
    Command::PixelSchemes { check } => pixel::schemes::run(&root, check),
    Command::PixelCheck => {
      pixel::palette::run(&root, true)?;
      pixel::schemes::run(&root, true)
    }
    Command::PixelPalette { check } => pixel::palette::run(&root, check),
    Command::GenPsk31 {
      output,
      text,
      rate,
      center,
      offset,
      noise,
    } => psk31_gen::generate(&output, &text, rate, center + offset, noise),
    Command::GenSpectrum {
      output,
      rate,
      seconds,
      tones,
      noise,
    } => {
      let tones = spectrum_gen::parse_tones(&tones)?;
      spectrum_gen::generate(&output, rate, seconds, &tones, noise)
    }
    Command::AnalyzeSpectrum { input, peaks } => spectrum_gen::analyze(&input, peaks),
    Command::Postbuild { dist, site_url } => {
      let dist = if dist.is_absolute() {
        dist
      } else {
        root.join(dist)
      };
      postbuild::run(&root, &dist, &site_url)
    }
    Command::SizeCheck { dist } => {
      let dist = if dist.is_absolute() {
        dist
      } else {
        root.join(dist)
      };
      size_check::run(&root, &dist)
    }
  }
}
