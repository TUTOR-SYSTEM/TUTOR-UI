# Feature Specification: Trò chuyện

**Feature Branch**: `013-chat` | **Created**: 2026-12-27 | **Status**: Draft (**đang tắt ở giao diện**)
**Input**: Nhắn tin riêng, nhóm, lớp.

## User Scenarios & Testing

### User Story 1 - Nhắn riêng (P1)
1. **Given** gia sư, **Then** chỉ bắt đầu với học sinh/phụ huynh trong lớp mình.
2. **Given** học sinh, **Then** với gia sư của mình và bạn cùng lớp.
3. **Given** phụ huynh, **Then** với gia sư của con.
4. **Given** đã có cuộc trò chuyện, **Then** dùng lại.

### User Story 2 - Nhóm và lớp (P2)
1. Nhóm tối đa 50 người được mời; chỉ mời người mình được phép nhắn.
2. Chat lớp do ADMIN hoặc gia sư lớp tạo; thành viên theo sĩ số.

### User Story 3 - Thời gian thực (P2)
1. Tin đến ngay, trạng thái trực tuyến, đang gõ, đã đọc.
2. **Given** phiên bị thu hồi, **Then** kết nối bị ngắt trong 30 giây.
3. **Given** quá 20 tin/10 giây, **Then** từ chối.

## Requirements
- **FR-001**: Chỉ thành viên đọc/gửi/đánh dấu đã đọc (**chưa đạt** ở một đường, xem CH-1).
- **FR-002**: Quan hệ được phép nhắn MUST đúng tại thời điểm gửi (**chưa đạt**, xem CH-2).
- **FR-003**: Tin 1–4000 ký tự.
- **FR-004**: Không xác minh được phiên thì ngắt kết nối (trừ khi bật cờ bỏ qua).

### Key Entities
Cuộc trò chuyện; Thành viên; Tin nhắn.

## Success Criteria
- **SC-001**: Tin đến người đang trực tuyến trong dưới 2 giây.
- **SC-002**: 0 người ngoài đọc hoặc sửa trạng thái tin.

## Assumptions
- Chạy một bản sao (trạng thái trực tuyến nằm trong bộ nhớ).
