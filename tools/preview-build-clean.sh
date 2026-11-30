#!/usr/bin/env bash
# Run inside the clean Git export used by the preview publisher.
set -euo pipefail

tool_home=$(mktemp -d)
trap 'rm -rf -- "$tool_home"' EXIT

# An explicit environment also excludes npm_config_* and Node preload options.
run_clean() {
  env -i PATH="$PATH" HOME="$tool_home" TMPDIR="${TMPDIR:-/tmp}" \
    VITE_ACADEMY_API_BASE_URL=/api VITE_ACADEMY_ENROLLMENT_ENABLED=false \
    npm "$@"
}

# A Git export must not contain root dotenv files loaded by Vite.
for file in .env .env.local .env.production .env.production.local; do
  if [[ -e $file || -L $file ]]; then
    printf 'File dotenv inatteso nella copia di build: %s\n' "$file" >&2
    exit 1
  fi
done
run_clean ci --no-audit --no-fund
run_clean run build
