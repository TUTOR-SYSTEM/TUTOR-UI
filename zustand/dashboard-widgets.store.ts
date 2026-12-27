import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

import type { DashboardWidgetId } from "@/types";
import { DEVTOOLS_CONNECTION_NAME } from "./devtools";
import { safeStorage } from "./storage";

export type DashboardWidgetsState = {
  /** Widget đã ẩn, theo userId (nhiều người có thể dùng chung một trình duyệt). */
  hiddenByUser: Record<string, DashboardWidgetId[]>;
};

export type DashboardWidgetsActions = {
  setHidden: (userId: string, hidden: DashboardWidgetId[]) => void;
};

export const useDashboardWidgetsStore = create<
  DashboardWidgetsState & DashboardWidgetsActions
>()(
  devtools(
    persist(
      (set) => ({
        hiddenByUser: {},
        setHidden: (userId, hidden) =>
          set(
            (state) => ({ hiddenByUser: { ...state.hiddenByUser, [userId]: hidden } }),
            false,
            "dashboardWidgets/setHidden",
          ),
      }),
      {
        name: "dashboard-widgets-store",
        storage: createJSONStorage(() => safeStorage),
        partialize: (state) => ({ hiddenByUser: state.hiddenByUser }),
        skipHydration: true,
      },
    ),
    {
      name: DEVTOOLS_CONNECTION_NAME,
      store: "dashboardWidgets",
      enabled: process.env.NODE_ENV !== "production",
    },
  ),
);
