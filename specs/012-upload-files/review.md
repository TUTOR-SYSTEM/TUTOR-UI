# Review: Tệp (2026-12-27)
**Đã đọc**: upload service + repository, file-access.service. **Chưa đọc**: controller, proxy UI, cấu hình bucket thật.

| ID | Mức | Phát hiện | Vị trí | Đề xuất |
|----|-----|-----------|--------|---------|
| UP-1 | **Cao** (đã xác nhận) | Mỗi tệp có URL công khai (`CLOUDFLARE_R2_PUBLIC_URL`, bắt buộc), lưu trong dữ liệu và UI dùng trực tiếp làm `src`. Chủ dự án xác nhận 2026-12-27 bucket đang public, nên ai có URL đều đọc được vĩnh viễn, kể cả đáp án và bài nộp; liên kết ký 5 phút không bảo vệ gì.  | third upload.service.ts `getPublicUrl`, `upload`; ui exercise-grade-workspace.tsx:606 | Chuyển bucket riêng tư, chỉ trả khoá, UI xin liên kết ký (T015). **Mã đã sửa 2026-12-27, **chưa tắt public access**.** |
| UP-2 | Trung bình | Gia sư xoá tệp đang được bài giảng/buổi/bài tập tham chiếu; dữ liệu còn khoá chết. | upload.service.ts `deleteOwned` | Kiểm tra tham chiếu trước khi xoá. |
| UP-3 | Trung bình (đã chốt) | Học sinh xoá được tệp đã nộp khi bài **đang chấm**, nhưng không được khi mới nộp. Comment nói chủ đích nhưng dễ mất bài đang chấm. | upload.service.ts `assertSubmissionDeletable` | Chỉ xoá được khi chưa chấm (T027). **Đã sửa mã 2026-12-27.** |
| UP-4 | Thấp | Kiểm tra docx/xlsx/pptx chỉ xem chữ ký ZIP. | `matchesDocumentSignature` | Chấp nhận hoặc kiểm cấu trúc. |
