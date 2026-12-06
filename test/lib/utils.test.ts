import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";
import { isImageFile } from "@/lib/file-utils";
import { buildVietQrUrl, toVietQrBankId } from "@/lib/bank-info";
import { SUBJECT_OPTIONS } from "@/lib/subjects";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("resolves conflicting tailwind utilities, keeping the last", () => {
    expect(cn("p-2 text-sm", "p-4")).toBe("text-sm p-4");
  });

  it("supports conditional object syntax", () => {
    expect(cn("base", { active: true, hidden: false })).toBe("base active");
  });
});

describe("isImageFile", () => {
  it("recognises common image extensions case-insensitively", () => {
    expect(isImageFile("avatar.PNG")).toBe(true);
    expect(isImageFile("photo.jpeg")).toBe(true);
    expect(isImageFile("logo.svg")).toBe(true);
  });

  it("rejects non-image and extensionless names", () => {
    expect(isImageFile("report.pdf")).toBe(false);
    expect(isImageFile("README")).toBe(false);
    expect(isImageFile("archive.png.zip")).toBe(false);
  });
});

describe("static config modules", () => {
  it("has unique subject options", () => {
    expect(new Set(SUBJECT_OPTIONS).size).toBe(SUBJECT_OPTIONS.length);
  });

  it("maps known bank names (with or without diacritics/spaces) to VietQR ids", () => {
    expect(toVietQrBankId("Vietcombank")).toBe("vietcombank");
    expect(toVietQrBankId("Ngân hàng TMCP Kỹ Thương")).toBeNull();
    expect(toVietQrBankId("MB Bank")).toBe("mb");
  });

  it("builds a VietQR image URL from the tutor's own account", () => {
    const url = buildVietQrUrl({
      bankName: "Vietcombank",
      accountNumber: "0123 456 789",
      accountHolder: "NGUYEN VAN A",
      amount: 500000,
      addInfo: "HS01 HP LOP01",
    });
    expect(url).toContain("vietcombank-0123456789-compact2.png");
    expect(url).toContain("amount=500000");
    expect(url).toContain("accountName=NGUYEN+VAN+A");

    expect(
      buildVietQrUrl({
        bankName: "Ngân hàng lạ",
        accountNumber: "123456",
        accountHolder: "",
        amount: 1,
      }),
    ).toBeNull();
  });
});
