# CI của TUTOR-UI

File cấu hình: `.github/workflows/ci.yaml`. GitHub chỉ đọc thư mục `workflows` (có **s**); đặt sai tên thì workflow không chạy và không báo lỗi.

## Khi nào chạy

| Trigger | Ý nghĩa |
|---|---|
| `push` | Mỗi lần push, ở mọi nhánh trừ `develop` (nhánh này chạy `Deploy`, xem [CD.md](CD.md)) |
| `workflow_dispatch` | Chạy tay ở tab Actions (file phải có trên nhánh `develop`) |

Không khai `pull_request` để tránh chạy hai lần cho cùng một commit. PR vẫn hiện kết quả của lần chạy `push`. PR từ fork sẽ không chạy CI.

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
| 7 | `workflow_dispatch:` | Cho phép chạy tay bằng nút Run workflow. |
| 9 | `permissions:` | Quyền của GITHUB_TOKEN trong workflow. |
| 10 | `contents: read` | Chỉ được đọc code, không được ghi vào repo. |
| 12 | `jobs:` | Mở danh sách job. |

### Job `setup`: cài dependencies và tạo cache

| Dòng | Code | Giải thích |
|---|---|---|
| 13 | `setup:` | Id của job, job khác gọi qua `needs`. |
| 14 | `runs-on: ubuntu-24.04` | Loại máy ảo: Ubuntu 24.04. |
| 15 | `timeout-minutes: 10` | Quá 10 phút thì job bị huỷ. |
| 16 | `steps:` | Danh sách bước, chạy lần lượt từ trên xuống. |
| 17 | `- &checkout` | Một bước mới; `&checkout` đặt tên để dùng lại. |
| 18 | `uses: actions/checkout@v7` | Tải code của repo về máy ảo. |
| 19 | `- &node` | Bước mới, đặt tên `node`. |
| 20 | `uses: actions/setup-node@v7` | Action cài Node.js. |
| 21 | `with:` | Tham số truyền cho action. |
| 22 | `node-version: 24` | Dùng Node bản 24. |
| 23 | `- &bun` | Bước mới, đặt tên `bun`. |
| 24 | `uses: oven-sh/setup-bun@v2` | Cài Bun. |
| 25 | `- &cache` | Bước mới, đặt tên `cache`. |
| 26 | `uses: actions/cache@v6` | Action lấy cache đầu job và lưu cache khi job thành công. |
| 27 | `with:` | Tham số của cache. |
| 28 | `path: node_modules` | Thư mục được cache. |
| 29 | `key: ${{ runner.os }}-node_modules-${{ hashFiles('bun.lock') }}` | Khoá cache: hệ điều hành + mã băm của `bun.lock`. |
| 30 | `- &install` | Bước mới, đặt tên `install`. |
| 31 | `run: bun install --frozen-lockfile` | Cài đúng phiên bản trong `bun.lock`, không sửa lockfile. |

### Job `typecheck`: kiểm tra kiểu

| Dòng | Code | Giải thích |
|---|---|---|
| 33 | `typecheck:` | Id của job. |
| 34 | `needs: setup` | Chỉ chạy khi `setup` thành công. |
| 35 | `runs-on: ubuntu-24.04` | Máy ảo riêng, không dùng chung với `setup`. |
| 36 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 37 | `steps:` | Danh sách bước. |
| 38 | `- *checkout` | Dùng lại bước tải code. |
| 39 | `- *node` | Dùng lại bước cài Node. |
| 40 | `- *bun` | Dùng lại bước cài Bun. |
| 41 | `- *cache` | Dùng lại bước cache để lấy `node_modules`. |
| 42 | `- *install` | Dùng lại bước cài dependencies. |
| 43 | `- run: bun run typecheck` | Chạy `tsc --noEmit`: kiểm kiểu, không sinh file. |

### Job `lint`: kiểm tra quy tắc code

| Dòng | Code | Giải thích |
|---|---|---|
| 45 | `lint:` | Id của job. |
| 46 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `test`. |
| 47 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 48 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 49 | `steps:` | Danh sách bước. |
| 50 | `- *checkout` | Tải code. |
| 51 | `- *node` | Cài Node. |
| 52 | `- *bun` | Cài Bun. |
| 53 | `- *cache` | Lấy cache. |
| 54 | `- *install` | Cài dependencies. |
| 55 | `- run: bun run lint` | Chạy `eslint .`; cảnh báo không làm job fail, lỗi thì có. |

### Job `test`: chạy test

| Dòng | Code | Giải thích |
|---|---|---|
| 57 | `test:` | Id của job. |
| 58 | `needs: setup` | Chạy sau `setup`, song song với `typecheck` và `lint`. |
| 59 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 60 | `timeout-minutes: 10` | Giới hạn 10 phút. |
| 61 | `steps:` | Danh sách bước. |
| 62 | `- *checkout` | Tải code. |
| 63 | `- *node` | Cài Node. |
| 64 | `- *bun` | Cài Bun. |
| 65 | `- *cache` | Lấy cache. |
| 66 | `- *install` | Cài dependencies. |
| 67 | `- run: bun run test` | Chạy `vitest run`: chạy một lần rồi thoát. |

### Job `build`: build production

| Dòng | Code | Giải thích |
|---|---|---|
| 69 | `build:` | Id của job. |
| 70 | `needs: [typecheck, lint, test]` | Chờ cả 3 job thành công. |
| 71 | `runs-on: ubuntu-24.04` | Máy ảo riêng. |
| 72 | `timeout-minutes: 15` | Giới hạn 15 phút. |
| 73 | `steps:` | Danh sách bước. |
| 74 | `- *checkout` | Tải code. |
| 75 | `- *node` | Cài Node. |
| 76 | `- *bun` | Cài Bun. |
| 77 | `- *cache` | Lấy cache. |
| 78 | `- *install` | Cài dependencies. |
| 79 | `- run: bun run build` | Chạy `next build`. |
| 80 | `env:` | Biến môi trường chỉ cho bước này. |
| 81 | `NEXT_PUBLIC_API_URL: ${{ vars.NEXT_PUBLIC_API_URL }}` | Lấy giá trị từ Variables của GitHub. |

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
