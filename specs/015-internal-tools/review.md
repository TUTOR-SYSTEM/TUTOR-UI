# Review: Công cụ nội bộ (2026-12-27)
**Đã đọc**: api-routes service/repository/controller (tutor), route gateway, route-access UI, một route Jev. **Chưa đọc**: trang flow-request, api-gaps, lib/jev.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| IT-1 | Thấp | Service cho TUTOR đọc/ghi, cổng chỉ ADMIN: hai lớp không khớp. | api-routes.service.ts:7-10 | Thống nhất ADMIN. |
| IT-2 | Thấp | Danh sách API trong flow-request là dữ liệu viết tay, có thể lệch mã. | ui flow-request.data.ts | Sinh tự động hoặc bỏ. |
| IT-3 | Thấp | Route Jev trả nguyên `err.message` cho client. | ui/app/api/jev/triage/route.ts | Trả thông báo chung. |
