# Hợp đồng HTTP (gateway)

Tiền tố `/api` (trừ `/health`, `/api-docs`). Sinh từ decorator trong controller ngày 2026-12-27.
Chi tiết body/response: Swagger `/api-docs` và `gateway/src/packages/entities/`.

| Nhóm | Endpoint |
|---|---|
| admin | `POST /admin/tutors` · `GET /admin/tutors` · `GET /admin/tutors/:id` · `PUT /admin/tutors/:id` · `PUT /admin/tutors/:id/password` · `POST /admin/parents` · `GET /admin/parents` · `PUT /admin/parents/:id/password` · `DELETE /admin/tutors/:id` · `POST /admin/students` · `GET /admin/students` · `GET /admin/students/:id` · `PUT /admin/students/:id` · `DELETE /admin/students/:id` |
| ai-chat | `POST /ai-chat/chat` · `GET /ai-chat/history` · `DELETE /ai-chat/history` |
| api-routes | `GET /api-routes/catalog` · `GET /api-routes/results` · `PUT /api-routes/results/:id` |
| attendances | `GET /attendances/session/:sessionId` · `PUT /attendances` |
| auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/login/user-code` · `POST /auth/refresh` · `POST /auth/logout` · `POST /auth/forgot-password` · `POST /auth/resend-verify-email` · `POST /auth/reset-password` · `POST /auth/verify-email` · `POST /auth/setup-parent-password` · `GET /auth/google` · `GET /auth/google/callback` |
| chapters | `POST /chapters/:curriculumId` · `GET /chapters` · `GET /chapters/:id` · `PUT /chapters/:id` · `DELETE /chapters/:id` |
| classes | `POST /classes` · `PUT /classes/:id` · `GET /classes/generate-code` · `GET /classes` · `GET /classes/:id` · `POST /classes/:id/students` · `DELETE /classes/:id/students/:studentId` · `GET /classes/:id/students` · `GET /classes/:id/materials` · `GET /classes/:id/watches` · `DELETE /classes/:id` |
| course-progress | `GET /course-progress/results` · `PUT /course-progress/sync` |
| curriculum | `GET /curriculum/generate-code` · `POST /curriculum` · `GET /curriculum` · `GET /curriculum/:id` · `PUT /curriculum/:id` · `DELETE /curriculum/:id` |
| dashboard | `GET /dashboard/overview` |
| emails | `POST /emails/test` |
| exercises | `POST /exercises` · `GET /exercises` · `GET /exercises/:id` · `PATCH /exercises/:id/submit` · `PATCH /exercises/:id/grade` · `PATCH /exercises/:id/start-grading` · `PATCH /exercises/:id/request-resubmit` |
| curriculum/lessons | `POST /curriculum/lessons` · `GET /curriculum/lessons` · `GET /curriculum/lessons/:id` · `PUT /curriculum/lessons/:id` · `DELETE /curriculum/lessons/:id` |
| notifications | `POST /notifications` · `GET /notifications` · `PATCH /notifications/read-all` · `GET /notifications/:id` · `PATCH /notifications/:id/read` · `DELETE /notifications/:id` |
| redis | `GET /redis` |
| reports/learning | `GET /reports/learning/summary` · `GET /reports/learning/attendance-trend` · `GET /reports/learning/classes` |
| schedules | `POST /schedules` · `POST /schedules/bulk` · `GET /schedules` · `GET /schedules/class/:classId` · `GET /schedules/:id` · `PATCH /schedules/:id` · `DELETE /schedules/:id` |
| sessions | `POST /sessions` · `POST /sessions/bulk` · `GET /sessions` · `GET /sessions/class/:classId` · `GET /sessions/:id` · `PUT /sessions/:id` · `DELETE /sessions/:id` |
| students | `GET /students/get-student-code` · `POST /students` · `GET /students` · `GET /students/parents` · `GET /students/my-children` · `GET /students/:id` · `PUT /students/:id/password` · `PUT /students/:id` · `DELETE /students/:id` |
| tuitions | `POST /tuitions` · `GET /tuitions/summary` · `GET /tuitions` · `GET /tuitions/:id` · `PUT /tuitions/:id` · `DELETE /tuitions/:id` |
| settings | `GET /settings/teaching` · `PUT /settings/teaching` · `GET /settings/payment` · `PUT /settings/payment` |
| upload | `POST /upload` · `POST /upload/multiple` · `GET /upload/download` · `DELETE /upload/:key` |
| users | `GET /users` · `GET /users/detail-user` · `GET /users/get-by-field` · `POST /users` · `PUT /users` · `PUT /users/:id` · `PUT /users/:id/status` · `DELETE /users/:id` · `POST /users/change-password` |

Phản hồi thành công: `{ statusCode, message, data, timestamp, method, path }`.
