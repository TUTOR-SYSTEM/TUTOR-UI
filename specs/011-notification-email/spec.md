# Feature Specification: Thông báo và email

**Feature Branch**: `011-notification-email` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Thông báo trong ứng dụng và thư giao dịch.

## User Scenarios & Testing

### User Story 1 - Nhận và quản lý thông báo (P1)
1. **Given** người nhận, **Then** xem, lọc, đánh dấu đã đọc (một hoặc tất cả), xoá.
2. **Given** không phải người nhận (kể cả ADMIN), **Then** "không tìm thấy".

### User Story 2 - Gửi thông báo (P2)
1. **Given** ADMIN, **Then** gửi tới người, học sinh hoặc lớp.
2. **Given** gia sư, **Then** chỉ tới lớp và học sinh của mình; liên kết ngoài bị bỏ.
3. **Given** quá 500 người nhận hoặc không có người nhận, **Then** bị từ chối.

### User Story 3 - Thư giao dịch (P1)
1. Thư mã đặt lại, xác minh, tài khoản mới, email đã tồn tại, thiết lập phụ huynh được gửi qua kết nối mã hoá.
2. Mỗi người nhận có giới hạn số thư mỗi giờ.

### Edge Cases
- Gửi thông báo lỗi không làm hỏng nghiệp vụ chính.

## Requirements
- **FR-001**: Đọc/xoá chỉ người nhận.
- **FR-002**: Quyền gửi theo vai trò như US2; học sinh chỉ gửi (nội bộ) tới gia sư của mình.
- **FR-003**: Liên kết trong thông báo MUST là đường nội bộ hoặc host được phép.
- **FR-004**: Giới hạn thư/người/giờ: mã đặt lại 5, xác minh 10, tài khoản 20, đã tồn tại 5, phụ huynh 5.
- **FR-005**: Mã một lần MUST không nằm ở tiêu đề thư.

### Key Entities
Thông báo (loại, tiêu đề, nội dung, người gửi, người nhận, lớp, liên kết, đã đọc).

## Success Criteria
- **SC-001**: Thông báo xuất hiện trong 10 giây sau sự kiện.
- **SC-002**: 0 thư bị gửi không mã hoá.

## Assumptions
- Không đẩy thời gian thực; người dùng tải lại để thấy.
