import { toast } from "sonner";

import type { UserRole } from "@/lib/rbac/roles";
import { useLocaleStore } from "@/zustand/locale.store";

/** Số file tối đa mỗi lần upload (khớp `MAX_FILES_PER_REQUEST` ở gateway). */
export const MAX_FILES_PER_UPLOAD = 5;

/** Dung lượng tối đa mỗi file. Chỉnh cho khớp giới hạn multipart của gateway. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/**
 * Đuôi file được phép upload (tài liệu, ảnh, file nén, âm thanh/video ngắn). Không có `svg`,
 * `html`, `js`: các loại này chạy được script khi mở cùng origin. BE vẫn phải chặn tương tự.
 */
export const ALLOWED_UPLOAD_EXTENSIONS: readonly string[] = [
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv",
  "png", "jpg", "jpeg", "webp", "gif", "heic", "heif",
  "zip", "rar", "7z",
  "mp3", "m4a", "wav", "mp4", "mov", "webm",
];

/** Giá trị `accept` cho `<input type="file">`, khớp danh sách đuôi được phép (không có SVG). */
export const UPLOAD_ACCEPT = ALLOWED_UPLOAD_EXTENSIONS.map((ext) => `.${ext}`).join(",");

/**
 * Ai được upload tài liệu/đáp án theo nút trên UI: ADMIN/TUTOR. Học sinh upload bài nộp qua
 * trang nộp bài (BE lưu vào thư mục `submissions/`); PARENT không upload (gateway → 403).
 */
export function canUploadFiles(role: UserRole | null | undefined): boolean {
  return role === "ADMIN" || role === "TUTOR";
}

const extensionOf = (name: string): string => {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
};

/** File có đúng đuôi được phép và không vượt `MAX_UPLOAD_BYTES`. */
export function isUploadAllowed(file: File): boolean {
  return (
    file.size <= MAX_UPLOAD_BYTES &&
    ALLOWED_UPLOAD_EXTENSIONS.includes(extensionOf(file.name))
  );
}

const rejectMessage = (names: string[], truncated: number): string => {
  const en = useLocaleStore.getState().language === "en";
  const parts: string[] = [];
  if (names.length > 0) {
    const maxMb = Math.round(MAX_UPLOAD_BYTES / 1024 / 1024);
    parts.push(
      en
        ? `Skipped (unsupported type or over ${maxMb} MB): ${names.join(", ")}`
        : `Đã bỏ qua (sai định dạng hoặc quá ${maxMb} MB): ${names.join(", ")}`,
    );
  }
  if (truncated > 0) {
    parts.push(
      en
        ? `Only ${MAX_FILES_PER_UPLOAD} files per upload; ${truncated} more skipped.`
        : `Mỗi lần chỉ tải tối đa ${MAX_FILES_PER_UPLOAD} tệp; bỏ qua ${truncated} tệp.`,
    );
  }
  return parts.join(" ");
};

/**
 * Lọc lựa chọn của người dùng: bỏ file sai định dạng/quá dung lượng, rồi lấy tối đa
 * `MAX_FILES_PER_UPLOAD` file. Báo bằng toast những file bị bỏ qua.
 */
export function pickUploadFiles(
  files: FileList | readonly File[] | null | undefined,
): File[] {
  if (!files) return [];
  const all = Array.from(files);
  const allowed = all.filter(isUploadAllowed);
  const rejected = all.filter((f) => !isUploadAllowed(f)).map((f) => f.name);
  const picked = allowed.slice(0, MAX_FILES_PER_UPLOAD);
  const truncated = allowed.length - picked.length;
  if (rejected.length > 0 || truncated > 0) {
    toast.warning(rejectMessage(rejected, truncated));
  }
  return picked;
}
