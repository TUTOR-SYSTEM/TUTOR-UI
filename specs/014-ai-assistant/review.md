# Review: Trợ lý AI (2026-12-27)
**Đã đọc**: agents service/controller/config, gateway ai-chat controller, route-access UI. **Chưa đọc**: component chat UI.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| AI-1 | Trung bình | Backend trả 503 nhưng UI vẫn có menu, trang `/ai-chat` và widget. | ui components/ai-chat, app-sidebar.tsx:63 | Thêm cờ như `CHAT_AVAILABLE`. |
| AI-2 | Thấp | Chưa có giới hạn chi phí theo người; lịch sử mất khi khởi động lại. | agents.service.ts | Làm trước khi bật (đã ghi trong comment TEMP DISABLED). |

**Điểm tốt**: tắt ở cả hai đầu; sandbox không công cụ, thư mục rỗng, giới hạn lượt.
