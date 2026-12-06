/**
 * VietQR helpers — thông tin tài khoản nhận học phí lấy theo gia sư từ
 * `GET /settings/payment` (`PaymentSettings.bankName/accountNumber/...`), không hardcode.
 */

/** Tên ngân hàng (đã chuẩn hoá) → mã ngân hàng VietQR dùng trong URL ảnh. */
const VIETQR_BANK_IDS: Record<string, string> = {
  vietcombank: "vietcombank",
  vcb: "vietcombank",
  techcombank: "techcombank",
  tcb: "techcombank",
  bidv: "bidv",
  vietinbank: "vietinbank",
  viettinbank: "vietinbank",
  icb: "vietinbank",
  agribank: "agribank",
  vba: "agribank",
  mbbank: "mb",
  mb: "mb",
  acb: "acb",
  sacombank: "sacombank",
  stb: "sacombank",
  tpbank: "tpbank",
  tpb: "tpbank",
  vpbank: "vpbank",
  vib: "vib",
  shb: "shb",
  eximbank: "eximbank",
  msb: "msb",
  ocb: "ocb",
  seabank: "seabank",
  lienvietpostbank: "lienvietpostbank",
  lpbank: "lienvietpostbank",
  hdbank: "hdbank",
  scb: "scb",
};

const normalizeBankName = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** Mã VietQR của ngân hàng, hoặc `null` khi tên không khớp ngân hàng đã biết. */
export function toVietQrBankId(bankName: string): string | null {
  if (!bankName.trim()) return null;
  return VIETQR_BANK_IDS[normalizeBankName(bankName)] ?? null;
}

export type VietQrInput = {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  amount: number;
  addInfo?: string;
};

/**
 * URL ảnh VietQR từ tài khoản nhận học phí của gia sư. Trả `null` khi thiếu số tài khoản
 * hoặc không nhận ra ngân hàng (vẫn hiển thị thông tin tài khoản dạng chữ cho người dùng).
 */
export function buildVietQrUrl(input: VietQrInput): string | null {
  const bankId = toVietQrBankId(input.bankName);
  const accountNo = input.accountNumber.replace(/\s/g, "");
  if (!bankId || !/^\d{6,30}$/.test(accountNo)) return null;

  const params = new URLSearchParams({ amount: String(input.amount) });
  if (input.addInfo) params.set("addInfo", input.addInfo);
  if (input.accountHolder) params.set("accountName", input.accountHolder);

  return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?${params.toString()}`;
}
