# Feature Specification: Tải lên và tải xuống tệp

**Feature Branch**: `012-upload-files` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Tệp bài giảng, buổi học, bài nộp, đáp án.

## User Scenarios & Testing

### User Story 1 - Tải lên (P1)
1. **Given** ADMIN/TUTOR/STUDENT, **When** tải tối đa 5 tệp, mỗi tệp ≤10MB, **Then** lưu và ghi người sở hữu; tệp học sinh nằm khu vực riêng.
2. **Given** loại không cho phép hoặc nội dung không khớp đuôi, **Then** từ chối.
3. **Given** một tệp trong lô lỗi, **Then** cả lô bị huỷ.

### User Story 2 - Tải xuống (P1)
1. **Given** ADMIN, chủ tệp, hoặc người liên quan buổi/bài/bài giảng chứa tệp, **Then** nhận liên kết có hạn 5 phút.
2. **Given** người khác, **Then** từ chối.

### User Story 3 - Xoá (P2)
1. **Given** chủ tệp hoặc ADMIN, **Then** xoá được.
2. **Given** học sinh và tệp đã nộp, **Then** chỉ xoá được khi bài chưa được chấm (mới nộp hoặc được yêu cầu nộp lại), không xoá được khi đang hoặc đã chấm (đã sửa mã 2026-12-27).

## Requirements
- **FR-001**: Giới hạn 30 tệp/phút/người (bỏ qua giới hạn nếu bộ đếm lỗi).
- **FR-002**: Ảnh MUST được nén lại, cạnh dài ≤1920, tối đa 40 triệu điểm ảnh đầu vào.
- **FR-003**: Loại cho phép: ảnh, pdf, tài liệu văn phòng, txt, zip, mp4, mp3.
- **FR-004**: Tệp MUST chỉ truy cập được bởi người được phép (**chưa đạt** cho tới khi tắt public access, T015).
- **FR-005**: Gắn tệp vào nội dung MUST kiểm tra quyền dùng tệp.

### Key Entities
Tệp (khoá, tên, loại, kích thước, chủ sở hữu).

## Success Criteria
- **SC-001**: Tệp 10MB tải lên trong dưới 30 giây trên mạng thông thường.
- **SC-002**: 0 tệp truy cập được mà không qua kiểm quyền.

## Assumptions
- PARENT không tải lên.
