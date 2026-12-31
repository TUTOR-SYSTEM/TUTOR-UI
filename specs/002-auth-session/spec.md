# Feature Specification: Xác thực và phiên đăng nhập

**Feature Branch**: `002-auth-session` | **Created**: 2026-12-27 | **Status**: Draft (mô tả hành vi hiện tại)
**Input**: Đăng ký, đăng nhập (email, mã người dùng, Google), phiên nhiều thiết bị, mật khẩu, xác minh email.

## User Scenarios & Testing

### User Story 1 - Đăng ký và xác minh email (P1)
1. **Given** email chưa dùng, **When** đăng ký, **Then** tạo tài khoản STUDENT, gửi liên kết xác minh (dùng một lần, 24 giờ).
2. **Given** email đã dùng, **Then** phản hồi giống hệt đăng ký thành công; chủ email nhận thư báo.
3. **Given** yêu cầu gửi lại, **Then** phản hồi như nhau cho mọi email; tối đa 3 lần/giờ.

### User Story 2 - Đăng nhập (P1)
1. **Given** thông tin đúng, **Then** mở phiên mới, thiết bị khác vẫn giữ.
2. **Given** sai (hoặc tài khoản không tồn tại), **Then** cùng một thông báo.
3. **Given** quá 5 lần/15 phút theo (địa chỉ, tài khoản) hoặc 20 lần theo tài khoản, **Then** tạm khoá.
4. **Given** hệ thống đếm không khả dụng, **Then** từ chối đăng nhập.
5. **Given** tài khoản bị khoá, **Then** không đăng nhập được.
6. **Given** mật khẩu do người khác đặt, **Then** bắt buộc đổi trước khi dùng tiếp.
7. **Given** tài khoản có email chưa xác minh, **When** đăng nhập đúng mật khẩu (bằng email hoặc mã), **Then** bị từ chối và được gửi lại liên kết xác minh.

### User Story 3 - Đăng nhập Google (P2)
1. **Given** email Google chưa có tài khoản, **Then** tạo tài khoản **TUTOR** (chủ đích, chốt 2026-12-27).
2. **Given** tài khoản cũ chưa xác minh trùng email, **Then** mật khẩu cũ bị thay, phiên cũ bị thu hồi.
3. **Given** tài khoản đã gắn Google khác, **Then** từ chối.

### User Story 4 - Làm mới và đăng xuất (P1)
1. **Given** còn phiên, **Then** được cấp cặp mã mới, mã cũ vô hiệu.
2. **Given** dùng lại mã làm mới cũ, **Then** phiên bị thu hồi.
3. **When** đăng xuất, **Then** chỉ phiên đó kết thúc.

### User Story 5 - Quên, đổi mật khẩu (P2)
1. **Given** yêu cầu quên mật khẩu, **Then** phản hồi như nhau; mã 6 số hiệu lực 5 phút, tối đa 3 yêu cầu/giờ, 5 lần nhập mỗi mã, 10 lần/giờ.
2. **When** đặt lại thành công, **Then** mọi phiên bị thu hồi.
3. **When** đổi mật khẩu, **Then** cần mật khẩu hiện tại; thiết bị khác bị đăng xuất.
4. **Given** phụ huynh mới được tạo, **Then** tự đặt mật khẩu qua liên kết một lần (7 ngày).

### Edge Cases
- Hai lần làm mới đồng thời: chỉ một thành công.
- Lỗi hạ tầng giữa chừng: mã một lần được khôi phục để thử lại.

## Requirements
- **FR-001**: Tự đăng ký MUST tạo STUDENT.
- **FR-002**: Phản hồi MUST không tiết lộ email đã tồn tại.
- **FR-003**: Mỗi thiết bị một phiên, thu hồi được riêng và thu hồi tất cả.
- **FR-004**: Đổi/đặt lại mật khẩu, khoá tài khoản, đổi vai trò, đổi email MUST thu hồi phiên.
- **FR-005**: Kiểm tra bảo mật MUST từ chối khi không kiểm được.
- **FR-006**: Mã làm mới MUST không đọc được từ mã chạy trong trang.
- **FR-007**: Tài khoản có email thật (kể cả tài khoản cũ) MUST xác minh trước khi đăng nhập; tài khoản không có email được miễn (đã sửa mã 2026-12-27).
- **FR-008**: Đăng nhập Google lần đầu tạo TUTOR (chủ đích).

### Key Entities
Tài khoản; Phiên; Mã một lần (xác minh, đặt lại, thiết lập phụ huynh); Bộ đếm thử.

## Success Criteria
- **SC-001**: Đăng nhập xong trong dưới 3 giây ở 95% lần.
- **SC-002**: Sau khi thu hồi, phiên hết tác dụng trong tối đa 5 giây.
- **SC-003**: Không phân biệt được email tồn tại hay không qua phản hồi.

## Assumptions
- Đăng nhập Facebook đang tắt.
