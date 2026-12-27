import { useEffect, useState } from "react";

import { fetchStoredFileBlob } from "@/lib/download-file";

/** Ảnh đại diện lặp lại nhiều nơi và không đổi theo key: tải một lần, giữ blob URL. */
const avatarCache = new Map<string, Promise<string>>();

function loadAvatar(key: string): Promise<string> {
  let pending = avatarCache.get(key);
  if (!pending) {
    pending = fetchStoredFileBlob(key).then((blob) => URL.createObjectURL(blob));
    pending.catch(() => avatarCache.delete(key));
    avatarCache.set(key, pending);
  }
  return pending;
}

/**
 * Địa chỉ để hiển thị một tệp đã upload. Có `key` thì tải qua route có xác thực
 * (`/api/files/download`) rồi dùng blob URL, nên quyền được kiểm tra mỗi lần xem.
 * Không có `key` thì dùng `url` lưu sẵn.
 * Trả `undefined` trong lúc đang tải và khi tải lỗi: không quay về `url` thô, vì ảnh có thể gọi
 * tới host lạ và làm lộ IP người xem.
 */
export function useStoredFileUrl(key: string | undefined, url: string): string | undefined {
  const [loaded, setLoaded] = useState<{ key: string; src: string } | null>(null);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    (async () => {
      try {
        if (key.startsWith("avatars/")) {
          const src = await loadAvatar(key);
          if (!cancelled) setLoaded({ key, src });
          return;
        }
        const blob = await fetchStoredFileBlob(key);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setLoaded({ key, src: objectUrl });
      } catch {
        if (!cancelled) setLoaded(null);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [key]);

  if (!key) return url;
  return loaded?.key === key ? loaded.src : undefined;
}
