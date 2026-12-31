# Review: Xác thực và phiên (2026-12-27)
**Đã đọc**: user auth.service.ts (đăng nhập, đăng ký, OAuth, refresh, reset, verify); user.service.ts (đổi mật khẩu); route gateway. **Đọc ít**: guard JWT, strategy Google, luồng cookie phía gateway. Chưa chạy hệ thống thật.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| AU-1 | Đã chốt: chủ đích | Ai có tài khoản Google cũng thành TUTOR: tạo lớp, tạo tài khoản học sinh (gửi thư kèm mật khẩu tới email tuỳ ý), đọc toàn bộ thư viện và tải file bài giảng. Đăng ký thường lại tạo STUDENT. | user/src/features/auth/auth.service.ts `findOrCreateOAuthUser` (role TUTOR); tutor/src/database/file-access.service.ts (nhánh TUTOR) | Giữ nguyên. Chấp nhận: ai có tài khoản Google cũng có quyền gia sư. |
| AU-2 | Trung bình (đã chốt) | Email chưa xác minh vẫn đăng nhập được. | auth.service.ts `verifyCredentials` | Bắt buộc với mọi tài khoản có email, kể cả cũ. Trước khi bật: tài khoản do admin/gia sư tạo đều `emailVerified=false`, cần đường gửi lại liên kết và thông báo trước (T024). **Đã sửa mã 2026-12-27.** |
| AU-3 | Thấp | `userCode` không có ràng buộc duy nhất nhưng dùng để đăng nhập. | user.service.ts `applyUserUpdate` (comment), admin.service.ts `generateUniqueUserCode` | Thêm unique index. |
| AU-4 | Trung bình | Phiên, mã một lần, bộ đếm khoá nằm trong Redis không có volume (đã nêu ở 001 R-01). | compose | Gắn volume. |

**Điểm tốt**: GETDEL cho mã dùng một lần và xoay refresh; phát hiện dùng lại; chống chiếm trước tài khoản; thời gian phản hồi đồng đều; fail closed.
