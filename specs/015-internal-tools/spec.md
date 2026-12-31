# Feature Specification: Công cụ nội bộ (bản đồ API, khoảng trống API, Jev)

**Feature Branch**: `015-internal-tools` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Trang nội bộ cho admin/phát triển.

## User Scenarios & Testing

### User Story 1 - Danh mục API (P3)
1. **Given** ADMIN, **Then** xem danh mục API, ghi kết quả kiểm tra từng route.
2. **Given** vai trò khác, **Then** bị chặn ở cổng và trang.

### User Story 2 - Phân loại công việc (Jev) (P3)
1. **Given** ADMIN/TUTOR và tính năng được bật, **Then** gửi mô tả để phân loại.
2. **Given** production mà không bật rõ ràng, **Then** không khả dụng.

## Requirements
- **FR-001**: Trang nội bộ chỉ ADMIN.
- **FR-002**: Kết quả lưu có trần 256KB mỗi mục.
- **FR-003**: Vị trí mã nguồn chỉ nhân sự thấy.
- **FR-004**: Gọi dịch vụ ngoài MUST có kiểm quyền và giới hạn tần suất.

### Key Entities
Bản quét API; Route; Kết quả kiểm tra.

## Success Criteria
- **SC-001**: 0 người dùng cuối truy cập được trang nội bộ.

## Assumptions
- Không phải tính năng sản phẩm.
