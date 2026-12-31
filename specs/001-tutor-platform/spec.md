# Feature Specification: Nền tảng quản lý gia sư (hiện trạng)

**Feature Branch**: `001-tutor-platform`

**Created**: 2026-12-27

**Status**: Draft (đặc tả ngược từ code đang chạy)

**Input**: User description: "Đặc tả nền tảng quản lý gia sư hiện có"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tài khoản và đăng nhập (Priority: P1)

Người dùng đăng ký, đăng nhập, đăng xuất, đổi và khôi phục mật khẩu. Học sinh và phụ huynh có
thể đăng nhập bằng mã người dùng.

**Why this priority**: mọi tính năng khác phụ thuộc vào danh tính và vai trò.

**Independent Test**: đăng ký, xác minh email, đăng nhập, đăng xuất, khôi phục mật khẩu.

**Acceptance Scenarios**:

1. **Given** email chưa đăng ký, **When** tự đăng ký, **Then** tạo tài khoản học sinh và gửi thư
   xác minh (liên kết sống 24 giờ).
2. **Given** email đã đăng ký, **When** đăng ký lại, **Then** phản hồi giống đăng ký mới, không
   lộ việc tài khoản tồn tại.
3. **Given** nhập sai mật khẩu quá 5 lần trong 15 phút từ một địa chỉ mạng, **When** thử tiếp,
   **Then** bị khóa tạm và được báo thời gian chờ.
4. **Given** yêu cầu khôi phục mật khẩu, **When** nhập mã 6 số trong 5 phút (tối đa 5 lần sai),
   **Then** đặt được mật khẩu mới.
5. **Given** đang dùng mật khẩu tạm, **When** gọi chức năng khác, **Then** bị buộc đổi mật khẩu.
6. **Given** đăng xuất trên một thiết bị, **Then** các thiết bị khác vẫn đăng nhập.
7. **Given** đăng nhập Google lần đầu bằng email chưa có, **Then** tạo tài khoản **gia sư**.

---

### User Story 2 - Quản trị người dùng và học sinh (Priority: P1)

Admin quản lý gia sư, phụ huynh, học sinh; gia sư quản lý học sinh của mình; phụ huynh được liên
kết với con.

**Why this priority**: không có người dùng thì không có lớp.

**Independent Test**: admin tạo gia sư; gia sư tạo học sinh kèm phụ huynh.

**Acceptance Scenarios**:

1. **Given** admin, **When** tạo, sửa, khóa, xóa tài khoản, **Then** thay đổi có hiệu lực và
   tài khoản bị khóa không đăng nhập được.
2. **Given** phụ huynh mới được tạo, **Then** nhận liên kết dùng một lần (7 ngày) để đặt mật khẩu.
3. **Given** gia sư, **When** xem học sinh, **Then** chỉ thấy học sinh của mình.

---

### User Story 3 - Lớp, lịch, buổi học, điểm danh (Priority: P1)

Gia sư tạo lớp, ghi danh học sinh, đặt lịch lặp, tạo buổi học và điểm danh. Học sinh và phụ huynh
theo dõi.

**Why this priority**: là nghiệp vụ vận hành hằng ngày.

**Independent Test**: tạo lớp, thêm học sinh, tạo buổi, điểm danh, xem bằng tài khoản học sinh.

**Acceptance Scenarios**:

1. **Given** lớp đã đủ sĩ số tối đa, **When** thêm học sinh, **Then** bị từ chối.
2. **Given** hai buổi cùng số thứ tự trong một lớp, **When** tạo, **Then** bị từ chối.
3. **Given** buổi đã hoàn thành hoặc đã có dữ liệu, **When** xóa, **Then** bị từ chối.
4. **Given** admin đổi gia sư của lớp, **Then** buổi còn mở và bài chưa chấm chuyển cho gia sư mới.

---

### User Story 4 - Giáo trình, bài tập, chấm bài (Priority: P2)

Gia sư soạn giáo trình (chương, bài học), giao bài; học sinh nộp; gia sư chấm, yêu cầu làm lại.

**Why this priority**: giá trị học tập chính, nhưng cần lớp và buổi trước.

**Independent Test**: giao bài, nộp, nhận chấm, chấm, xem điểm bằng học sinh và phụ huynh.

**Acceptance Scenarios**:

1. **Given** bài được giao, **When** học sinh nộp tệp, **Then** trạng thái "đã nộp" và gia sư được
   báo.
2. **Given** gia sư đang chấm, **Then** học sinh được xóa tệp đã nộp của mình.
3. **Given** bài chưa chấm, **When** học sinh xem, **Then** không thấy đáp án.
4. **Given** bài đã chấm và đã công bố đáp án, **When** yêu cầu làm lại, **Then** bị từ chối.
5. **Given** điểm ngoài khoảng 0–10, **When** chấm, **Then** bị từ chối.

---

### User Story 5 - Học phí, báo cáo, tổng quan (Priority: P2)

Gia sư ghi khoản thu và xem tổng quan; học sinh, phụ huynh xem khoản của mình hoặc của con.

**Why this priority**: cần cho vận hành tài chính, không chặn việc dạy.

**Independent Test**: tạo khoản thu, đánh dấu đã thu, xem tổng hợp.

**Acceptance Scenarios**:

1. **Given** học sinh không thuộc lớp, **When** tạo khoản thu, **Then** bị từ chối.
2. **Given** khoản chuyển sang đã thu mà không nhập ngày, **Then** tự ghi ngày hiện tại.
3. **Given** khoản đã tạo, **When** sửa, **Then** không đổi được lớp hay học sinh.

---

### User Story 6 - Thông báo, tệp, trợ lý, trò chuyện (Priority: P3)

Người dùng nhận thông báo, tải tệp lên và xuống, dùng trợ lý AI. Trò chuyện đã có phía máy chủ
nhưng đang tắt trên giao diện.

**Why this priority**: hỗ trợ các luồng trên.

**Independent Test**: gửi thông báo cho lớp; tải lên rồi tải xuống một tệp.

**Acceptance Scenarios**:

1. **Given** học sinh, **When** tạo thông báo, **Then** chỉ gửi được cho gia sư đang dạy mình.
2. **Given** người không sở hữu tệp và không liên quan bài học, **When** tải, **Then** bị từ chối.
3. **Given** phụ huynh, **When** tải tệp lên, **Then** bị từ chối.

### Edge Cases

- Kho phiên đăng nhập không truy cập được: từ chối yêu cầu thay vì cho qua.
- Tệp đổi đuôi để giả tài liệu, ảnh giải nén quá lớn, hoặc quá 10 MB: từ chối.
- Hai người cùng tạo hội thoại trực tiếp: chỉ sinh một hội thoại.
- Gia sư chấm đúng lúc học sinh nộp lại: điểm đã chấm không bị ghi đè.
- Một lớp học dùng chung mạng đăng nhập cùng lúc: giới hạn tần suất được nới cho đăng nhập bằng mã.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST có 4 vai trò: quản trị, gia sư, học sinh, phụ huynh.
- **FR-002**: Mỗi thiết bị MUST có phiên riêng, thu hồi được độc lập.
- **FR-003**: Hệ thống MUST khóa tạm đăng nhập và giới hạn tần suất gửi mã, thư.
- **FR-004**: Người dùng MUST chỉ truy cập dữ liệu của mình, của con, hoặc của lớp mình dạy;
  quản trị được truy cập rộng hơn.
- **FR-005**: Gia sư MUST quản lý được lớp, học sinh trong lớp, lịch, buổi học và điểm danh.
- **FR-006**: Gia sư MUST quản lý được giáo trình, chương, bài học và tài liệu.
- **FR-007**: Bài tập MUST đi theo trạng thái: đã giao → đã nộp → đang chấm → đã chấm, có nhánh
  yêu cầu làm lại; mỗi học sinh một bài cho mỗi buổi.
- **FR-008**: Hệ thống MUST ghi khoản thu (đã thu, chưa thu, quá hạn) và thông tin nhận tiền.
- **FR-009**: Hệ thống MUST gửi thông báo trong ứng dụng và thư điện tử giao dịch.
- **FR-010**: Hệ thống MUST chỉ nhận loại tệp cho phép, tối đa 10 MB mỗi tệp, 5 tệp mỗi lần,
  30 tệp mỗi phút.
- **FR-011**: Gia sư MUST cấu hình được thiết lập dạy học và thanh toán của riêng mình.
- **FR-012**: Giao diện MUST hỗ trợ tiếng Việt và tiếng Anh.

### Key Entities

- **Người dùng**: vai trò, liên hệ, trạng thái; học sinh có thể gắn phụ huynh và gia sư.
- **Lớp**: thuộc một gia sư, có học sinh, lịch, sĩ số tối đa, giáo trình.
- **Buổi học**: thuộc lớp, có điểm danh, tài liệu, bài tập.
- **Giáo trình → Chương → Bài học**.
- **Bài tập**: tệp đề, bài làm, đáp án, điểm, nhận xét.
- **Khoản thu**: học sinh, lớp, số tiền, hạn, ngày thu.
- **Thông báo**: người gửi, người nhận, loại, trạng thái đọc.
- **Hội thoại, Tin nhắn**: trực tiếp, nhóm, lớp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% thao tác theo ID của người không có quyền bị từ chối.
- **SC-002**: Sau khi đăng xuất hoặc khóa tài khoản, phiên bị chặn trong tối đa 5–30 giây.
- **SC-003**: Gia sư tạo lớp và thêm học sinh trong dưới 3 phút.
- **SC-004**: Học sinh nộp bài trong dưới 1 phút với tệp đúng giới hạn.
- **SC-005**: Khởi động lại hạ tầng không làm mất phiên đăng nhập (**hiện chưa đạt**, xem
  research.md R-01).

## Assumptions

- Đặc tả mô tả hành vi trong cây làm việc ngày 2026-12-27, gồm cả thay đổi chưa commit.
- Đăng nhập Facebook đang tắt; trò chuyện đang tắt trên giao diện.
- Chưa kiểm thử tay trên môi trường chạy thật; các mục tiêu SC-003, SC-004 chưa được đo.
