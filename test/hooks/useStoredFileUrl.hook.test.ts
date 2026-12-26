import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const fetchStoredFileBlob = vi.hoisted(() => vi.fn());
vi.mock("@/lib/download-file", () => ({ fetchStoredFileBlob }));

import { useStoredFileUrl } from "@/hooks/useStoredFileUrl.hook";

describe("useStoredFileUrl", () => {
  it("does not fall back to the stored url when the authenticated download fails", async () => {
    fetchStoredFileBlob.mockRejectedValue(new Error("403"));
    const { result } = renderHook(() =>
      useStoredFileUrl("uploads/a.png", "https://evil.example/pixel.png"),
    );
    await act(async () => {});
    expect(fetchStoredFileBlob).toHaveBeenCalledWith("uploads/a.png");
    expect(result.current).toBeUndefined();
  });
});
