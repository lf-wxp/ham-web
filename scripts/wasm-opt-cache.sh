#!/bin/sh
# Trunk 在 wasm-bindgen 命中后仍会再跑 Binaryen。复用它留在 target 内的输出，
# 不缓存整个站点；未知参数可能引入额外的输入或输出，必须原样透传。
set -eu
real=${HAM_REAL_WASM_OPT:?}
direct() { exec "$real" "$@"; }
[ "$#" -ge 3 ] || direct "$@"
case "$1" in --output=/*/wasm-opt/release/ham-web-app_bg.wasm) ;; *) direct "$@" ;; esac
case "$2" in -O[0-4sz]) ;; *) direct "$@" ;; esac
case "$3" in /*/.stage/ham-web-app-*_bg.wasm) ;; *) direct "$@" ;; esac
output=${1#--output=}
input=$3
known_flags() {
  shift 3
  for arg do
    case "$arg" in
      --enable-bulk-memory|--enable-nontrapping-float-to-int|--enable-sign-ext|--enable-mutable-globals) ;;
      *) return 1 ;;
    esac
  done
  return 0
}
known_flags "$@" || direct "$@"
if ! command -v sha256sum >/dev/null 2>&1; then
  command -v shasum >/dev/null 2>&1 || direct "$@"
  sha256sum() { shasum -a 256 "$@"; }
fi

# 参数按 NUL 分隔，不用时间戳或文件名代替内容。脚本复制在每次不同的临时路径，
# 所以只取它的字节；优化器本身也参与校验，防止同版本替换二进制后误命中。
stamp="$output.ham-inputs"
stage=$(mktemp -d "$output.tmp.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
{
  printf '%s\0' "$@"
  sha256sum <"$0"
  sha256sum "$real" "$input"
} >"$stage/input"
fingerprint() {
  cat "$stage/input"
  sha256sum <"$1"
}
if [ -s "$output" ] && [ -f "$stamp" ]; then
  fingerprint "$output" >"$stage/check"
  if cmp -s "$stage/check" "$stamp"; then
    echo "wasm-opt：复用主包" >&2
    exit 0
  fi
fi

shift
"$real" "--output=$stage/optimized.wasm" "$@"
if [ ! -s "$stage/optimized.wasm" ]; then
  echo "wasm-opt 未生成主包" >&2
  exit 1
fi
fingerprint "$stage/optimized.wasm" >"$stage/stamp"
mv -f "$stage/optimized.wasm" "$output"
mv -f "$stage/stamp" "$stamp"
echo "wasm-opt：重新优化主包" >&2
