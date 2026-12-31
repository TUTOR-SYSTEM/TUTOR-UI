# Feature Specification: Điểm danh

**Feature Branch**: `006-attendance` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả điểm danh theo buổi học.

## User Scenarios & Testing

### User Story 1 - Gia sư điểm danh (P1)
**Independent Test**: đánh dấu có mặt, đọc lại.
1. **Given** chủ lớp và buổi chưa hoàn thành, **When** đánh dấu có/vắng kèm ghi chú, **Then** lưu; đánh lại thì ghi đè.
2. **Given** buổi đã Hoàn thành, **Then** không sửa được.
3. **Given** học sinh không thuộc lớp, **Then** bị từ chối.
4. **Given** học sinh/phụ huynh, **When** cố điểm danh, **Then** bị từ chối.

### User Story 2 - Xem điểm danh (P2)
1. **Given** chủ lớp/ADMIN, **Then** thấy cả lớp.
2. **Given** học sinh, **Then** chỉ thấy dòng của mình; phụ huynh chỉ thấy dòng của con.

### Edge Cases
- Học sinh chưa được đánh dấu hiển thị "vắng" kèm thời điểm đánh dấu trống.
- Học sinh đã rời lớp không còn hiện trong điểm danh buổi cũ.

## Requirements
- **FR-001**: Chỉ chủ lớp hoặc ADMIN được điểm danh.
- **FR-002**: Mỗi (buổi, học sinh) có tối đa một bản ghi.
- **FR-003**: Buổi Hoàn thành MUST khoá điểm danh.
- **FR-004**: Ghi chú và vắng mặt là riêng tư giữa gia sư, học sinh, phụ huynh.

### Key Entities
Điểm danh (buổi, học sinh, có mặt, ghi chú, thời điểm cập nhật).

## Success Criteria
- **SC-001**: Điểm danh lớp 10 học sinh dưới 1 phút.
- **SC-002**: 0 trường hợp xem được điểm danh của học sinh khác.

## Assumptions
- Không có trạng thái "đi muộn" hay "có phép".
