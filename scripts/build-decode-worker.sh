#!/bin/sh
# 每个 Cargo 目录独立缓存解码 Web Worker；Trunk 发布前只接收本次确认过的完整文件对。
#
# 用法：sh scripts/build-decode-worker.sh [<codec> ...]
#       codec 取自 crates/*-worker（清单见 scripts/decode-workers.sh）；不传参则构建全部。
#
# `--trunk` 只供 Trunk 的 post_build 钩子使用；单独跑某个 codec 时只更新缓存。
# wasm-bindgen CLI 版本必须与 Cargo.lock 里的 crate 一致，装错不会编译失败，只会在运行时
# 让胶水与 wasm 不匹配。
# `-u`：后面有一堆 ${VAR} 展开（版本号、codec 名），变量名打错时应该立刻报错，
# 而不是拿空串继续往下跑。
set -eu
export CDPATH=
publish=
if [ "${1:-}" = --trunk ]; then
  publish=$(cd -P "${TRUNK_STAGING_DIR:?缺少 Trunk 暂存目录}" && pwd -P)
  shift
fi
cd -P "$(dirname "$0")/.."

if [ $# -eq 0 ]; then
  # 先赋值再 `set --`：`set -- $(cmd)` 自身永远返回 0，`set -e` 拦不住 `cmd` 的失败——
  # 清单脚本在后面的 crate 报错之前已经输出了前几个 codec，那样只会悄悄构建前几个、甚至 0 个
  # （再退化成编译 default-members，报错很误导）。赋值语句会带出命令替换的退出码。
  list=$(sh scripts/decode-workers.sh)
  # shellcheck disable=SC2086 # 清单按空白分词是预期行为
  set -- $list
fi

for codec in "$@"; do
  case "$codec" in
    "" | *[!a-z0-9]*)
      echo "未知解码器：$codec（可选：$(sh scripts/decode-workers.sh | tr '\n' ' ')）" >&2
      exit 1
      ;;
  esac
  if [ ! -f "crates/${codec}-worker/Cargo.toml" ]; then
    echo "未找到 crates/${codec}-worker/Cargo.toml（可选：$(sh scripts/decode-workers.sh | tr '\n' ' ')）" >&2
    exit 1
  fi
done

WB_VERSION=$(awk -F'"' '/^name = "wasm-bindgen"$/{f=1; next} f && /^version = /{print $2; exit}' Cargo.lock)
# 空版本号常见于「Cargo.lock 还没生成」或锁文件格式变化：这时下面那句「版本不一致」
# 会把原因误报成版本漂移，单独拦一次并说清是锁文件找不到。
if [ -z "$WB_VERSION" ]; then
  echo "未能在 Cargo.lock 找到 wasm-bindgen 的版本（锁文件缺失或格式变化），请先在仓库根执行一次 cargo fetch" >&2
  exit 1
fi
if ! command -v wasm-bindgen >/dev/null 2>&1; then
  echo "未找到 wasm-bindgen CLI，请先执行 cargo make setup（或 cargo install wasm-bindgen-cli --version $WB_VERSION --locked）" >&2
  exit 1
fi
version=$(wasm-bindgen --version)
WB_INSTALLED=$(printf '%s\n' "$version" | awk '{print $2}')
if [ "$WB_INSTALLED" != "$WB_VERSION" ]; then
  echo "wasm-bindgen CLI 版本 $WB_INSTALLED 与 Cargo.lock 中的 $WB_VERSION 不一致，请执行 cargo install wasm-bindgen-cli --version $WB_VERSION --locked" >&2
  exit 1
fi

target_dir="${CARGO_TARGET_DIR:-target}"
profile="$target_dir/wasm32-unknown-unknown/wasm-release"
cache="$target_dir/ham-workers"
mkdir -p "$cache"
# Cargo 在 build 返回时就放锁。相同目标目录的另一次构建不能在 bindgen 或拷贝中途换掉输入。
exec 8>>"$cache/.publish-lock"
if command -v lockf >/dev/null 2>&1; then
  lockf -s 8
else
  flock 8
fi

pkgs=""
for codec in "$@"; do
  pkgs="$pkgs -p ham-web-${codec}-worker"
done
# 一次 cargo build 编全部（cargo 内部并行）；逐个 cargo 调用会让镜像构建多出十几次
# workspace 解析与锁竞争
# shellcheck disable=SC2086 # $pkgs 需要分词
cargo build --profile wasm-release --target wasm32-unknown-unknown $pkgs

# 指纹以文件对所在目录为基准，移入缓存前就能计算，临时路径不参与摘要。
if ! command -v sha256sum >/dev/null 2>&1; then
  sha256sum() { shasum -a 256 "$@"; }
fi
fingerprint() {
  printf '%s\n' "$WB_INSTALLED"
  sha256sum scripts/build-decode-worker.sh
  sha256sum <"$1"
  (cd "$2" && sha256sum "$js" "$wasm")
}

stage=$(mktemp -d "$cache/.build.XXXXXXXX")
pair=
trap 'rm -rf -- "$stage"; if [ -n "$pair" ]; then rm -rf -- "$pair"; fi' EXIT
generated=0
reused=0

for codec in "$@"; do
  input="$profile/ham_web_${codec}_worker.wasm"
  dir="$cache/$codec-worker"
  previous="$cache/.$codec-previous"
  js="${codec}_worker.js"
  wasm="${codec}_worker_bg.wasm"
  # 进程在两次改名之间被中断，下次持锁恢复旧目录。任何时候都不拆开替换一对文件。
  if [ -d "$previous" ]; then
    if [ ! -e "$dir" ]; then
      mv "$previous" "$dir"
    else
      mv "$previous" "$stage/$codec-stale"
    fi
  fi
  if [ "${HAM_WORKER_CACHE:-1}" != 0 ] && [ -s "$dir/.inputs" ] && \
     [ -s "$dir/$js" ] && [ -s "$dir/$wasm" ]; then
    fingerprint "$input" "$dir" >"$stage/expected"
  else
    : >"$stage/expected"
  fi
  if [ -s "$stage/expected" ] && cmp -s "$stage/expected" "$dir/.inputs"; then
    reused=$((reused + 1))
  else
    # 直接调用 Cargo 的进程不受发布锁约束，bindgen 和指纹必须读取同一份输入。
    cp "$input" "$stage/input.wasm"
    mkdir "$stage/new"
    # strip=symbols 会连 target_features 一起删；只让 bindgen 去掉 name / producers。
    wasm-bindgen --target no-modules --no-typescript \
      --remove-name-section --remove-producers-section \
      --out-dir "$stage/new" --out-name "${codec}_worker" "$stage/input.wasm"
    if [ ! -s "$stage/new/$js" ] || [ ! -s "$stage/new/$wasm" ]; then
      echo "${codec} 的 wasm-bindgen 产物不完整" >&2
      exit 1
    fi
    fingerprint "$stage/input.wasm" "$stage/new" >"$stage/new/.inputs"
    if [ -d "$dir" ]; then mv "$dir" "$previous"; fi
    if ! mv "$stage/new" "$dir"; then
      if [ -d "$previous" ]; then mv "$previous" "$dir"; fi
      exit 1
    fi
    if [ -d "$previous" ]; then mv "$previous" "$stage/$codec-old"; fi
    generated=$((generated + 1))
  fi
  if [ -n "$publish" ]; then
    # 只把两件成品拷入本轮 Trunk 的暂存区。拷贝失败会终止整轮发布，不触碰旧站点。
    if [ -e "$publish/$codec-worker" ]; then
      echo "Trunk 暂存区已存在 $codec-worker，拒绝混入其他来源的文件" >&2
      exit 1
    fi
    pair=$(mktemp -d "$publish/.worker.XXXXXXXX")
    cp "$dir/$js" "$dir/$wasm" "$pair/"
    mv "$pair" "$publish/$codec-worker"
    pair=
  fi
done
echo "Worker：重新生成 ${generated} 个，复用 ${reused} 个"
