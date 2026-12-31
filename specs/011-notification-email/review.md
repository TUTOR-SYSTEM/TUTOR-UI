# Review: Thông báo và email (2026-12-27)
**Đã đọc**: notification service + repository, email service, kiểm liên kết ở gateway/third/UI. **Chưa đọc**: template thư, RPC controller, giới hạn gửi (dựa trên lần đọc trước).

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| NT-1 | Thấp | Tìm thông báo chỉ theo tiêu đề và phân biệt dấu, khác các danh sách khác. | notification.repository.ts `findAll` | Dùng tìm không dấu. |
| NT-2 | Thấp | Giả định "đẩy thời gian thực" chưa có; SC-001 phụ thuộc UI tải lại. | - | Xác nhận yêu cầu. |

Liên quan: thư chứa mật khẩu (003 UM-2). Kiểm tra open redirect: đã chặn `//host` ở cả ba nơi.
