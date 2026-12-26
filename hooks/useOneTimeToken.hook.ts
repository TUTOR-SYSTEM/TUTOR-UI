import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Đọc token một lần từ `?token=` rồi xóa query khỏi thanh địa chỉ, để token không nằm lại trên URL.
 * Giá trị được giữ trong state; tải lại trang thì phải mở lại liên kết trong email.
 */
export function useOneTimeToken(): string {
  const searchParams = useSearchParams();
  const [token] = useState(() => searchParams.get("token") ?? "");

  useEffect(() => {
    if (!token) return;
    // Hoãn một nhịp: router của Next chỉ theo dõi `replaceState` sau khi effect của nó đã chạy.
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", window.location.pathname);
    });
    return () => window.clearTimeout(timer);
  }, [token]);

  return token;
}
