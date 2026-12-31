# Review: Chat (2026-12-27)
**Đã đọc**: chat controller, gateway, schema, conversation + message service. **Chưa đọc**: UI (tính năng đang tắt). Cần xử lý trước khi bật.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| CH-1 | Trung bình | `POST /chat/conversations/:id/read` không kiểm thành viên; người ngoài biết id đổi được trạng thái tin thành đã đọc (001 R-02). | chat.controller.ts `markAsRead`; message.service.ts `markConversationAsRead` | Gọi `assertParticipant`. |
| CH-2 | Trung bình | Quyền nhắn chỉ kiểm lúc tạo. Học sinh rời lớp vẫn nhắn tiếp trong cuộc riêng/nhóm. | message.service.ts `createMessage` | Kiểm lại quan hệ khi gửi, hoặc đóng cuộc khi rời lớp. |
| CH-3 | Thấp | Nhóm chỉ kiểm cặp người tạo–thành viên; hai thành viên không được nhắn nhau vẫn chung nhóm. Mọi thành viên đều mời thêm được. | conversation.service.ts `createGroupConversation`, `addParticipant` | Xác nhận chính sách. |
| CH-4 | Thấp | `status` tin là chung: một người đọc thì cả nhóm thấy "đã đọc". | message.service.ts | Dùng `lastReadAt` từng người. |
| CH-5 | Ghi nhận | Cờ `SESSION_CHECK_FAIL_OPEN` cho bỏ qua kiểm phiên, trái nguyên tắc fail closed. | chat.gateway.ts `isSessionLive` | Không bật ở production. |
