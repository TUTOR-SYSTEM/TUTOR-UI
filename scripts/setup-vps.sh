#!/usr/bin/env bash
# Chuẩn bị VPS và secrets GitHub cho workflow Deploy. Chạy trên MÁY CỦA BẠN.
#
# Dùng:  bash scripts/setup-vps.sh <ip-hoặc-domain> [user-deploy]
#        bash scripts/setup-vps.sh 203.0.113.10 deploy
#
# Cần: ssh, gh (đã `gh auth login`, có quyền admin repo), đăng nhập được root@VPS.
# VPS cần sẵn: curl, Docker và Docker Compose plugin. SSH cổng 22.
#
# Script sẽ:
#   1. Lấy host key của VPS và hỏi bạn xác nhận
#   2. Tạo key mới cho GitHub Actions
#   3. (root) tạo user deploy, thêm vào nhóm docker, thêm public key
#   4. Thử đăng nhập bằng key mới và gọi Docker
#   5. (tuỳ chọn) docker login trên VPS
#   6. Ghi 4 secrets VPS_* lên GitHub
# Chạy lại được nhiều lần.

set -Eeuo pipefail

REPO="TUTOR-SYSTEM/TUTOR-UI"
KEY_COMMENT="github-actions-tutor-ui"
STEP="khởi động"

die() {
  echo "[LỖI] Bước '$STEP': $*" >&2
  exit 1
}
log() {
  STEP="$1"
  echo
  echo "==> $STEP"
}
trap 'echo "[LỖI] Bước \"$STEP\" thất bại: $BASH_COMMAND" >&2' ERR

HOST="${1:-}"
USER_NAME="${2:-deploy}"
[[ "$HOST" =~ ^[A-Za-z0-9][A-Za-z0-9.-]*$ ]] || die "Dùng: bash $0 <ip-hoặc-domain> [user-deploy]"
[[ "$USER_NAME" =~ ^[a-z_][a-z0-9_-]*$ ]] || die "Tên user không hợp lệ: $USER_NAME"

log "Kiểm tra công cụ trên máy"
for cmd in ssh ssh-keygen ssh-keyscan gh; do
  command -v "$cmd" >/dev/null || die "Chưa cài $cmd."
done
gh auth status >/dev/null 2>&1 || die "Chạy 'gh auth login' trước."

TMP="$(mktemp -d)"
SSH_BASE=(-o "UserKnownHostsFile=$TMP/known_hosts" -o StrictHostKeyChecking=yes)
ADMIN=("${SSH_BASE[@]}" -o ControlMaster=auto -o "ControlPath=$TMP/cm" -o ControlPersist=60)
cleanup() {
  ssh "${ADMIN[@]}" -O exit "root@$HOST" >/dev/null 2>&1 || true
  rm -rf "$TMP" # xoá private key tạm
}
trap cleanup EXIT

log "Lấy host key của $HOST"
ssh-keyscan -t ed25519 "$HOST" 2>/dev/null | grep -v '^#' >"$TMP/known_hosts" || true
[[ -s "$TMP/known_hosts" ]] || die "Không lấy được host key. Kiểm tra địa chỉ, cổng 22, firewall."
ssh-keygen -lf "$TMP/known_hosts"
echo "Đối chiếu trong console VPS: ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub"
read -rp "Fingerprint khớp? [y/N] " answer
[[ "$answer" == [yY] ]] || die "Dừng theo yêu cầu."

log "Tạo key cho GitHub Actions"
ssh-keygen -q -t ed25519 -f "$TMP/gha" -N "" -C "$KEY_COMMENT"

log "Tạo user $USER_NAME trên VPS (nhập mật khẩu root nếu được hỏi)"
ssh "${ADMIN[@]}" "root@$HOST" "bash -s -- $USER_NAME '$(cat "$TMP/gha.pub")'" <<'REMOTE'
set -euo pipefail
user="$1" pubkey="$2"
for cmd in curl docker tar; do
  command -v "$cmd" >/dev/null || { echo "[LỖI] VPS chưa cài $cmd" >&2; exit 1; }
done
docker compose version >/dev/null || { echo "[LỖI] VPS chưa cài Docker Compose plugin" >&2; exit 1; }
id "$user" >/dev/null 2>&1 || useradd -m -s /bin/bash "$user"
[ "$user" = root ] || usermod -aG docker "$user"
home="$(getent passwd "$user" | cut -d: -f6)"
group="$(id -gn "$user")"
install -d -m 700 -o "$user" -g "$group" "$home/.ssh"
auth="$home/.ssh/authorized_keys"
touch "$auth"
# bỏ key cũ do script này thêm, giữ nguyên các key khác
kept="$(grep -v " github-actions-tutor-ui\$" "$auth" || true)"
{ [ -z "$kept" ] || printf '%s\n' "$kept"; printf '%s\n' "$pubkey"; } >"$auth"
chown "$user:$group" "$auth"
chmod 600 "$auth"
REMOTE

DEPLOY=("${SSH_BASE[@]}" -i "$TMP/gha" -o IdentitiesOnly=yes -o BatchMode=yes)

log "Thử đăng nhập bằng key mới và gọi Docker"
ssh "${DEPLOY[@]}" "$USER_NAME@$HOST" 'docker info >/dev/null && echo OK'

log "Docker login trên VPS (cần khi repo Docker Hub để private)"
read -rp "Tên Docker Hub (Enter để bỏ qua): " hub_user
if [[ -n "$hub_user" ]]; then
  [[ "$hub_user" =~ ^[A-Za-z0-9_.-]+$ ]] || die "Tên Docker Hub không hợp lệ."
  echo "Dán access token CHỈ ĐỌC khi được hỏi Password."
  ssh -t "${DEPLOY[@]}" "$USER_NAME@$HOST" "docker login -u $hub_user"
fi

log "Ghi secrets lên GitHub"
gh secret set VPS_HOST --repo "$REPO" --body "$HOST"
gh secret set VPS_USER --repo "$REPO" --body "$USER_NAME"
gh secret set VPS_SSH_KEY --repo "$REPO" <"$TMP/gha"
gh secret set VPS_KNOWN_HOSTS --repo "$REPO" <"$TMP/known_hosts"

echo
echo "[OK] Xong. Vào tab Actions -> Deploy -> Re-run failed jobs."
