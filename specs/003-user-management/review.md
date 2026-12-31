# Review: Quản lý người dùng (2026-12-27)
**Đã đọc**: admin, student, user, tutor-link service + repository. **Chưa đọc**: DTO, UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| UM-1 | Đã chốt: chủ đích | Xoá học sinh xoá dây chuyền học phí, điểm danh, bài tập. Cả ba đường xoá đều không kiểm tra. | student.service.ts `delete`; admin.repository.ts `deleteByIdAndRole`; user.service.ts `deleteUserByAdminService` | Giữ xoá toàn bộ. Nên có hộp xác nhận nói rõ dữ liệu sẽ mất (chưa kiểm UI). |
| UM-2 | Trung bình | Thư tạo tài khoản chứa mật khẩu dạng thường (001 R-05). | admin/student/user service | Dùng liên kết đặt mật khẩu như phụ huynh. |
| UM-3 | Thấp | Đặt lại mật khẩu học sinh chỉ thu hồi phiên trước khi ghi (đường gia sư thu hồi cả trước và sau). | student.service.ts `setPassword` | Thu hồi thêm sau khi ghi. |
| UM-4 | Thấp | Đổi vai trò khỏi STUDENT không kiểm tra ghi danh/học phí. | user.service.ts `applyUserUpdate` | Chặn. |
| UM-5 | Ghi nhận | `updateParent`/`deleteParent` có ở service nhưng gateway không có route `/admin/parents/:id`; admin phải dùng `/user/:id`. | gateway admin controller | Bổ sung route hoặc bỏ code thừa. |

**Điểm tốt**: guard admin cuối cùng nguyên tử; khoá hàng khi xoá; giới hạn dò email; gia sư không sửa được phụ huynh dùng chung.
