# Feature Specification: Bài tập, nộp bài và chấm điểm

**Feature Branch**: `008-exercise` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả vòng đời bài tập.

## User Scenarios & Testing

### User Story 1 - Nộp bài (P1)
1. **Given** bài "đã giao", **When** học sinh nộp file, **Then** trạng thái "đã nộp", gia sư được thông báo.
2. **Given** đã có bài của buổi và không ở "đã giao", **When** tạo thêm, **Then** bị từ chối (nộp lại phải theo yêu cầu).
3. **Given** học sinh không học lớp đó hoặc chọn sai gia sư, **Then** bị từ chối.
4. **Given** bài đã chấm, **Then** không nộp đè được.

### User Story 2 - Chấm bài (P1)
1. **Given** bài đã nộp, **When** gia sư bắt đầu chấm, **Then** "đang chấm".
2. **When** chấm điểm 0–10 kèm nhận xét, đáp án, **Then** "đã chấm", học sinh được thông báo.
3. **Given** bài đã chấm, **When** gia sư chấm lại, **Then** cập nhật điểm.
4. **Given** bài chưa nộp, **Then** không chấm được.

### User Story 3 - Yêu cầu nộp lại (P2)
1. **Given** bài đã nộp/đang chấm, **When** yêu cầu nộp lại, **Then** "nộp lại", học sinh được thông báo.
2. **Given** bài đã chấm và đã công bố đáp án, **Then** không mở lại được.

### User Story 4 - Theo dõi (P2)
1. Học sinh thấy bài của mình; phụ huynh thấy bài của con; gia sư thấy bài mình phụ trách; ADMIN thấy tất cả.
2. **Given** bài chưa chấm, **Then** học sinh/phụ huynh không thấy đáp án.

### Edge Cases
- Nộp đồng thời với chấm: điểm không bị ghi đè.
- Một người không được vừa là học sinh vừa là gia sư của cùng bài.
- Nộp sau hạn: được chấp nhận và gắn cờ nộp trễ.

## Requirements
- **FR-001**: Trạng thái: Đã giao, Đã nộp, Đang chấm, Đã chấm, Nộp lại.
- **FR-002**: Tối đa một bài cho mỗi (buổi, học sinh).
- **FR-003**: Chỉ gia sư phụ trách (đang giữ vai trò gia sư) hoặc ADMIN được chấm và yêu cầu nộp lại.
- **FR-004**: Chỉ gia sư/ADMIN đặt đề bài.
- **FR-005**: Đáp án ẩn với học sinh/phụ huynh cho tới khi chấm.
- **FR-006**: File nộp MUST là file người nộp có quyền dùng.
- **FR-007**: Nộp sau hạn MUST được nhận và gắn cờ trễ, gia sư nhìn thấy (đã sửa mã 2026-12-27).

### Key Entities
Bài tập (buổi, bài giảng, gia sư, học sinh, đề, bài nộp, đáp án, trạng thái, điểm, nhận xét, thời điểm chấm).

## Success Criteria
- **SC-001**: Học sinh nộp bài trong dưới 2 phút.
- **SC-002**: 0 trường hợp lộ đáp án trước khi chấm.
- **SC-003**: Gia sư biết có bài mới mà không cần tự kiểm tra.

## Assumptions
- Không có chức năng xoá bài.
