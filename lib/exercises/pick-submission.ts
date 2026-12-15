import type { ExerciseDetail } from "@/types/session.types";

/** Số bản ghi bài tập lấy về cho một học sinh trong một buổi (đủ để thấy cả bản giao lẫn bản nộp). */
export const SUBMISSION_LOOKUP_LIMIT = 20;

/**
 * Tách bài của một học sinh trong một buổi thành:
 * - `submitted`: bản đã nộp (khác `ASSIGNED`), dùng để hiển thị trạng thái/điểm;
 * - `target`: bản cần PATCH khi nộp (bản đã nộp, hoặc bản `ASSIGNED` gia sư đã giao).
 * Chỉ POST bản mới khi `target` là null, tránh tạo bài nộp trùng.
 */
export function pickSubmission(exercises: readonly ExerciseDetail[] | null | undefined): {
  submitted: ExerciseDetail | null;
  target: ExerciseDetail | null;
} {
  const list = exercises ?? [];
  const submitted = list.find((e) => e.status !== "ASSIGNED") ?? null;
  const assigned = list.find((e) => e.status === "ASSIGNED") ?? null;
  return { submitted, target: submitted ?? assigned };
}
