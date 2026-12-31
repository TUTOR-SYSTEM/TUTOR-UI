# Feature Specification: Tổng quan và báo cáo

**Feature Branch**: `010-dashboard-report` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Trang tổng quan theo vai trò và báo cáo học tập cho admin.

## User Scenarios & Testing

### User Story 1 - Tổng quan theo vai trò (P1)
1. **Given** người dùng đã đăng nhập, **Then** thấy số lớp, buổi trong tuần và hôm nay, lịch sắp tới, bài tập, thông báo gần đây trong phạm vi của mình.
2. **Given** ADMIN/TUTOR, **Then** thấy thêm doanh thu tháng, biểu đồ theo tháng.
3. **Given** học sinh/phụ huynh, **Then** thấy số học phí còn nợ (gồm quá hạn), không thấy doanh thu.
4. **Given** nguồn thông báo lỗi, **Then** trang vẫn hiển thị.

### User Story 2 - Báo cáo học tập (P2)
1. **Given** ADMIN, **Then** xem tổng hợp, xu hướng 6 tháng, bảng theo lớp (sĩ số, tỉ lệ buổi, tiến độ giáo trình, bài nộp, điểm trung bình).
2. **Given** vai trò khác, **Then** bị từ chối.

### Edge Cases
- Lớp chưa có giáo trình: tiến độ 0.
- Chưa có buổi đã kết thúc hoặc huỷ: tỉ lệ 0.

## Requirements
- **FR-001**: Số liệu MUST giới hạn theo phạm vi vai trò.
- **FR-002**: Ngày, tuần (bắt đầu thứ Hai), tháng tính theo giờ Việt Nam.
- **FR-003**: Báo cáo học tập chỉ ADMIN.
- **FR-004**: "Tỉ lệ điểm danh" MUST = số lượt có mặt / tổng lượt đã điểm danh (đã sửa mã 2026-12-27).
- **FR-005**: Tiến độ giáo trình = số bài đã có buổi hoàn thành / tổng bài.

### Key Entities
Không có dữ liệu riêng; tổng hợp từ lớp, buổi, bài tập, học phí, người dùng.

## Success Criteria
- **SC-001**: Trang tổng quan hiển thị trong dưới 3 giây ở 95% lần.
- **SC-002**: Mọi chỉ số khớp 100% với dữ liệu gốc và đúng với tên gọi.

## Assumptions
- Số liệu tính trực tiếp, không lưu đệm.
