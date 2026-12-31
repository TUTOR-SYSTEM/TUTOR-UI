# Review: Học phí và cài đặt (2026-12-27)
**Đã đọc**: tuition service + repository, tutor-settings service + repository, grep nơi dùng cài đặt. **Chưa đọc**: UI trang học phí/cài đặt (chỉ grep).

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| TU-1 | Đã chốt: chủ đích | Xoá tài khoản học sinh xoá dây chuyền mọi khoản học phí, điểm danh, bài tập; không có chặn. Trái với quy tắc giữ lịch sử khi xoá lớp. | user/src/features/student/student.service.ts `delete`; schema.prisma (Tuition.student `Cascade`) | Giữ xoá toàn bộ. Báo cáo doanh thu quá khứ sẽ giảm theo. |
| TU-2 | Trung bình | Gia sư xoá được cả khoản đã đóng, không lưu vết. | tuition.service.ts `delete` | Chặn xoá khoản đã đóng hoặc xoá mềm kèm nhật ký. |
| TU-3 | Trung bình | Các công tắc nhắc học sinh, tự xuất hoá đơn, nhắc đóng phí, biên lai điện tử, đặt lịch online được lưu nhưng không có tiến trình nào dùng (không có tác vụ định kỳ). | tutor-settings.service.ts:19-39 | Ẩn hoặc ghi "chưa hỗ trợ". |
| TU-4 | Trung bình (đã chốt) | Phụ huynh/học sinh không xem được tài khoản nhận tiền (API chỉ ADMIN/TUTOR). | ui/components/fees/tuition-pay-dialog.tsx:47-52 | Hiển thị theo khoản học phí cho đúng người trả (T025). **Đã sửa mã 2026-12-27.** |
| TU-5 | Thấp | Không chống tạo trùng khoản (cùng lớp, học sinh, hạn). | tuition.service.ts `create` | Cảnh báo trùng. |
