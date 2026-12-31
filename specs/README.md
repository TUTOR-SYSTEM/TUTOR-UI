# Chỉ mục đặc tả

Tài liệu tổng thể: [001-tutor-platform](001-tutor-platform/spec.md). Mỗi tính năng có `spec.md` (hành vi hiện tại), `review.md` (phát hiện), `checklists/requirements.md`.

| # | Tính năng | Trạng thái | Phát hiện đáng chú ý |
|---|-----------|------------|----------------------|
| [002](002-auth-session/spec.md) | Xác thực, phiên | Chạy | AU-2 bắt buộc xác minh email |
| [003](003-user-management/spec.md) | Người dùng | Chạy | UM-2 thư chứa mật khẩu |
| [004](004-class/spec.md) | Lớp học | Chạy | CL-1 |
| [005](005-schedule-session/spec.md) | Lịch, buổi | Chạy | SE-2 |
| [006](006-attendance/spec.md) | Điểm danh | Chạy | AT-1 |
| [007](007-curriculum/spec.md) | Giáo trình, tiến độ | Chạy | CU-1, CU-2 |
| [008](008-exercise/spec.md) | Bài tập | Chạy | EX-1 cờ nộp trễ |
| [009](009-tuition-settings/spec.md) | Học phí, cài đặt | Chạy | TU-2..TU-4 |
| [010](010-dashboard-report/spec.md) | Tổng quan, báo cáo | Chạy | RP-1 sai chỉ số điểm danh |
| [011](011-notification-email/spec.md) | Thông báo, email | Chạy | NT-1 |
| [012](012-upload-files/spec.md) | Tệp | Chạy | UP-1 URL công khai (Cao) |
| [013](013-chat/spec.md) | Chat | Tắt ở UI | CH-1, CH-2 |
| [014](014-ai-assistant/spec.md) | Trợ lý AI | Tắt | AI-1 |
| [015](015-internal-tools/spec.md) | Công cụ nội bộ | Chạy | IT-1 |

## Ưu tiên sửa
1. UP-1: bucket đang public (đã xác nhận).
2. 001 R-01: gắn volume cho Redis.
3. RP-1, CL-1, CU-1, CH-1.
4. Theo quyết định: AU-2, TU-4, EX-1, UP-3, R-03.

## Đã chốt (2026-12-27)
- Đăng nhập Google lần đầu: giữ TUTOR.
- Xoá học sinh: giữ xoá toàn bộ học phí, điểm danh, bài tập.
- Migration: `gateway` (Drizzle).
- Nộp trễ: cho nộp, gắn cờ.
- Ghi chú buổi: chia sẻ cho học sinh, phụ huynh.
- Tài khoản ngân hàng: hiển thị theo khoản học phí.
- Xác minh email: bắt buộc với mọi tài khoản có email.
- Tỉ lệ điểm danh: tính từ dữ liệu điểm danh.
- Học sinh xoá tệp nộp: chỉ khi chưa chấm.

## Phạm vi review
Đọc mã nguồn backend theo tính năng; mỗi `review.md` ghi phần đã đọc và chưa đọc. Giao diện web chỉ kiểm tra điểm cụ thể, chưa review toàn bộ. Chưa chạy hệ thống thật; phát hiện dựa trên đọc mã, chưa tái hiện.
