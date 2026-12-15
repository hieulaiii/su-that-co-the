#!/usr/bin/env bash
# Smoke test sau deploy: kiểm tra nhanh "web có sống không", không thay cho test thật.
#
# Cách dùng:
#   BE_URL=https://bodyatlas-api.onrender.com \
#   FE_URL=https://bodyatlas.<tai-khoan>.workers.dev \
#   EXPECTED_COMMIT=<git sha>   # tuỳ chọn: chờ đến khi backend chạy đúng commit này
#   scripts/smoke-test.sh
#
# Vì sao phải thử lại nhiều lần?
# - Render build Docker mất vài phút sau khi nhận deploy hook.
# - Gói Free ngủ khi không có request, lần gọi đầu mất ~1 phút để thức dậy.
set -euo pipefail

: "${BE_URL:?Thiếu BE_URL}"
: "${FE_URL:?Thiếu FE_URL}"
MAX_ATTEMPTS="${MAX_ATTEMPTS:-40}"   # 40 lần × 15 giây ≈ 10 phút
SLEEP_SECONDS="${SLEEP_SECONDS:-15}"

wait_for() {
  local description=$1
  shift
  for attempt in $(seq 1 "$MAX_ATTEMPTS"); do
    if "$@"; then
      echo "✓ ${description}"
      return 0
    fi
    echo "… (${attempt}/${MAX_ATTEMPTS}) đang chờ: ${description}"
    sleep "$SLEEP_SECONDS"
  done
  echo "✗ Hết thời gian chờ: ${description}" >&2
  return 1
}

backend_runs_expected_commit() {
  [[ -z "${EXPECTED_COMMIT:-}" ]] && return 0
  local actual
  actual=$(curl -fsS --max-time 60 "${BE_URL}/actuator/info" | jq -r '.app.commit // empty') || return 1
  [[ "$actual" == "$EXPECTED_COMMIT" ]]
}

http_ok() {
  curl -fsS -o /dev/null --max-time 60 "$1"
}

wait_for "backend chạy đúng commit ${EXPECTED_COMMIT:-(bỏ qua)}" backend_runs_expected_commit
wait_for "backend /actuator/health trả 200" http_ok "${BE_URL}/actuator/health"
wait_for "frontend trả 200" http_ok "${FE_URL}/"
echo "Smoke test OK"
