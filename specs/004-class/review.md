# Review: Lớp học (2026-12-27)
**Đã đọc**: `tutor` class.service.ts, class.repository.ts; route gateway class. **Chưa đọc**: DTO/schema đầu vào, UI. Chưa chạy hệ thống thật.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| CL-1 | Trung bình | `updateClassService` gọi `linkStudentsToTutor` sau khi đã commit và không bù lỗi. Nếu user-service lỗi khi **đổi gia sư**, gửi lại yêu cầu không chạy lại được (lúc đó `tutorChanged=false`), học sinh vẫn thuộc gia sư cũ. Khi sửa sĩ số mà lỗi, thông báo cho học sinh mới cũng mất khi thử lại. | tutor/src/features/class/class.service.ts:200-258 | Cho đổi gia sư luôn đồng bộ lại (idempotent) khi payload có `tutorId`, hoặc dùng outbox/retry. |
| CL-2 | Thấp | Bạn học và phụ huynh của họ nhận `userCode` (dùng để đăng nhập). Có thể bị dùng để làm khoá đăng nhập của người khác. | class.service.ts:368-382; class.repository.ts `getAllStudent` | Bỏ `userCode` khỏi roster công khai. |
| CL-3 | Thấp | Kiểm tra "học sinh đang học gia sư khác" nằm ngoài transaction ghi; hai thao tác admin đồng thời có thể vượt qua. | class.service.ts:524-534 | Kiểm tra lại trong transaction. |

| CL-4 | Thấp | Comment nói user-service gỡ liên kết phụ huynh khi học sinh hết lớp, nhưng `releaseStudentParent` chỉ kiểm quyền rồi trả `released:false`. Lời gọi và comment đã lỗi thời. | class.service.ts:249-253, 587; user/src/features/tutor-link/tutor-link.service.ts | Bỏ lời gọi hoặc sửa comment. |

**Điểm tốt**: 404 thay vì 403; khoá hàng khi tính sĩ số; advisory lock theo tên lớp; bàn giao bài chưa chấm khi đổi gia sư.
