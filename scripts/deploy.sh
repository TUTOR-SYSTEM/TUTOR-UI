#!/usr/bin/env bash
# Kéo image từ Docker Hub và chạy lại service `ui` trên VPS.
#
# Dùng (trên VPS):  UI_IMAGE=<user>/tutor-ui:<version> bash scripts/deploy.sh
# Repo Docker Hub riêng tư thì cần `docker login` trước.

set -Eeuo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

HEALTH_URL="http://localhost:3000/api/health"
STEP="khởi động"

# CI_LOG=1 (do cd.yaml đặt): in theo dạng GitHub Actions để lỗi hiện ở Annotations
report() {
  if [[ -n "${CI_LOG:-}" ]]; then
    echo "::error title=Lỗi deploy trên VPS::$*"
  else
    echo "[LỖI] $*" >&2
  fi
}

die() {
  report "Bước '$STEP': $*"
  exit 1
}

log() {
  STEP="$1"
  echo "[$(date '+%H:%M:%S')] $STEP"
}

trap 'rc=$?; report "Bước \"$STEP\" thất bại (exit $rc): $BASH_COMMAND"' ERR

log "Kiểm tra môi trường"
[[ -n "${UI_IMAGE:-}" ]] || die "Chưa đặt UI_IMAGE (vd user/tutor-ui:latest)."
export UI_IMAGE
command -v docker >/dev/null || die "Chưa cài docker."
command -v curl >/dev/null || die "Chưa cài curl."
docker compose version >/dev/null 2>&1 || die "Chưa cài docker compose plugin."
docker info >/dev/null 2>&1 || die "Không gọi được Docker (daemon tắt hoặc user chưa thuộc nhóm docker)."

log "Lấy docker.env từ ~/tutor trên VPS"
# Nguồn mặc định là ~/tutor/docker.env; đặt DOCKER_ENV_SRC để lấy file khác.
ENV_SRC="${DOCKER_ENV_SRC:-$HOME/tutor/docker.env}"
if [[ -f "$ENV_SRC" ]]; then
  if [[ "$(realpath -m "$ENV_SRC")" != "$(realpath -m docker.env)" ]]; then
    install -m 600 "$ENV_SRC" docker.env
  fi
  echo "Đã lấy $ENV_SRC"
else
  echo "Không có $ENV_SRC, dùng docker.env đang có trong $PWD."
fi

log "Kéo image $UI_IMAGE (lỗi quyền thì chạy docker login)"
docker compose pull ui

log "Xoá container cũ"
# Xoá theo tên, kể cả container do compose project khác tạo ra
if docker container inspect ui >/dev/null 2>&1; then
  docker rm -f ui
else
  echo "Không có container ui."
fi
# Mạng của project cũ (tên theo thư mục TUTOR-UI) trùng subnet 10.0.0.0/24
if docker network inspect tutor-ui_tutor_net >/dev/null 2>&1; then
  docker network rm tutor-ui_tutor_net
fi

log "Chạy container mới"
docker compose up -d --no-build ui

log "Health check $HEALTH_URL"
if ! curl -fsS --retry 15 --retry-delay 2 --retry-all-errors "$HEALTH_URL"; then
  echo
  docker compose logs --tail 50 ui || true
  die "Web không trả lời, xem log container ở trên."
fi

echo
log "Phiên bản đang chạy"
# Image cũ (rollback) không có APP_VERSION: không coi là lỗi
docker compose exec -T ui printenv APP_VERSION GIT_COMMIT || true

echo "[OK] Deploy xong."
