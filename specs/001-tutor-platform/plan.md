# Implementation Plan: Nền tảng quản lý gia sư (hiện trạng)

**Branch**: `001-tutor-platform` | **Date**: 2026-12-27 | **Spec**: [spec.md](./spec.md)

## Summary

Tài liệu hóa kiến trúc đang có và lập kế hoạch xử lý các phát hiện review trong
[research.md](./research.md). Không thiết kế tính năng mới.

```mermaid
flowchart LR
  B[Trình duyệt] --> UI[ui · Next.js]
  B -->|HTTPS REST| GW[gateway :8888]
  GW -->|RabbitMQ RPC đã ký| U[user :4001]
  GW --> T[tutor :4002]
  GW --> TH[third :4003]
  U --> TH
  T --> TH
  T --> U
  U & T & TH --> PG[(PostgreSQL chung)]
  TH --> R[(Redis)]
  TH --> R2[(Cloudflare R2)]
  TH --> SMTP[SMTP]
```

| Repo | Trách nhiệm |
|---|---|
| `gateway` | HTTP duy nhất, JWT, kiểm phiên, rate limit, validate, chuyển tiếp; OAuth Google |
| `user` | đăng ký/đăng nhập, phiên, người dùng, gia sư, phụ huynh, học sinh |
| `tutor` | lớp, lịch, buổi, giáo trình, bài tập, điểm danh, học phí, báo cáo, chat, trợ lý AI |
| `third` | thư, thông báo, upload R2, Redis qua RPC |
| `ui` | giao diện theo vai trò, vi/en |

### Luồng xác thực

1. `user` cấp access token + refresh token gắn `sid`, ghi `session:{userId}:{sid}` vào Redis.
2. `gateway` đặt refresh token vào cookie httpOnly; `ui` giữ access token trong bộ nhớ.
3. Mỗi request: `gateway` kiểm chữ ký JWT, rồi `redis.exists` (cache kết quả đúng 5 giây).
4. Đăng xuất hoặc đổi mật khẩu: xóa khóa phiên. Socket chat quét lại mỗi 30 giây.

## Technical Context

**Language/Version**: TypeScript 5; NestJS 11; Next.js 16, React 19

**Primary Dependencies**: RabbitMQ, Prisma (`user`, `tutor`), Drizzle (`gateway`, `third`), Zod 4,
Socket.IO, TanStack Query, Zustand

**Storage**: PostgreSQL 16 (chung), Redis 7, Cloudflare R2

**Testing**: Jest (4 backend), Vitest (`ui`)

**Target Platform**: Linux, Docker Compose

**Project Type**: web, 5 repo độc lập

**Performance Goals**: chưa đặt mục tiêu, chưa đo

**Constraints**: `tutor` chỉ 1 replica (chat); upload 10 MB/tệp

**Scale/Scope**: khoảng 1.200 tệp `.ts` backend và UI (không tính `node_modules`)

## Constitution Check

| Nguyên tắc | Kết quả | Ghi chú |
|---|---|---|
| I. Gateway mỏng | Đạt | |
| II. Phân quyền ở service sở hữu | **Vi phạm 1 điểm** | R-02 |
| III. Fail closed | Đạt | |
| IV. RPC không tin cậy | Đạt | |
| V. Validate mọi biên | Đạt ở các luồng đã đọc | không rà hết mọi pattern |
| VI. Một nguồn migration | **Vi phạm** | R-03 |
| VII. Test xanh | Đạt | còn warning lint |

## Project Structure

```text
specs/001-tutor-platform/
├── spec.md · plan.md · research.md · data-model.md · quickstart.md · tasks.md
├── contracts/   # http-api.md, rpc.md
└── checklists/

gateway/  user/  tutor/  third/  ui/     # mỗi thư mục là một git repo
```

**Structure Decision**: giữ nguyên 5 repo; tài liệu cấp hệ thống đặt ở thư mục cha.

## Complexity Tracking

Không có vi phạm nào được chấp nhận chủ đích; R-02 và R-03 có task sửa.
