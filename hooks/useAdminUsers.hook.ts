"use client";

import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

import {
  apiPut,
  useGet,
  usePost,
  usePut,
  useDelete,
  useGetAll,
} from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useMemo } from "react";
import type {
  AdminTutorsApiPayload,
  ApiManagedUser,
  ApiResponse,
  CreateAdminUserPayload,
  DeleteResult,
  UpdateAdminUserPayload,
} from "@/types";

export type AdminListParams = {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
};

type MutationOptions<TData, TPayload> = UseMutationOptions<
  TData,
  Error,
  TPayload
>;

// ── Tutors (/admin/tutors) ───────────────────────────────────────────────────

export function useAdminTutors(params?: AdminListParams, enabled = true) {
  return useGet<ApiResponse<AdminTutorsApiPayload>, AdminTutorsApiPayload>(
    ["admin", "tutors", "list", params ?? {}],
    "/admin/tutors",
    {
      params: params as Record<string, unknown> | undefined,
      enabled,
      select: (raw) => unwrapApiData<AdminTutorsApiPayload>(raw),
    },
  );
}

/** Toàn bộ gia sư (mọi trang) cho dropdown; giữ nguyên hình dạng `AdminTutorsApiPayload`. */
export function useAllAdminTutors(enabled = true) {
  const all = useGetAll<ApiManagedUser, AdminTutorsApiPayload>(
    ["admin", "tutors", "all"],
    "/admin/tutors",
    { pick: (p) => p.tutors, enabled },
  );
  const data = useMemo<AdminTutorsApiPayload | undefined>(
    () =>
      all.data
        ? {
            tutors: all.data,
            pagination: { total: all.data.length, page: 1, limit: all.data.length, totalPages: 1 },
          }
        : undefined,
    [all.data],
  );
  return { ...all, data };
}

export function useCreateTutor(
  options?: MutationOptions<ApiResponse<ApiManagedUser>, CreateAdminUserPayload>,
) {
  return usePost<ApiResponse<ApiManagedUser>, CreateAdminUserPayload>(
    "/admin/tutors",
    options,
  );
}

/** Bind the tutor id up front — the mutation body then carries only the update fields. */
export function useUpdateTutor(
  id: string,
  options?: MutationOptions<ApiResponse<ApiManagedUser>, UpdateAdminUserPayload>,
) {
  return usePut<ApiResponse<ApiManagedUser>, UpdateAdminUserPayload>(
    `/admin/tutors/${id}`,
    options,
  );
}

/**
 * Id travels with the payload so one hook can serve every row of the tutor list.
 * The id goes in the URL only: gateway `PUT /admin/tutors/:id` is `.strict()` and
 * rejects an `id` key in the body.
 */
export function useUpdateTutorById(
  options?: MutationOptions<
    ApiResponse<ApiManagedUser>,
    { id: string } & UpdateAdminUserPayload
  >,
) {
  return useMutation<
    ApiResponse<ApiManagedUser>,
    Error,
    { id: string } & UpdateAdminUserPayload
  >({
    mutationFn: ({ id, ...body }) =>
      apiPut<ApiResponse<ApiManagedUser>, UpdateAdminUserPayload>(
        `/admin/tutors/${id}`,
        body,
      ),
    ...options,
  });
}

/** Admin đặt mật khẩu gia sư — `PUT /admin/tutors/:id/password`. Mật khẩu không bao giờ trả về. */
export function useSetTutorPassword(
  options?: MutationOptions<ApiResponse<unknown>, { id: string; password: string }>,
) {
  return useMutation<ApiResponse<unknown>, Error, { id: string; password: string }>({
    mutationFn: ({ id, password }) =>
      apiPut<ApiResponse<unknown>, { password: string }>(
        `/admin/tutors/${id}/password`,
        { password },
      ),
    ...options,
  });
}

export function useDeleteTutor(
  options?: MutationOptions<ApiResponse<DeleteResult>, string>,
) {
  return useDelete<ApiResponse<DeleteResult>, string>(
    (id) => `/admin/tutors/${id}`,
    options,
  );
}

