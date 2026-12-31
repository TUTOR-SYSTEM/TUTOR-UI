# Review: Giáo trình và tiến độ (2026-12-27)
**Đã đọc**: curriculum/chapter/lesson/course-progress service + repository, hai schema tiến độ, helper ẩn file. **Chưa đọc**: UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| CU-1 | Trung bình | Xoá giáo trình đang được lớp dùng không bị chặn: chương và bài xoá theo, lớp/buổi/bài tập mất liên kết. | curriculum.service.ts:169-192; schema.prisma (Class.curriculum `SetNull`) | Chặn khi còn lớp tham chiếu. |
| CU-2 | Trung bình | Thư viện trả file lý thuyết (tên, khoá, URL) cho mọi người đăng nhập, trong khi trang tài liệu lớp chỉ mở file được gắn vào buổi. Kết hợp URL công khai (012 UP-1) thì cổng chặn không có tác dụng. | lesson.service.ts:82-93 | Thống nhất chính sách xem. |
| CU-3 | Thấp | Mã giáo trình khi cập nhật kiểm tra không khoá. | curriculum.service.ts:162-166 | Thêm ràng buộc duy nhất ở DB. |
| CU-4 | Thấp | Gateway không có trần tổng số mục quiz (tutor có 5000): yêu cầu lớn lọt qua cổng rồi mới bị từ chối. | gateway/.../course-progress schema | Đồng bộ hai schema. |
