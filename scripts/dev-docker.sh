#!/usr/bin/env bash
# Chạy UI trong Docker với chế độ tự cập nhật khi sửa code (docker compose watch).
#
# - Sửa code (app/, components/, lib/...) → đồng bộ vào container, Next HMR tự reload.
# - Sửa package.json / bun.lock → tự build lại image rồi tạo lại container.
# - Sửa next.config.ts → đồng bộ rồi restart container.
# - Sửa docker.env → cần chạy lại: scripts/dev-docker.sh restart
#
# Dùng:
#   scripts/dev-docker.sh              # build (nếu cần) + chạy dev có watch, Ctrl+C để dừng
#   scripts/dev-docker.sh up-d         # chạy nền (không watch)
#   scripts/dev-docker.sh restart      # khởi động lại container dev (sau khi đổi docker.env)
#   scripts/dev-docker.sh logs         # xem log container dev
#   scripts/dev-docker.sh down         # dừng và gỡ container dev
#   scripts/dev-docker.sh prod         # build và chạy image production (service `ui`)
#   scripts/dev-docker.sh -h           # trợ giúp

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

SERVICE="ui-dev"
COMPOSE=(docker compose --profile dev)

usage() {
  sed -n '2,16p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

die() {
  echo "[LỖI] $*" >&2
  exit 1
}

check_prereqs() {
  command -v docker >/dev/null 2>&1 || die "Chưa cài docker."
  docker compose version >/dev/null 2>&1 || die "Chưa cài docker compose plugin."
  docker info >/dev/null 2>&1 || die "Docker daemon không chạy hoặc không có quyền truy cập."
  # Dockerfile dùng `RUN --mount=...` nên cần BuildKit (plugin buildx).
  if ! docker buildx version >/dev/null 2>&1; then
    die "Thiếu plugin docker buildx (Dockerfile cần BuildKit). Cài bằng: sudo pacman -S docker-buildx (Arch) hoặc sudo apt install docker-buildx-plugin (Debian/Ubuntu)."
  fi
  [[ -f docker.env ]] || die "Thiếu file docker.env ở thư mục gốc của ui (cp docker.env.example docker.env)."
  command -v node >/dev/null 2>&1 && { node scripts/check-env.mjs docker.env || die "docker.env không hợp lệ."; }
}

case "${1:-up}" in
  up)
    check_prereqs
    echo "[INFO] Chạy $SERVICE với watch. Sửa code sẽ tự cập nhật. Ctrl+C để dừng."
    "${COMPOSE[@]}" up --build --watch "$SERVICE"
    ;;
  up-d)
    check_prereqs
    "${COMPOSE[@]}" up -d --build "$SERVICE"
    echo "[OK] $SERVICE chạy nền tại http://localhost:8080 (không tự watch; dùng 'up' để watch)."
    ;;
  restart)
    "${COMPOSE[@]}" restart "$SERVICE"
    ;;
  logs)
    "${COMPOSE[@]}" logs -f "$SERVICE"
    ;;
  down)
    "${COMPOSE[@]}" down
    ;;
  prod)
    check_prereqs
    docker compose up -d --build ui
    echo "[OK] Image production đã chạy tại http://localhost:8080 (build lại bằng lệnh này khi cần)."
    ;;
  -h|--help|help)
    usage
    ;;
  *)
    usage
    die "Lệnh không hợp lệ: $1"
    ;;
esac
