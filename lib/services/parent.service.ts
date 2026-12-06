import { useMutation } from "@tanstack/react-query";

import { unwrapApiData } from "@/lib/axios/api-unwrap";
import type {
  AdminParentsPayload,
  ApiParent,
  ApiResponse,
  ParentCreatePayload,
  ParentPasswordPayload,
  ParentStudentLinksPayload,
  ParentUpdatePayload,
} from "@/types";
import { apiDelete, apiPut, useGet, usePost } from "@/lib/axios/query";


export const PARENTS_QUERY_KEY = ["parents"] as const;

/** Quản lý phụ huynh (admin): danh sách và đặt mật khẩu. */
export function useParentActions(args?: {
  list?: { page?: number; limit?: number; search?: string };
}) {
  const list = useGet<ApiResponse<AdminParentsPayload>, AdminParentsPayload>(
    [...PARENTS_QUERY_KEY, args?.list],
    "/admin/parents",
    {
      params: args?.list && { ...args.list, search: args.list.search?.trim() || undefined },
      enabled: !!args?.list,
      select: (raw) => unwrapApiData<AdminParentsPayload>(raw),
    },
  );

  /* id nằm trong URL; body chỉ gửi `password` (BE schema strict). */
  const setPassword = useMutation<ApiResponse<unknown>, Error, ParentPasswordPayload>({
    mutationFn: ({ id, password }) => apiPut(`/admin/parents/${id}/password`, { password }),
  });

  const createParent = usePost<ApiResponse<ApiParent>, ParentCreatePayload>("/admin/parents");

  const updateParent = useMutation<ApiResponse<unknown>, Error, { id: string; body: ParentUpdatePayload }>({
    mutationFn: ({ id, body }) => apiPut(`/admin/parents/${id}`, body),
  });

  const deleteParent = useMutation<ApiResponse<unknown>, Error, string>({
    mutationFn: (id) => apiDelete(`/admin/parents/${id}`),
  });

  /**
   * Gán / bỏ gán học sinh cho phụ huynh. BE không có endpoint gộp: mỗi học sinh gọi
   * `PUT /admin/students/:id` (schema admin cho `parentId` nullable — null để bỏ liên kết).
   */
  const setManagedStudents = useMutation<ApiResponse<unknown>[], Error, ParentStudentLinksPayload>({
    mutationFn: ({ parentId, linkIds, unlinkIds }) =>
      Promise.all([
        ...linkIds.map((id) => apiPut<ApiResponse<unknown>>(`/admin/students/${id}`, { parentId })),
        ...unlinkIds.map((id) =>
          apiPut<ApiResponse<unknown>>(`/admin/students/${id}`, { parentId: null }),
        ),
      ]),
  });

  return {
    list,
    createParent,
    setPassword,
    updateParent,
    deleteParent,
    setManagedStudents,
  };
}
