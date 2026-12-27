import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import HomePage from "@/app/(app)/page";
import { useDashboardWidgetsStore } from "@/zustand/dashboard-widgets.store";

vi.mock("@/hooks", () => ({ useCurrentUserRole: () => "STUDENT" }));
vi.mock("@/hooks/useCurrentUserId", () => ({ useCurrentUserId: () => "u1" }));
vi.mock("@/lib/services/dashboard.service", () => ({
  useDashboardActions: () => ({ overview: { data: undefined, isLoading: true, isError: false } }),
}));

const NOTIFICATIONS = "Thông báo gần đây";
const heading = () => screen.queryByRole("heading", { name: NOTIFICATIONS });

describe("widget trang chủ", () => {
  beforeEach(() => {
    localStorage.clear();
    useDashboardWidgetsStore.setState({ hiddenByUser: {} });
  });

  it("xóa bằng nút − rồi hiện lại từ popup, có lưu theo người dùng", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    expect(screen.queryByRole("button", { name: /Xóa widget/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Chỉnh sửa widget" }));
    await user.click(screen.getByRole("button", { name: `Xóa widget ${NOTIFICATIONS}` }));
    expect(heading()).not.toBeInTheDocument();
    expect(useDashboardWidgetsStore.getState().hiddenByUser.u1).toEqual(["notifications"]);

    await user.click(screen.getByRole("button", { name: "Chọn widget" }));
    const box = screen.getByRole("checkbox", { name: NOTIFICATIONS });
    expect(box).not.toBeChecked();
    await user.click(box);
    await user.click(screen.getByRole("button", { name: "Lưu" }));
    expect(heading()).toBeInTheDocument();
  });

  it("học sinh không có widget doanh thu; Hủy không đổi gì", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Chỉnh sửa widget" }));
    await user.click(screen.getByRole("button", { name: "Chọn widget" }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    await user.click(screen.getByRole("checkbox", { name: NOTIFICATIONS }));
    await user.click(screen.getByRole("button", { name: "Hủy" }));
    expect(heading()).toBeInTheDocument();
  });
});
