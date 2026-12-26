# CI của TUTOR-UI

File cấu hình: `.github/workflows/ci.yaml`. GitHub chỉ đọc thư mục `workflows` (có **s**); đặt sai tên thì workflow không chạy và không báo lỗi.

## Khi nào chạy

| Trigger | Ý nghĩa |
|---|---|
| `push` | Mỗi lần push, ở mọi nhánh |
| `pull_request` | Khi mở hoặc cập nhật PR |
| `workflow_dispatch` | Chạy tay ở tab Actions (file phải có trên nhánh `develop`) |

Nhánh đang có PR mở sẽ chạy hai lần cho mỗi lần push (`push` và `pull_request`).

`permissions: contents: read`: workflow chỉ được đọc code.

## Luồng chạy

```mermaid
graph LR
  setup --> typecheck --> build
  setup --> lint --> build
  setup --> test --> build
```

| Job | Lệnh | Chạy sau |
|---|---|---|
| `setup` | `bun install --frozen-lockfile` | (chạy đầu tiên) |
| `typecheck` | `bun run typecheck` | `setup` |
| `lint` | `bun run lint` | `setup` |
| `test` | `bun run test` | `setup` |
| `build` | `bun run build` | `typecheck`, `lint`, `test` |

- `needs` quy định thứ tự. Các job cùng chờ `setup` sẽ chạy song song.
- Một job trong `needs` bị lỗi thì job phía sau bị bỏ qua.

## Các bước chung

| Bước | Tác dụng |
|---|---|
| `actions/checkout` | Tải code về máy chạy |
| `actions/setup-node` | Cài Node 24 |
| `oven-sh/setup-bun` | Cài Bun |
| `actions/cache` | Lưu và lấy lại `node_modules` |
| `bun install --frozen-lockfile` | Cài đúng phiên bản trong `bun.lock`, lỗi nếu lockfile lệch `package.json` |

Mỗi job chạy trên một máy riêng nên phải lặp lại các bước này.

**Cache:** key gồm hệ điều hành và mã băm của `bun.lock`. `bun.lock` đổi thì cache mới được tạo.

**YAML anchor:** `&checkout` đặt tên cho một bước, `*checkout` dùng lại bước đó. Chỗ khai `&` phải nằm trên chỗ dùng `*`.

## Giải thích từng dòng

Số dòng theo `.github/workflows/ci.yaml`. Dòng trống được bỏ qua.

### Phần đầu: tên, trigger, quyền

| Dòng | Code | Giải thích |
|---|---|---|
| 1 | `name: CI` | Tên workflow, hiện ở tab Actions. |
| 3 | `on:` | Mở phần khai báo sự kiện kích hoạt. |
| 4 | `push:` | Chạy khi có push, ở mọi nhánh. |
| 5 | `pull_request:` | Chạy khi PR được mở, mở lại hoặc có commit mới. |
| 6 | `workflow_dispatch:` | Cho phép chạy tay bằng nút Run workflow. |
| 8 | `permissions:` | Quyền của GITHUB_TOKEN trong workflow. |
| 9 | `contents: read` | Chỉ được đọc code, không được ghi vào repo. |
| 11 | `jobs:` | Mở danh sách job. |

### Job `setup`: cài dependencies và tạo cache

| Dòng | Code | Giải thích |
|---|---|---|
| 12 | `setup:` | Id của job, job khác gọi qua `needs`. |
| 13 | `runs-on: ubuntu-24.04` | Loại máy ảo: Ubuntu 24.04. |
| 14 | `timeout-minutes: 10` | Quá 10 phút thì job bị huỷ. |
| 15 | `steps:` | Danh sách bước, chạy lần lượt từ trên xuống. |
| 16 | `- &checkout` | Một bước mới; `&checkout` đặt tên để dùng lại. |
| 17 | `uses: actions/checkout@v7` | Tải code của repo về máy ảo. |
| 18 | `- &node` | Bước mới, đặt tên `node`. |
| 19 | `uses: actions/setup-node@v7` | Action cài Node.js. |
| 20 | `with:` | Tham số truyền cho action. |
| 21 | `node-version: 24` | Dùng Node bản 24. |
| 22 | `- &bun` | Bước mới, đặt tên `bun`. |
| 23 | `uses: oven-sh/setup-bun@v2` | Cài Bun. |
| 24 | `- &cache` | Bước mới, đặt tên `cache`. |
| 25 | `uses: actions/cache@v6` | Action lấy cache đầu job và lưu cache khi job thành công. |
| 26 | `with:` | Tham số của cache. |
| 27 | `path: node_modules` | Thư mục được cache. |
| 28 | `key: ${{ runner.os }}-node_modules-${{ hashFiles('bun.lock') }}` | Khoá cache: hệ điều hành + mã băm của `bun.lock`. |
| 29 | `- &install` | Bước mới, đặt tên `install`. |
| 30 | `run: bun install --frozen-lockfile` | Cài đúng phiên bản trong `bun.lock`, không sửa lockfile. |

### Job `typecheck`: kiểm tra kiểu

| Dòng | Code | Giải thích |
|---|---|---|
| 32 | `typecheck:` | Id của job. |
| 33 | `needs: setup` | Chỉ chạy khi `setup` thành công. |
| 34 | `runs-on: ubuntu-24.04` | Máy ảo riêng, không dùng chung với `setup`. |
| 35 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 36 | `steps:` | Danh sách bước. |
| 37 | `- *checkout` | Dùng lại bước tải code. |
| 38 | `- *node` | Dùng lại bước cài Node. |
| 39 | `- *bun` | Dùng lại bước cài Bun. |
| 40 | `- *cache` | Dùng lại bước cache để lấy `node_modules`. |
| 41 | `- *install` | Dùng lại bước cài dependencies. |
| 42 | `- run: bun run typecheck` | Chạy `tsc --noEmit`: kiểm kiểu, không sinh file. |

### Job `lint`: kiểm tra quy tắc code

| Dòng | Code | Giải thích |
|---|---|---|
| 44 | `lint:` | Id của job. |
| 45 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `test`. |
| 46 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 47 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 48 | `steps:` | Danh sách bước. |
| 49 | `- *checkout` | Tải code. |
| 50 | `- *node` | Cài Node. |
| 51 | `- *bun` | Cài Bun. |
| 52 | `- *cache` | Lấy cache. |
| 53 | `- *install` | Cài dependencies. |
| 54 | `- run: bun run lint` | Chạy `eslint .`; cảnh báo không làm job fail, lỗi thì có. |

### Job `test`: chạy test

| Dòng | Code | Giải thích |
|---|---|---|
| 56 | `test:` | Id của job. |
| 57 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `lint`. |
| 58 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 59 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 60 | `steps:` | Danh sách bước. |
| 61 | `- *checkout` | Tải code. |
| 62 | `- *node` | Cài Node. |
| 63 | `- *bun` | Cài Bun. |
| 64 | `- *cache` | Lấy cache. |
| 65 | `- *install` | Cài dependencies. |
| 66 | `- run: bun run test` | Chạy `vitest run`: chạy một lần rồi thoát. |

### Job `build`: build production

| Dòng | Code | Giải thích |
|---|---|---|
| 68 | `build:` | Id của job. |
| 69 | `needs: [typecheck, lint, test]` | Chờ cả 3 job thành công. |
| 70 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 71 | `timeout-minutes: 15` | Giới hạn 15 phút. |
| 72 | `steps:` | Danh sách bước. |
| 73 | `- *checkout` | Tải code. |
| 74 | `- *node` | Cài Node. |
| 75 | `- *bun` | Cài Bun. |
| 76 | `- *cache` | Lấy cache. |
| 77 | `- *install` | Cài dependencies. |
| 78 | `- run: bun run build` | Chạy `next build`. |
| 79 | `env:` | Biến môi trường chỉ cho bước này. |
| 80 | `NEXT_PUBLIC_API_URL: ${{ vars.NEXT_PUBLIC_API_URL }}` | Lấy giá trị từ Variables của GitHub. |

## Cấu hình cần có

Settings → Secrets and variables → Actions → **Variables**: thêm `NEXT_PUBLIC_API_URL`. Giá trị này được nhúng vào bản build và hiển thị phía trình duyệt, nên không đặt thông tin bí mật vào đây.

## Chạy thử ở máy trước khi push

```bash
bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run test
bun run build
```

## Lỗi thường gặp

| Hiện tượng | Kiểm tra |
|---|---|
| Không thấy workflow | Đường dẫn phải là `.github/workflows/` |
| "Invalid workflow file" | Chính tả (`runs-on`, `permissions`) và thụt lề |
| Lỗi ở bước cài | Chạy `bun install`, commit lại `bun.lock` |
