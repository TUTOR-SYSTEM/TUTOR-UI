# Review: Điểm danh (2026-12-27)
**Đã đọc**: attendance service + repository; route gateway. **Chưa đọc**: UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| AT-1 | Trung bình | Danh sách điểm danh dựa trên sĩ số **hiện tại**: học sinh rời lớp biến khỏi buổi cũ, học sinh mới hiện "vắng" ở buổi trước khi vào lớp. | attendance.service.ts:43-70 | Gộp bản ghi đã lưu với sĩ số tại thời điểm buổi. |
| AT-2 | Thấp | Cho điểm danh buổi đã Huỷ hoặc chưa diễn ra. | attendance.service.ts:97-100 | Chặn theo trạng thái. |
| AT-3 | Thấp | Hoàn thành buổi khi chưa điểm danh thì khoá luôn; mọi người hiện vắng, chỉ ADMIN mở lại buổi mới sửa được. | như trên | Hiển thị "chưa điểm danh" khác với "vắng". |

Liên quan: báo cáo "chuyên cần" không dùng dữ liệu điểm danh (xem 010, RP-1).
