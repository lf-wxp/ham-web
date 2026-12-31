#!/bin/sh
# Clippy 与单测共用解码器清单。先取退出码，清单生成失败不能退回默认成员。
set -eu
cd "$(dirname "$0")/.."
codecs=$(sh scripts/decode-workers.sh)
libs="-p ham-web-core -p ham-web-nec -p ham-web-dsp -p ham-web-wav"
wasm="-p ham-web-app"
for codec in $codecs; do
  # AFSK1200 等解码实现在 core，本身只有 Worker。
  if [ -f "crates/$codec/Cargo.toml" ]; then
    libs="$libs -p ham-web-$codec"
  fi
  wasm="$wasm -p ham-web-$codec-worker"
done
native="$libs -p ham-web-tools -p ham-web-server"

# 名单只含已校验的包名和 -p，按空白分词；不将用户提供的参数拼入名单。
# shellcheck disable=SC2086
case "$1" in
  clippy)
    cargo clippy --all-targets $native -- -D warnings
    cargo clippy --target wasm32-unknown-unknown $wasm -- -D warnings
    ;;
  test|check)
    # 两种执行器共用选包、特性分组和外部输入；只有库需要文档测试。
    mode=$1
    set -- $native -p ham-web-app --doc $libs
    if [ "$mode" = check ]; then set -- --clippy "$@"; fi
    node scripts/run-tests.mjs "$@"
    ;;
  dependents)
    # 清单取自各包的依赖声明，新增依赖 Core 的包不必改这里。App 的测试在宿主机编译，两个目标都查。
    manifests=$(grep -l '^ham-web-core[ .=]' crates/*/Cargo.toml)
    native= wasm=
    for manifest in $manifests; do
      name=ham-web-$(basename "${manifest%/Cargo.toml}")
      case "$name" in
        *-worker) wasm="$wasm -p $name" ;;
        ham-web-app) native="$native -p $name"; wasm="$wasm -p $name" ;;
        *) native="$native -p $name" ;;
      esac
    done
    cargo check --tests $native
    cargo check --target wasm32-unknown-unknown $wasm
    ;;
  *) echo "未知检查：$1" >&2; exit 1 ;;
esac
