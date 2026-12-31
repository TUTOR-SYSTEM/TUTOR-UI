# Feature Specification: Giáo trình, chương, bài giảng, tiến độ khoá học

**Feature Branch**: `007-curriculum` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả thư viện giáo trình và tiến độ tự học.

## User Scenarios & Testing

### User Story 1 - Soạn giáo trình (P1)
1. **Given** gia sư/ADMIN, **When** tạo giáo trình với mã chưa dùng (có thể sinh tự động theo môn), **Then** lưu, người tạo là chủ.
2. **Given** chủ giáo trình, **When** thêm chương, bài giảng, gắn file, **Then** bài nằm đúng chương của giáo trình đó.
3. **Given** người không phải chủ, **When** sửa/xoá, **Then** "không tìm thấy".
4. **Given** bài trỏ vào chương của giáo trình khác, **Then** bị từ chối.

### User Story 2 - Tra cứu (P2)
1. **Given** người đã đăng nhập, **When** tìm giáo trình theo tên/mã (không dấu), **Then** thấy kết quả phân trang.
2. **Given** học sinh/phụ huynh, **Then** không thấy file bài tập của bài giảng qua thư viện.

### User Story 3 - Tiến độ khoá học (P3)
1. **Given** người dùng làm quiz/lab/debug, **When** đồng bộ, **Then** hệ thống cộng dồn, không xoá lịch sử; giữ đáp án đầu tiên.
2. **Given** đồng bộ lặp lại, **Then** không sinh bản ghi trùng.

### Edge Cases
- Cập nhật bài giảng rỗng: bị từ chối.
- Không chuyển được bài sang giáo trình khác.

## Requirements
- **FR-001**: Chỉ TUTOR/ADMIN được tạo giáo trình; chỉ chủ hoặc ADMIN được sửa nội dung.
- **FR-002**: Mã giáo trình MUST duy nhất.
- **FR-003**: Giáo trình là thư viện đọc chung cho người đã đăng nhập.
- **FR-004**: File bài tập bài giảng chỉ TUTOR/ADMIN thấy qua thư viện.
- **FR-005**: File gắn vào bài MUST là file người gắn có quyền dùng.
- **FR-006**: Mỗi người chỉ đọc/ghi tiến độ của chính mình; dữ liệu đầu vào có giới hạn kích thước.
- **FR-007**: Tiến độ là dữ liệu **tự khai**, MUST NOT dùng làm điểm chính thức.

### Key Entities
Giáo trình; Chương; Bài giảng; Đáp án quiz; Lượt làm quiz; Mục đã đạt; Kết quả theo module.

## Success Criteria
- **SC-001**: Gia sư dựng giáo trình 10 bài trong dưới 30 phút.
- **SC-002**: Tiến độ hiển thị giống nhau trên hai thiết bị sau khi đồng bộ.

## Assumptions
- Thư viện dùng chung là chủ đích.
