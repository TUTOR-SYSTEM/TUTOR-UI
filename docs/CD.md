# Deploy lên VPS khi có commit trên `develop` (TUTOR-UI)

Workflow `Deploy` build image từ commit mới trên `develop`, push lên **Docker Hub**, rồi SSH vào VPS để kéo image về và chạy.

> Cần làm xong bước 1–3 trước khi merge vào `develop`, nếu không workflow `Deploy` sẽ lỗi.

## Luồng chạy

```mermaid
graph LR
  merge[push lên develop] --> docker[build image]
  docker -->|push| Hub[Docker Hub]
  docker --> deploy
  Hub -->|pull| VPS
  deploy -->|SSH| VPS
```

Image được build **trên GitHub Actions** từ `Dockerfile`, VPS không phải build. Image có hai tag: version (vd `1.0.0`) và `latest`; VPS kéo theo version.

## Version

`scripts/next-version.sh` lấy git tag `vX.Y.Z` lớn nhất rồi tăng một bậc; `Y` và `Z` chạy từ 0 đến 9:

`1.0.0` → `1.0.1` → … → `1.0.9` → `1.1.0` → … → `1.9.9` → `2.0.0`

Tag được push sau khi build image thành công. Chạy lại `Deploy` cho commit đã có tag thì giữ nguyên version. Muốn nhảy version, tự tạo và push tag (vd `v2.0.0`) lên commit cũ; lần deploy sau sẽ tăng tiếp từ đó.

## Cách nhanh: chạy script

Chạy trên máy của bạn, làm thay bước 1, 2 và các secret `VPS_*` ở bước 3:

```bash
bash scripts/setup-vps.sh <ip-hoặc-domain> deploy
```

Cần `gh auth login` với quyền admin repo, đăng nhập được `root@VPS`, và VPS đã cài curl, Docker, Compose plugin. Phần Docker Hub và các variable ở bước 3 vẫn khai tay.

## Bước 1: Chuẩn bị VPS (làm một lần)

Cần có Docker Engine, Docker Compose plugin và `curl`.

Tạo user riêng để deploy (chạy bằng `root`):

```bash
adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
su - deploy
```

> User trong nhóm `docker` có quyền gần như `root`. Chỉ dùng user này cho deploy và giữ kín key của nó.

### VPS không cần quyền đọc repo

Workflow tự chép `docker-compose.yml` và `scripts/deploy.sh` vào `~/tutor/TUTOR-UI` qua SSH ở mỗi lần deploy, nên không cần deploy key hay `git clone`. Nếu app cần biến lúc container chạy, tạo `~/tutor/TUTOR-UI/docker.env` (không bắt buộc). Các biến `NEXT_PUBLIC_*` được nhúng vào image lúc build, khai trên GitHub (bước 3).

### Cho VPS kéo được image

Nếu repo trên Docker Hub để riêng tư, chạy một lần bằng user `deploy`, dùng access token **chỉ đọc**:

```bash
docker login -u <dockerhub-username>
```

## Bước 2: Tạo key cho GitHub Actions vào VPS

Chạy trên máy của bạn:

```bash
ssh-keygen -t ed25519 -f ./gha_deploy -N "" -C "github-actions"
```

- Nội dung `gha_deploy.pub`: thêm vào `/home/deploy/.ssh/authorized_keys` trên VPS (file quyền `600`, chủ là `deploy`).
- Nội dung `gha_deploy`: dán vào secret `VPS_SSH_KEY`, rồi xoá cả hai file ở máy.

Lấy host key của VPS:

```bash
ssh-keyscan -p 22 <IP-hoặc-domain-VPS>
```

Đối chiếu fingerprint với VPS (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`), rồi dùng kết quả cho `VPS_KNOWN_HOSTS`.

## Bước 3: Khai trên GitHub

Settings → Secrets and variables → Actions:

| Loại | Tên | Giá trị |
|---|---|---|
| Secret | `VPS_SSH_KEY` | Private key `gha_deploy` |
| Secret | `VPS_KNOWN_HOSTS` | Kết quả `ssh-keyscan` |
| Secret | `VPS_HOST` | IP hoặc domain của VPS |
| Secret | `VPS_USER` | `deploy` |
| Secret | `DOCKERHUB_TOKEN` | Access token Docker Hub, quyền Read & Write |
| Variable | `DOCKERHUB_USERNAME` | Tên tài khoản Docker Hub |
| Variable | `NEXT_PUBLIC_API_URL` | Địa chỉ API mà **trình duyệt** gọi tới |
| Variable | `NEXT_PUBLIC_THIRD_SERVICE_URL` | Cần nếu app dùng THIRD_SERVICE (mặc định `http://localhost:4001`) |
| Variable | `IMAGE_REMOTE_HOSTS` | Tuỳ chọn |

Trên Docker Hub, tạo repository `tutor-ui` (chọn private nếu không muốn công khai) và tạo token ở Account settings → Personal access tokens. Push lên repo chưa tồn tại sẽ tạo repo theo mặc định của tài khoản, có thể là công khai.

SSH dùng cổng 22. Nếu VPS dùng cổng khác, thêm `-p <cổng>` vào lệnh `ssh` trong `cd.yaml` và dùng cùng cổng khi `ssh-keyscan`.

## Bước 4: Các file deploy

| File | Vai trò |
|---|---|
| `.github/workflows/cd.yaml` | Workflow `Deploy`: job `docker` build và push image, job `deploy` SSH vào VPS |
| `scripts/deploy.sh` | Chạy trên VPS: kéo image, xoá container `ui` cũ, chạy container mới, health check |
| `docker-compose.yml` | `image: ${UI_IMAGE:-ui:latest}` để VPS dùng image trên Docker Hub |

`ci.yaml` bỏ qua push lên `develop`, nên `Deploy` không chờ CI. CI chạy khi push lên các nhánh khác: chỉ merge khi commit của PR đã đạt.

| Dòng trong `cd.yaml` | Giải thích |
|---|---|
| `push: branches: [develop]` | Chạy khi có commit mới trên `develop` |
| `workflow_dispatch` | Chạy tay, chỉ có tác dụng trên `develop` |
| `DEPLOY_SHA` | Commit được push (chạy tay thì là commit mới nhất của `develop`) |
| `IMAGE` | `<dockerhub-username>/tutor-ui` |
| `setup-buildx-action` | Bật BuildKit, `Dockerfile` cần cho `RUN --mount` |
| `login-action` | Đăng nhập Docker Hub bằng token |
| `build-push-action` | Build image và push hai tag |
| `cache-from`, `cache-to` | Lưu cache layer trên GitHub để lần build sau nhanh hơn |
| `needs: docker` | Chỉ deploy khi push image thành công |
| `concurrency` | Mỗi lúc chỉ một lần deploy, không huỷ lần đang chạy |

Image build cho `linux/amd64`. VPS dùng ARM thì cần thêm `platforms: linux/arm64` vào `build-push-action`.

## Bước 5: Domain và HTTPS

Container mở cổng `3000`. Đặt Nginx hoặc Caddy phía trước để có HTTPS, ví dụ với Caddy:

```
tutor.example.com {
    reverse_proxy localhost:3000
}
```

Docker mở cổng bỏ qua luật `ufw`. Nếu reverse proxy chạy ngay trên VPS, đổi `ports` thành `"127.0.0.1:3000:3000"` để không truy cập thẳng từ ngoài.

## Bước 6: Kiểm tra

1. Push lên nhánh khác `develop`: workflow `Deploy` không chạy.
2. Merge vào `develop`: chỉ `Deploy` chạy, `CI` không chạy.
3. Trên VPS, xem version và commit đang chạy (log `Deploy` cũng in hai giá trị này):

```bash
docker exec ui printenv APP_VERSION GIT_COMMIT
```

## Rollback

Mỗi version có một tag riêng trên Docker Hub, nên không cần build lại:

```bash
cd ~/tutor/TUTOR-UI   # dùng file của lần deploy gần nhất
UI_IMAGE=<dockerhub-username>/tutor-ui:<version-cũ> bash scripts/deploy.sh
```

`<version-cũ>` là tag trên Docker Hub, vd `1.0.0` (git tag `v1.0.0` cho biết commit). Bản deploy trước khi có version chỉ có tag mã commit đầy đủ. Lần deploy tiếp theo sẽ đưa VPS về commit mới, nên hãy revert commit lỗi trên `develop`.

## Đọc log khi deploy lỗi

Vào tab Actions → `Deploy` → lần chạy bị lỗi. Phần **Annotations** và **Summary** ở đầu trang cho biết lỗi gì; bấm vào job để xem log đầy đủ.

| Thông báo | Ý nghĩa |
|---|---|
| `Chưa khai variable/secret ...` | Thiếu cấu hình trên GitHub. Mọi biến thiếu được liệt kê cùng lúc, trước khi build |
| `Job ... lỗi ở bước: ...` | `config`, `checkout`, `buildx`, `dockerhub_login`, `build_push`, `checkout_deploy_files`, `ssh_setup`, `copy_files` hoặc `remote_deploy` |
| `Lỗi SSH` | Không kết nối hoặc không đăng nhập được VPS |
| `Lỗi trên VPS: Lỗi ở bước: ...` | Lệnh trên VPS thất bại ở bước được nêu |

Log chỉ in tên biến, không in giá trị.

## Khi deploy lỗi

| Hiện tượng | Kiểm tra |
|---|---|
| `unauthorized` khi push | `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` và quyền Write của token |
| `pull access denied` trên VPS | `docker login` bằng user `deploy` |
| `Permission denied (publickey)` | `VPS_SSH_KEY`, `authorized_keys`, `VPS_USER` |
| `Host key verification failed` | `VPS_KNOWN_HOSTS` |
| Lỗi ở `copy_files` | SSH, quyền ghi vào `~/tutor` |
| `permission denied ... docker.sock` | User chưa thuộc nhóm `docker` |
| Web gọi sai API | Variable `NEXT_PUBLIC_API_URL`, sửa xong phải chạy lại `Deploy` |
| Health check fail | `docker compose logs ui` |

Nếu build hoặc push lỗi, VPS không bị đụng tới. Nếu container mới lỗi, web sẽ ngừng cho tới khi rollback.
