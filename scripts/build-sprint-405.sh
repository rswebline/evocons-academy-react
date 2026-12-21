#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export VITE_ACADEMY_API_BASE_URL=/api
export VITE_ACADEMY_ORIENTATION_ENABLED=true
export VITE_ACADEMY_MATERIALS_ENABLED=true
export VITE_ACADEMY_ENROLLMENT_ENABLED=true
export VITE_ACADEMY_PRIVACY_URL=/privacy/
export VITE_ACADEMY_PRIVACY_VERSION=1.3
export VITE_ACADEMY_UMAMI_MATERIALS_ENABLED=false
npm run build
