# Review: Tổng quan và báo cáo (2026-12-27)
**Đã đọc**: dashboard, report service + repository; nhãn UI báo cáo. **Chưa đọc**: phần còn lại của UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| RP-1 | **Trung bình-Cao** (đã chốt) | UI ghi "Tỉ lệ điểm danh" nhưng số liệu là buổi Hoàn thành / (Hoàn thành + Huỷ); bảng điểm danh không được dùng. Admin đọc sai. | tutor report.repository.ts `getSessionAttendance`, `getClassAggregates`; ui/lib/i18n/reports.dictionary.ts:54 | Tính từ bảng điểm danh: có mặt / đã điểm danh (T018). **Đã sửa mã 2026-12-27.** |
| RP-2 | Thấp | Tỉ lệ nộp bài không tính trạng thái "Nộp lại". | report.repository.ts `getGlobalSubmissionStats` | Xác nhận chủ đích. |
| RP-3 | Ghi nhận | Tổng hợp nạp mọi lớp mỗi lần gọi. | report.service.ts `getSummary` | Theo dõi khi dữ liệu lớn. |
