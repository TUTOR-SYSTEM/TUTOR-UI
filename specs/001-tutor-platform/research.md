# Báo cáo review source (2026-12-27)

## Phạm vi và cách làm

- Review cây làm việc hiện tại, **gồm thay đổi chưa commit** ở `gateway`, `user`, `tutor`, `third`.
- Đọc chọn lọc các vùng rủi ro: bootstrap và guard gateway, auth của `user`, chat, bài tập, học phí
  của `tutor`, upload, Redis, thông báo, thư của `third`, refresh token và route proxy của `ui`.
- **Không phải** audit toàn bộ: chưa đọc kỹ lớp, buổi, lịch, giáo trình, báo cáo, chữ ký RPC,
  phần lớn UI; không chạy hệ thống thật.

## Kết quả kiểm tra tự động

| Repo | typecheck | lint | test |
|---|---|---|---|
| gateway | pass | pass | 479 pass, 5 skip |
| user | pass | pass | 917 pass, 2 skip |
| tutor | pass | 0 error, 176 warning | 857 pass |
| third | pass | 0 error, 36 warning | 895 pass |
| ui | pass | 0 error, 45 warning | 447 pass, 1 todo (1 file skip) |

## Đánh giá chung

Nền bảo mật tốt: kiểm phiên fail-closed, khóa đăng nhập bằng bộ đếm nguyên tử, chống dò tài khoản,
refresh cookie httpOnly, RPC ký theo cặp và tài khoản broker riêng, kiểm chữ ký tệp và chống ảnh
giải nén quá lớn, ghi có điều kiện khi chấm bài.

## Phát hiện

### R-01 · Cao · Redis không lưu bền

Service `redis` trong `gateway/docker-compose.system.yml` không mount volume, dù volume
`redis_data` được khai báo; `docker-compose.infra.yml` cũng không mount. Redis giữ phiên, hash
refresh token, dấu thu hồi, OTP và bộ đếm. Container bị tạo lại thì mọi người bị đăng xuất và bộ
đếm khóa đăng nhập về 0.

- **Đề xuất**: mount `redis_data:/data`, bật `--appendonly yes`.
- **Đã cân nhắc**: chấp nhận đăng nhập lại sau mỗi lần deploy. Không khuyến nghị.

### R-02 · Trung bình · Đánh dấu đã đọc không kiểm thành viên

`POST /chat/conversations/:id/read` (`tutor/src/features/chat/chat.controller.ts`) gọi
`MessageService.markConversationAsRead`, hàm này `updateMany` tin nhắn thành `READ` mà không gọi
`assertParticipant`. Người đã đăng nhập biết UUID hội thoại có thể đổi trạng thái tin nhắn của
người khác. Không đọc được nội dung. Mức phơi nhiễm hiện thấp: compose hệ thống không publish cổng
`tutor` và chat đang tắt trên UI. Đường socket `message:read` đã kiểm đúng.

- **Đề xuất**: gọi `assertParticipant` ngay trong service, thêm test bị từ chối.

### R-03 · Trung bình · Nhiều lịch sử migration cho một database

`gateway/CLAUDE.md` ghi `gateway` (Drizzle) sở hữu migration. Thực tế `tutor/prisma/migrations` và
`user/prisma/migrations` cũng tồn tại, còn `db:migrate` của `third` và `db:migrate:dev` của `user`
gọi sang `tutor`. Migration `20261227000000_unaccent_and_indexes` của `tutor` không có phần
unaccent tương ứng trong schema `gateway`. Dựng database mới theo sai nguồn sẽ thiếu đối tượng.

- **Đề xuất**: chọn Prisma của `tutor` làm nguồn chính (khớp script hiện tại), gỡ `db:migrate` ở
  `gateway`, sửa tài liệu. **Đã chốt 2026-12-27: `gateway` (Drizzle) là nguồn chính thức.**

### R-04 · Đã chốt: chủ đích giữ gia sư · Google lần đầu tạo tài khoản gia sư

`findOrCreateOAuthUser` (`user/src/features/auth/auth.service.ts`) gán `TUTOR` cho email mới, trong
khi tự đăng ký bằng mật khẩu chỉ tạo `STUDENT` và chú thích nói gia sư do admin tạo. Bất kỳ ai có
tài khoản Google đều thành gia sư. Code cho thấy đây là chủ đích, nhưng nên xác nhận.

### R-05 · Thấp · Thư tạo tài khoản chứa mật khẩu

Pattern `email.sendAccountCreated` gửi mật khẩu dạng chữ. Phụ huynh đã dùng liên kết đặt mật khẩu;
nên áp dụng tương tự cho các vai trò còn lại.

### R-06 · Thấp · CSP mới ở chế độ báo cáo

`ui/next.config.ts` dùng `Content-Security-Policy-Report-Only` và cho phép `unsafe-inline`.

### R-07 · Thấp · Cấu hình và tài liệu cũ

- README của `user`, `tutor` còn mô tả ứng dụng tài chính (wallet, transaction).
- `ui/CLAUDE.md` còn liệt kê trang accounts, investments.
- `NEXT_PUBLIC_THIRD_SERVICE_URL` trong compose mặc định cổng 4001 (cổng của `user`) và không thấy
  code `ui` dùng.
- `tutor/CLAUDE.md`: script seed `categories`, `wallet` sẽ lỗi vì bảng không còn.
- `tutor/package.json` còn `cloudinary`, `resend`, `bcryptjs`, `ioredis`, `@aws-sdk/client-s3`
  nhưng `src/` không import.

### R-08 · Thấp · Warning lint

`tutor` 176, `ui` 45, `third` 36.
