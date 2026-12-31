# Kế hoạch chuẩn hoá microservice cho `gateway`, `user`, `tutor`, `third`

Ngày lập: 2026-12-30. Cơ sở: review bằng cách đọc mã, **chưa chạy hệ thống**, chưa đọc hết mọi file. Mỗi bước cần xác nhận lại hiện trạng trước khi sửa.

## Mục tiêu

Mỗi service build, test và deploy được độc lập; sở hữu dữ liệu của mình; một service chết không kéo theo các service khác ngoài phần phụ thuộc trực tiếp.

Không thuộc phạm vi: Kubernetes, service mesh, Kafka, tách nhiều database server.

## Nguyên tắc thực hiện

- Mỗi bước là một PR (hoặc vài PR nhỏ theo repo), deploy được và quay lui được.
- Trước khi gộp: `build`, `lint`, `test` của repo liên quan đều đạt.
- Thay đổi DB, ACL RabbitMQ, ACL Redis: thử trên bản copy trước, sao lưu DB trước khi chạy trên VPS.
- Đổi giao tiếp giữa service: bên nhận hỗ trợ cả cũ và mới, deploy bên nhận, rồi bên gửi, sau cùng mới bỏ cách cũ.
- `docker/rabbitmq/init-acl.mjs` giống nhau ở 4 repo: sửa thì sửa đủ cả 4 (cho đến khi chuyển sang repo `infra`).

## Thứ tự và phụ thuộc

| Giai đoạn | Nội dung | Cần xong trước |
|---|---|---|
| 1 | Độ tin cậy và cấu hình | không |
| 2 | Dọn code thừa, gom migration | không |
| 3 | Package dùng chung | 2 |
| 4 | Gỡ phụ thuộc lúc chạy | 1, 3 |
| 5 | Tách dữ liệu | 2, 4 |

---

## Giai đoạn 1: Độ tin cậy và cấu hình

### 1.1 `tutor` ack message thủ công
Hiện trạng: `tutor/src/main.ts:48-58` không đặt `noAck: false`, message bị ack khi vừa nhận.

- [ ] Chép `user/src/features/rabbitmq/rmq-ack.interceptor.ts` sang `tutor`.
- [ ] Thêm `noAck: false` vào tuỳ chọn consumer.
- [ ] Đăng ký interceptor ở đầu danh sách interceptor của microservice, như `user/src/main.ts`.
- [ ] Kiểm tra: không có đường nào từ chối message trước interceptor làm message treo ở trạng thái unacked.

Nghiệm thu: dừng `tutor` khi đang xử lý, khởi động lại thì message được giao lại. Sau khi chạy bình thường, `tutor_queue` không còn message unacked.

Lưu ý: message đã ký có thể bị chặn replay (403) khi giao lại. Cần thử đúng trường hợp này. Nếu bị chặn, người gọi phải gửi message mới, và ack thủ công chỉ giải quyết được phần `prefetchCount`.

### 1.2 Dead-letter queue (chỉ cho event)
`RmqAckInterceptor` ack cả khi handler lỗi, nên chỉ khai DLQ sẽ không bắt được message lỗi. Với RPC, người gọi đã nhận lỗi nên giữ nguyên.

- [ ] Làm cùng bước 4.2: consumer của event `nack(requeue=false)` khi xử lý thất bại.
- [ ] Khai DLX/DLQ cho queue nhận event, theo `third/src/packages/helpers/rmq-dead-letter.helper.ts` (có TTL và max-length).
- [ ] Cấp quyền DLQ tương ứng trong `init-acl.mjs` và đặt policy trên broker.

### 1.3 Healthcheck
- [ ] `tutor`: thêm `/health/ready` (kiểm tra DB và RabbitMQ), theo `user`.
- [ ] `gateway`: thêm `/health/ready`.
- [ ] Thêm `healthcheck` vào compose của `gateway`, `tutor`, `third`.

Nghiệm thu: tắt RabbitMQ thì container chuyển `unhealthy`; bật lại thì `healthy`.

### 1.4 Biến môi trường theo service
- [ ] `gateway`, `user`, `third`: bỏ `env_file: ./docker.env`, khai từng biến trong `environment` như `tutor`.
- [ ] Bỏ biến admin RabbitMQ khỏi môi trường của service.
- [ ] Đối chiếu danh sách biến mỗi service đọc (`process.env`, `ConfigService`) để không thiếu.

Nghiệm thu: `docker inspect` mỗi container chỉ thấy secret nó dùng.

### 1.5 Role Postgres riêng
Quyền chi tiết: `permission_user_repo.md`, mục 2.

- [ ] Tạo `migrator`, `user_svc`, `tutor_svc`, `third_svc`.
- [ ] Đối chiếu bảng quyền với code (đặc biệt raw SQL) trước khi áp dụng.
- [ ] `REVOKE ALL ON SCHEMA public FROM PUBLIC`, rồi `GRANT` theo bảng.
- [ ] Đổi `DATABASE_URL` từng service, deploy lần lượt.

Quay lui: trả `DATABASE_URL` về tài khoản cũ.

---

## Giai đoạn 2: Dọn code và gom migration

### 2.1 Một nguồn migration
Đã chốt 2026-12-27: `gateway` (Drizzle). Hiện `tutor` và `user` vẫn có thư mục migration Prisma, còn `permission_user_repo.md` ghi `tutor` sở hữu DDL.

- [ ] Xác nhận lại nguồn duy nhất. Đề xuất: giữ `gateway` trong ngắn hạn; khi tách schema (giai đoạn 5) chuyển về từng service sở hữu bảng.
- [ ] So schema DB thật với schema của nguồn được chọn, bù chỗ thiếu.
- [ ] Ngừng tạo migration ở hai nguồn còn lại; gỡ script `db:migrate*`, `db:push` ở đó.
- [ ] Bỏ lệnh trỏ sang `../tutor` trong `third/package.json` và `user/package.json`.

Nghiệm thu: dựng DB trống chỉ bằng một lệnh migrate, cả 4 service chạy được.

### 2.2 Dọn `gateway`
- [ ] Bỏ các route `kafka/*` trong `gateway/src/app.controller.ts` và handler `kafka.*` tương ứng.
- [ ] Nếu nguồn migration không còn là `gateway`: bỏ `src/database/schema.ts`, `drizzle/`, `prisma/`, `drizzle-orm`, `pg`.
- [ ] Gỡ dependency không còn import (kiểm tra `bcrypt`, `pg`).

### 2.3 Bỏ route HTTP trùng ở service nội bộ
Số route hiện có: `tutor` 71, `user` 36, `third` 19 (tính cả route health).

- [ ] Kiểm tra trên VPS (reverse proxy, log truy cập) xem có gì gọi thẳng cổng 4001, 4002, 4003 không.
- [ ] Với từng route, xác nhận đã có route tương đương ở `gateway` và `@MessagePattern` ở service.
- [ ] Xoá controller HTTP, guard JWT, Swagger không còn dùng; chỉ giữ `/health/*`.
- [ ] Chuyển test của controller HTTP sang test controller RPC.
- [ ] Bỏ `ports` của `user` trong compose.

---

## Giai đoạn 3: Package dùng chung

### 3.1 `@tutor/contracts`
- [ ] Repo mới, có version, phát hành lên registry riêng (ví dụ GitHub Packages).
- [ ] Chứa: tên pattern, Zod schema request/response, schema event, bảng định tuyến queue.
- [ ] Chuyển từng nhóm pattern (bắt đầu từ `session`), dùng chung ở `gateway` và service đích.
- [ ] Thêm trường version cho event.

### 3.2 `@tutor/nest-common`
- [ ] Chuyển trước các file đang giống hệt nhau: `rpc-signature`, `rpc-identity`, `rmq-exchange`.
- [ ] Sau đó trace context, ack interceptor, dead-letter, health.
- [ ] Guard và exception filter đã lệch nhau: so từng khác biệt, chốt hành vi rồi mới gộp.

Không đưa logic nghiệp vụ, model DB hay i18n theo tính năng vào package.

Nghiệm thu: CI của mỗi repo cài được package và build độc lập.

---

## Giai đoạn 4: Gỡ phụ thuộc lúc chạy

### 4.1 Truy cập Redis trực tiếp
Hiện mọi request cần đăng nhập gọi `redis.exists` sang `third`.

- [ ] Liệt kê các họ key theo service (session, OTP, verify token, replay, rate limit).
- [ ] Tạo ACL Redis mỗi service, giới hạn theo prefix.
- [ ] Thêm Redis client vào `gateway`, `user`, `tutor`; giữ nguyên tên key.
- [ ] Chuyển từng service, giữ fail closed như hiện tại.
- [ ] Khi không còn ai gọi: bỏ `redis.*`, route Redis HTTP/RPC ở `third`, và quyền tương ứng.

Nghiệm thu: dừng `third` thì đăng nhập (trừ bước gửi mail) và API của `user`, `tutor` vẫn chạy.

### 4.2 Thông báo theo event + outbox
- [ ] Định nghĩa event trong contracts: `session.changed`, `homework.assigned`, `exercise.submitted`, `exercise.graded`.
- [ ] Thêm bảng `outbox` (migration), ghi cùng transaction với thay đổi nghiệp vụ.
- [ ] Tiến trình relay đọc outbox, publish, đánh dấu đã gửi; có retry.
- [ ] `third` tiêu thụ, chống xử lý lặp theo event id, tự tạo thông báo cho danh sách người nhận.
- [ ] Làm DLQ theo bước 1.2.
- [ ] Bỏ lời gọi `notification.create` từng người trong `tutor/src/features/notification/notification.notifier.ts`.

Nghiệm thu: tắt `third`, đổi một buổi học, bật lại: thông báo đến đúng một lần.

### 4.3 Upload không đi qua RabbitMQ
- [ ] `third` cấp presigned URL R2 (giới hạn loại và kích thước).
- [ ] Sau khi upload, client gọi API xác nhận; `third` kiểm tra file thật (loại, dung lượng, số pixel) và xoá nếu sai.
- [ ] Dọn file đã upload nhưng không được xác nhận.
- [ ] Cập nhật `ui`, sau đó bỏ `upload.upload` và `upload.uploadMultiple`.

Liên quan phát hiện UP-1 (bucket public) trong `specs/012-upload-files`: xử lý cùng đợt.

---

## Giai đoạn 5: Tách dữ liệu

| Service | Sở hữu |
|---|---|
| `user` | `users`, `grades` |
| `tutor` | `classes`, `class_students`, lịch, buổi, giáo trình, bài tập, học phí, điểm danh, chat, cài đặt |
| `third` | `notifications` |
| `gateway` | không có |

Các bảng không liệt kê ở đây (ví dụ `request_logs`, `ai_messages`, `api_*`, `course_*`): chốt chủ sở hữu trước khi bắt đầu.

- [ ] 5.1 `user` ngừng ghi `class_students`: gọi RPC sang `tutor`. Luồng tạo/xoá học sinh đang nằm trong một transaction, cần thiết kế bù trừ khi một bên lỗi.
- [ ] 5.2 `user` ngừng đọc `classes`, `class_students`: gọi RPC.
- [ ] 5.3 `tutor` giữ bản sao `users` tối thiểu (id, tên, role, parent_id, trạng thái), cập nhật bằng event `user.*` qua outbox; nạp dữ liệu ban đầu; đối soát định kỳ.
- [ ] 5.4 `tutor` thay mọi truy vấn và join vào `users` bằng bản sao.
- [ ] 5.5 `third` ngừng đọc `users`, `classes`, `class_students`, `exercises`: nhận người nhận qua event, hỏi `tutor` về quyền file.
- [ ] 5.6 Chuyển bảng vào schema `user`, `tutor`, `third`; thu hồi quyền chéo; mỗi service tự giữ migration.
- [ ] 5.7 Gỡ foreign key xuyên schema.

Nghiệm thu: mỗi role Postgres chỉ có quyền trên schema của mình và toàn bộ test end-to-end đạt.

---

## Việc hạ tầng (làm lúc nào cũng được)

- [ ] Chuyển Postgres, Redis, RabbitMQ, script ACL sang repo `infra`.
- [ ] Thống nhất phiên bản Prisma (`tutor` 6, `user` 7).
- [ ] Ghim phiên bản RabbitMQ. Trước khi nâng lên 4.x phải xong bước 4.3.

## Cần quyết định

1. Nguồn migration duy nhất (bước 2.1).
2. Registry để phát hành package chung (bước 3.1).
3. Có làm giai đoạn 5 đầy đủ không, hay dừng ở role riêng và bỏ ghi chéo. Đây là phần tốn công và rủi ro nhất, trong khi hệ thống đang chạy trên một VPS.
