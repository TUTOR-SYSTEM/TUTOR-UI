"use client";

import type { ComponentProps } from "react";

import { avatarKeyFromUrl } from "@/lib/avatar-key";
import { useStoredFileUrl } from "@/hooks/useStoredFileUrl.hook";

type StoredImageProps = Omit<ComponentProps<"img">, "src"> & {
  fileKey?: string;
  src: string;
};

/**
 * `<img>` cho tệp đã upload: tải theo `fileKey` qua route có xác thực. Ảnh đại diện chỉ có URL
 * thì key được suy ra từ URL.
 */
export function StoredImage({ fileKey, src, alt, ...props }: StoredImageProps) {
  const resolved = useStoredFileUrl(fileKey ?? avatarKeyFromUrl(src), src);
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} src={resolved} alt={alt ?? ""} />;
}
