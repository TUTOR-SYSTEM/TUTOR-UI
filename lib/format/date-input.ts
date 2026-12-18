/**
 * `YYYY-MM-DD` theo giờ địa phương cho `<input type="date">`.
 * Không dùng `toISOString().slice(0, 10)`: hàm đó lấy ngày theo UTC, nên ở UTC+7 từ
 * 00:00 đến 06:59 sẽ ra ngày hôm trước.
 */
export function toLocalDateInput(date: Date): string {
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
