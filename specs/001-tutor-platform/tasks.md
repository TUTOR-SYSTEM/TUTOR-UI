---
description: "Task xử lý phát hiện review"
---

# Tasks: Khắc phục phát hiện review

**Input**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md)

Định dạng `[ID] [P?] [Story] mô tả`. `[P]` là làm song song được.

## Phase 1: Độ bền phiên (US1) 🎯 ưu tiên nhất — R-01

**Independent Test**: tạo lại container `redis`, phiên đang đăng nhập vẫn dùng được.

- [ ] T001 [US1] Mount `redis_data:/data` và thêm `--appendonly yes` trong `gateway/docker-compose.system.yml`
- [ ] T002 [P] [US1] Áp dụng tương tự cho `gateway/docker-compose.infra.yml` và kiểm các `*/docker-compose.yml` có chạy Redis
- [ ] T003 [US1] Chạy kịch bản 6 trong `quickstart.md`

## Phase 2: Một nguồn migration (nền tảng) — R-03

**Cần quyết định trước**: repo nào sở hữu migration.

- [ ] T004 Ghi vào `.specify/memory/constitution.md` (Nguyên tắc VI): `gateway` (Drizzle) sở hữu migration
- [ ] T005 Dựng database trống từ nguồn đã chọn, so schema với production
- [ ] T006 Gỡ hoặc chuyển hướng script `db:*` ở repo không sở hữu; sửa `CLAUDE.md`, `README.md`

## Phase 3: Quyền chat (US6) — R-02

- [ ] T007 [US6] Viết test: người ngoài hội thoại gọi đánh dấu đã đọc bị 403, trong `tutor/test/features/chat/`
- [ ] T008 [US6] Gọi `assertParticipant` trong `markConversationAsRead` ở `tutor/src/features/chat/message.service.ts`

## Phase 4: Tài khoản (US1, US2) — R-04, R-05

- [x] T009 [US1] Quyết định vai trò khi đăng nhập Google: giữ TUTOR (2026-12-27)
- [ ] T010 [US2] Thay mật khẩu trong thư tạo tài khoản bằng liên kết đặt mật khẩu (`user`, `third`, `ui`)

## Phase 5: Hoàn thiện — R-06, R-07, R-08

- [ ] T011 [P] Xem log `[csp]`, rồi chuyển CSP sang chế độ chặn trong `ui/next.config.ts`
- [ ] T012 [P] Viết lại `user/README.md`, `tutor/README.md`, phần cấu trúc của `ui/CLAUDE.md`
- [ ] T013 [P] Gỡ `NEXT_PUBLIC_THIRD_SERVICE_URL`, dependency thừa và seed hỏng
- [ ] T014 [P] Giảm warning lint ở `tutor`, `ui`, `third`

## Dependencies

T001 → T002 → T003. T004 → T005 → T006. T007 → T008. Các phase độc lập với nhau.

**MVP**: Phase 1.

## Bổ sung từ review theo tính năng (2026-12-27)

Chi tiết trong `specs/002..015/review.md`.

- [ ] T015 [UP-1] **Ưu tiên 1**: sửa UI/backend dùng liên kết ký, rồi tắt public access của bucket (đang public) — mã đã sửa (ảnh đại diện vào `avatars/`, script `third/scripts/move-avatars.ts`); **còn**: triển khai, chạy script, tắt public access
- [x] T016 [AU-1] Không đổi (chủ đích)
- [x] T017 [UM-1/TU-1] Không chặn (chủ đích xoá toàn bộ)
- [x] T018 [RP-1] Tính tỉ lệ điểm danh từ bảng điểm danh (có mặt / đã điểm danh) — đã sửa trong mã
- [ ] T019 [CL-1] Đồng bộ gia sư–học sinh chạy lại được khi lỗi
- [ ] T020 [CU-1] Chặn xoá giáo trình đang dùng
- [ ] T021 [TU-2/TU-3] Bảo vệ khoản đã đóng; ẩn cài đặt chưa hoạt động
- [ ] T022 [CH-2] Kiểm quan hệ khi gửi tin (trước khi bật chat)
- [ ] T023 [AI-1] Ẩn giao diện AI khi tắt
- [x] T024 [AU-2] Bắt buộc xác minh email với mọi tài khoản có email; gửi lại liên kết, báo trước cho tài khoản cũ — đã sửa trong mã; **còn**: báo trước cho người dùng cũ
- [x] T025 [TU-4] Hiển thị tài khoản nhận tiền theo khoản học phí — đã sửa trong mã
- [x] T026 [EX-1] Gắn cờ nộp trễ — đã sửa trong mã; **còn**: chạy migration 0013 trước khi triển khai `tutor`
- [x] T027 [UP-3] Chỉ cho học sinh xoá tệp khi bài chưa chấm — đã sửa trong mã
- [ ] T028 [R-03] Chuyển migration về `gateway` (Drizzle), gồm extension `unaccent` và index đang chỉ có ở `tutor` — `gateway` đã đủ schema (migration 0013, thử trên DB trống: đạt); **còn**: kiểm lịch sử migration của DB thật rồi mới gỡ script/migration Prisma
