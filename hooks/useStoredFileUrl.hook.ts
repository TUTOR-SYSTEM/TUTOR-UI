import { useEffect, useState } from "react";

import { fetchStoredFileBlob } from "@/lib/download-file";

/**
 * Địa chỉ để hiển thị một tệp đã upload. Có `key` thì tải qua route có xác thực
 * (`/api/files/download`) rồi dùng blob URL, nên quyền được kiểm tra mỗi lần xem.
 * Không có `key`, hoặc tải lỗi, thì dùng `url` lưu sẵn (không còn tác dụng khi bucket private).
 * Trả `undefined` trong lúc đang tải.
 */
export function useStoredFileUrl(key: string | undefined, url: string): string | undefined {
  const [loaded, setLoaded] = useState<{ key: string; src: string } | null>(null);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    (async () => {
      try {
        const blob = await fetchStoredFileBlob(key);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ key, src: objectUrl });
      } catch {
        if (!cancelled) setLoaded({ key, src: url });
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [key, url]);

  if (!key) return url;
  return loaded?.key === key ? loaded.src : undefined;
}
