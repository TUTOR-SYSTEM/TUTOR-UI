// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/csp-report/route";

const send = (body: string) =>
  POST(new Request("http://localhost/csp-report", { method: "POST", body }));

const report = JSON.stringify({
  "csp-report": {
    "effective-directive": "connect-src",
    "blocked-uri": "http://evil.test/x?secret=1",
    "document-uri": "https://app.test/reset-password?token=abc#frag",
  },
});

describe("POST /csp-report", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.advanceTimersByTime(60_000);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("logs the violation without query strings or fragments", async () => {
    expect((await send(report)).status).toBe(204);
    const line = vi.mocked(console.warn).mock.calls[0][0] as string;
    expect(line).toContain("connect-src");
    expect(line).toContain("https://app.test/reset-password");
    expect(line).not.toMatch(/token|secret|frag/);
  });

  it("rejects malformed and oversized bodies", async () => {
    expect((await send("not json")).status).toBe(400);
    expect((await send("{}")).status).toBe(400);
    expect((await send("x".repeat(9000))).status).toBe(413);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("caps the number of log lines per minute", async () => {
    vi.advanceTimersByTime(60_000);
    for (let i = 0; i < 70; i++) await send(report);
    expect(console.warn).toHaveBeenCalledTimes(60);
  });
});
