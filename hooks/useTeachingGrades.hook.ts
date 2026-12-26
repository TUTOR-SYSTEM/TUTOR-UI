"use client";

import { useCallback, useEffect, useState } from "react";

import { useCurrentUserId } from "@/hooks/useCurrentUserId";

const STORAGE_KEY = "teaching-grade-ids";

function readStorage(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

/** Khối đang dạy, lưu riêng theo từng tài khoản. Đọc sau khi mount để SSR và CSR khớp nhau. */
export function useTeachingGrades() {
  const userId = useCurrentUserId();
  const key = userId ? `${STORAGE_KEY}:${userId}` : null;
  const [selection, setSelection] = useState<{ key: string; ids: string[] } | null>(null);
  const selectedIds = selection && selection.key === key ? selection.ids : [];

  useEffect(() => {
    if (!key) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage chỉ có ở client
    setSelection({ key, ids: readStorage(key) });
  }, [key]);

  const setAll = useCallback(
    (ids: string[]) => {
      if (!key) return;
      setSelection({ key, ids });
      localStorage.setItem(key, JSON.stringify(ids));
    },
    [key],
  );

  const toggle = useCallback(
    (id: string) => {
      if (!key) return;
      setSelection((prev) => {
        const current = prev?.key === key ? prev.ids : readStorage(key);
        const next = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
        localStorage.setItem(key, JSON.stringify(next));
        return { key, ids: next };
      });
    },
    [key],
  );

  return { selectedIds, toggle, setAll };
}
