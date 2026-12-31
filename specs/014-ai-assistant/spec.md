# Feature Specification: Trợ lý AI

**Feature Branch**: `014-ai-assistant` | **Created**: 2026-12-27 | **Status**: Draft (**tạm tắt từ 2026-12-06**)
**Input**: Hỏi đáp với trợ lý AI.

## User Scenarios & Testing

### User Story 1 - Đang tắt (P1)
1. **Given** tính năng tắt, **When** gửi câu hỏi, xem hoặc xoá lịch sử, **Then** nhận thông báo không khả dụng, không phát sinh chi phí.

### User Story 2 - Khi bật lại (P2)
1. **Given** TUTOR/STUDENT/PARENT, **When** hỏi, **Then** nhận trả lời và lịch sử của riêng mình.
2. **Given** vượt hạn mức, **Then** từ chối.

## Requirements
- **FR-001**: Trước khi bật MUST có giới hạn tần suất, chi phí và kiểm vai trò.
- **FR-002**: Trợ lý MUST không có công cụ tác động lên máy chủ.
- **FR-003**: Câu hỏi ≤4000 ký tự; mỗi lần chạy tối đa 120 giây.
- **FR-004**: Lịch sử riêng từng người.
- **FR-005**: Giao diện MUST ẩn hoặc báo rõ khi tính năng tắt.

### Key Entities
Tin trợ lý (vai, nội dung, thời điểm) - hiện chỉ lưu trong bộ nhớ.

## Success Criteria
- **SC-001**: Khi tắt, 0 lần gọi dịch vụ trả phí.
- **SC-002**: Khi bật, 90% câu trả lời trong 30 giây.

## Assumptions
- Lịch sử bền vững là việc cần làm trước khi bật.
