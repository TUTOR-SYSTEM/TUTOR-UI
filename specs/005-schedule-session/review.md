# Review: Lịch và buổi học (2026-12-27)
**Đã đọc**: session/schedule service + repository; route gateway. **Chưa đọc**: DTO/schema, UI. Chưa chạy hệ thống thật.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| SE-1 | Đã chốt: chủ đích | Trường `note` của buổi được trả cho học sinh/phụ huynh (chi tiết, danh sách, tổng quan lớp). Nếu là ghi chú riêng của gia sư thì đang lộ. | session.service.ts:152-158, 332-359; class.service.ts:735-742 | Giữ nguyên. Nên ghi trên giao diện là học sinh/phụ huynh đọc được (chưa kiểm UI). |
| SE-2 | Thấp | Cập nhật số buổi kiểm tra trùng ngoài transaction, không dùng khoá như khi tạo; hai cập nhật đồng thời có thể tạo số trùng. | session.repository.ts `update` | Dùng cùng advisory lock. |
| SE-3 | Thấp | Tạo nhiều buổi Hoàn thành: giao bài chạy sau khi buổi đã lưu; lỗi giữa chừng thì gửi lại bị từ chối vì trùng số buổi. | session.service.ts:269-271 | Ghi trong cùng transaction. |
| SE-4 | Thấp | `lessonId` không bị ràng buộc với giáo trình của lớp. | session.service.ts:86-90 | Kiểm tra bài giảng thuộc giáo trình lớp, hoặc ghi nhận là chủ đích. |
| SE-5 | Ghi nhận | Chuyển trạng thái tự do (ví dụ Huỷ → Hoàn thành); không kiểm tra trùng lịch. | session/schedule service | Định nghĩa máy trạng thái nếu cần. |
