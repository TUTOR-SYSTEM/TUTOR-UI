# CI của TUTOR-UI

File cấu hình: `.github/workflows/ci.yaml`. GitHub chỉ đọc thư mục `workflows` (có **s**); đặt sai tên thì workflow không chạy và không báo lỗi.

## Khi nào chạy

| Trigger | Ý nghĩa |
|---|---|
| `push` | Mỗi lần push, ở mọi nhánh trừ `develop` (nhánh này chạy `Deploy`, xem [CD.md](CD.md)) |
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
| 4 | `# develop ...` | Ghi chú. |
| 5 | `push:` | Chạy khi có push. |
| 6 | `branches-ignore: [develop]` | Bỏ qua push lên `develop`; nhánh đó chỉ chạy `Deploy`. |
| 7 | `pull_request:` | Chạy khi PR được mở, mở lại hoặc có commit mới. |
| 8 | `workflow_dispatch:` | Cho phép chạy tay bằng nút Run workflow. |
| 10 | `permissions:` | Quyền của GITHUB_TOKEN trong workflow. |
| 11 | `contents: read` | Chỉ được đọc code, không được ghi vào repo. |
| 13 | `jobs:` | Mở danh sách job. |

### Job `setup`: cài dependencies và tạo cache

| Dòng | Code | Giải thích |
|---|---|---|
| 14 | `setup:` | Id của job, job khác gọi qua `needs`. |
| 15 | `runs-on: ubuntu-24.04` | Loại máy ảo: Ubuntu 24.04. |
| 16 | `timeout-minutes: 10` | Quá 10 phút thì job bị huỷ. |
| 17 | `steps:` | Danh sách bước, chạy lần lượt từ trên xuống. |
| 18 | `- &checkout` | Một bước mới; `&checkout` đặt tên để dùng lại. |
| 19 | `uses: actions/checkout@v7` | Tải code của repo về máy ảo. |
| 20 | `- &node` | Bước mới, đặt tên `node`. |
| 21 | `uses: actions/setup-node@v7` | Action cài Node.js. |
| 22 | `with:` | Tham số truyền cho action. |
| 23 | `node-version: 24` | Dùng Node bản 24. |
| 24 | `- &bun` | Bước mới, đặt tên `bun`. |
| 25 | `uses: oven-sh/setup-bun@v2` | Cài Bun. |
| 26 | `- &cache` | Bước mới, đặt tên `cache`. |
| 27 | `uses: actions/cache@v6` | Action lấy cache đầu job và lưu cache khi job thành công. |
| 28 | `with:` | Tham số của cache. |
| 29 | `path: node_modules` | Thư mục được cache. |
| 30 | `key: ${{ runner.os }}-node_modules-${{ hashFiles('bun.lock') }}` | Khoá cache: hệ điều hành + mã băm của `bun.lock`. |
| 31 | `- &install` | Bước mới, đặt tên `install`. |
| 32 | `run: bun install --frozen-lockfile` | Cài đúng phiên bản trong `bun.lock`, không sửa lockfile. |

### Job `typecheck`: kiểm tra kiểu

| Dòng | Code | Giải thích |
|---|---|---|
| 34 | `typecheck:` | Id của job. |
| 35 | `needs: setup` | Chỉ chạy khi `setup` thành công. |
| 36 | `runs-on: ubuntu-24.04` | Máy ảo riêng, không dùng chung với `setup`. |
| 37 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 38 | `steps:` | Danh sách bước. |
| 39 | `- *checkout` | Dùng lại bước tải code. |
| 40 | `- *node` | Dùng lại bước cài Node. |
| 41 | `- *bun` | Dùng lại bước cài Bun. |
| 42 | `- *cache` | Dùng lại bước cache để lấy `node_modules`. |
| 43 | `- *install` | Dùng lại bước cài dependencies. |
| 44 | `- run: bun run typecheck` | Chạy `tsc --noEmit`: kiểm kiểu, không sinh file. |

### Job `lint`: kiểm tra quy tắc code

| Dòng | Code | Giải thích |
|---|---|---|
| 46 | `lint:` | Id của job. |
| 47 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `test`. |
| 48 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 49 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 50 | `steps:` | Danh sách bước. |
| 51 | `- *checkout` | Tải code. |
| 52 | `- *node` | Cài Node. |
| 53 | `- *bun` | Cài Bun. |
| 54 | `- *cache` | Lấy cache. |
| 55 | `- *install` | Cài dependencies. |
| 56 | `- run: bun run lint` | Chạy `eslint .`; cảnh báo không làm job fail, lỗi thì có. |

### Job `test`: chạy test

| Dòng | Code | Giải thích |
|---|---|---|
| 58 | `test:` | Id của job. |
| 59 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `lint`. |
| 60 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 61 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 62 | `steps:` | Danh sách bước. |
| 63 | `- *checkout` | Tải code. |
| 64 | `- *node` | Cài Node. |
| 65 | `- *bun` | Cài Bun. |
| 66 | `- *cache` | Lấy cache. |
| 67 | `- *install` | Cài dependencies. |
| 68 | `- run: bun run test` | Chạy `vitest run`: chạy một lần rồi thoát. |

### Job `build`: build production

| Dòng | Code | Giải thích |
|---|---|---|
| 70 | `build:` | Id của job. |
| 71 | `needs: [typecheck, lint, test]` | Chờ cả 3 job thành công. |
| 72 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 73 | `timeout-minutes: 15` | Giới hạn 15 phút. |
| 74 | `steps:` | Danh sách bước. |
| 75 | `- *checkout` | Tải code. |
| 76 | `- *node` | Cài Node. |
| 77 | `- *bun` | Cài Bun. |
| 78 | `- *cache` | Lấy cache. |
| 79 | `- *install` | Cài dependencies. |
| 80 | `- run: bun run build` | Chạy `next build`. |
| 81 | `env:` | Biến môi trường chỉ cho bước này. |
| 82 | `NEXT_PUBLIC_API_URL: ${{ vars.NEXT_PUBLIC_API_URL }}` | Lấy giá trị từ Variables của GitHub. |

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
