# Quickstart: chạy và kiểm chứng

## Chuẩn bị

Bun, Docker Compose, 5 repo nằm cạnh nhau. Mỗi repo cần `.env`/`docker.env` theo file `*.example`;
`JWT_*` phải giống nhau, `RPC_KEY_*` phải khớp theo cặp.

## Chạy cả hệ thống

```bash
cd gateway
docker compose -f docker-compose.system.yml --env-file docker.env up -d --build
```

Lưu ý: compose này đặt `NEXT_PUBLIC_API_URL` là tên miền production; khi thử cục bộ hãy chạy `ui`
riêng (`bun start:dev`) với `NEXT_PUBLIC_API_URL` trỏ về gateway local.

## Kiểm tra tự động (trong từng repo)

```bash
bun run typecheck && bun run test
bun run lint:check   # ui: bun run lint
```

## Kịch bản tay

| # | Bước | Mong đợi |
|---|---|---|
| 1 | Đăng ký, xác minh email, đăng nhập | vai trò học sinh |
| 2 | Đăng xuất, gọi lại API bằng token cũ | 401 trong tối đa 5 giây |
| 3 | Gia sư tạo lớp, thêm học sinh, tạo buổi, giao bài | học sinh thấy bài |
| 4 | Học sinh nộp, gia sư chấm | có thông báo; điểm hiện ở `/grades` |
| 5 | Phụ huynh tải tệp lên | bị từ chối |
| 6 | Tạo lại container `redis` khi đang đăng nhập | hiện tại: bị đăng xuất (R-01) |

Các kịch bản này **chưa được chạy** khi soạn tài liệu.

Tham chiếu: [contracts/](./contracts/), [data-model.md](./data-model.md).
