# Feature Specification: Quản lý người dùng (gia sư, học sinh, phụ huynh)

**Feature Branch**: `003-user-management` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Quản trị tài khoản, học sinh của gia sư, phụ huynh, hồ sơ cá nhân.

## User Scenarios & Testing

### User Story 1 - Admin quản lý tài khoản (P1)
1. **Given** admin, **When** tạo gia sư/phụ huynh/học sinh, **Then** có tên đăng nhập, mật khẩu tạm; gửi thư nếu có email; phải đổi mật khẩu lần đầu.
2. **When** đặt mật khẩu hoặc khoá tài khoản, **Then** mọi phiên bị thu hồi.
3. **Given** tài khoản còn học sinh, lớp hoặc giáo trình liên kết, **Then** không xoá, không đổi vai trò được.
4. **Given** admin hoạt động cuối cùng, **Then** không khoá/xoá/hạ quyền được; admin không tự khoá mình.

### User Story 2 - Gia sư quản lý học sinh (P1)
1. **When** tạo học sinh kèm thông tin phụ huynh, **Then** học sinh và phụ huynh được tạo cùng lúc; phụ huynh nhận liên kết đặt mật khẩu.
2. **Given** email phụ huynh đã thuộc phụ huynh gia sư được dùng (anh chị em), **Then** liên kết lại.
3. **Given** học sinh của gia sư khác, **Then** bị từ chối.
4. **Given** gia sư sửa thông tin phụ huynh đã có, **Then** bị từ chối (chỉ admin).

### User Story 3 - Hồ sơ cá nhân (P2)
1. Người dùng sửa hồ sơ của mình; không sửa được vai trò, trạng thái, mã, liên kết.
2. Học sinh không tự đổi tên và email.
3. **When** đổi email của mình, **Then** cần mật khẩu hiện tại; email mới phải xác minh lại.

### User Story 4 - Phụ huynh xem con (P2)
1. **Given** phụ huynh, **Then** thấy danh sách con.

### Edge Cases
- Phụ huynh chỉ có số điện thoại: không gửi thư.
- Kiểm tra email phụ huynh quá 60 lần/giờ: từ chối.

## Requirements
- **FR-001**: Chỉ ADMIN quản trị mọi tài khoản; TUTOR chỉ quản lý học sinh của mình.
- **FR-002**: Email và tên đăng nhập MUST duy nhất; địa chỉ giữ chỗ không hiển thị.
- **FR-003**: Mật khẩu MUST không bao giờ được trả về.
- **FR-004**: Mật khẩu người khác đặt là tạm thời.
- **FR-005**: Học sinh do admin tạo MUST có gia sư quản lý (ở màn học sinh).
- **FR-006**: Chuyển gia sư chỉ ADMIN, không được khi học sinh đang ở lớp gia sư khác gia sư mới.
- **FR-007**: Xoá học sinh xoá toàn bộ học phí, điểm danh, bài tập của học sinh đó (chủ đích, chốt 2026-12-27).

### Key Entities
Người dùng (vai trò, mã, gia sư quản lý, phụ huynh, trạng thái, hồ sơ).

## Success Criteria
- **SC-001**: Gia sư tạo học sinh và phụ huynh trong dưới 2 phút.
- **SC-002**: 0 trường hợp gia sư đọc/sửa học sinh của người khác.
- **SC-003**: Tài khoản bị khoá mất quyền trong tối đa 5 giây.

## Assumptions
- Mỗi học sinh tối đa một phụ huynh và một gia sư quản lý.
