import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/axios/query", () => ({
  useGet: vi.fn((queryKey: unknown, url: string, options: Record<string, unknown>) => ({
    queryKey,
    url,
    options,
  })),
  usePost: vi.fn((url: unknown, options?: Record<string, unknown>) => ({ url, options })),
  usePut: vi.fn((url: unknown, options?: Record<string, unknown>) => ({ url, options })),
  useDelete: vi.fn((url: unknown, options?: Record<string, unknown>) => ({ url, options })),
}));

import { useDelete, useGet, usePost, usePut } from "@/lib/axios/query";
import { ApiError } from "@/types";
import { CLASSES_QUERY_KEY, useClassActions } from "@/lib/services/class.service";

type Captured = {
  queryKey: unknown;
  url: string;
  options: { enabled?: boolean; params?: unknown; select: (raw: unknown) => unknown };
};

type Mutation = { url: unknown; options?: Record<string, unknown> };

describe("class.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list query", () => {
    it("defaults limit to 100 and is disabled unless `list` is passed", () => {
      const list = useClassActions().list as unknown as Captured;
      expect(list.url).toBe("/classes");
      expect(list.options.enabled).toBe(false);
      expect((useClassActions({ list: {} }).list as unknown as Captured).options.enabled).toBe(true);
      expect(list.options.params).toEqual({ limit: 100 });
      expect(list.queryKey).toEqual([...CLASSES_QUERY_KEY, undefined]);
    });

    it("lets caller params override the default limit", () => {
      const list = useClassActions({ list: { limit: 20, page: 3 } }).list as unknown as Captured;
      expect(list.options.params).toEqual({ limit: 20, page: 3 });
      expect(list.queryKey).toEqual([...CLASSES_QUERY_KEY, { limit: 20, page: 3 }]);
    });

    it("treats a 404 from the list as an empty list, not an error", () => {
      vi.mocked(useGet).mockReturnValueOnce({
        data: undefined,
        error: new ApiError("Not found", 404),
        isError: true,
        isPending: false,
        isLoading: false,
        isSuccess: false,
        status: "error",
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGet>);

      const list = useClassActions({ list: { page: 2, limit: 5 } }).list as unknown as {
        data: { classes: unknown[]; pagination: Record<string, number> };
        isError: boolean;
        error: unknown;
      };
      expect(list.isError).toBe(false);
      expect(list.error).toBeNull();
      expect(list.data).toEqual({
        classes: [],
        pagination: { total: 0, page: 2, limit: 5, totalPages: 0 },
      });
    });

    it("keeps non-404 list errors visible", () => {
      const err = new ApiError("Server error", 500);
      vi.mocked(useGet).mockReturnValueOnce({
        data: undefined,
        error: err,
        isError: true,
        status: "error",
      } as unknown as ReturnType<typeof useGet>);

      const list = useClassActions().list as unknown as { isError: boolean; error: unknown };
      expect(list.isError).toBe(true);
      expect(list.error).toBe(err);
    });

    it("does not retry a 404 list request but retries other errors", () => {
      const list = useClassActions().list as unknown as {
        options: { retry: (count: number, error: unknown) => boolean };
      };
      expect(list.options.retry(0, new ApiError("Not found", 404))).toBe(false);
      expect(list.options.retry(0, new ApiError("Server error", 500))).toBe(true);
      expect(list.options.retry(3, new ApiError("Server error", 500))).toBe(false);
    });

    it("merges listOptions over the defaults", () => {
      const list = useClassActions({ listOptions: { enabled: false } })
        .list as unknown as Captured;
      expect(list.options.enabled).toBe(false);
    });
  });

  describe("detail and students queries", () => {
    it("disables detail when no detailId is given and builds the url from it", () => {
      const detail = useClassActions().detail as unknown as Captured;
      expect(detail.options.enabled).toBe(false);
      expect(detail.url).toBe("/classes/");

      const withId = useClassActions({ detailId: "c1" }).detail as unknown as Captured;
      expect(withId.options.enabled).toBe(true);
      expect(withId.url).toBe("/classes/c1");
    });

    it("selects the students array from a normal payload", () => {
      const students = useClassActions({ studentsClassId: "c1" })
        .students as unknown as Captured;
      expect(students.url).toBe("/classes/c1/students");
      expect(students.options.select({ statusCode: 200, data: [{ id: "s1" }] })).toEqual([
        { id: "s1" },
      ]);
    });

    // Fixed: the students selector now checks `Array.isArray` so a `data: null`
    // envelope falls back to [] instead of returning the whole envelope object.
    it("returns an empty array for students when the payload data is null", () => {
      const students = useClassActions({ studentsClassId: "c1" })
        .students as unknown as Captured;
      expect(students.options.select({ statusCode: 200, data: null })).toEqual([]);
    });

    // C1: STUDENT/PARENT lấy sĩ số từ `/watches` (chỉ tên, mã), không gọi roster có số điện thoại.
    it("reads class size for students/parents from /watches, not /students", () => {
      const watch = useClassActions({ watchStudentsClassId: "c1" })
        .watchStudents as unknown as Captured;
      expect(watch.url).toBe("/classes/c1/watches");
      expect(watch.queryKey).toEqual(["class-watch", "c1"]);
      expect(watch.options.enabled).toBe(true);
      expect(
        watch.options.select({ statusCode: 200, data: { students: [{ id: "s1" }, { id: "s2" }] } }),
      ).toEqual([{ id: "s1" }, { id: "s2" }]);
      expect(watch.options.select({ statusCode: 200, data: {} })).toEqual([]);

      const off = useClassActions().watchStudents as unknown as Captured;
      expect(off.options.enabled).toBe(false);
      const students = useClassActions({ watchStudentsClassId: "c1" })
        .students as unknown as Captured;
      expect(students.options.enabled).toBe(false);
    });
  });

  describe("generateCode query", () => {
    it("unwraps the code string and falls back to empty string", () => {
      const generate = useClassActions().generateCode as unknown as Captured;
      expect(generate.url).toBe("/classes/generate-code");
      expect(generate.options.enabled).toBe(false);
      expect(generate.options.select({ data: { code: "CL-01" } })).toBe("CL-01");
      expect(generate.options.select({ data: null })).toBe("");
    });
  });

  describe("mutations", () => {
    it("create posts to /classes", () => {
      useClassActions();
      expect(usePost).toHaveBeenCalledWith("/classes");
    });

    it("update builds the url from payload.id", () => {
      useClassActions();
      const update = vi.mocked(usePut).mock.calls[0][0] as unknown as (p: { id: string }) => string;
      expect(update({ id: "abc" })).toBe("/classes/abc");
    });

    it("delete builds the url from the id string", () => {
      useClassActions();
      const del = vi.mocked(useDelete).mock.calls[0][0] as unknown as (id: string) => string;
      expect(del("xyz")).toBe("/classes/xyz");
    });

    it("enrollStudents posts to /classes/:classId/students", () => {
      useClassActions();
      const enrollCall = vi.mocked(usePost).mock.calls.find(
        ([url]) => typeof url === "function",
      );
      expect(enrollCall).toBeDefined();
      const enrollUrl = enrollCall?.[0] as unknown as (p: { classId: string }) => string;
      expect(enrollUrl({ classId: "c9" })).toBe("/classes/c9/students");
    });

    it("exposes every action under the expected key", () => {
      const result = useClassActions() as unknown as Record<string, Mutation>;
      expect(Object.keys(result).sort()).toEqual(
        ["create", "delete", "detail", "enrollStudents", "generateCode", "list", "removeStudent", "students", "update", "watchStudents"].sort(),
      );
    });
  });
});
