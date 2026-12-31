# Feature Specification: Lịch tuần và buổi học

**Feature Branch**: `005-schedule-session` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả lịch lặp hằng tuần và buổi học cụ thể của lớp.

## User Scenarios & Testing

### User Story 1 - Khai báo lịch tuần (P2)
**Independent Test**: thêm khung giờ rồi xem theo lớp.
1. **Given** chủ lớp, **When** thêm một hoặc nhiều khung (thứ, giờ bắt đầu/kết thúc, hình thức, địa điểm), **Then** lịch được lưu.
2. **Given** giờ kết thúc không sau giờ bắt đầu, **Then** bị từ chối.
3. **Given** học sinh/phụ huynh của lớp, **Then** xem được, không sửa được.

### User Story 2 - Lên buổi học (P1)
1. **Given** chủ lớp, **When** tạo một hoặc nhiều buổi, **Then** số buổi duy nhất trong lớp, học sinh được thông báo.
2. **Given** số buổi trùng (đã có hoặc trùng trong cùng yêu cầu), **Then** báo xung đột, không tạo buổi nào.
3. **Given** gán gia sư khác gia sư lớp cho buổi, **Then** bị từ chối.
4. **Given** gắn file người dùng không có quyền, **Then** bị từ chối.

### User Story 3 - Diễn ra và kết thúc buổi (P1)
1. **Given** buổi có file bài tập, **When** chuyển sang Hoàn thành, **Then** mỗi học sinh trong lớp có một bài "đã giao" và được thông báo hạn nộp; trạng thái và bài giao được ghi cùng lúc.
2. **Given** buổi chưa Hoàn thành, **Then** học sinh/phụ huynh không thấy file bài tập.
3. **Given** buổi Hoàn thành, **When** gia sư đổi sang trạng thái khác, **Then** bị từ chối (chỉ ADMIN).
4. **Given** huỷ, hoãn, đổi giờ hoặc địa điểm, **Then** học sinh được thông báo.

### User Story 4 - Xoá buổi (P3)
1. **Given** buổi đã Hoàn thành, có điểm danh hoặc bài đã nộp, **Then** không xoá được.

### Edge Cases
- Tạo buổi đã ở trạng thái Hoàn thành: giao bài ngay.
- Hoàn thành lặp lại hoặc đồng thời: không giao trùng.
- Đã có học sinh nộp bài: không đổi được gia sư buổi.

## Requirements
- **FR-001**: Chỉ chủ lớp hoặc ADMIN được ghi lịch và buổi.
- **FR-002**: Đọc theo phạm vi lớp (chủ lớp, học sinh, phụ huynh, ADMIN).
- **FR-003**: Giờ kết thúc MUST sau giờ bắt đầu, kể cả cập nhật một phần.
- **FR-004**: Số buổi MUST duy nhất trong lớp.
- **FR-005**: Trạng thái buổi: Đã lên lịch, Đang diễn ra, Hoàn thành, Hoãn, Huỷ.
- **FR-006**: File bài tập của buổi chỉ mở cho học sinh/phụ huynh khi Hoàn thành.
- **FR-007**: Hoàn thành buổi MUST giao bài cho mọi học sinh chưa có bài của buổi, đúng một lần.
- **FR-008**: Lỗi gửi thông báo MUST NOT làm hỏng thao tác chính.
- **FR-010**: Ghi chú buổi học được chia sẻ cho học sinh và phụ huynh (chủ đích).
- **FR-009**: Giờ hiển thị trong thông báo theo giờ Việt Nam.

### Key Entities
Khung lịch (lớp, thứ, giờ, hình thức, địa điểm); Buổi học (lớp, số buổi, tiêu đề, thời gian, bài giảng, gia sư, trạng thái, file lý thuyết/bài tập, hạn nộp, mục tiêu, nội dung, ghi chú).

## Success Criteria
- **SC-001**: Gia sư lên lịch 12 buổi trong một thao tác dưới 2 phút.
- **SC-002**: 100% học sinh nhận đúng một bài khi buổi hoàn thành.
- **SC-003**: 0 trường hợp học sinh thấy đề trước khi buổi hoàn thành.

## Assumptions
- Lịch tuần chỉ để hiển thị, không tự sinh buổi.
- Không kiểm tra trùng giờ giữa các lớp của một gia sư (chưa có yêu cầu).
