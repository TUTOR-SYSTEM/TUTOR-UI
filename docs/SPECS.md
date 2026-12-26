# Đặc tả tính năng — Tutor App (FE)

> Tài liệu được sinh từ việc đọc code FE (`app/`, `components/`, `lib/services/`, `lib/rbac/`, `lib/i18n/`) ngày 2026-12-05, nhánh `feat/axios`.
> Nguồn đúng là code. `PAGES.md` và `CLAUDE.md` đã cũ ở nhiều chỗ (ví dụ `useStudents` không còn, hook thật là `useStudentActions`).
> Backend (gateway `:8888`) không nằm trong repo: mọi "endpoint" dưới đây là endpoint FE đang gọi, chưa kiểm chứng với BE.
> Ký hiệu: ✅ dùng được · 🚧 có UI nhưng chưa hoạt động / tắt · 👀 chỉ xem · ❌ bị chặn.

---

## 1. Tổng quan hệ thống

Web quản lý **gia sư / lớp học**, gồm 4 vai trò:

| Role | Nhãn | Vai trò nghiệp vụ |
|---|---|---|
| `ADMIN` | Quản trị viên | Quản lý tài khoản gia sư, phụ huynh, học sinh, toàn bộ lớp; xem báo cáo nội bộ |
| `TUTOR` | Gia sư | Trung tâm vận hành: lớp, buổi học, lịch, chương trình, điểm danh, chấm bài, học phí, thiết lập thanh toán |
| `STUDENT` | Học sinh | Xem lớp/buổi/lịch/điểm, nộp bài tập, xem học phí của mình |
| `PARENT` | Phụ huynh | Xem lớp/lịch/điểm/học phí **của con**, không nộp bài, không quản lý |

Phân quyền ba lớp:
1. **Route** — `lib/rbac/route-access.ts` (prefix dài nhất). Route không khai báo thì mọi role đã đăng nhập vào được.
2. **Menu** — `components/layout/app-sidebar.tsx` (`roleNav`). Phải khớp với bảng route.
3. **Nút / cột / ô nhập** — kiểm trong từng component bằng `useCurrentUserRole()`.
Guard chỉ là lớp chặn phía client; quyền thật do BE quyết định.

---

## 2. Ma trận tính năng theo role

| Nhóm | Tính năng | ADMIN | TUTOR | STUDENT | PARENT |
|---|---|---|---|---|---|
| Tổng quan | Dashboard `/` | ✅ (dùng chung nhánh gia sư) | ✅ | ✅ (không có biểu đồ thu chi) | ✅ (dùng chung nhánh gia sư) |
| Gia sư | Danh sách/CRUD/khóa/đặt mật khẩu `/tutors` | ✅ | ❌ | ❌ | ❌ |
| Phụ huynh | Danh sách/CRUD/đặt mật khẩu `/parents` | ✅ | ❌ | ❌ | ❌ |
| Người dùng | Quản lý mọi role `/users` (không có trong menu) | ✅ | ❌ | ❌ | ❌ |
| Học sinh | Danh sách/thêm/sửa/xóa/gán lớp `/students` | ✅ (gán gia sư, xóa) | ✅ (chỉ HS của mình; không gán gia sư, không xóa) | ❌ | ❌ |
| Học sinh | Chi tiết `/students/[id]` (5 tab) | ✅ | ✅ | ❌ | ❌ |
| Lớp | Danh sách lớp `/classes` | ✅ tất cả lớp (màn riêng) | ✅ lớp của mình, CRUD | 👀 lớp của mình | 👀 lớp của con |
| Lớp | Chi tiết lớp | ✅ | ✅ quản lý (học sinh, buổi, trạng thái) | 👀 dạng "watch" | 👀 dạng "watch" |
| Lớp | Giáo trình/tài liệu lớp `/classes/[id]/curriculum`, `/exercise` | ❌ (cờ role) | ✅ upload | 👀 | 👀 |
| Buổi học | Danh sách `/sessions` | ❌ | ✅ | ✅ | ❌ |
| Buổi học | Chi tiết buổi `/sessions/[id]`, `/classes/[id]/sessions/[sid]` | ❌ | ✅ sửa, điểm danh, kết thúc | 👀 + xem điểm danh của mình | 👀 + xem bài/điểm danh của con |
| Bài tập | Nộp bài `…/sessions/[sid]/exercise` | ❌ | ❌ (xem/giao) | ✅ nộp & nộp lại | ❌ (chỉ xem) |
| Bài tập | Chấm bài `…/submissions`, `…/submissions/[exerciseId]` | ❌ | ✅ chấm, chú thích, yêu cầu làm lại | ❌ | ❌ |
| Bài tập | Tổng hợp `/grades` | ❌ | ✅ theo khối lớp + tất cả bài | ✅ "Bài tập được giao" | ✅ "Điểm của con" |
| Lịch | `/schedule` | ❌ | ✅ CRUD lịch lặp | 🚧 nút Thêm/Sửa/Xóa hiện nhưng không kiểm role | 🚧 như trên |
| Chương trình | `/curriculum`, `/curriculum/[id]` | ❌ | ✅ CRUD chương trình/chương/bài | ❌ | ❌ |
| Học phí | `/fees` | ❌ | ✅ tạo/sửa/xóa khoản thu, xem QR | 👀 học phí của mình | 👀 học phí của con |
| Cài đặt | Tab Lớp học, Học phí (thanh toán) | ❌ | ✅ | ❌ | ❌ |
| Cài đặt | Hồ sơ, Bảo mật, Thông báo, Giao diện | ✅ | ✅ | ✅ (không đổi họ tên/email) | ✅ (+ mục "Học sinh liên kết" 🚧) |
| Thông báo | `/notifications` | ✅ | ✅ | ✅ | ✅ |
| Trợ lý AI | `/ai-chat` + widget nổi | 🚧 widget hiện, trang bị chặn (chưa rõ) | ✅ | ✅ | ✅ |
| Thảo luận | `/discussions` | ❌ | 🚧 | 🚧 | 🚧 (tắt: `CHAT_AVAILABLE = false`) |
| Báo cáo | `/reports` (không có trong menu) | ✅ | ❌ | ❌ | ❌ |
| Nội bộ | `/api-gaps`, `/flow-request` | ✅ (chỉ dev/nội bộ) | ❌ | ❌ | ❌ |
| Legacy | `/accounts`, `/transactions`, `/budgets`, `/categories`, `/analytics`, `/investments`, `/practice-exams` | ❌ (khóa tất cả role) | ❌ | ❌ | ❌ |

---

## 3. Đặc tả theo role

### 3.1 ADMIN (Quản trị viên)

**Menu:** Tổng quan · Gia sư · Phụ huynh · Học sinh · Tất cả lớp · Thông báo · Cài đặt.

**F-A1. Tổng quan** — `/` — xem thống kê, lịch hôm nay, thông báo, biểu đồ theo tháng.
- API: `GET /dashboard/overview`.
- Ghi chú: không có nhánh riêng cho ADMIN; nhãn "Lớp đang dạy", "Doanh thu tháng" mang ngữ cảnh gia sư.

**F-A2. Quản lý gia sư** — `/tutors` — tìm kiếm, phân trang, thêm, sửa, đặt mật khẩu, khóa/mở khóa, xóa.
- API: `GET /admin/tutors` · `POST /admin/tutors` · `PUT /admin/tutors/:id` (cũng dùng cho `{isActive}`) · `PUT /admin/tutors/:id/password` · `DELETE /admin/tutors/:id`.
- Khóa tài khoản kèm thu hồi phiên (theo comment FE).

**F-A3. Quản lý phụ huynh** — `/parents` — danh sách, thêm, sửa, xóa, đặt mật khẩu. Dialog nằm inline trong `parents-page.tsx`.
- API: `GET/POST /admin/parents` · `PUT/DELETE /admin/parents/:id` · `PUT /admin/parents/:id/password`.
- Giới tính: dialog thêm mặc định **Nam (`MALE`)** và luôn gửi `gender`. BE `createParentSchema` (user-service + gateway) chấp nhận `gender` tùy chọn `MALE|FEMALE|OTHER`; gửi chuỗi rỗng bị 422.
- Không có khóa/mở khóa ở trang này.

**F-A4. Quản lý người dùng (mọi role)** — `/users` — không có trong menu, chỉ vào bằng URL.
- Lọc theo tab role; tạo người dùng với role tự chọn; sửa; xóa; bật/tắt trạng thái.
- API: `GET/POST /users` · `PUT/DELETE /users/:id` · `PUT /users/:id/status` ({isActive}).
- Dialog thêm có trường Giới tính, mặc định **Nam (`MALE`)**, luôn gửi `gender` (trước đây không gửi → gateway điền `''` → user-service 422). Vai trò PARENT tạo được qua đây.
- Không cho tự khóa/tự xóa chính mình.
- Ghi chú: chồng chéo với F-A2, F-A3, F-A5.

**F-A5. Quản lý học sinh** — `/students` (+ `/students/[id]`).
- Danh sách có tìm kiếm; cột "Gia sư" và "Mã lớp" (TUTOR thấy "Tên lớp").
- Thêm học sinh **có gán gia sư** (bắt buộc); sửa (đổi gia sư được); xóa; đặt mật khẩu; chọn hoặc tạo phụ huynh; gán/gỡ lớp.
- API: `GET /students` · `GET /students/parents` · `GET /students/get-student-code` · `POST /students` · `PUT /students/:id` · `DELETE /students/:id` · `PUT /students/:id/password` · `POST /classes/:id/students` · `DELETE /classes/:id/students/:studentId` · upload `POST /upload`.
- Xóa học sinh **chỉ xóa học sinh**, không xóa phụ huynh (phụ huynh có thể dùng chung cho nhiều con; xóa tài khoản phụ huynh làm riêng ở `/parents`). Dialog xóa không cảnh báo về phụ huynh.
- Ghi chú: hook `useAdminUsers.hook.ts` có bộ `/admin/students` song song với `/students`.

**F-A6. Tất cả lớp** — `/classes` (màn `AllClassesList`).
- Xem toàn bộ lớp kèm gia sư; lọc theo gia sư và trạng thái; tạo lớp (bắt buộc chọn gia sư, có thể ghi danh luôn); sửa (đổi gia sư được, ẩn phần chương trình); xóa; đổi trạng thái; ghi danh/gỡ học sinh.
- API: `GET /classes` (tham số `tutorId`, `status`) · `GET /classes/generate-code` · `POST /classes` · `GET/PUT/DELETE /classes/:id` · `GET /classes/:id/students` · `POST/DELETE /classes/:id/students[/:studentId]`.
- Dropdown gia sư lấy tối đa 100 bản ghi.

**F-A7. Thông báo** — `/notifications`, `/notifications/[id]` (xem F-S/F-P phần chung, mục 4.3).

**F-A8. Báo cáo học tập** — `/reports` (không có trong menu; FE kiểm role trong trang).
- API: `GET /reports/learning/summary` · `GET /reports/learning/attendance-trend` · `GET /reports/learning/classes`.

**F-A9. Trang nội bộ** — `/api-gaps` (đọc `lib/api-gaps/gap-report.json`, `notFound()` khi production) và `/flow-request` (sơ đồ kiến trúc tĩnh, không sidebar). Xem mục 6.

**ADMIN không có:** lịch, sessions, chương trình, điểm, học phí, thảo luận, AI chat (trang), cài đặt giảng dạy/thanh toán.

---

### 3.2 TUTOR (Gia sư)

**Menu:** Tổng quan · Lịch · Thông báo · Lớp học · Học sinh · Chương trình · Điểm · Học phí · Thảo luận · AI · Cài đặt.

**F-T1. Danh sách lớp** — `/classes` (`ClassesPage`).
- Lọc theo trạng thái và môn; phân trang phía client; tạo / sửa / xóa lớp.
- API: `GET /classes` · `POST /classes` · `PUT /classes/:id` · `DELETE /classes/:id` · `GET /classes/generate-code`.
- Ghi chú: `create-class-modal.tsx:158` còn hardcode `totalSessions = 0`, `totalTuition = 0` (TODO).

**F-T2. Tạo / sửa lớp (modal nhiều bước)** — `create-class-modal.tsx`, `edit-class-dialog.tsx`.
- Chọn học sinh (chỉ trong học sinh của mình); lịch học theo tuần (`schedule-slots-editor`); địa điểm hoặc link học; kiểu `1-1` / `group`.
- API: `POST /classes` · `POST /schedules/bulk` (luồng tạo lớp, chưa trace hết) · `GET /students`.

**F-T3. Chi tiết lớp (quản lý)** — `/classes/[id]` (`ClassDetailPage`).
- Xem học sinh; đổi trạng thái lớp; tạo buổi; đổi trạng thái hàng loạt buổi; thêm học sinh mới, ghi danh học sinh có sẵn, sửa học sinh, gỡ học sinh.
- API: `GET /classes/:id` · `GET /classes/:id/students` · `POST /classes/:id/students` · `DELETE /classes/:id/students/:studentId` · `PUT /classes/:id` · `PUT /sessions/:id` · `GET /sessions/class/:classId`.
- ⚠️ Link `/classes/${id}/students` (`class-detail-page.tsx:674`) **chết**: không có route `classes/[id]/students`.

**F-T4. Buổi học** — `/classes/[id]/sessions/[sid]` (`SessionDetailPage`) và `/sessions/[id]` (`SessionDetailView`).
- Sửa ngày giờ, nội dung, mục tiêu, agenda (kiểm giờ kết thúc > giờ bắt đầu).
- Upload/xóa tài liệu lý thuyết và bài tập; nhập tài liệu từ bài học đã gắn chương trình.
- **Điểm danh** từng học sinh (có mặt + ghi chú, lưu ngay); **kết thúc buổi** → khóa các ô sửa.
- API: `POST /sessions` · `POST /sessions/bulk` · `PUT/DELETE /sessions/:id` · `GET /sessions/:id` · `GET /attendances/session/:sessionId` · `PUT /attendances` · `POST /upload` · `GET /upload/download`.
- Ghi chú: comment "attendance has no backend yet" (`session-detail-view.tsx:361`) đã cũ vì `attendance.service` đã có endpoint; cần xác nhận `/sessions/[id]` lưu điểm danh thật. Hai trang chi tiết buổi trùng chức năng.

**F-T5. Chấm bài tập** — `/classes/[id]/sessions/[sid]/submissions` và `…/submissions/[exerciseId]`.
- Xem file bài làm (ảnh/PDF theo trang); chú thích lên ảnh; nhập điểm + nhận xét; tải đáp án; **yêu cầu làm lại**.
- Trạng thái bài: `ASSIGNED`, `SUBMITTED`, `GRADED`, `RESUBMIT`.
- API: `GET /exercises` · `GET /exercises/:id` · `POST /exercises` (giao bài) · `PATCH /exercises/:id/grade` · `PATCH /exercises/:id/request-resubmit`.
- Học sinh khác chủ bài bị chặn ở trang chấm.

**F-T6. Giao bài** — `/classes/[id]/sessions/[sid]/exercise` (`ExerciseSubmitPage`, dùng chung với học sinh) — gia sư xem/giao bài.

**F-T7. Lịch dạy** — `/schedule`.
- Lịch tháng/tuần/ngày dựng từ danh sách buổi; tìm kiếm; màu theo môn (hardcode).
- Thêm/sửa/xóa **lịch lặp hằng tuần**: `ScheduleFormDialog`, `DeleteScheduleDialog`.
- API: `GET /sessions` (vẽ lịch) · `GET /schedules` · `GET /schedules/class/:classId` · `GET/POST/PATCH/DELETE /schedules[/:id]` · `POST /schedules/bulk`.

**F-T8. Chương trình học** — `/curriculum`, `/curriculum/[id]` (chỉ TUTOR).
- CRUD chương trình (có sinh mã); CRUD chương; CRUD bài học; upload tài liệu lý thuyết và bài tập cho bài học.
- API: `GET/POST/PUT/DELETE /curriculum[/:id]` · `GET /curriculum/generate-code` · `GET /curriculum/grades` · `GET /curriculum/by-grade/:id` · `GET/POST/PUT/DELETE /chapters[/:id]` · `GET/POST/PUT/DELETE /curriculum/lessons[/:id]`.
- Ghi chú: `chapter.service.ts:57` dùng `GET /chapters/:curriculumId` (trùng nhánh với `/chapters/:id`, cần đối chiếu gateway). Xóa chương gọi `axiosInstance` thô (`curriculum-detail-page.tsx:68`), vi phạm quy ước.

**F-T9. Học sinh** — `/students`, `/students/[id]` (ADMIN + TUTOR).
- Danh sách 8 dòng/trang; lọc theo lớp, giới tính, trạng thái; thêm (kèm phụ huynh); sửa (địa chỉ và phụ huynh bị khóa với TUTOR); gỡ khỏi lớp; đặt mật khẩu; xóa **chỉ ADMIN**.
- Chi tiết: 5 tab — thông tin, điểm, buổi học, tệp, tiến độ.
- API: như F-A5 (bỏ phần gán gia sư và xóa).

**F-T10. Điểm tổng hợp** — `/grades` (`TutorGradesPage`).
- Chọn khối lớp; bảng điểm theo lớp; điểm trung bình và xếp loại; danh sách tất cả bài tập.
- API: `GET /exercises` · `GET /curriculum/by-grade/:id` · `GET /users/grades` (**chưa có ở gateway**, xem mục 7).

**F-T11. Học phí** — `/fees` (`TutorFeesPage`).
- Thẻ thống kê; lọc PAID / UNPAID / OVERDUE; tìm kiếm; tạo khoản thu; sửa; xóa; xem chi tiết và QR; xem QR thanh toán.
- API: `GET /tuitions` · `GET /tuitions/summary` · `GET/POST/PUT/DELETE /tuitions[/:id]`.
- Ghi chú: lấy tối đa 100 bản ghi rồi lọc phía client.

**F-T12. Cài đặt gia sư** — `/settings`.
- Tab **Lớp học** (`classes-panel`): thời lượng buổi, học phí mặc định, múi giờ, giờ làm việc, nhắc học sinh, đặt lịch online, tự tạo hóa đơn tháng, nghỉ giữa buổi.
- Tab **Học phí** (`fees-panel`): ngân hàng, chủ tài khoản, số tài khoản, chi nhánh, nhắc thanh toán, biên lai điện tử; xem trước QR.
- Hồ sơ gia sư: có môn dạy (`tutor-profile-panel`).
- API: `GET/PUT /settings/teaching` · `GET/PUT /settings/payment` · `PUT /users/:id` · `POST /users/change-password`.
- Ghi chú: nhiều cờ cài đặt (`allowOnlineBooking`, `breakBetweenSessions`…) có trong type nhưng chưa thấy nơi nào áp dụng. Phần "Phiên đăng nhập" bảo mật đang ẩn (TODO).

---

### 3.3 STUDENT (Học sinh)

**Menu:** Tổng quan · Lịch · Thông báo · Lớp học · Điểm (Bài tập) · Thảo luận · AI · Cài đặt.
Route vào được nhưng không có trong menu: `/sessions`, `/fees`.

**F-S1. Tổng quan** — `/`: 4 thẻ (số lớp đang học, buổi trong tuần kèm số đã hoàn thành, học phí chưa đóng), bảng lịch, thông báo. 👀
- API: `GET /dashboard/overview`.

**F-S2. Lớp học của tôi** — `/classes` (👀) và `/classes/[id]` (dạng "watch"): gia sư, lịch, buổi gần nhất, giáo trình/tài liệu, địa điểm/link học, học phí của mình, nút "Về học phí".
- API: `GET /classes` · `GET /classes/:id/watches` · `GET /classes/:id` · `GET /tuitions?classId&studentId` · `GET /classes/:id/materials`.

**F-S3. Giáo trình lớp** — `/classes/[id]/curriculum` (👀).
- API: `GET /classes/:id` · `GET /chapters`.

**F-S4. Buổi học** — `/sessions` (danh sách, lọc ALL / SCHEDULED / ONGOING / COMPLETED) và `/sessions/[id]` (hero: ngày, giờ, địa điểm, sĩ số; điểm danh của mình; bài được giao; "Bài làm của tôi").
- API: `GET /sessions` · `GET /sessions/:id` · `GET /attendances/session/:id` · `GET /exercises`.

**F-S5. Nộp bài tập** — `/classes/[id]/sessions/[sid]/exercise` (`ExerciseSubmitPage`) ✅.
- Kéo thả/chọn tệp (ảnh, pdf, doc, xls, ppt, zip, rar); nộp lần đầu; nộp lại khi được yêu cầu; xem điểm và nhận xét khi `GRADED`.
- Điều kiện mở bài: buổi ở ONGOING hoặc COMPLETED (hai chỗ trong code đang khác nhau một chút, cần xác nhận lại theo BE).
- API: `POST /upload` · `POST /exercises` (nộp lần đầu) · `PATCH /exercises/:id/submit` (nộp lại) · `GET /exercises` · `GET /classes/:id/watches` (lấy `tutorId`).

**F-S6. Bài tập được giao (điểm)** — `/grades` (`StudentAssignmentsView`) 👀.
- Thống kê: đã chấm, đã nộp, chưa nộp; danh sách bài với trạng thái và điểm; mỗi bài link tới trang nộp.
- Bài được **suy ra phía FE** từ danh sách buổi COMPLETED có `exerciseUrls` (giới hạn 100 buổi).
- API: `GET /sessions?limit=100` · `GET /exercises`.

**F-S7. Học phí của tôi** — `/fees` (`FamilyFeesPage`, chỉ xem) 👀.
- Lịch sử học phí; bấm dòng mở dialog chi tiết. Thông tin tài khoản nhận học phí do gia sư cấu hình (`GET/PUT /settings/payment`); dialog của phụ huynh/học sinh chưa có API lấy tài khoản của gia sư nên hướng dẫn liên hệ gia sư.
- Hệ thống không xác nhận thanh toán; gia sư làm việc đó.
- API: `GET /tuitions` · `GET /tuitions/summary`.

**F-S8. Lịch học** — `/schedule` 🚧.
- Lịch tuần/tháng, tìm kiếm. **Nút Thêm / Sửa / Xóa hiện cho STUDENT** (trang không có kiểm role, đã xác nhận). Cần ẩn hoặc BE phải chặn.

**F-S9. Hồ sơ & bảo mật** — `/settings`.
- Sửa SĐT, avatar, các trường khác. **Họ tên và email bị khóa** (`profile-panel.tsx:54`), không gửi trong payload.
- Đổi mật khẩu.
- API: `PUT /users` · `POST /upload` · `POST /users/change-password`.

**Dùng chung:** Thông báo (4.3), AI chat (4.4), Thảo luận (🚧, 4.5).

---

### 3.4 PARENT (Phụ huynh)

**Menu:** Tổng quan · Lịch · Thông báo · Lớp học · Điểm của con · Học phí · Thảo luận · AI · Cài đặt.

**F-P1. Tổng quan** — `/` 👀 (dùng chung nhánh gia sư).
- API: `GET /dashboard/overview`.

**F-P2. Điểm của con (cổng phụ huynh)** — `/grades` (`ParentPortalView`) 👀.
- Chọn con (chip khi có nhiều con); banner tên con, mã HS, điểm TB môn; thống kê đã nộp / đã có điểm / chưa nộp; nhắc "Con còn N bài chưa nộp"; "Bài tập gần đây".
- Chưa liên kết con → thông báo "Tài khoản này chưa được liên kết với học sinh nào".
- API: `GET /students/my-children` · `GET /exercises?studentId=&limit=100`.
- Ghi chú: tiêu đề bài hardcode "Bài tập buổi N"; chuỗi tiếng Việt hardcode, không qua i18n.

**F-P3. Học phí của con** — `/fees` 🚧.
- `FamilyFeesPage` với `childIds` **luôn rỗng** cho PARENT (`family-fees-page.tsx:62-97`) → hiện thông báo "chức năng chưa khả dụng". Trong khi `GET /students/my-children` đã có. Nên nối lại.
- Comment trong file ghi `/students` chỉ ADMIN, mâu thuẫn với route-access (ADMIN + TUTOR).

**F-P4. Lớp học của con** — `/classes`, `/classes/[id]` 👀 (dạng watch).
- Chi tiết lớp hiện học phí của con (`limit=12`), tài liệu, lịch.
- Tìm con bằng `students.find(s => s.parent?.id === viewerId)` — chỉ lấy một con khớp đầu tiên, lệch với `/students/my-children`.

**F-P5. Buổi học của con** — `/classes/[id]/sessions/[sid]` 👀 + xem bài làm và điểm danh của con. Trang nộp bài hiện "Chỉ xem" (không upload).

**F-P6. Lịch học** — `/schedule` 👀 (lịch tuần/tháng từ `GET /schedules`, theo báo cáo). Nút Thêm/Sửa/Xóa hiện cho PARENT (cùng lỗi như F-S8).

**F-P7. Hồ sơ phụ huynh** — `/settings`: sửa tên, SĐT, mô tả, địa chỉ, avatar (`PUT /users`).
- Mục "Học sinh liên kết" chỉ hiện với PARENT nhưng nội dung là "chưa khả dụng" (`settings.dictionary.ts:182`) → nên nối `/students/my-children`.

**PARENT không có:** tạo/sửa/xóa lớp; nộp bài; chương trình; danh sách học sinh; quản lý gia sư, người dùng; tự quản lý quan hệ phụ huynh–học sinh (do ADMIN làm qua `/admin/parents`).

---

## 4. Tính năng dùng chung

### 4.1 Xác thực (`app/(auth)/`, mọi role)
| Tính năng | Route | API |
|---|---|---|
| Đăng nhập (email hoặc mã người dùng `userCode`), Google, Facebook | `/login` | `POST /auth/login` hoặc `POST /auth/login/user-code`; `GET {API}/auth/google`, `/auth/facebook` |
| Đăng ký (BE gửi mail xác thực) | `/register` | `POST /auth/register` |
| Xác thực email | `/verify-email` | `POST /auth/verify-email` |
| Gửi lại email xác thực | `/verify-email` (khi liên kết lỗi hoặc thiếu mã) | `POST /auth/resend-verify-email` |
| Quên mật khẩu → OTP 6 số qua mail | `/forgot-password` | `POST /auth/forgot-password` |
| Nhập OTP (BE kiểm mã, không tiêu mã) | `/verify-otp` | `POST /auth/verify-otp` |
| Đặt lại mật khẩu | `/reset-password` | `POST /auth/reset-password` |
| Callback OAuth (token qua URL fragment, chống CSRF bằng `consumeOAuthAttempt`) | `/oauth/callback` | — |
| Làm mới phiên (refresh token là cookie httpOnly) | — | `POST /auth/refresh` |
| Đăng xuất | — | `POST /auth/logout` |
| Hồ sơ hiện tại | — | `GET /users/detail-user` |
| Đổi mật khẩu bắt buộc (tài khoản do admin/gia sư tạo hoặc vừa reset) | `/change-password` | `POST /users/change-password` |

### 4.2 Cài đặt (`/settings`)
- Tab theo role: `TAB_ACCESS` (`components/settings/settings-tabs.ts`). Tab Lớp học và Học phí chỉ TUTOR.
- Hồ sơ, Bảo mật, Giao diện: mọi role. Thông báo: 🚧 công tắc tĩnh (`defaultChecked`), chưa lưu, chưa có API.
- Ngôn ngữ vi/en: `components/auth/language-toggle.tsx`.

### 4.3 Thông báo (`/notifications`, `/notifications/[id]`)
- Mọi role. Tab lọc: Hệ thống · Học phí · Học sinh · Gia sư. Tự làm mới 30 giây. Badge chưa đọc.
- API: `GET /notifications` (page, limit, search, type, isRead) · `GET /notifications/:id` · `PATCH /notifications/:id/read` · `PATCH /notifications/read-all` · `DELETE /notifications/:id`.
- 🚧 `POST /notifications` có trong service nhưng **không có UI nào gọi**: ADMIN chưa có chức năng soạn/gửi thông báo.
- Đếm theo loại tốn 5 request `limit=1`.

### 4.4 Trợ lý AI
- Trang `/ai-chat` (TUTOR, STUDENT, PARENT) và widget nổi gắn trong mọi trang `(app)`.
- API: `POST /ai-chat/chat` với `{message}`, đọc `reply`. Lịch sử giữ phía server.
- Widget có tác vụ mẫu: tổng quan hôm nay, học phí, tiến độ bài tập, lịch tuần.
- Chưa có streaming.

### 4.5 Thảo luận (`/discussions`) — 🚧 tắt
- `lib/chat/availability.ts`: `CHAT_AVAILABLE = false` (gateway chưa có chat controller). Trang hiện "tạm thời chưa khả dụng"; socket không kết nối.
- Code đã sẵn để bật: `GET /chat/conversations` · `GET /chat/conversations/:id` · `POST /chat/conversations/direct|group` · `POST /chat/conversations/:id/read` · `GET /chat/unread` · `GET /chat/users`; socket namespace `/chat` (`conversation:join|leave`, `message:send|read`, `typing:start|stop`; nhận `message:receive`, `user:status`).
- Menu đang hiện cho TUTOR, STUDENT, PARENT.

### 4.6 Lớp chung (`/classes` route-level)
- `ClassesRoute` rẽ theo role: ADMIN → `AllClassesList`; các role khác → `ClassesPage`.
- Chi tiết lớp: TUTOR → `ClassDetailPage` (quản lý); STUDENT/PARENT → `ClassDetailWatchPage` (xem).

---

## 5. Danh mục endpoint FE đang gọi (tóm tắt)

| Nhóm | Endpoint |
|---|---|
| Auth | `/auth/login`, `/auth/login/user-code`, `/auth/register`, `/auth/verify-email`, `/auth/resend-verify-email`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/refresh`, `/auth/logout`, `/auth/google`, `/auth/facebook` |
| User | `/users` (GET/POST/PUT/DELETE), `/users/:id`, `/users/:id/status`, `/users/detail-user`, `/users/change-password`, `/users/get-by-field`, `/users/grades` ⚠️ |
| Admin | `/admin/tutors`, `/admin/parents` (+ `/:id`, `/:id/password`). `/admin/students` không còn dùng ở FE (dùng `/students`) |
| Học sinh | `/students` (+ `/:id`, `/:id/password`, `/parents`, `/get-student-code`, `/my-children`) |
| Lớp | `/classes` (+ `/:id`, `/generate-code`, `/:id/students`, `/:id/watches`, `/:id/materials`, `/class/…`) |
| Buổi học | `/sessions` (+ `/:id`, `/bulk`, `/class/:classId`) |
| Điểm danh | `/attendances`, `/attendances/session/:id` |
| Bài tập | `/exercises` (+ `/:id`, `/:id/submit`, `/:id/grade`, `/:id/request-resubmit`) |
| Chương trình | `/curriculum` (+ `/:id`, `/generate-code`, `/grades`, `/by-grade/:id`), `/curriculum/lessons` (+ `/:id`), `/chapters` (+ `/:id`) |
| Lịch | `/schedules` (+ `/bulk`, `/:id`, `/class/:classId`) |
| Học phí | `/tuitions` (+ `/:id`, `/summary`) |
| Cài đặt | `/settings/teaching`, `/settings/payment` |
| Thông báo | `/notifications` (+ `/:id`, `/:id/read`, `/read-all`) |
| Dashboard | `/dashboard/overview` |
| Báo cáo | `/reports/learning/summary`, `/attendance-trend`, `/classes` |
| Chat | `/chat/*` (tắt) |
| AI | `/ai-chat/chat` |
| Upload | `/upload`, `/upload/download` |
| Báo cáo học tập | `/reports/learning/*` |

---

## 6. Trang nội bộ, dev và legacy

- `/api-gaps` — dev only (`notFound()` khi production). Dữ liệu tĩnh `gap-report.json`.
- `/flow-request` — sơ đồ kiến trúc tĩnh (`flow-request.data.ts`), chỉ ADMIN, **không** chặn production. Nên ẩn như `api-gaps`.
- `/api/jev/classify`, `/api/jev/triage` — công cụ phân loại tác vụ dev (TypeSafe). Route chỉ kiểm tiền tố `Bearer`, **không xác thực token thật** → nên khóa hoặc bỏ khỏi production.
- `/api/files/download` — proxy tải tệp tới presigned URL R2 để tránh CORS. Dùng chung.
- Legacy `/accounts`, `/transactions`, `/budgets`, `/categories`, `/investments`, `/practice-exams`, `/analytics` — mã từ bản mẫu tài chính cá nhân, khóa cho mọi role. `/analytics` có dữ liệu mock tiếng Anh. Nên xóa.

---

## 7. Vấn đề phát hiện (ưu tiên)

| # | Mức | Vấn đề | Vị trí | Trạng thái kiểm chứng |
|---|---|---|---|---|
| 1 | Cao (đã sửa) | Xóa học sinh kéo theo xóa phụ huynh (có thể mất dữ liệu con khác) — đã bỏ bước xóa phụ huynh khỏi luồng xóa học sinh; đã xác nhận trên UI: xóa học sinh thử, phụ huynh dùng chung vẫn còn | `app/(app)/students/page.tsx` (`handleDelete`), `components/students/delete-student-dialog.tsx` | ✅ đã sửa và kiểm tra trên UI |
| 2 | Cao (đã sửa) | Nút Thêm/Sửa/Xóa lịch hiện cho STUDENT và PARENT — đã chỉ hiện cho TUTOR (`canManage`) | `app/(app)/schedule/page.tsx` | ✅ đã sửa; đã kiểm tra trên UI với STUDENT (không còn nút Thêm) |
| 3 | Cao (đã sửa) | `/discussions` hiện trong menu 3 role nhưng chat đang tắt (`CHAT_AVAILABLE = false`). Sửa: ẩn mục Tin nhắn khỏi menu khi chat chưa khả dụng (`components/layout/app-sidebar.tsx`); route `/discussions` vẫn hiển thị trạng thái chưa khả dụng | `components/layout/app-sidebar.tsx`, `lib/chat/availability.ts` | ✅ đã sửa; ⚠️ kiểm tra bằng đọc code, chưa mở menu TUTOR/STUDENT/PARENT trên UI |
| 4 | Trung bình (đã sửa) | Học phí của PARENT tắt dù `/students/my-children` đã có — nay lấy con từ `/students/my-children` | `components/fees/family-fees-page.tsx` | ✅ đã sửa; chưa kiểm tra trên UI với PARENT |
| 5 | Trung bình (đã sửa) | Link chết `/classes/:id/students` — đổi sang `/classes/:id` | `components/classes/page/class-detail-page.tsx:674` | ✅ đã sửa (đã xác nhận trước đó: không có route) |
| 6 | Trung bình (đã sửa) | Tab grades của gia sư dựa vào `GET /users/grades` chưa có ở gateway — đã thêm route ở gateway (`/api/users/grades`) và RPC `user.getMyGrades` ở service user | `components/grades/grades-page.tsx`, `lib/services/user.service.ts`; BE: `gateway/src/features/user/user.controller.ts`, `user/src/features/user/user.{service,rpc.controller}.ts` | ✅ đã sửa; BE trả 200 `data: []` với tài khoản STUDENT; chưa kiểm tra với TUTOR có khối |
| 7 | Trung bình (đã sửa) | Dropdown và danh sách bị cắt ở 100 bản ghi. BE giới hạn `limit` tối đa 100 mỗi trang, nên thêm `useGetAll` (`lib/axios/query.ts`) lặp trang đến hết `totalPages`. Áp dụng cho: gia sư (`useAllAdminTutors`: dialog thêm học sinh, danh sách lớp), lớp (`useAllClasses`: dialog thêm học sinh, dialog lịch, bộ lọc lớp ở `/students`, `/fees`), học phí (`useAllTuitions`: `/fees`), buổi học (`useAllSessions`: `/schedule`, bài tập của học sinh), bài nộp theo học sinh (`useAllExercises`). Hình dạng payload giữ nguyên nên component không đổi | `lib/axios/query.ts`, `lib/services/{class,tuition,session,exercise}.service.ts`, `hooks/useAdminUsers.hook.ts`, `components/fees/fees-page.tsx`, `components/students/add-student-dialog.tsx`, `components/all-classes/all-classes-list.tsx`, `components/schedule/schedule-form-dialog.tsx`, `app/(app)/schedule/page.tsx`, `app/(app)/students/page.tsx`, `components/practice/student-assignments-view.tsx` | ✅ đã sửa; tsc và eslint sạch (0 lỗi); ⚠️ trên UI chỉ kiểm dropdown gia sư (3 mục) với ADMIN; `/fees` không mở được bằng ADMIN; nhánh lặp nhiều trang (>100 bản ghi) chưa được kiểm chứng vì dữ liệu hiện < 100 |
| 8 | Trung bình (đã sửa một phần) | (a) Bỏ `/admin/students`, dùng `/students` — đã xóa 4 hook không dùng; (b) gia sư không tạo/sửa/xóa qua `/users` — dialog không có role TUTOR, dòng TUTOR ở `/users` khóa sửa/xóa/đổi trạng thái, quản lý ở `/admin/tutors`; (c) hai trang chi tiết buổi giữ cả hai, phân theo role (`/sessions/[id]` và `/classes/[id]/sessions/[sid]`) | `hooks/useAdminUsers.hook.ts`, `components/users/*`, `sessions/[id]`, `classes/[id]/sessions/[sid]` | ✅ (a), (b) đã sửa; eslint/tsc sạch; ⚠️ chưa kiểm tra trên UI; (c) giữ nguyên theo quyết định |
| 9 | Trung bình (đã sửa) | Cổng phụ huynh: "con" xác định bằng hai cách khác nhau (`my-children` và `s.parent?.id === viewerId`). Sửa: lớp và buổi học (`class-detail-watch-page`, `session-detail-watch-page`) lấy con từ `GET /students/my-children` như học phí/bài tập; query này chỉ bật khi role là PARENT (`useParentPortalActions({ childrenEnabled })`) | `components/classes/page/class-detail-watch-page.tsx`, `components/classes/page/session-detail-watch-page.tsx`, `lib/services/parent-portal.service.ts` | ✅ đã sửa; ⚠️ chưa kiểm tra trên UI với PARENT (không có tài khoản PARENT có con đã vào lớp) |
| 10 | Trung bình (đã sửa) | Widget AI hiện cho ADMIN trong khi `/ai-chat` chặn ADMIN. Sửa: widget chỉ mount khi role nằm trong `AI_CHAT_ROLES` (cùng nguồn với `ROUTE_ACCESS` của `/ai-chat`) | `components/ai-chat/ai-analysis-widget.tsx`, `lib/rbac/route-access.ts` | ✅ đã sửa và kiểm tra trên UI với ADMIN (không còn nút Phân tích AI) |
| 11 | Thấp | Dashboard không có nhánh riêng cho ADMIN/PARENT; nhãn mang ngữ cảnh gia sư. Ghi chú: BE `tutor/src/features/dashboard/dashboard.service.ts` dùng `tutorClassScope` cho mọi role không phải STUDENT, nên ADMIN và PARENT nhận số liệu gia sư (không phải số liệu toàn hệ thống hoặc theo con). Cần đổi phạm vi dữ liệu ở BE trước khi làm nhánh FE | `app/(app)/page.tsx`, `tutor/src/features/dashboard/dashboard.service.ts` | ❌ chưa sửa (cần quyết định phạm vi dữ liệu ADMIN/PARENT) |
| 12 | Thấp | Panel Thông báo trong Cài đặt là công cụ tĩnh, không lưu | `components/settings/notifications-panel.tsx` | ❌ chưa sửa |
| 13 | Thấp | Hardcode tiếng Việt ngoài i18n (`session-detail`, `exercise-submit`, `parent-portal-view`, `family-fees`), vi phạm `i18n-copy.md` | nhiều | ✅ đã sửa (vi/en dictionary + hook) cho luồng buổi học và các page liên quan: `sessions/session-detail-view`, `classes/page/session-detail-page`, `classes/page/exercise-submit-page`, `classes/page/class-detail-watch-page`, `classes/page/session-detail-watch-page`, `sessions/student-session-detail`, `classes/page/session-submissions-page`, `classes/components/exercise-grade-workspace`, `classes/components/class-location-hint`, `family-fees-page`, `parent-portal-view`. Trạng thái badge (`session-shared` → `hooks/useSessionStatusMeta`), định dạng ngày/giờ và tiền (`lib/i18n/locale-tag`) và tiêu đề tab (`hooks/useDocumentTitle`) theo ngôn ngữ. Đã xác minh trên UI, vi + en: STUDENT (`sessions/[id]`, `classes/[id]`, `classes/[id]/sessions/[sessionId]`, `…/exercise`); TUTOR (`classes/[id]/sessions/[sessionId]`, `…/submissions`, `…/submissions/[exerciseId]`, `sessions/[id]`). Chưa xác minh: `family-fees`, `parent-portal-view` (cần PARENT). `session-detail-watch-page` và `student-session-detail` không route nào dùng. Còn sót ngoài phạm vi: ô ngày của `DatePicker` hiển thị `dd/mm/yyyy` cố định; metadata tiêu đề của các trang khác (`Bài nộp của học sinh`…) vẫn tiếng Việt ở trang chưa dùng `useDocumentTitle`; tên gia sư `—` khi dữ liệu thiếu; đơn vị `đ` và regex `kiểm tra` có chủ đích |
| 14 | Thấp (đã sửa) | Modal tạo lớp hardcode `totalSessions = 0`, `totalTuition = 0` — tổng buổi và học phí không bao giờ hiện. Sửa: tổng buổi = số ngày trong [ngày bắt đầu, ngày kết thúc] có thứ khớp lịch đã chọn (T2..CN → `Date.getDay()`); học phí = học phí/buổi × tổng buổi | `components/classes/dialog/create-class-modal.tsx` | ✅ đã sửa; logic đếm kiểm bằng script với 4 ca mẫu (kết quả đúng); ⚠️ chưa kiểm tra trên UI bước 3 |
| 15 | Thấp | Chương trình học: xóa chương gọi `axiosInstance` thô | `curriculum-detail-page.tsx:68` | ✅ đã sửa: xóa chương dùng `useChapterActions().delete` (chưa kiểm tra trên UI với TUTOR) |
| 16 | Bảo mật | `/api/jev/*` không xác thực token thật | `app/api/jev/*/route.ts` | ✅ đã sửa: `classify`/`triage` xác thực token bằng gateway (`/users/detail-user`); token giả trả 401 |
| 17 | Thấp | Menu không có `/users`, `/reports` dù route cho phép ADMIN | `app-sidebar.tsx` | ✅ đã sửa: menu ADMIN có Người dùng và Báo cáo (chưa kiểm tra trên UI với ADMIN) |
| 18 | Cao (đã sửa) | Tạo tài khoản qua `/users` và `/parents` trả 422 "Dữ liệu không hợp lệ". Nguyên nhân gốc: FE không gửi giới tính nên gateway điền `gender = ''`, user-service chỉ nhận `MALE\|FEMALE\|OTHER` (lỗi trên `/users`); `/admin/parents` có schema `.strict()` không khai báo `gender` (lỗi trên `/parents`). Sửa: FE mặc định Nam và gửi `gender` ở cả hai dialog (`components/users/create-user-dialog.tsx`, `components/parents/parents-page.tsx`, type `CreateManagedUserPayload.gender`); BE thêm `gender` optional vào `createParentSchema` (`user/src/packages/entities/admin/admin.schema.ts`, `gateway/src/packages/entities/admin/admin.schema.ts`) | `components/users/create-user-dialog.tsx`, `components/parents/parents-page.tsx`, `types/user.types.ts`; BE: `user/src/packages/entities/admin/admin.schema.ts`, `gateway/src/packages/entities/admin/admin.schema.ts` | ✅ đã sửa và kiểm tra trên UI: `/users` (PARENT) 201 với `gender: MALE`; `/parents` 201 với `gender: MALE`; Zod trên cả hai service: `''` bị từ chối, bỏ trống và `MALE` đều OK. Chưa chạy `tsc` cho BE |
| 19 | Thấp (đã sửa) | `/users` trả `phone: null` dù payload có số điện thoại. Nguyên nhân: `createUserSchema` ở gateway không khai báo `phone`, Zod strip field này trước khi gửi sang user-service. Sửa: thêm `phone` (trim, max 20, optional) vào schema gateway | `gateway/src/packages/entities/user/user.schema.ts` | ✅ đã sửa và kiểm tra trên UI: tạo STUDENT qua `/users` với `0900000501` → 201, `phone` được lưu |

Ghi chú về mâu thuẫn giữa các nguồn: báo cáo về trang Lịch ghi lịch dựng từ `GET /sessions` còn báo cáo khác ghi `GET /schedules`. Cả hai đều đúng một phần: lưới lịch dùng `/sessions`, dialog lịch lặp dùng `/schedules`.

---

## 8. Phạm vi và giới hạn của tài liệu này

- Đã đọc: `lib/rbac/*`, `components/layout/app-sidebar.tsx`, mọi file `lib/services/*.ts` (endpoint và payload), các layout route-group, và các page/component chính theo role qua báo cáo của agent.
- Chưa đọc chi tiết: `lib/i18n/*.dictionary.ts` (tên tính năng lấy từ code, chưa đối chiếu dictionary), `social-accounts.tsx`, `subjects-input.tsx`, luồng gọi `useMessages`, `components/schedule`, từng dialog con trong `components/classes/dialog/`.
- Các chỗ đánh dấu "báo cáo agent, chưa xác nhận" cần kiểm tra thủ công trước khi dùng làm acceptance criteria.
- Không có backend trong repo, nên mọi hành vi phía server (phạm vi dữ liệu theo parent/tutor, 403/400 ...) chưa được kiểm chứng.
