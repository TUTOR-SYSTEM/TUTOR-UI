# Feature Specification: Quản lý lớp học

**Feature Branch**: `004-class` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả tính năng lớp học đã có trong nền tảng gia sư.

## User Scenarios & Testing

### User Story 1 - Tạo và cập nhật lớp (P1)
Gia sư tạo lớp của mình; admin tạo lớp và chỉ định gia sư.
**Why this priority**: lớp là gốc của lịch, buổi, điểm danh, bài tập, học phí.
**Independent Test**: tạo lớp, sửa tên, đọc lại.
**Acceptance Scenarios**:
1. **Given** gia sư, **When** tạo lớp với tên và mã chưa dùng, **Then** lớp thuộc gia sư đó, sĩ số tối đa mặc định 10.
2. **Given** gia sư, **When** tạo lớp cho gia sư khác, **Then** bị từ chối.
3. **Given** tên hoặc mã đã tồn tại, **When** tạo/sửa, **Then** báo trùng.
4. **Given** thời gian kết thúc không sau thời gian bắt đầu, **Then** bị từ chối.
5. **Given** admin đổi gia sư lớp, **Then** buổi chưa hoàn thành và bài chưa chấm chuyển sang gia sư mới, gia sư cũ rời nhóm chat lớp, học sinh được gán theo gia sư mới, gia sư mới được thông báo.

### User Story 2 - Quản lý sĩ số (P1)
**Independent Test**: thêm, xoá học sinh.
**Acceptance Scenarios**:
1. **Given** gia sư, **When** thêm học sinh mình quản lý, **Then** học sinh vào lớp và nhóm chat lớp; học sinh, phụ huynh được thông báo.
2. **Given** học sinh không do gia sư quản lý, **Then** trả "không tìm thấy" (không lộ sự tồn tại).
3. **Given** thêm vượt sĩ số (kể cả hai yêu cầu đồng thời), **Then** bị từ chối.
4. **Given** học sinh đang ở lớp của gia sư khác, **Then** bị từ chối.
5. **Given** xoá học sinh khỏi lớp, **Then** học sinh rời nhóm chat lớp; liên kết với phụ huynh được giữ.

### User Story 3 - Xem lớp, tài liệu, tổng quan (P2)
1. **Given** người không phải chủ lớp, học sinh của lớp, phụ huynh hoặc admin, **When** xem lớp, **Then** "không tìm thấy".
2. **Given** học sinh/phụ huynh, **When** xem danh sách lớp/sĩ số, **Then** không thấy email, số điện thoại của bạn học.
3. **Given** học sinh/phụ huynh, **When** xem tài liệu lớp, **Then** file bài tập chỉ hiện khi đã có buổi của bài đó hoàn thành; file lý thuyết hiện khi được gắn vào buổi chưa bị huỷ.

### User Story 4 - Xoá lớp (P3)
1. **Given** lớp còn học sinh, có học phí, hoặc có buổi đã hoàn thành, **When** xoá, **Then** bị từ chối.

### Edge Cases
- Danh sách học sinh rỗng khi cập nhật: xoá toàn bộ học sinh.
- Lớp chưa gắn giáo trình: tài liệu rỗng.
- Lỗi đồng bộ gia sư–học sinh sau khi đã ghi lớp (xem review CL-1).

## Requirements
- **FR-001**: Chỉ TUTOR (cho chính mình) và ADMIN được tạo lớp.
- **FR-002**: Tên và mã lớp MUST là duy nhất.
- **FR-003**: Chỉ chủ lớp hoặc ADMIN được sửa, thêm/xoá học sinh, xoá lớp; người khác nhận "không tìm thấy".
- **FR-004**: Chỉ ADMIN được đổi gia sư lớp; việc bàn giao theo US1-5.
- **FR-005**: Sĩ số MUST không vượt tối đa, kể cả khi thao tác đồng thời.
- **FR-006**: Một học sinh chỉ thuộc các lớp của một gia sư.
- **FR-007**: Đọc lớp theo vai trò: TUTOR lớp mình dạy, STUDENT lớp đã học, PARENT lớp của con, ADMIN tất cả (lọc theo gia sư).
- **FR-008**: Tìm kiếm lớp không phân biệt dấu và hoa thường theo tên, mã, môn.
- **FR-009**: Thành viên nhóm chat lớp MUST theo sĩ số.
- **FR-010**: Xoá lớp MUST bị chặn khi còn học sinh, học phí hoặc buổi hoàn thành.

### Key Entities
Lớp (tên, mã, môn, học phí, hình thức, thời gian, địa điểm, sĩ số tối đa, trạng thái, gia sư, giáo trình); Ghi danh (lớp, học sinh, ngày vào).

## Success Criteria
- **SC-001**: Gia sư tạo lớp và thêm 10 học sinh trong dưới 3 phút.
- **SC-002**: 0 trường hợp người ngoài lớp đọc được dữ liệu lớp.
- **SC-003**: 100% lớp có sĩ số không vượt giới hạn.
- **SC-004**: Sau khi đổi gia sư, 100% học sinh của lớp do gia sư mới quản lý.

## Assumptions
- Giáo trình là thư viện dùng chung: lớp được gắn giáo trình của bất kỳ gia sư nào.
