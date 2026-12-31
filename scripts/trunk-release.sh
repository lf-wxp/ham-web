#!/bin/sh
# 仍由 Trunk 解析 HTML、编译、生成胶水、计算 SRI 和发布。只在已经有匹配工具时
# 给这一次构建加一个 wasm-opt 入口；首次下载、非标准配置仍交给 Trunk 自己选版本。
set -eu
case "${CARGO_TARGET_DIR:-}" in ""|/*) ;; *) export CARGO_TARGET_DIR="$PWD/$CARGO_TARGET_DIR" ;; esac
script="$PWD/scripts/wasm-opt-cache.sh"
sh scripts/cache-scope.sh fresh-dist "$DIST_DIR"
cd "$APP_DIR"

optimizer() {
  [ "${HAM_WASM_OPT_CACHE:-1}" != 0 ] || return 1
  [ -z "${TRUNK_CONFIG:-}${TRUNK_TOOLS_WASM_OPT:-}" ] || return 1
  [ -f Trunk.toml ] || return 1
  pin=$(awk -F'"' '/^wasm_opt *= *"version_[0-9]+"/ { print $2; exit }' Trunk.toml)
  [ -n "$pin" ] || return 1
  system=$(command -v wasm-opt || :)
  case "$(uname -s)" in
    Darwin) cache="${HOME}/Library/Caches/dev.trunkrs.trunk" ;;
    Linux) cache="${XDG_CACHE_HOME:-$HOME/.cache}/trunk" ;;
    *) return 1 ;;
  esac
  for tool in "$system" "$cache/wasm-opt-$pin/bin/wasm-opt"; do
    case "$tool" in /*) ;; *) continue ;; esac
    [ -x "$tool" ] || continue
    version=$("$tool" --version 2>/dev/null) || continue
    if [ "$version" = "wasm-opt version ${pin#version_} ($pin)" ]; then
      printf '%s\n' "$tool"
      return 0
    fi
  done
  return 1
}

if HAM_REAL_WASM_OPT=$(optimizer); then
  shim=$(mktemp -d "${TMPDIR:-/tmp}/ham-trunk.XXXXXXXX")
  trap 'rm -rf -- "$shim"' EXIT
  cp "$script" "$shim/wasm-opt"
  chmod 700 "$shim/wasm-opt"
  export HAM_REAL_WASM_OPT
  # 临时目录可能挂载了 noexec，此时直接走 Trunk 原路径。
  if "$shim/wasm-opt" --version >/dev/null 2>&1; then
    export PATH="$shim:$PATH"
  fi
fi
trunk build --release --dist "$DIST_DIR"
