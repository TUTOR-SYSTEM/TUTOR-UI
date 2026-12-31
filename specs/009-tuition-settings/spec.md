# Feature Specification: Học phí và cài đặt gia sư

**Feature Branch**: `009-tuition-settings` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đặc tả khoản học phí, cài đặt giảng dạy và tài khoản nhận tiền.

## User Scenarios & Testing

### User Story 1 - Ghi và thu học phí (P1)
1. **Given** chủ lớp, **When** tạo khoản cho học sinh đang học lớp, **Then** lưu với trạng thái "chưa đóng".
2. **When** đánh dấu "đã đóng", **Then** ghi ngày đóng.
3. **Given** quá hạn và chưa đóng, **Then** hiển thị "quá hạn".
4. **Given** sửa khoản, **Then** không đổi được lớp và học sinh.

### User Story 2 - Xem học phí (P2)
1. Học sinh xem khoản của mình, phụ huynh của con, gia sư của lớp mình, ADMIN tất cả.
2. **Given** gia sư, **Then** xem tổng đã thu, chưa thu, quá hạn.

3. **Given** học sinh/phụ huynh xem một khoản chưa đóng, **Then** thấy tài khoản nhận tiền của gia sư lớp đó.

### User Story 3 - Cài đặt (P3)
1. **Given** gia sư, **When** lưu thời lượng buổi, mức phí, giờ làm việc, **Then** dùng làm mặc định.
2. **When** lưu tài khoản ngân hàng, **Then** số tài khoản lưu không khoảng trắng.

### Edge Cases
- Tạo khoản đã ở trạng thái "đã đóng": tự ghi ngày đóng.
- Học sinh không thuộc lớp: bị từ chối.

## Requirements
- **FR-001**: Chỉ chủ lớp hoặc ADMIN được tạo, sửa, xoá khoản học phí.
- **FR-002**: Số tiền MUST không âm; học sinh MUST đang ghi danh khi tạo.
- **FR-003**: Trạng thái: Chưa đóng, Đã đóng, Quá hạn (suy ra theo hạn, giờ Việt Nam).
- **FR-004**: Doanh thu tính theo ngày đóng của khoản đã đóng.
- **FR-005**: Cài đặt của gia sư chỉ chính gia sư đọc/ghi.
- **FR-007**: Người trả MUST thấy tài khoản nhận tiền của đúng gia sư thu khoản đó (đã sửa mã 2026-12-27).
- **FR-006**: Hệ thống không xử lý thanh toán; việc đánh dấu đã đóng là thủ công.

### Key Entities
Khoản học phí (lớp, học sinh, số tiền, hạn, ngày đóng, trạng thái, ghi chú); Cài đặt giảng dạy; Cài đặt nhận tiền.

## Success Criteria
- **SC-001**: Tạo và đánh dấu một khoản dưới 1 phút.
- **SC-002**: Tổng doanh thu khớp 100% tổng khoản đã đóng.
- **SC-003**: Phụ huynh biết số tiền và hạn của mọi khoản của con.

## Assumptions
- Thanh toán ngoài hệ thống (chuyển khoản).
