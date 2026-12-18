import { create } from "zustand";

/** Trạng thái mở/đóng sidebar dạng ngăn kéo trên màn hình hẹp (< lg). Không persist. */
type MobileNavState = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const useMobileNavStore = create<MobileNavState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
