/** Key của ảnh đại diện lưu trong thư mục `avatars/`; URL khác (Google, blob xem trước) trả undefined. */
export function avatarKeyFromUrl(url: string): string | undefined {
  return /\/(avatars\/[\w-]+\.jpg)$/.exec(url)?.[1];
}
