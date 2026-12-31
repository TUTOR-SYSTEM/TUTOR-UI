# Review: Bài tập và chấm (2026-12-27)
**Đã đọc**: exercise service + repository, file-access.service. **Chưa đọc**: DTO đầy đủ, UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| EX-1 | Trung bình (đã chốt) | Hạn nộp không được kiểm tra khi nộp; không đánh dấu nộp trễ. | exercise.service.ts `submitExerciseService` | Cho nộp, gắn cờ trễ (T026). **Đã sửa mã 2026-12-27.** |
| EX-2 | Thấp | Yêu cầu nộp lại ghi không điều kiện (khác với chấm/nộp); thay đổi đồng thời bị đè. | exercise.service.ts `requestResubmitService` | Ghi có điều kiện theo trạng thái. |
| EX-3 | Thấp | Bài "nộp lại" rồi "đã nộp" vẫn giữ điểm cũ; báo cáo tính điểm trung bình gồm cả điểm này. | report.repository.ts `getClassAggregates` | Chỉ tính bài "đã chấm" hoặc xoá điểm khi mở lại. |

**Điểm tốt**: ghi có điều kiện chống đè điểm; chống tự chấm; chống gắn khoá file của người khác.
