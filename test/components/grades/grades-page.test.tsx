import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GradesPage } from "@/components/grades/grades-page";

const get = vi.hoisted(() => vi.fn());

vi.mock("@/lib/axios/client", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const instance = { get };
  return { ...actual, axiosInstance: instance, default: instance };
});
vi.mock("@/hooks/useCurrentUserRole", () => ({ useCurrentUserRole: () => "TUTOR" }));
vi.mock("@/hooks/useCurrentUserId", () => ({ useCurrentUserId: () => "tutor-1" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const page = (totalPages: number) => ({ total: totalPages, page: 1, limit: 100, totalPages });
const student = { id: "st-1", firstName: "An", lastName: "Le", avatar: null };

function respond(url: string, params: { page?: number; classId?: string } = {}) {
  if (url === "/classes")
    return { classes: [{ id: "c-1", name: "Toan", studentCount: 1 }], pagination: page(1) };
  if (url === "/classes/c-1/students") return [student];
  // Bảng điểm chỉ hiện khi gia sư đã được gán khối.
  if (url === "/users/grades") return [{ id: "g-1", name: "Khoi 9", level: 9 }];
  if (url === "/sessions") {
    const n = params.page ?? 1;
    return { sessions: [{ id: `s-${n}`, sessionNumber: n }], pagination: page(2) };
  }
  if (url === "/exercises" && params.classId) {
    return {
      data: [8, 6].map((score, i) => ({
        id: `e-${i}`,
        sessionId: `s-${i + 1}`,
        studentId: "st-1",
        status: "GRADED",
        score,
      })),
      pagination: page(1),
    };
  }
  if (url === "/exercises") return { data: [], pagination: page(1) };
  return [];
}

describe("GradesPage (tutor)", () => {
  beforeEach(() => {
    get.mockReset();
    get.mockImplementation(async (url: string, config?: { params?: object }) => ({
      data: { statusCode: 200, data: respond(url, config?.params) },
    }));
  });

  it("builds session columns from every page of GET /sessions", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GradesPage />
      </QueryClientProvider>,
    );

    // Trung bình (8 + 6) / 2 hiện ở cả cột của học sinh lẫn thẻ điểm trung bình lớp.
    expect(await screen.findAllByText("7")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: /1/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /2/ })).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
  });
});
