import { useMemo } from "react";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useGet, useGetAll, usePost, usePut, useDelete } from "@/lib/axios/query";
import type { QueryClient, UseQueryOptions } from "@tanstack/react-query";
import { STUDENTS_QUERY_KEY } from "@/lib/services/student.service";
import { ApiError } from "@/types";
import type {
  ApiResponse,
  DeleteResult,
  ApiClassRow,
  ClassesApiPayload,
  ClassDetailDto,
  ClassStudentDto,
  ClassWatchStudent,
  ClassWatchStudentsPayload,
} from "@/types";

// ─── Query keys ──────────────────────────────────────────────────────────────

export const CLASSES_QUERY_KEY = ["classes"] as const;

/** Toàn bộ lớp (mọi trang) — dùng cho dropdown; giữ nguyên hình dạng `ClassesApiPayload`. */
export function useAllClasses(enabled = true) {
  const all = useGetAll<ApiClassRow, ClassesApiPayload>(
    [...CLASSES_QUERY_KEY, "all"],
    "/classes",
    { pick: (p) => p.classes, enabled },
  );
  const data = useMemo<ClassesApiPayload | undefined>(
    () =>
      all.data
        ? {
            classes: all.data,
            pagination: { total: all.data.length, page: 1, limit: all.data.length, totalPages: 1 },
          }
        : undefined,
    [all.data],
  );
  return { ...all, data };
}

/**
 * Làm mới mọi dữ liệu bị ảnh hưởng khi lớp đổi (tên/mã/gia sư/roster...):
 * danh sách lớp VÀ danh sách học sinh (mã lớp, gia sư hiển thị ở trang học sinh).
 */
export function invalidateClassRelatedQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: CLASSES_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: STUDENTS_QUERY_KEY }),
  ]);
}

/**
 * BE trả 404 cho list khi tài khoản chưa có lớp nào (không phải lỗi thật) → coi như danh sách rỗng.
 * Không retry 404 (vô ích); các lỗi khác (500/401/403...) giữ nguyên hành vi lỗi.
 */
function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.statusCode === 404;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

/** All class queries + mutations behind one hook: `useClassActions({...}).create.mutate(...)`. */
export function useClassActions(args?: {
  list?: Record<string, unknown>;
  listOptions?: Omit<
    UseQueryOptions<ApiResponse<ClassesApiPayload>, Error, ClassesApiPayload>,
    "queryKey" | "queryFn"
  >;
  detailId?: string;
  detailOptions?: Omit<
    UseQueryOptions<ApiResponse<ClassDetailDto>, Error, ClassDetailDto>,
    "queryKey" | "queryFn"
  >;
  studentsClassId?: string;
  studentsOptions?: Omit<
    UseQueryOptions<ApiResponse<ClassStudentDto[]>, Error, ClassStudentDto[]>,
    "queryKey" | "queryFn"
  >;
  /**
   * Sĩ số cho STUDENT/PARENT: đọc từ `/classes/:id/watches` (chỉ tên, mã). Không dùng `students`
   * (`/classes/:id/students`) cho các role này: response có số điện thoại của học sinh và phụ huynh.
   */
  watchStudentsClassId?: string;
  generateCodeOptions?: Omit<
    UseQueryOptions<ApiResponse<{ code: string }>, Error, string>,
    "queryKey" | "queryFn"
  >;
}) {
  const listQuery = useGet<ApiResponse<ClassesApiPayload>, ClassesApiPayload>(
    [...CLASSES_QUERY_KEY, args?.list],
    "/classes",
    {
      params: { limit: 100, ...args?.list },
      select: (raw) => unwrapApiData<ClassesApiPayload>(raw),
      retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 3,
      // Chỉ tải list khi caller xin `list`; hook còn được gọi chỉ để lấy mutation.
      enabled: args?.list !== undefined,
      ...args?.listOptions,
    },
  );
  // 404 của list = chưa có lớp → hiển thị trạng thái rỗng thay vì lỗi.
  const list = isNotFoundError(listQuery.error)
    ? {
        ...listQuery,
        data: {
          classes: [],
          pagination: {
            total: 0,
            page: Number(args?.list?.page ?? 1),
            limit: Number(args?.list?.limit ?? 100),
            totalPages: 0,
          },
        } satisfies ClassesApiPayload,
        error: null,
        isError: false,
        isPending: false,
        isLoading: false,
        isSuccess: true,
        status: "success" as const,
      }
    : listQuery;

  const detail = useGet<ApiResponse<ClassDetailDto>, ClassDetailDto>(
    [...CLASSES_QUERY_KEY, "detail", args?.detailId],
    `/classes/${args?.detailId ?? ""}`,
    {
      enabled: !!args?.detailId,
      select: (raw) => unwrapApiData<ClassDetailDto>(raw),
      ...args?.detailOptions,
    },
  );

  const students = useGet<ApiResponse<ClassStudentDto[]>, ClassStudentDto[]>(
    [...CLASSES_QUERY_KEY, "students", args?.studentsClassId],
    `/classes/${args?.studentsClassId ?? ""}/students`,
    {
      enabled: !!args?.studentsClassId,
      select: (raw) => {
        const d = unwrapApiData<unknown>(raw);
        return Array.isArray(d) ? (d as ClassStudentDto[]) : [];
      },
      ...args?.studentsOptions,
    },
  );

  // Cùng query key với trang xem lớp (`class-detail-watch-page.tsx`) để dùng chung cache.
  const watchStudents = useGet<ApiResponse<ClassWatchStudentsPayload>, ClassWatchStudent[]>(
    ["class-watch", args?.watchStudentsClassId],
    `/classes/${args?.watchStudentsClassId ?? ""}/watches`,
    {
      enabled: !!args?.watchStudentsClassId,
      select: (raw) => unwrapApiData<ClassWatchStudentsPayload>(raw)?.students ?? [],
    },
  );

  /** `GET /classes/generate-code` returns `{ code: string }`. */
  const generateCode = useGet<ApiResponse<{ code: string }>, string>(
    [...CLASSES_QUERY_KEY, "generate-code"],
    "/classes/generate-code",
    {
      select: (raw) => unwrapApiData<{ code: string }>(raw)?.code ?? "",
      // Chỉ sinh mã khi caller bật qua `generateCodeOptions` (dialog tạo lớp).
      enabled: false,
      ...args?.generateCodeOptions,
    },
  );

  const create = usePost<ApiResponse<ApiClassRow>, Record<string, unknown>>(
    "/classes",
  );
  const update = usePut<
    ApiResponse<ApiClassRow>,
    { id: string } & Record<string, unknown>
  >((payload) => `/classes/${payload.id}`);
  const del = useDelete<ApiResponse<DeleteResult>, string>(
    (id) => `/classes/${id}`,
  );
  const enrollStudents = usePost<
    ApiResponse<ClassStudentDto[]>,
    { classId: string; studentIds: string[] }
  >((payload) => `/classes/${payload.classId}/students`);
  /** `DELETE /classes/:id/students/:studentId` — removes one student from the class. */
  const removeStudent = useDelete<
    ApiResponse<{ classId: string; studentId: string; removed: boolean }>,
    { classId: string; studentId: string }
  >((payload) => `/classes/${payload.classId}/students/${payload.studentId}`);

  return {
    list,
    detail,
    students,
    watchStudents,
    generateCode,
    create,
    update,
    delete: del,
    enrollStudents,
    removeStudent,
  };
}
