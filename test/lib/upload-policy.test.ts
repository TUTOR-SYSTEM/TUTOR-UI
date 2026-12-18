import { describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({ toast: { warning: vi.fn() } }));

import {
  MAX_FILES_PER_UPLOAD,
  MAX_UPLOAD_BYTES,
  canUploadFiles,
  pickUploadFiles,
} from "@/lib/upload-policy";

describe("canUploadFiles", () => {
  it("allows only ADMIN and TUTOR", () => {
    expect(canUploadFiles("ADMIN")).toBe(true);
    expect(canUploadFiles("TUTOR")).toBe(true);
    expect(canUploadFiles("STUDENT")).toBe(false);
    expect(canUploadFiles("PARENT")).toBe(false);
    expect(canUploadFiles(null)).toBe(false);
  });
});

describe("pickUploadFiles", () => {
  it("caps the selection at MAX_FILES_PER_UPLOAD", () => {
    const files = Array.from({ length: 8 }, (_, i) => new File(["x"], `f${i}.txt`));
    const picked = pickUploadFiles(files);
    expect(MAX_FILES_PER_UPLOAD).toBe(5);
    expect(picked).toHaveLength(5);
    expect(picked[0].name).toBe("f0.txt");
  });

  it("drops disallowed types and oversized files", () => {
    const ok = new File(["x"], "bai-tap.pdf");
    const svg = new File(["<svg/>"], "anh.svg");
    const html = new File(["<p>"], "trang.html");
    const big = new File(["x"], "video.mp4");
    Object.defineProperty(big, "size", { value: MAX_UPLOAD_BYTES + 1 });
    expect(pickUploadFiles([ok, svg, html, big]).map((f) => f.name)).toEqual(["bai-tap.pdf"]);
  });

  it("returns an empty list for missing input", () => {
    expect(pickUploadFiles(null)).toEqual([]);
  });
});
